"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const curriculum = require("../curriculum.js");
const tutor = require("../tutor-engine.js");

test("Persian topic aliases route to every curriculum topic", () => {
  const examples = {
    probability: "احتمال تجربی",
    "linear-equations": "مجهول",
    similarity: "ضلع متناظر",
    "real-numbers": "عدد حقیقی",
    radicals: "رادیکال",
    "absolute-value": "قدر مطلق",
    identities: "اتحاد مزدوج",
    "polynomial-division": "تقسیم چندجمله ای",
    "linear-functions": "عرض از مبدا",
    systems: "دستگاه دو معادله دو مجهول",
    inequalities: "نامعادله",
    solids: "مخروط",
    sets: "اشتراک",
  };
  assert.equal(Object.keys(examples).length, curriculum.topics.length);
  for (const [topic, phrase] of Object.entries(examples)) {
    assert.equal(tutor.detectTopic(`لطفاً دربارهٔ ${phrase} کمکم کن`), topic);
  }
});

test("intent classifier distinguishes explanations, hints, practice, progress, and greetings", () => {
  assert.equal(tutor.detectIntent("چرا احتمال تجربی فرق می‌کند؟"), "explain");
  assert.equal(tutor.detectIntent("برای معادله راهنمایی می‌خواهم"), "hint");
  assert.equal(tutor.detectIntent("یک تمرین بساز"), "practice");
  assert.equal(tutor.detectIntent("پیشرفتم چطور است؟"), "progress");
  assert.equal(tutor.detectIntent("سلام"), "greeting");
});

test("topic-specific hints use curriculum guidance and profile activity", () => {
  const response = tutor.respond("برای معادله راهنمایی می‌خواهم", {
    questionStudio: {
      answered: 2,
      correct: 1,
      topics: { "linear-equations": { generated: 2, answered: 2, correct: 1 } },
    },
  });
  assert.equal(response.intent, "hint");
  assert.equal(response.topicId, "linear-equations");
  assert.match(response.text, /عمل معکوس/);
  assert.match(response.text, /۲ پاسخ/);
  assert.deepEqual(response.action, { type: "practice", topicId: "linear-equations" });
});

test("practice request chooses a curriculum recommendation and returns a safe action", () => {
  const response = tutor.respond("یک تمرین بساز", {});
  assert.equal(response.intent, "practice");
  assert.equal(response.topicId, "probability");
  assert.deepEqual(response.action, { type: "practice", topicId: "probability" });
});

test("progress answer is computed from the current profile totals, not invented context", () => {
  const response = tutor.respond("پیشرفتم چطور است؟", {
    questionStudio: { answered: 4, correct: 3, topics: { "linear-equations": { answered: 4, correct: 3 } } },
    probability: { answered: 1, correct: 1 },
  });
  assert.equal(response.intent, "progress");
  assert.match(response.text, /۵ پاسخ/);
  assert.match(response.text, /۸۰٪/);
  assert.match(response.text, /۲ مبحث/);
});

test("unclear prompts ask for clarification without pretending to understand", () => {
  const response = tutor.respond("چه خبر؟", {});
  assert.equal(response.intent, "unknown");
  assert.equal(response.action, null);
  assert.match(response.text, /متوجه درخواستت نشدم/);
});

test("greeting explains the offline engine's actual capabilities", () => {
  const response = tutor.respond("سلام");
  assert.equal(response.intent, "greeting");
  assert.match(response.text, /ریاضی‌یار آفلاین/);
  assert.match(response.text, /تمرین/);
  assert.match(response.text, /پیشرفت/);
});
