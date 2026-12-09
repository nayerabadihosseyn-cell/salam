"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("browser loads offline engines and LLM client before the application shell", () => {
  const html = read("index.html");
  const curriculumScript = html.indexOf('<script src="curriculum.js"></script>');
  const engineScript = html.indexOf('<script src="question-engine.js"></script>');
  const tutorScript = html.indexOf('<script src="tutor-engine.js"></script>');
  const configScript = html.indexOf('<script src="llm-config.js"></script>');
  const clientScript = html.indexOf('<script src="llm-client.js"></script>');
  const appScript = html.indexOf('<script src="app.js"></script>');
  assert.ok(curriculumScript >= 0);
  assert.ok(engineScript > curriculumScript);
  assert.ok(tutorScript > engineScript);
  assert.ok(configScript > tutorScript);
  assert.ok(clientScript > configScript);
  assert.ok(appScript > clientScript);
});

test("question studio builds topic choices from the curriculum, not a short hard-coded subset", () => {
  const source = read("app.js");
  assert.match(
    source,
    /MadarQuestionEngine\.topics\.map\(\(?topic\)? => `<option value="\$\{topic\.id\}"/,
  );
  assert.match(source, /MadarQuestionEngine\.generate\(topic, difficulty\)/);
  assert.match(
    source,
    /MadarQuestionEngine\.isCorrect\(currentGeneratedQuestion, selectedGeneratedAnswer\)/,
  );
  assert.match(source, /MadarQuestionEngine\.recommendTopic\(/);
});

test("service worker precaches both new offline scripts and uses a fresh cache version", () => {
  const worker = read("service-worker.js");
  assert.match(worker, /madar-shell-v26/);
  assert.match(worker, /\.\/curriculum\.js/);
  assert.match(worker, /\.\/question-engine\.js/);
  assert.match(worker, /\.\/tutor-engine\.js/);
  assert.match(worker, /\.\/llm-config\.js/);
  assert.match(worker, /\.\/llm-client\.js/);
  assert.match(worker, /\.\/visuals\/\$\{topic\}\.svg/);
  for (const file of ["curriculum.js", "question-engine.js", "tutor-engine.js"]) {
    assert.ok(fs.statSync(path.join(root, file)).size > 1000);
  }
  for (const file of ["llm-config.js", "llm-client.js"]) {
    assert.ok(fs.statSync(path.join(root, file)).size > 100);
  }
});

test("each curriculum topic has learner-facing metadata required by the practice view", () => {
  const curriculum = require("../curriculum.js");
  for (const topic of curriculum.topics) {
    assert.match(topic.title, /[\u0600-\u06ff]/);
    assert.ok(topic.objectives.length >= 3);
    assert.ok(topic.prerequisites.length >= 2);
    assert.ok(topic.commonMisconception.length >= 20);
    assert.ok(topic.guidance.length >= 20);
  }
});

test("visual atlas has a dedicated accessible illustration for each curriculum topic", () => {
  const curriculum = require("../curriculum.js");
  const app = read("app.js");
  assert.match(app, /id="qs-topic-atlas"/);
  assert.match(app, /data-atlas-topic="\$\{topic\.id\}"/);
  assert.match(app, /syncTopicAtlasSelection\(\)/);
  for (const topic of curriculum.topics) {
    const svg = read(`visuals/${topic.id}.svg`);
    assert.match(svg, /<svg[\s>]/);
    assert.match(svg, /<title/);
    assert.match(svg, /<desc/);
    assert.match(app, new RegExp(`visuals/\\$\\{topic\\.id\\}\\.svg`));
  }
});

test("twelve visual themes are selectable and saved locally", () => {
  const app = read("app.js");
  const index = read("index.html");
  const css = read("styles.css");
  const themeBlock = app.split("const visualThemes = [")[1]?.split("];", 1)[0] || "";
  const ids = [...themeBlock.matchAll(/\bid: "([a-z-]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, 12);
  assert.equal(new Set(ids).size, 12);
  assert.match(index, /id="visual-theme-dialog"/);
  assert.match(index, /id="theme-choice-grid"/);
  assert.match(app, /localStorage\.setItem\("madar\.visual-theme\.v1"/);
  assert.match(css, /html\[data-visual-theme\]/);
  assert.match(css, /\.theme-choice\.is-selected/);
  assert.match(css, /data-visual-theme="jade"/);
  assert.match(css, /backdrop-filter: blur\(22px\) saturate\(145%\)/);
  assert.match(app, /name: "شیشهٔ سبز"/);
});

test("labs directory covers all curriculum topics and launches a topic-specific practice", () => {
  const app = read("app.js");
  const curriculum = require("../curriculum.js");
  assert.match(app, /function renderLabTopicCards\(\)/);
  assert.match(app, /return MadarCurriculum\.topics\s*\.map\(\(topic, index\)/);
  assert.match(app, /id="labs-search"/);
  assert.match(app, /id="labs-strand-filter"/);
  assert.match(app, /data-lab-topic-card/);
  assert.match(app, /function filterLabTopics\(\)/);
  assert.match(app, /function openQuestionStudioForTopic\(topicId\)/);
  assert.match(app, /pendingQuestionTopic = topicId/);
  assert.match(app, /if \(name === "labs"\) initLabsView\(\)/);
  assert.match(app, /data-lab-topic/);
  assert.match(app, /data-topic-id="\$\{topic\.id\}"/);
  assert.equal(curriculum.topics.length, 13);
  assert.equal(new Set(curriculum.topics.map((topic) => topic.id)).size, 13);
});

test("progress dashboard uses per-profile activity and real answers across all curriculum topics", () => {
  const app = read("app.js");
  const css = read("styles.css");
  const readme = read("README.md");
  assert.match(app, /activity: Array\.isArray\(profile\?\.progress\?\.activity\)/);
  assert.match(app, /activity: \(progress\.activity \|\| \[\]\)\.slice\(-400\)/);
  assert.match(app, /function recordLearningActivity\(progress, entry\)/);
  assert.match(app, /kind: "simulation", topic: "probability", amount: count/);
  assert.match(app, /kind: "probability-quiz", topic: "probability", correct: true/);
  assert.match(app, /kind: "probability-quiz", topic: "probability", correct: false/);
  assert.match(app, /kind: "question",\s+topic: currentGeneratedQuestion\.topic,\s+correct/);
  assert.match(app, /MadarCurriculum\.topics\.map\(\(topic\) =>/);
  assert.match(app, /id="progress-topic-filter"/);
  assert.match(app, /id="progress-week-bars"/);
  assert.match(app, /id="progress-recent-list"/);
  assert.match(app, /calculateLearningStreak\(progress\.activity\)/);
  assert.match(app, /if \(!overallProgressNode\) return/);
  assert.match(css, /\.progress-week-bars/);
  assert.match(css, /@media \(max-width: 680px\)/);
  assert.match(readme, /مرحلهٔ ۸: داشبورد پیشرفت یادگیری/);
});

test("achievement badges are earned from measurable, profile-local learning activity", () => {
  const app = read("app.js");
  const css = read("styles.css");
  const readme = read("README.md");
  assert.match(app, /function getAchievementRecords\(progress = getStudentProgress\(\)\)/);
  assert.match(app, /unlocked: totalAnswers >= 1/);
  assert.match(app, /unlocked: startedTopics >= 5/);
  assert.match(app, /unlocked: experimentCount >= 1/);
  assert.match(app, /unlocked: trialCount >= 1000/);
  assert.match(app, /unlocked: streak >= 3/);
  assert.match(app, /unlocked: totalAnswers >= 5 && accuracy >= 0\.8/);
  assert.match(app, /unlocked: masteredTopics\.length > 0/);
  assert.match(app, /function renderAchievements\(\)/);
  assert.match(app, /if \(name === "achievements"\) renderAchievements\(\)/);
  assert.equal((app.match(/currentViewName === "achievements"/g) || []).length, 4);
  assert.match(app, /achievements: \(\) =>/);
  assert.match(app, /id="achievement-list"/);
  assert.match(css, /\.achievement-grid/);
  assert.match(css, /@media \(max-width: 540px\)/);
  assert.match(readme, /مرحلهٔ ۹: نشان‌های واقعی یادگیری/);
});

test("home activity summary is data-driven and primary controls expose keyboard state", () => {
  const app = read("app.js");
  const html = read("index.html");
  const css = read("styles.css");
  const readme = read("README.md");
  assert.match(app, /function getLearningWeekDays\(activity = \[\]\)/);
  assert.match(app, /setText\("home-week-count", faNum\(weekCount\)\)/);
  assert.match(app, /setText\("home-streak-count", `\$\{faNum\(streak\)\} روز`\)/);
  assert.match(app, /setText\("home-focus-topic", recommendationName\)/);
  assert.match(app, /if \(active\) item\.setAttribute\("aria-current", "page"\)/);
  assert.match(app, /event\.key !== "Tab" \|\| !modal \|\| modal\.hidden/);
  assert.match(app, /item\.setAttribute\("aria-pressed", String\(selected\)\)/);
  assert.match(html, /aria-current="page"/);
  assert.match(html, /class="skip-link" href="#main-content"/);
  assert.match(html, /<main class="main-area" id="main-content" tabindex="-1">/);
  assert.match(html, /data-view-link="home" aria-label="مدار، صفحهٔ خانه"/);
  assert.match(app, /initialView !== "home"/);
  assert.match(app, /action === "open-recommended-practice"/);
  assert.match(html, /role="group" aria-label="انتخاب آیکن پروفایل"/);
  assert.match(html, /id="home-week-bars"/);
  assert.doesNotMatch(html, /۳۲<span>٪<\/span>|۱۸<span class="unit"> سؤال/);
  assert.match(css, /\.home-week-bars/);
  assert.match(css, /@media \(max-width: 560px\)/);
  assert.match(readme, /## دسترس‌پذیری و شفافیت داده/);
});

test("Cloudflare deployment enables sampled Worker logs for safe runtime diagnosis", () => {
  const config = read("wrangler.toml");
  assert.match(config, /\[observability\][\s\S]*?enabled = true/);
  assert.match(config, /\[observability\.logs\][\s\S]*?enabled = true/);
  assert.match(config, /invocation_logs = true/);
  assert.match(config, /WORKERS_AI_MODEL = "@cf\/google\/gemma-4-26b-a4b-it"/);
  assert.doesNotMatch(config, /llama-3\.1-8b-instruct/);
});

test("Cloudflare worker deploy is optional and uses GitHub Actions secrets", () => {
  const workflow = read(".github/workflows/pages.yml");
  assert.match(workflow, /Deploy LLM gateway to Cloudflare when credentials are configured/);
  assert.match(workflow, /secrets\.CLOUDFLARE_API_TOKEN/);
  assert.match(workflow, /vars\.CLOUDFLARE_ACCOUNT_ID/);
  assert.match(workflow, /id: cloudflare-config/);
  assert.match(workflow, /steps\.cloudflare-config\.outputs\.enabled == 'true'/);
  assert.doesNotMatch(workflow, /CLOUDFLARE_API_TOKEN\s*:\s*["'][^$]/);
});

test("offline and opt-in LLM tutoring are profile-local, curriculum-aware, and privacy-disclosed", () => {
  const app = read("app.js");
  const worker = read("service-worker.js");
  const readme = read("README.md");
  assert.match(app, /function normalizeTutorConversation\(entries\)/);
  assert.match(app, /function sendTutorChatMessage\(rawMessage\)/);
  assert.match(app, /saveTutorConversationForProfile\(profileId, conversation\)/);
  assert.match(app, /initTutorChat\(progress\)/);
  assert.match(app, /MadarTutorEngine\.respond\(message, progress, history\)/);
  assert.match(app, /MadarLLMClient\.chat\(\{ message, history, context \}\)/);
  assert.match(app, /id="tutor-llm-optin" type="checkbox"/);
  assert.match(app, /پیام و حداکثر ۸ پیام اخیر ارسال می‌شوند/);
  assert.match(app, /نام و کارنامه‌ات ارسال نمی‌شوند/);
  assert.match(app, /id="tutor-chat-log" class="tutor-chat-log riaziyar-chat-log" role="log" aria-live="polite"/);
  assert.match(app, /chat: \(\) => `/);
  assert.match(app, /function setView\(name\)[\s\S]*?if \(name === "chat"\) initTutorChat\(getStudentProgress\(\)\)/);
  assert.doesNotMatch(app.slice(app.indexOf('teacher: () => `'), app.indexOf('questions: () => `')), /tutor-chat-log/);
  assert.match(app, /id="tutor-chat-form"/);
  assert.match(worker, /\.\/tutor-engine\.js/);
  assert.match(readme, /مرحلهٔ ۱۰: هستهٔ راهنمای آموزشی تطبیقی/);
  assert.match(readme, /اتصال LLM از طریق endpoint سمت‌سرور انجام می‌شود/);
  const engine = read("tutor-engine.js");
  assert.match(engine, /function detectTopic\(message\)/);
  assert.match(engine, /function detectIntent\(message\)/);
  assert.match(engine, /function respond\(message, progress = \{\}, history = \[\]\)/);
  assert.doesNotMatch(engine, /fetch\s*\(|XMLHttpRequest|https?:\/\//);
});

test("offline feature disclosure accurately distinguishes algorithmic practice from generative AI", () => {
  const app = read("app.js");
  assert.match(app, /موتور الگوریتمیِ آفلاین دارد، نه مدل زبانی مولد/);
  assert.match(app, /MadarQuestionEngine\.generate/);
  assert.doesNotMatch(read("question-engine.js"), /fetch\s*\(|XMLHttpRequest|https?:\/\//);
});
