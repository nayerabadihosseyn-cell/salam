"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const engine = require("../question-engine.js");

const topicIds = engine.curriculum.ids();

function makeTopicStats() {
  return Object.fromEntries(
    topicIds.map((id, index) => [
      id,
      {
        generated: index + 1,
        answered: index + 1,
        correct: index % 3,
      },
    ]),
  );
}

test("curriculum and engine expose the same complete set of supported topics", () => {
  assert.equal(topicIds.length, 13);
  assert.deepEqual(
    engine.topics.map((topic) => topic.id),
    topicIds,
  );
  for (const id of topicIds) {
    assert.equal(engine.supports(id), true);
    assert.ok(engine.curriculum.get(id).objectives.length >= 3);
    assert.ok(engine.curriculum.get(id).guidance.length > 10);
  }
  assert.equal(engine.supports("not-a-grade-nine-topic"), false);
});

test("all topics create valid, solvable questions at every difficulty", () => {
  for (const topic of topicIds) {
    for (const difficulty of engine.levels) {
      const question = engine.generate(topic, difficulty, 20261208);
      assert.equal(question.topic, topic);
      assert.equal(question.difficulty, difficulty);
      assert.equal(engine.validateQuestion(question), true, `${topic}/${difficulty}`);
      assert.equal(engine.isCorrect(question, question.answer), true);
      assert.ok(question.options.length >= 3 && question.options.length <= 4);
      assert.equal(
        new Set(question.options.map((option) => option.value)).size,
        question.options.length,
      );
      assert.ok(question.hints.length > 0);
      assert.ok(question.steps.length > 0);
    }
  }
});

test("seeded generation is reproducible, including choices and solution", () => {
  for (const topic of topicIds) {
    const first = engine.generate(topic, "standard", 81023);
    const second = engine.generate(topic, "standard", 81023);
    assert.deepEqual(first, second, topic);
  }
});

test("question batches are bounded, indexed by seed, and reproducible", () => {
  const first = engine.generateBatch("linear-equations", "challenge", 8, 90);
  const second = engine.generateBatch("linear-equations", "challenge", 8, 90);
  assert.deepEqual(first, second);
  assert.equal(first.length, 8);
  assert.equal(new Set(first.map((question) => question.id)).size, 8);
  assert.equal(engine.generateBatch("sets", "easy", 0, 1).length, 1);
  assert.equal(engine.generateBatch("sets", "easy", 500, 1).length, 100);
  assert.ok(engine.generateBatch("sets", "easy", 2.9, 1).length === 2);
});

test("answer checker accepts Persian and Arabic numerals and normalized math notation", () => {
  const equation = engine.generate("linear-equations", "standard", 19);
  const asciiAnswer = equation.answer;
  const persianAnswer = asciiAnswer.replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
  const arabicAnswer = asciiAnswer.replace(/[0-9]/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
  assert.equal(engine.isCorrect(equation, persianAnswer), true);
  assert.equal(engine.isCorrect(equation, arabicAnswer), true);
  assert.equal(engine.isCorrect(equation, `${persianAnswer} `), true);

  const probability = engine.generate("probability", "standard", 7);
  assert.equal(engine.isCorrect(probability, probability.answer), true);
  assert.equal(engine.isCorrect(probability, "2/4"), probability.answer === "1/2");

  const system = engine.generate("systems", "standard", 37);
  const pair = system.answer.split(",").map((value) => Number(value));
  const displayPair = `(${pair.map((value) => String(value).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])).join("، ")})`;
  assert.equal(engine.isCorrect(system, displayPair), true);

  const absolute = engine.generate("absolute-value", "standard", 5);
  assert.equal(engine.isCorrect(absolute, absolute.answer.split(",").reverse().join("، ")), true);
});

test("unknown topics and difficulty names fail loudly with a clear range error", () => {
  assert.throws(() => engine.generate("calculus", "standard", 1), RangeError);
  assert.throws(() => engine.generate("sets", "expert", 1), RangeError);
});

test("validation rejects corrupted prompts, missing solutions, duplicate choices, and false answers", () => {
  const original = engine.generate("identities", "standard", 71);
  const missingPrompt = { ...original, prompt: "  " };
  assert.equal(engine.validateQuestion(missingPrompt), false);

  const missingSteps = { ...original, steps: [] };
  assert.equal(engine.validateQuestion(missingSteps), false);

  const duplicateOptions = { ...original, options: [...original.options] };
  duplicateOptions.options[0] = { ...duplicateOptions.options[0], value: original.answer };
  assert.equal(engine.validateQuestion(duplicateOptions), false);

  const fakeAnswer = { ...original, answer: "123456" };
  assert.equal(engine.validateQuestion(fakeAnswer), false);
  assert.equal(engine.isCorrect(fakeAnswer, "123456"), false);
});

test("topic recommendation starts with an unseen topic and then finds the weakest practiced area", () => {
  assert.equal(engine.recommendTopic(), topicIds[0]);
  const stats = makeTopicStats();
  const firstUnseen = topicIds[0];
  delete stats[firstUnseen];
  assert.equal(engine.recommendTopic(stats), firstUnseen);
  stats[firstUnseen] = { generated: 1, answered: 0, correct: 0 };
  const weakest = topicIds.find((id) => stats[id].answered > 0 && stats[id].correct === 0);
  assert.equal(engine.recommendTopic(stats), weakest);
});

test("large deterministic sweep keeps every generated question mathematically valid", () => {
  for (const topic of topicIds) {
    for (const difficulty of engine.levels) {
      for (let seed = 1; seed <= 125; seed += 1) {
        const question = engine.generate(topic, difficulty, seed * 31);
        assert.equal(engine.validateQuestion(question), true, `${topic}/${difficulty}/${seed}`);
        assert.equal(
          engine.isCorrect(question, question.answer),
          true,
          `${topic}/${difficulty}/${seed}`,
        );
      }
    }
  }
});
