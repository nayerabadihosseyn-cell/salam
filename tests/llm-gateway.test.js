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
  assert.deepEqual(messages.slice(2).map((message) => message.role), ["user", "assistant", "user"]);
});

test("provider failures return a generic error without exposing credentials or upstream details", async () => {
  const response = await handleRequest(
    makeRequest("/api/chat", { message: "سلام" }),
    { LLM_PROVIDER: "gemini", GEMINI_API_KEY: "test-secret" },
    async () => new Response(JSON.stringify({ error: { message: "upstream leaked test-secret" } }), { status: 429 }),
  );
  assert.equal(response.status, 502);
  const body = await response.text();
  assert.doesNotMatch(body, /test-secret|upstream leaked/);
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
