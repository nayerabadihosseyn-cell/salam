(function (root) {
  "use strict";

  let endpoint = "";
  try {
    const configured = new URL(String(root.MADAR_LLM_ENDPOINT || "").trim());
    const isLocalDev = configured.protocol === "http:" && ["localhost", "127.0.0.1"].includes(configured.hostname);
    if ((configured.protocol === "https:" || isLocalDev) && !configured.username && !configured.password) {
      endpoint = configured.href.replace(/\/$/, "");
    }
  } catch (_) {
    /* An absent or invalid endpoint leaves the app in offline-only mode. */
  }

  async function chat({ message, history = [], context = "" }, options = {}) {
    if (!endpoint) throw new Error("LLM endpoint is not configured.");
    const response = await (options.fetch || fetch)(`${endpoint}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: String(message || "").slice(0, 500),
        history: history
          .filter((entry) => ["user", "assistant"].includes(entry?.role) && typeof entry.text === "string")
          .slice(-8)
          .map((entry) => ({ role: entry.role, text: entry.text.slice(0, 600) })),
        context: String(context || "").slice(0, 1200),
      }),
      signal: options.signal,
    });
    if (!response.ok) throw new Error(`LLM endpoint returned ${response.status}.`);
    const payload = await response.json();
    const reply = typeof payload.reply === "string" ? payload.reply.trim() : "";
    if (!reply || reply.length > 5000) throw new Error("LLM endpoint returned an invalid reply.");
    return reply;
  }

  root.MadarLLMClient = Object.freeze({ isConfigured: () => Boolean(endpoint), chat });
})(typeof window !== "undefined" ? window : globalThis);
