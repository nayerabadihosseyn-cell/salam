"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "llm-client.js"), "utf8");
function loadClient(endpoint) {
  const window = { MADAR_LLM_ENDPOINT: endpoint };
  vm.runInNewContext(source, { window, fetch, URL });
  return window.MadarLLMClient;
}

test("client reports missing endpoint and never enables online mode implicitly", () => {
  const client = loadClient("");
  assert.equal(client.isConfigured(), false);
  assert.equal(typeof client.chat, "function");
  assert.equal(loadClient("http://public-insecure.example").isConfigured(), false);
  assert.equal(loadClient("http://localhost:8787").isConfigured(), true);
});

test("client sends bounded conversation context to the configured server endpoint", async () => {
  const client = loadClient("https://worker.example/");
  let requested;
  const reply = await client.chat(
    {
      message: "توضیح بده",
      history: Array.from({ length: 12 }, (_, i) => ({ role: "user", text: `${i}` })),
      context: "مبحث ریاضی",
    },
    {
      fetch: async (url, options) => {
        requested = { url, options };
        return new Response(JSON.stringify({ reply: "پاسخ مدل" }), { status: 200 });
      },
    },
  );
  assert.equal(reply, "پاسخ مدل");
  assert.equal(requested.url, "https://worker.example/api/chat");
  const body = JSON.parse(requested.options.body);
  assert.equal(body.history.length, 8);
  assert.equal(body.context, "مبحث ریاضی");
  assert.equal(requested.options.headers.Authorization, undefined);
  assert.doesNotMatch(source, /GEMINI_API_KEY|OPENAI_API_KEY|Bearer /);
});

test("client rejects unsuccessful and malformed service responses", async () => {
  const client = loadClient("https://worker.example");
  await assert.rejects(
    client.chat({ message: "سلام" }, { fetch: async () => new Response("{}", { status: 503 }) }),
    /503/,
  );
  await assert.rejects(
    client.chat({ message: "سلام" }, { fetch: async () => new Response(JSON.stringify({ reply: "" })) }),
    /invalid reply/i,
  );
});
