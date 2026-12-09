"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("browser loads curriculum and question engine before the application shell", () => {
  const html = read("index.html");
  const curriculumScript = html.indexOf('<script src="curriculum.js"></script>');
  const engineScript = html.indexOf('<script src="question-engine.js"></script>');
  const appScript = html.indexOf('<script src="app.js"></script>');
  const graphicsScript = html.indexOf('<script src="graphics.js"></script>');
  assert.ok(curriculumScript >= 0);
  assert.ok(engineScript > curriculumScript);
  assert.ok(appScript > engineScript);
  assert.ok(graphicsScript > appScript);
  assert.match(html, /href="graphics\.css"/);
  assert.match(html, /id="atmosphere-toggle"/);
  const workflow = read(".github/workflows/pages.yml");
  assert.match(workflow, /graphics\.css/);
  assert.match(workflow, /graphics\.js/);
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
  assert.match(worker, /madar-shell-v17/);
  assert.match(worker, /\.\/graphics\.css/);
  assert.match(worker, /\.\/graphics\.js/);
  assert.match(worker, /\.\/curriculum\.js/);
  assert.match(worker, /\.\/question-engine\.js/);
  assert.match(worker, /\.\/visuals\/\$\{topic\}\.svg/);
  for (const file of ["curriculum.js", "question-engine.js"]) {
    assert.ok(fs.statSync(path.join(root, file)).size > 1000);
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

test("3D view includes a rotatable six-face cube, pointer tilt, and reduced-motion safeguards", () => {
  const app = read("app.js");
  const css = read("styles.css");
  const cube = app.match(/class="cube-face /g) || [];
  assert.equal(cube.length, 6);
  assert.match(app, /function initCubeScene\(\)/);
  assert.match(app, /pointermove/);
  assert.match(app, /prefers-reduced-motion: reduce/);
  assert.match(app, /viewRoot\.classList\.add\("page-depth-enter"\)/);
  assert.match(css, /\.view-root \{/);
  assert.match(css, /perspective: 1500px/);
  assert.match(css, /perspective: 760px/);
  assert.match(css, /transform-style: preserve-3d/);
  assert.match(css, /@keyframes cube-turn/);
});

test("procedural math atmosphere is local, theme-aware, interactive, and respects reduced motion", () => {
  const graphics = read("graphics.js");
  const css = read("graphics.css");
  assert.match(graphics, /createElement\("canvas"\)/);
  assert.match(graphics, /prefers-reduced-motion/);
  assert.match(graphics, /ResizeObserver/);
  assert.match(graphics, /MutationObserver/);
  assert.match(graphics, /addRipple/);
  assert.match(graphics, /initScrollReveal/);
  assert.match(graphics, /IntersectionObserver/);
  assert.match(graphics, /data-reveal-ready/);
  assert.match(graphics, /madar\.atmosphere\.paused\.v1/);
  assert.match(graphics, /visibilitychange/);
  assert.doesNotMatch(graphics, /fetch\(|XMLHttpRequest/);
  assert.match(css, /\.math-atmosphere/);
  assert.match(css, /\.atmosphere-paused/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /html\[data-visual-theme="jade"\]/);
  assert.match(css, /backdrop-filter: blur\(7px\) saturate\(130%\)/);
  assert.match(css, /@keyframes page-depth-arrive-crisp/);
  assert.match(css, /\.hero-card \{[\s\S]*?transform: none !important/);
  assert.match(css, /\.hero-card \.hero-copy,[\s\S]*?filter: none !important/);
  assert.match(css, /\.app-shell \* \{[\s\S]*?backdrop-filter: none !important/);
  assert.match(css, /\.app-shell \*/);
  assert.match(css, /\.view-root\s+:is\([\s\S]*?backface-visibility: visible !important/);
  assert.match(css, /\.app-shell \.topbar,[\s\S]*?transform: none !important/);
  assert.match(
    css,
    /@media \(max-width: 680px\) \{[\s\S]*?\.app-shell \.breadcrumb[\s\S]*?font-size: 12px/,
  );
  assert.match(css, /\.app-shell \.top-actions \{[\s\S]*?flex-wrap: wrap/);
});

test("offline feature disclosure accurately distinguishes algorithmic practice from generative AI", () => {
  const app = read("app.js");
  assert.match(app, /موتور الگوریتمیِ آفلاین دارد، نه مدل زبانی مولد/);
  assert.match(app, /MadarQuestionEngine\.generate/);
  assert.doesNotMatch(read("question-engine.js"), /fetch\s*\(|XMLHttpRequest|https?:\/\//);
});
