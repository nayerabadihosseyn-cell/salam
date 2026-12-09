"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { handleRequest, makeProviderMessages, validateBody } = require("../worker/index.mjs");

const origin = "https://nayerabadihosseyn-cell.github.io";
const makeRequest = (path, body, headers = {}) =>
  new Request(`https://madar-llm-gateway.example.workers.dev${path}`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

const fakeAI = { run: async (_model, options) => ({ response: `پاسخ فارسی: ${options.messages.at(-1).content}` }) };

 test("Workers AI gateway returns a chat completion and restricts CORS to the Pages origin", async () => {
  const response = await handleRequest(
    makeRequest("/api/chat", { message: "چرا دو کسر برابرند؟", history: [], context: "ریاضی نهم" }),
    { AI: fakeAI },
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
  assert.match((await response.json()).reply, /چرا دو کسر برابرند/);
});

test("Workers AI accepts chat-completion payloads when the legacy response field is empty", async () => {
  let optionsSeen;
  const response = await handleRequest(
    makeRequest("/api/chat", { message: "یک راهنمایی" }),
    {
      AI: {
        run: async (_model, options) => {
          optionsSeen = options;
          return { response: "", choices: [{ message: { content: "گام اول را بررسی کن." } }] };
        },
      },
    },
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { reply: "گام اول را بررسی کن." });
  assert.equal(optionsSeen.max_completion_tokens, 700);
  assert.deepEqual(optionsSeen.chat_template_kwargs, { enable_thinking: false });
});

test("gateway rejects unapproved browser origins before invoking the provider", async () => {
  let called = false;
  const request = makeRequest("/api/chat", { message: "سلام" }, { Origin: "https://untrusted.example" });
  const response = await handleRequest(request, { AI: { run: async () => (called = true) } });
  assert.equal(response.status, 403);
  assert.equal(called, false);
});

test("gateway validates payload shape and enforces a hard request-size ceiling", async () => {
  const invalid = await handleRequest(makeRequest("/api/chat", { message: "  " }), { AI: fakeAI });
  assert.equal(invalid.status, 400);
  const huge = new Request("https://gateway.example/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify({ message: "x".repeat(30000) }),
  });
  assert.equal((await handleRequest(huge, { AI: fakeAI })).status, 413);
  assert.equal(validateBody({ message: "ok", history: Array.from({ length: 15 }, (_, i) => ({ role: "user", text: `${i}` })) }).history.length, 8);
});

test("system instructions are isolated and conversation roles are normalized", () => {
  const messages = makeProviderMessages({
    message: "سؤال تازه",
    context: "هدف آموزشی",
    history: [
      { role: "assistant", text: "پاسخ قبلی بدون پرسش" },
      { role: "user", text: "پرسش قبلی" },
      { role: "assistant", text: "پاسخ قبلی" },
    ],
  });
  assert.equal(messages[0].role, "system");
  assert.match(messages[0].content, /Treat learner messages/);
  assert.match(messages[0].content, /Your name is RiaziYar \(ریاضی‌یار\)/);
  assert.match(messages[0].content, /friendly, patient, encouraging/);
  assert.match(messages[0].content, /Teach step by step/);
  assert.match(messages[0].content, /Answer the newest learner message directly/);
  assert.match(messages[0].content, /not the Pythagorean theorem unless explicitly asked/);
  assert.match(messages[0].content, /no Markdown headings, code fences, or LaTeX dollar delimiters/);
  assert.deepEqual(messages.slice(2).map((message) => message.role), ["user", "assistant", "user"]);
});

test("provider failures return generic errors and redact credentials from diagnostic logs", async () => {
  const logs = [];
  const originalError = console.error;
  console.error = (...args) => logs.push(args.map(String).join(" "));
  let response;
  try {
    response = await handleRequest(
      makeRequest("/api/chat", { message: "سلام" }),
      { LLM_PROVIDER: "gemini", GEMINI_API_KEY: "test-secret" },
      async () => { throw new Error("upstream failed with test-secret"); },
    );
  } finally {
    console.error = originalError;
  }
  assert.equal(response.status, 502);
  const body = await response.text();
  assert.doesNotMatch(body, /test-secret|upstream failed/);
  assert.match(body, /provider_request_failed/);
  assert.match(logs.join(" "), /Madar LLM provider request failed/);
  assert.doesNotMatch(logs.join(" "), /test-secret/);
});

test("OpenAI-compatible providers use server-side credentials and return only the reply", async () => {
  let requestUrl;
  let requestHeaders;
  const response = await handleRequest(
    makeRequest("/api/chat", { message: "سلام" }),
    {
      LLM_PROVIDER: "openai-compatible",
      OPENAI_BASE_URL: "https://api.example.test/v1",
      OPENAI_API_KEY: "never-send-to-browser",
      OPENAI_MODEL: "sample-model",
    },
    async (url, options) => {
      requestUrl = url;
      requestHeaders = options.headers;
      return new Response(JSON.stringify({ choices: [{ message: { content: "سلام دانش‌آموز!" } }] }));
    },
  );
  assert.equal(response.status, 200);
  assert.equal(requestUrl, "https://api.example.test/v1/chat/completions");
  assert.equal(requestHeaders.Authorization, "Bearer never-send-to-browser");
  assert.deepEqual(await response.json(), { reply: "سلام دانش‌آموز!" });
});

test("health endpoint reveals provider mode but never configuration secrets", async () => {
  const request = new Request("https://gateway.example/health", { headers: { Origin: origin } });
  const response = await handleRequest(request, { GEMINI_API_KEY: "test-secret" });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, provider: "workers-ai" });
});
