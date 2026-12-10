const viewRoot = document.getElementById("view-root");
const crumb = document.getElementById("current-crumb");
const toast = document.getElementById("toast");
let toastTimer;
let pendingQuestionTopic = null;

const pageNames = {
  home: "نمای کلی",
  labs: "آزمایشگاه‌ها",
  teacher: "مسیر یادگیری",
  chat: "چت با ریاضی‌یار",
  questions: "کارگاه سؤال‌سازی",
  geometry: "میز رسم پویا",
  progress: "پیشرفت من",
  achievements: "نشان‌ها",
  probability: "آزمایشگاه احتمال",
};

const visualThemes = [
  {
    id: "orbit",
    name: "مدار بنفش",
    description: "آرام و خیال‌انگیز",
    accent: "#7556e8",
    deep: "#4c378f",
    secondary: "#47b99a",
    paper: "#f5f4fb",
    wash: "#eee9ff",
    ink: "#25213e",
    hero: "linear-gradient(125deg,#342766,#725bc0)",
    pattern: "radial-gradient(circle at 86% 8%,rgba(151,119,255,.16),transparent 28rem)",
  },
  {
    id: "ocean",
    name: "اقیانوس آبی",
    description: "خنک و متمرکز",
    accent: "#287fae",
    deep: "#205b80",
    secondary: "#44b8c5",
    paper: "#f0f7fa",
    wash: "#dff2f7",
    ink: "#1d3545",
    hero: "linear-gradient(125deg,#17435f,#268ab0)",
    pattern: "radial-gradient(circle at 12% 4%,rgba(67,184,197,.17),transparent 27rem)",
  },
  {
    id: "jade",
    name: "شیشهٔ سبز",
    description: "شفاف، زمردی و مشکی",
    accent: "#72ffad",
    deep: "#1b9c62",
    secondary: "#2de0b5",
    paper: "#07120e",
    wash: "#103321",
    ink: "#e5fff0",
    surface: "rgba(8, 27, 19, 0.72)",
    line: "rgba(142, 255, 192, 0.22)",
    muted: "#a6c9b3",
    hero: "linear-gradient(125deg,#030907,#0a3925 58%,#126047)",
    pattern:
      "radial-gradient(circle at 83% 12%,rgba(48,255,145,.2),transparent 28rem),radial-gradient(circle at 8% 83%,rgba(28,210,157,.12),transparent 23rem)",
    isGlass: true,
  },
  {
    id: "sunset",
    name: "غروب کهربایی",
    description: "گرم و پرانرژی",
    accent: "#bc6d31",
    deep: "#854c29",
    secondary: "#e5ae4d",
    paper: "#fbf5ee",
    wash: "#f8e8d3",
    ink: "#453225",
    hero: "linear-gradient(125deg,#7a412f,#d98148)",
    pattern: "radial-gradient(circle at 90% 6%,rgba(229,174,77,.2),transparent 27rem)",
  },
  {
    id: "rose",
    name: "رز صورتی",
    description: "نرم و دوستانه",
    accent: "#be5f83",
    deep: "#853d64",
    secondary: "#e79c93",
    paper: "#fbf3f7",
    wash: "#f7e3ed",
    ink: "#432c3a",
    hero: "linear-gradient(125deg,#6d365b,#bd6488)",
    pattern: "radial-gradient(circle at 9% 5%,rgba(231,156,147,.2),transparent 28rem)",
  },
  {
    id: "midnight",
    name: "نیمه‌شب",
    description: "تیره و چشم‌نواز",
    accent: "#a994ff",
    deep: "#7963dc",
    secondary: "#53d3bc",
    paper: "#191827",
    wash: "#302b48",
    ink: "#f3efff",
    hero: "linear-gradient(125deg,#171527,#403568)",
    pattern: "radial-gradient(circle at 85% 10%,rgba(122,99,220,.24),transparent 28rem)",
  },
  {
    id: "sand",
    name: "کاغذ و جوهر",
    description: "مینیمال و کتابی",
    accent: "#7c6951",
    deep: "#554736",
    secondary: "#b38852",
    paper: "#f7f3ea",
    wash: "#eee5d5",
    ink: "#342f28",
    hero: "linear-gradient(125deg,#514637,#847357)",
    pattern: "radial-gradient(circle at 10% 5%,rgba(179,136,82,.13),transparent 25rem)",
  },
  {
    id: "glacier",
    name: "یخچالی",
    description: "روشن و شفاف",
    accent: "#4f78b8",
    deep: "#36598f",
    secondary: "#76b9d5",
    paper: "#f3f7fc",
    wash: "#e1edfa",
    ink: "#26354b",
    hero: "linear-gradient(125deg,#304c78,#5e8fc0)",
    pattern: "radial-gradient(circle at 85% 10%,rgba(118,185,213,.2),transparent 27rem)",
  },
  {
    id: "citrus",
    name: "مرکبات",
    description: "شاد و درخشان",
    accent: "#9c841f",
    deep: "#6d5a19",
    secondary: "#e6a642",
    paper: "#fbf9ed",
    wash: "#f5efca",
    ink: "#3c371f",
    hero: "linear-gradient(125deg,#665521,#a58a28)",
    pattern: "radial-gradient(circle at 12% 4%,rgba(230,166,66,.18),transparent 27rem)",
  },
  {
    id: "berry",
    name: "تمشکی",
    description: "جسور و خلاق",
    accent: "#9b4f9d",
    deep: "#68356e",
    secondary: "#dc789d",
    paper: "#f8f2f9",
    wash: "#efe1f2",
    ink: "#3a2940",
    hero: "linear-gradient(125deg,#512d64,#9753a0)",
    pattern: "radial-gradient(circle at 87% 7%,rgba(220,120,157,.17),transparent 27rem)",
  },
  {
    id: "forest",
    name: "جنگل",
    description: "عمیق و آرام",
    accent: "#47765c",
    deep: "#31563f",
    secondary: "#a1b86b",
    paper: "#f2f6ef",
    wash: "#e3ecd9",
    ink: "#29392c",
    hero: "linear-gradient(125deg,#2b4938,#547a55)",
    pattern: "radial-gradient(circle at 8% 4%,rgba(161,184,107,.17),transparent 28rem)",
  },
  {
    id: "coral",
    name: "مرجان",
    description: "زنده و بازیگوش",
    accent: "#c85d53",
    deep: "#8e3e3e",
    secondary: "#e9a557",
    paper: "#fcf3f0",
    wash: "#f9e3db",
    ink: "#472e2c",
    hero: "linear-gradient(125deg,#793a42,#cd6556)",
    pattern: "radial-gradient(circle at 90% 5%,rgba(233,165,87,.19),transparent 27rem)",
  },
];

function applyVisualTheme(themeId, persist = false) {
  const theme = visualThemes.find((item) => item.id === themeId) || visualThemes[0];
  document.documentElement.dataset.visualTheme = theme.id;
  document.documentElement.style.setProperty("--theme-accent", theme.accent);
  document.documentElement.style.setProperty("--theme-deep", theme.deep);
  document.documentElement.style.setProperty("--theme-secondary", theme.secondary);
  document.documentElement.style.setProperty("--theme-paper", theme.paper);
  document.documentElement.style.setProperty("--theme-wash", theme.wash);
  document.documentElement.style.setProperty("--theme-ink", theme.ink);
  document.documentElement.style.setProperty(
    "--theme-surface",
    theme.surface || (theme.id === "midnight" ? "#252338" : "#ffffff"),
  );
  document.documentElement.style.setProperty(
    "--theme-line",
    theme.line || (theme.id === "midnight" ? "#45415d" : "#e9e7f1"),
  );
  document.documentElement.style.setProperty(
    "--theme-muted",
    theme.muted || (theme.id === "midnight" ? "#b8b1cd" : "#85879d"),
  );
  document.documentElement.style.setProperty("--theme-hero", theme.hero);
  document.documentElement.style.setProperty("--theme-pattern", theme.pattern);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.paper);
  const currentName = document.getElementById("current-theme-name");
  if (currentName) currentName.textContent = theme.name;
  document.querySelectorAll("[data-visual-theme-choice]").forEach((button) => {
    const selected = button.dataset.visualThemeChoice === theme.id;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  if (persist) {
    try {
      localStorage.setItem("madar.visual-theme.v1", theme.id);
    } catch (_) {
      showToast("پوسته برای این نشست فعال شد؛ ذخیره‌سازی محلی در این مرورگر در دسترس نیست.");
    }
  }
  return theme;
}

function initVisualThemePicker() {
  const dialog = document.getElementById("visual-theme-dialog");
  const grid = document.getElementById("theme-choice-grid");
  const openButton = document.getElementById("open-theme-picker");
  if (!dialog || !grid || !openButton) return;
  grid.innerHTML = visualThemes
    .map(
      (theme, index) => `
    <button class="theme-choice" type="button" data-visual-theme-choice="${theme.id}" aria-pressed="false">
      <span class="theme-preview" aria-hidden="true"><i></i><b></b><em></em><small>${faNum(index + 1)}</small></span>
      <span class="theme-choice-copy"><strong>${escapeHtml(theme.name)}</strong><small>${escapeHtml(theme.description)}</small></span>
      <span class="theme-choice-check" aria-hidden="true">✓</span>
    </button>`,
    )
    .join("");
  let savedTheme = "orbit";
  try {
    savedTheme = localStorage.getItem("madar.visual-theme.v1") || "orbit";
  } catch (_) {
    /* The default visual theme remains available without storage. */
  }
  applyVisualTheme(savedTheme);
  openButton.addEventListener("click", () => {
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    grid.querySelector('[aria-pressed="true"]')?.focus();
  });
  grid.addEventListener("click", (event) => {
    const choice = event.target.closest("[data-visual-theme-choice]");
    if (!choice) return;
    applyVisualTheme(choice.dataset.visualThemeChoice, true);
    showToast(
      `ظاهر «${visualThemes.find((item) => item.id === choice.dataset.visualThemeChoice)?.name}» فعال شد.`,
    );
  });
  dialog
    .querySelector("[data-close-theme-dialog]")
    ?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function renderLabTopicCards() {
  const progress = getStudentProgress().questionStudio.topics || {};
  const icons = {
    probability: "◉",
    "linear-equations": "＝",
    similarity: "△",
    "real-numbers": "ℝ",
    radicals: "√",
    "absolute-value": "|x|",
    identities: "x²",
    "polynomial-division": "÷",
    "linear-functions": "↗",
    systems: "⧉",
    inequalities: "≤",
    solids: "⬡",
    sets: "∩",
  };

  return MadarCurriculum.topics
    .map((topic, index) => {
      const stats = progress[topic.id] || { generated: 0, answered: 0, correct: 0 };
      const completion = Math.min(100, Math.round((stats.answered / 5) * 100));
      const status =
        stats.answered === 0
          ? "هنوز شروع نشده"
          : stats.answered >= 5
            ? "۵ پاسخ ثبت شده"
            : "در حال تمرین";
      const accuracy = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0;
      return `<article class="lab-topic-card" data-lab-topic-card data-topic-id="${topic.id}" data-topic-title="${escapeHtml(`${topic.title} ${topic.shortTitle} ${topic.strand} ${topic.objectives.join(" ")}`)}">
        <div class="lab-topic-card-head"><span class="lab-topic-icon" aria-hidden="true">${icons[topic.id] || "✦"}</span><span class="lab-topic-index">مبحث ${faNum(index + 1)}</span></div>
        <span class="lab-topic-strand">${escapeHtml(topic.strand)}</span>
        <h3>${escapeHtml(topic.title)}</h3>
        <p class="lab-topic-objective">${escapeHtml(topic.objectives[0])}</p>
        <div class="lab-topic-progress-label"><span>${status}</span><b>${faNum(stats.answered)} پاسخ</b></div>
        <div class="lab-topic-progress" role="progressbar" aria-label="پیشرفت ${escapeHtml(topic.shortTitle)}" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${Math.min(5, stats.answered)}"><i style="width:${completion}%"></i></div>
        <div class="lab-topic-meta"><span>${faNum(stats.generated)} سؤال ساخته‌شده</span><span>${stats.answered ? `${faNum(accuracy)}٪ درستی` : "شروع سریع و آفلاین"}</span></div>
        <button class="lab-topic-start" type="button" data-lab-topic="${topic.id}">تمرین این مبحث <span aria-hidden="true">←</span></button>
      </article>`;
    })
    .join("");
}

function renderLabStrandOptions() {
  return [...new Set(MadarCurriculum.topics.map((topic) => topic.strand))]
    .map((strand) => `<option value="${escapeHtml(strand)}">${escapeHtml(strand)}</option>`)
    .join("");
}

const pageTemplates = {
  labs: () => `
    <section class="generic-view labs-view">
      <header class="generic-head labs-hero"><p class="eyebrow">نقشهٔ کاوش تو · پایهٔ نهم</p><h1>هر مبحث، یک مسیر برای کشف</h1><p>از میان همهٔ مباحث برنامهٔ درسی انتخاب کن؛ تمرین‌ها با سطح تو سازگار می‌شوند و پیشرفت هر مبحث روی همین دستگاه می‌ماند.</p><div class="labs-summary"><span><b>${faNum(MadarCurriculum.topics.length)}</b> مبحث در نقشه</span><span><b>${faNum(Object.keys(getStudentProgress().questionStudio.topics || {}).length)}</b> مبحث تمرین‌شده</span><span><b>آفلاین</b> و ذخیرهٔ محلی</span></div></header>
      <div class="labs-feature-grid" aria-label="آزمایشگاه‌های تعاملی آماده">
        <button class="labs-feature-card labs-feature-prob" type="button" data-view-link="probability"><span class="labs-feature-art" aria-hidden="true">½</span><span class="labs-feature-copy"><small>آزمایشگاه تعاملی</small><strong>احتمال؛ حدس در برابر آزمایش</strong><span>سکه و تاس را اجرا کن و نتیجه را با پیش‌بینی مقایسه کن.</span></span><span class="labs-feature-arrow" aria-hidden="true">←</span></button>
        <button class="labs-feature-card labs-feature-geo" type="button" data-view-link="geometry"><span class="labs-feature-art" aria-hidden="true">△</span><span class="labs-feature-copy"><small>ابزار رسم پویا</small><strong>هندسه؛ شکل بساز و اندازه بگیر</strong><span>نقطه‌ها را جابه‌جا کن، مختصات و اندازه‌ها را ببین.</span></span><span class="labs-feature-arrow" aria-hidden="true">←</span></button>
      </div>
      <div class="labs-directory-head"><div><span class="section-kicker">فهرست کامل</span><h2>موضوع بعدی‌ات را انتخاب کن</h2></div><span class="labs-results-count" id="labs-results-count">${faNum(MadarCurriculum.topics.length)} مبحث</span></div>
      <div class="labs-toolbar"><label class="labs-search"><span aria-hidden="true">⌕</span><span class="visually-hidden">جست‌وجو در مباحث</span><input id="labs-search" type="search" placeholder="جست‌وجوی مبحث یا مهارت…" autocomplete="off"></label><label class="labs-strand-filter"><span class="visually-hidden">فیلتر بر اساس شاخه</span><select id="labs-strand-filter"><option value="all">همهٔ شاخه‌ها</option>${renderLabStrandOptions()}</select></label></div>
      <div class="labs-topic-grid" id="labs-topic-grid">${renderLabTopicCards()}</div>
      <p class="labs-empty" id="labs-empty" hidden>مبحثی با این جست‌وجو پیدا نشد؛ عبارت یا شاخهٔ دیگری را امتحان کن.</p>
      <p class="labs-footnote"><span aria-hidden="true">✦</span> انتخاب مبحث، تمرین وارسی‌شدهٔ همان موضوع را باز می‌کند؛ برای احتمال و هندسه، ابزارهای تعاملی هم در دسترس‌اند.</p>
    </section>`,
  probability: () => `
    <section class="generic-view probability-view">
      <header class="prob-hero">
        <div class="prob-hero-content">
          <button class="back-link" data-view-link="labs">← بازگشت به آزمایشگاه‌ها</button>
          <div class="prob-label"><span>◉</span> آزمایشگاه زنده · مجموعه و احتمال</div>
          <h1>احتمال؛ از حدس تا <em>آزمایش</em></h1>
          <p>اول پیش‌بینی کن، بعد آزمایش را اجرا کن و ببین نتیجه چقدر به انتظارمان نزدیک است.</p>
          <div class="prob-hero-tags"><span>پایهٔ نهم</span><span>آزمایش تعاملی</span><span>پیشرفت ذخیره‌شونده</span></div>
        </div>
        <div class="prob-hero-art" aria-hidden="true"><div class="prob-orbit"></div><div class="prob-orbit second"></div><div class="prob-big-coin">½</div><span class="prob-star star-a">✦</span><span class="prob-star star-b">✧</span><span class="prob-formula">P(A) = n(A) / n(S)</span></div>
      </header>

      <div class="prob-overview">
        <article class="prob-stat"><span class="prob-stat-icon violet">↻</span><div><small>آزمایش‌های انجام‌شده</small><strong id="prob-exp-count">۰</strong></div><span class="prob-stat-side">روی این دستگاه</span></article>
        <article class="prob-stat"><span class="prob-stat-icon mint">▦</span><div><small>تعداد پرتاب‌ها و تاس‌ها</small><strong id="prob-trial-count">۰</strong></div><span class="prob-stat-side">مجموع دفعات</span></article>
        <article class="prob-stat"><span class="prob-stat-icon amber">✦</span><div><small>پاسخ‌های درست</small><strong id="prob-correct-count">۰ <i>/ ۰</i></strong></div><span class="prob-stat-side">تمرین‌های کوتاه</span></article>
        <article class="prob-stat"><span class="prob-stat-icon rose">◎</span><div><small>پیشرفت این آزمایشگاه</small><strong id="prob-progress-percent">۰٪</strong></div><div class="prob-stat-mini"><i id="prob-progress-fill"></i></div></article>
      </div>

      <div class="prob-main-grid">
        <section class="prob-panel sim-panel">
          <div class="prob-section-head"><div><span class="section-kicker">کاوشگر احتمال</span><h2>بساز، اجرا کن، مقایسه کن</h2></div><span class="live-experiment"><i></i> آمادهٔ آزمایش</span></div>
          <div class="sim-layout">
            <div class="sim-controls">
              <label class="control-label" for="prob-experiment">۱. وسیلهٔ آزمایش</label>
              <select id="prob-experiment" class="prob-select"><option value="coin">سکهٔ سالم</option><option value="die">تاس سالم</option></select>
              <label class="control-label" for="prob-event">۲. رویدادی که بررسی می‌کنیم</label>
              <select id="prob-event" class="prob-select"></select>
              <label class="control-label" for="prob-trials">۳. چند بار آزمایش کنیم؟</label>
              <select id="prob-trials" class="prob-select"><option value="10">۱۰ بار · شروع آرام</option><option value="50">۵۰ بار</option><option value="100" selected>۱۰۰ بار</option><option value="500">۵۰۰ بار</option><option value="1000">۱٬۰۰۰ بار</option><option value="5000">۵٬۰۰۰ بار</option></select>
              <div class="theory-box"><span class="theory-label">پیش‌بینی نظری</span><div><strong id="prob-theory-fraction">۱/۲</strong><span id="prob-theory-percent">۵۰٪</span></div><p id="prob-theory-reason">تعداد حالت‌های مطلوب تقسیم بر تعداد همهٔ حالت‌های ممکن.</p></div>
              <div class="sim-buttons"><button class="run-button" id="run-prob-sim">اجرای آزمایش <span>↗</span></button><button class="reset-button" id="reset-prob-sim" title="پاک کردن نتایج">↺</button></div>
            </div>
            <div class="sim-display">
              <div class="sim-display-top"><div><span class="section-kicker">نتیجهٔ مشاهده‌شده</span><strong id="sim-event-title">وقتی سکه می‌افتد...</strong></div><span class="sample-count" id="sim-sample-size">هنوز آزمایشی اجرا نشده</span></div>
              <div class="result-pills" id="result-pills"><span class="result-pill success">رخداد مطلوب <b id="sim-success-count">۰</b></span><span class="result-pill neutral">سایر رخدادها <b id="sim-failure-count">۰</b></span></div>
              <div class="comparison-box">
                <div class="comparison-title"><strong>احتمال نظری و تجربی</strong><small>هرچه آزمایش بیشتر، تصویر روشن‌تر</small></div>
                <div class="compare-row"><span>نظری</span><div class="compare-track"><i id="theory-bar"></i></div><b id="theory-label">۵۰٪</b></div>
                <div class="compare-row"><span>تجربی</span><div class="compare-track experimental"><i id="observed-bar"></i></div><b id="observed-label">—</b></div>
                <div class="scale-labels"><span>۰٪</span><span>۲۵٪</span><span>۵۰٪</span><span>۷۵٪</span><span>۱۰۰٪</span></div>
              </div>
              <div class="recent-row"><div><span class="section-kicker">آخرین نتیجه‌ها</span><small>هر کاشی، یک بار آزمایش</small></div><div class="recent-outcomes" id="recent-outcomes"><span class="outcome-empty">بعد از اجرا اینجا می‌آیند</span></div></div>
              <p class="sim-insight" id="sim-insight"><span>✧</span> پیش از اجرا، حدس بزن نتیجهٔ واقعی به پیش‌بینی نزدیک می‌شود یا نه.</p>
            </div>
          </div>
        </section>

        <aside class="prob-side-column">
          <section class="prob-panel concept-panel"><div class="prob-section-head"><div><span class="section-kicker">ایدهٔ اصلی</span><h2>دو جور احتمال</h2></div><span class="concept-glyph">½</span></div><div class="concept-card theoretical"><span class="concept-dot"></span><div><strong>احتمال نظری</strong><p>آنچه با شمردن حالت‌ها پیش‌بینی می‌کنیم.</p></div><b>مطلوب ÷ کل</b></div><div class="concept-card experimental"><span class="concept-dot"></span><div><strong>احتمال تجربی</strong><p>آنچه واقعاً در آزمایش مشاهده می‌کنیم.</p></div><b>رخداد ÷ اجرا</b></div><div class="concept-note"><span>?</span><p>در تعداد کم آزمایش، شانس می‌تواند نتیجه را از پیش‌بینی دور کند. با تکرار بیشتر، نسبت تجربی معمولاً تصویر پایدارتری می‌دهد.</p></div></section>
          <section class="prob-panel tutor-tip-panel"><div class="mini-avatar"><span class="mini-face">●ᴗ●</span><i>✦</i></div><div><span class="section-kicker">نکته از رها</span><p id="prob-tutor-tip">قبل از اجرا، یک پیش‌بینی بنویس. بعد از آزمایش مقایسه‌اش کن؛ تفاوت این دو بخش مهم یادگیری است.</p></div><button id="show-prob-hint" class="hint-button">راهنمایی <span>↓</span></button><div class="hint-content" id="prob-hint-content" hidden>اگر فقط ۱۰ بار سکه بیندازیم، ممکن است شیر دقیقاً ۵ بار نیاید. این به معنی خراب‌بودن سکه نیست؛ نمونهٔ کوچک نوسان بیشتری دارد.</div></section>
        </aside>
      </div>

      <div class="prob-lower-grid">
        <section class="prob-panel quiz-panel"><div class="prob-section-head"><div><span class="section-kicker">تمرین کوتاه</span><h2>سؤال‌ساز احتمال</h2></div><span class="validated-tag">✓ سؤال‌های وارسی‌شده</span></div><div class="quiz-body"><div class="quiz-count"><span id="quiz-question-number">تمرین ۱</span><span class="difficulty-pill">مناسب پایهٔ نهم</span></div><h3 id="quiz-question">در پرتاب یک تاس سالم، احتمال آمدن عدد زوج چقدر است؟</h3><p class="quiz-subtitle" id="quiz-context">اول تعداد حالت‌های مطلوب و کل حالت‌ها را در نظر بگیر.</p><div class="quiz-options" id="quiz-options"></div><div class="quiz-feedback" id="quiz-feedback" aria-live="polite"></div><div class="quiz-actions"><button class="text-link" id="new-prob-question">سؤال تازه <span>↻</span></button><button class="check-answer-button" id="check-prob-answer" disabled>بررسی پاسخ</button></div></div></section>
        <section class="prob-panel journey-panel"><div class="prob-section-head"><div><span class="section-kicker">مسیر یادگیری</span><h2>سه گام برای کشف</h2></div><span class="journey-progress" id="journey-progress-label">۰ از ۳</span></div><div class="journey-steps"><div class="journey-step done"><span>۱</span><div><strong>پیش‌بینی کن</strong><small>فکر کن قبل از دیدن نتیجه</small></div><i>✓</i></div><div class="journey-step" id="journey-sim"><span>۲</span><div><strong>آزمایش را اجرا کن</strong><small>نتیجه‌ها را مشاهده و ثبت کن</small></div><i>◌</i></div><div class="journey-step" id="journey-quiz"><span>۳</span><div><strong>فهمت را بسنج</strong><small>یک سؤال را با دقت حل کن</small></div><i>◌</i></div></div><div class="journey-foot"><span class="journey-bar"><i id="journey-bar-fill"></i></span><small id="journey-message">برای شروع، آزمایش را اجرا کن.</small></div></section>
      </div>
      <footer class="prob-footer"><span>این آزمایش با شبیه‌سازی رایانه‌ای انجام می‌شود.</span><span>پیشرفت این بخش روی همین دستگاه ذخیره می‌شود · <button data-action="clear-prob-progress">پاک‌کردن پیشرفت</button></span></footer>
    </section>`,
  chat: () => `
    <section class="generic-view riaziyar-chat-view" aria-labelledby="riaziyar-chat-title">
      <aside class="riaziyar-sidebar" id="riaziyar-sidebar" aria-label="تاریخچهٔ گفت‌وگوها">
        <div class="riaziyar-sidebar-top">
          <button type="button" class="riaziyar-new-chat" id="tutor-new-chat"><span>+</span> گفت‌وگوی جدید</button>
          <div class="riaziyar-mode-switch" role="tablist" aria-label="حالت گفت‌وگو">
            <button type="button" role="tab" id="tutor-mode-offline" data-tutor-mode="offline" aria-selected="true">آفلاین</button>
            <button type="button" role="tab" id="tutor-mode-online" data-tutor-mode="online" aria-selected="false">آنلاین</button>
          </div>
        </div>
        <div class="riaziyar-chat-list" id="tutor-chat-list" role="list"></div>
        <div class="riaziyar-sidebar-foot">
          <small id="tutor-llm-notice">در حالت آنلاین، پیام و حداکثر ۸ پیام اخیر ارسال می‌شوند. نام و کارنامه‌ات ارسال نمی‌شوند.</small>
        </div>
      </aside>
      <div class="riaziyar-main">
        <header class="riaziyar-chat-heading">
          <div class="riaziyar-chat-brand">
            <button type="button" class="riaziyar-sidebar-toggle" id="tutor-sidebar-toggle" aria-label="نمایش یا پنهان‌کردن گفت‌وگوها">☰</button>
            <span class="riaziyar-chat-mark" aria-hidden="true">✦</span>
            <div><span class="section-kicker">همراه یادگیری ریاضی</span><h1 id="riaziyar-chat-title">ریاضی‌یار</h1></div>
          </div>
          <div class="riaziyar-heading-actions">
            <span class="tutor-engine-badge" id="tutor-engine-status"><i></i><span id="tutor-engine-status-text">ریاضی‌یار آفلاین آماده است</span></span>
            <button type="button" class="riaziyar-share-btn" id="tutor-new-chat-top" title="ساخت گفت‌وگوی جدید">+ چت جدید</button>
            <button type="button" class="riaziyar-share-btn" id="tutor-share-chat" title="کپی لینک اشتراک‌گذاری این گفت‌وگو">اشتراک‌گذاری</button>
          </div>
        </header>
        <div class="riaziyar-shared-banner" id="tutor-shared-banner" hidden>
          <span>در حال مشاهدهٔ گفت‌وگوی اشتراک‌گذاری‌شده (فقط‌خواندنی)</span>
          <button type="button" id="tutor-exit-shared">شروع گفت‌وگوی خودت</button>
        </div>
        <div class="riaziyar-chat-stage">
          <div id="tutor-chat-log" class="tutor-chat-log riaziyar-chat-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="گفت‌وگو با ریاضی‌یار"></div>
          <div class="riaziyar-chat-welcome" aria-hidden="true"><span>✦</span><strong>امروز چه چیزی را یاد بگیریم؟</strong><small>هر سؤالی دربارهٔ ریاضی نهم داری، از ریاضی‌یار بپرس.</small></div>
        </div>
        <div class="riaziyar-chat-compose">
          <div class="tutor-prompt-row riaziyar-prompt-row" aria-label="پرسش‌های پیشنهادی">
            <button type="button" data-tutor-prompt="تشابه دو مثلث را ساده توضیح بده">تشابه مثلث‌ها</button>
            <button type="button" data-tutor-prompt="برای حل یک معادله راهنمایی‌ام کن">راهنمایی معادله</button>
            <button type="button" data-tutor-prompt="یک تمرین احتمال برایم بساز">تمرین احتمال</button>
          </div>
          <input id="tutor-llm-optin" type="checkbox" class="visually-hidden">
          <div class="riaziyar-file-chip" id="tutor-file-chip" hidden>
            <span id="tutor-file-name"></span>
            <button type="button" id="tutor-file-clear" aria-label="حذف فایل پیوست">✕</button>
          </div>
          <form id="tutor-chat-form" class="tutor-chat-form riaziyar-chat-form">
            <input type="file" id="tutor-file-input" class="visually-hidden" accept=".txt,.md,.csv,.json,.js,.py,.html,.css">
            <button type="button" class="riaziyar-attach-btn" id="tutor-attach-btn" aria-label="پیوست فایل متنی" title="پیوست فایل متنی (.txt, .md, .csv, .json)">📎</button>
            <label class="visually-hidden" for="tutor-chat-input">پیامت را برای ریاضی‌یار بنویس</label>
            <textarea id="tutor-chat-input" rows="1" maxlength="300" placeholder="از ریاضی‌یار بپرس…" required></textarea>
            <button type="submit" class="tutor-chat-send" aria-label="فرستادن پیام"><span aria-hidden="true">↑</span></button>
          </form>
          <p class="tutor-chat-privacy riaziyar-chat-privacy">گفت‌وگوی آفلاین و آنلاین کاملاً جدا ذخیره می‌شوند · Enter برای ارسال</p>
        </div>
      </div>
    </section>`,
  teacher: () => `
    <section class="generic-view teacher-view">
      <header class="teacher-hero">
        <div class="teacher-hero-copy"><span class="teacher-mode"><i></i> مسیرساز تطبیقی · آفلاین</span><h1>راهنمای تمرینت اینجاست</h1><p id="teacher-hero-message">با چند پرسش کوتاه، نقطهٔ شروع مناسب خودت را پیدا می‌کنیم.</p><div class="teacher-hero-foot"><span class="teacher-learner-chip"><b id="teacher-profile-avatar">آ</b><span id="teacher-profile-name">دانش‌آموز</span></span><span class="teacher-privacy">دادهٔ پروفایل محلی است؛ چت آنلاین اختیاری است</span><button type="button" class="button button-light" data-view-link="chat">گفت‌وگو با ریاضی‌یار ←</button></div><div class="teacher-avatar-message"><button id="teacher-avatar-speak" type="button" aria-label="پخش پیام آواتار با صدای فارسی محلی">🔊</button><button id="teacher-avatar-stop" type="button" aria-label="توقف صدا" hidden>■</button><p id="teacher-avatar-caption" aria-live="polite">سلام! با چند پرسش کوتاه، مسیر مناسب خودت را پیدا می‌کنیم.</p></div></div>
        <div class="teacher-avatar-art" aria-hidden="true"><div class="teacher-glow"></div><div class="teacher-avatar-head"><span class="teacher-hair"></span><i></i><i></i><b></b></div><div class="teacher-avatar-body"><span>✦</span></div><span class="teacher-spark t-spark-one">✧</span><span class="teacher-spark t-spark-two">✦</span><span class="teacher-chat-bubble">از کجا شروع کنیم؟</span></div>
      </header>
      <div class="teacher-top-grid">
        <section class="teacher-panel diagnostic-panel"><div class="teacher-section-head"><div><span class="section-kicker">مرحلهٔ اول · تشخیص آغازین</span><h2>سه پرسش کوتاه</h2></div><span id="diagnostic-status" class="diagnostic-status">آماده</span></div><p class="teacher-intro">این یک آزمون کوچک برای انتخاب مسیر بهتر است، نه نمره‌دهی. هر پرسش روی یک مهارت متفاوت تمرکز دارد.</p><div id="diagnostic-question-list" class="diagnostic-question-list"></div><div class="diagnostic-footer"><p id="diagnostic-feedback" aria-live="polite">یک گزینه برای هر پرسش انتخاب کن.</p><div><button id="retake-diagnostic" class="retake-button" hidden>شروع دوباره</button><button id="submit-diagnostic" class="submit-diagnostic">بررسی و ساخت مسیر <span>←</span></button></div></div></section>
        <aside class="teacher-panel recommendation-panel"><div class="teacher-section-head"><div><span class="section-kicker">مسیر بعدی تو</span><h2>پیشنهاد رها</h2></div><span class="path-spark">✦</span></div><div id="teacher-recommendation"></div><div class="teacher-disclosure"><span>ⓘ</span> پیشنهاد مسیر با قواعد آموزشی ساخته می‌شود؛ گفت‌وگوی LLM جداگانه، با انتخاب تو و فقط پس از پیکربندی اتصال امن فعال است.</div></aside>
      </div>
      <section class="teacher-panel teacher-how"><div class="teacher-section-head"><div><span class="section-kicker">چطور شخصی‌سازی می‌شود؟</span><h2>هر قدم از روی شواهد تو</h2></div><span class="feature-badge">نسخهٔ محلی</span></div><div class="teacher-logic-grid"><div><b>۱</b><strong>پاسخ‌ها</strong><small>تشخیص مفهوم‌هایی که نیاز به مرور دارند</small></div><div><b>۲</b><strong>پیشرفت</strong><small>استفاده از آزمایش‌ها و تمرین‌های قبلی همین پروفایل</small></div><div><b>۳</b><strong>پیشنهاد</strong><small>انتخاب مرور، تمرین یا چالش بعدی</small></div></div></section>
    </section>`,
  questions: () => `
    <section class="generic-view question-studio-view">
      <header class="generic-head question-studio-hero"><p class="eyebrow">کارگاه تمرین · موتور آفلاین وارسی‌شده</p><h1>هر بار، یک سؤال تازه</h1><p>موضوع و سطح را انتخاب کن. سؤال‌ها از الگوهای ریاضی ساخته و پاسخشان پیش از نمایش بررسی می‌شود.</p><span class="question-studio-spark">✦</span></header>
      <section class="topic-atlas" aria-labelledby="topic-atlas-title">
        <div class="topic-atlas-heading"><div><span class="section-kicker">اطلس دیداری</span><h2 id="topic-atlas-title">برای کشف کدام مبحث آماده‌ای؟</h2><p>هر کارت یک تصویر و مسیر تمرین ویژهٔ همان مبحث دارد.</p></div><span class="topic-atlas-count">${faNum(MadarQuestionEngine.topics.length)} مبحث</span></div>
        <div class="topic-atlas-grid" id="qs-topic-atlas">
          ${MadarQuestionEngine.topics.map((topic) => `<button type="button" class="topic-visual-card" data-atlas-topic="${topic.id}" aria-pressed="false"><span class="topic-visual-image"><img src="./visuals/${topic.id}.svg" alt="" loading="lazy" decoding="async"><span class="topic-visual-number">${faNum(MadarQuestionEngine.topics.indexOf(topic) + 1)}</span></span><span class="topic-visual-copy"><strong>${escapeHtml(topic.shortTitle)}</strong><small>${escapeHtml(topic.strand)}</small></span><span class="topic-visual-arrow" aria-hidden="true">←</span></button>`).join("")}
        </div>
      </section>
      <div class="question-studio-grid">
        <aside class="question-builder-panel">
          <div class="builder-title"><span class="builder-icon">✧</span><div><small>سازندهٔ تمرین</small><strong>مسیر سؤال را تنظیم کن</strong></div></div>
          <label class="builder-label" for="qs-topic">موضوع</label><select id="qs-topic" class="prob-select"><option value="auto">پیشنهاد هوشمند برای من</option>${MadarQuestionEngine.topics.map((topic) => `<option value="${topic.id}">${topic.title}</option>`).join("")}</select>
          <label class="builder-label" for="qs-difficulty">دشواری</label><select id="qs-difficulty" class="prob-select"><option value="adaptive">متناسب با پیشرفتم</option><option value="easy">آسان</option><option value="standard" selected>معمولی</option><option value="challenge">چالشی</option></select>
          <div class="adaptive-box"><span>◎</span><p id="qs-adaptive-message">پیشنهاد فعلی بر اساس پایهٔ نهم است؛ با پاسخ‌ها دقیق‌تر می‌شود.</p></div>
          <button id="qs-generate" class="generate-button">ساخت سؤال تازه <span>✦</span></button>
          <div class="builder-guarantee"><span>✓</span><span>پاسخ این سؤال با محاسبهٔ قطعی وارسی می‌شود؛ به اینترنت یا API پولی نیاز نیست.</span></div>
        </aside>
        <section class="question-workspace">
          <div class="question-workspace-head"><div><span class="section-kicker">تمرین فعلی</span><strong id="qs-question-number">سؤال ۱</strong></div><div class="question-tags"><span id="qs-topic-tag">احتمال</span><span id="qs-difficulty-tag">معمولی</span></div></div>
          <div id="qs-question-content" class="question-content"></div>
          <div class="question-interaction">
            <div id="qs-options" class="generated-options"></div>
            <p id="qs-feedback" class="generated-feedback" aria-live="polite"></p>
            <div id="qs-solution" class="generated-solution" hidden></div>
            <div class="question-controls"><button id="qs-hint-button" class="question-hint-button">راهنمایی مرحله‌ای <span>↓</span></button><button id="qs-check-button" class="question-check-button" disabled>بررسی پاسخ</button><button id="qs-next-button" class="question-next-button" hidden>سؤال بعدی ↻</button></div>
          </div>
        </section>
        <aside class="question-stats-panel"><div class="teacher-section-head"><div><span class="section-kicker">پیشرفت این پروفایل</span><h2>تمرین‌های تو</h2></div><span class="question-stat-spark">✦</span></div><div class="question-stat-list"><div><span class="question-stat-icon violet">▤</span><span><small>سؤال‌های ساخته‌شده</small><strong id="qs-stat-generated">۰</strong></span></div><div><span class="question-stat-icon mint">✓</span><span><small>پاسخ داده‌شده</small><strong id="qs-stat-answered">۰</strong></span></div><div><span class="question-stat-icon amber">✧</span><span><small>پاسخ درست</small><strong id="qs-stat-correct">۰</strong></span></div></div><div class="question-stats-note" id="qs-performance-note">با هر پاسخ، سطح پیشنهادی دقیق‌تر می‌شود.</div><div class="question-topics-mini" id="qs-topics-mini"><small>موضوع‌های قابل‌تمرین در این نسخه</small></div></aside>
      </div>
      <p class="question-engine-note"><span>ⓘ</span> این نسخه موتور الگوریتمیِ آفلاین دارد، نه مدل زبانی مولد؛ تنوع سؤال‌ها کنترل‌شده است تا جواب ریاضی قابل‌وارسی بماند.</p>
    </section>`,
  geometry: () => `
    <section class="generic-view ggb-suite" aria-label="آزمایشگاه هندسه و نمودار جئوجبرا">
      <div class="ggb-suite-main">
        <nav class="ggb-suite-rail" aria-label="بخش‌های جئوجبرا">
          <button type="button" class="ggb-rail-btn active" data-ggb-tab="algebra"><span>🧮</span><small>جبر</small></button>
          <button type="button" class="ggb-rail-btn" data-ggb-tab="tools"><span>📐</span><small>ابزارها</small></button>
          <button type="button" class="ggb-rail-btn" data-ggb-tab="table"><span>▤</span><small>جدول</small></button>
          <button type="button" class="ggb-rail-btn" data-ggb-tab="ai"><span>✦</span><small>ریاضی‌یار</small></button>
          <button type="button" class="ggb-rail-btn ggb-kbd-toggle" id="geo-kbd-toggle" title="صفحه‌کلید ریاضی"><span>⌨</span><small>کیبورد</small></button>
        </nav>
        <aside class="ggb-suite-panel" id="ggb-suite-panel">
          <div class="ggb-tab-pane active" data-ggb-pane="algebra">
            <form id="geo-algebra-form" class="ggb-input-bar">
              <span class="ggb-plus">+</span>
              <input id="geo-algebra-input" type="text" dir="ltr" placeholder="y = x^2 - 2  |  A = (2,3)  |  a = 1">
              <button type="submit" aria-label="ثبت">↵</button>
            </form>
            <div class="ggb-algebra-head">
              <span>جبر (Algebra)</span>
              <button type="button" id="geo-clear-all">پاک‌کردن همه</button>
            </div>
            <div id="geo-algebra-list" class="ggb-algebra-list"></div>
          </div>
          <div class="ggb-tab-pane" data-ggb-pane="tools" hidden>
            <div class="ggb-tools-grid">
              <button class="geo-tool active" data-geo-tool="select">↖<span>حرکت</span></button>
              <button class="geo-tool" data-geo-tool="point">•<span>نقطه</span></button>
              <button class="geo-tool" data-geo-tool="midpoint">◫<span>میانی</span></button>
              <button class="geo-tool" data-geo-tool="segment">╱<span>پاره‌خط</span></button>
              <button class="geo-tool" data-geo-tool="line">↔<span>خط راست</span></button>
              <button class="geo-tool" data-geo-tool="ray">→<span>نیم‌خط</span></button>
              <button class="geo-tool" data-geo-tool="vector">↗<span>بردار</span></button>
              <button class="geo-tool" data-geo-tool="perpendicular">⊥<span>خط عمود</span></button>
              <button class="geo-tool" data-geo-tool="parallel">∥<span>خط موازی</span></button>
              <button class="geo-tool" data-geo-tool="bisector">⌖<span>عمودمنصف</span></button>
              <button class="geo-tool" data-geo-tool="circle">◯<span>دایره</span></button>
              <button class="geo-tool" data-geo-tool="semicircle">◠<span>نیم‌دایره</span></button>
              <button class="geo-tool" data-geo-tool="triangle">△<span>مثلث</span></button>
              <button class="geo-tool" data-geo-tool="polygon">⬠<span>چندضلعی</span></button>
              <button class="geo-tool" data-geo-tool="square">□<span>مربع</span></button>
              <button class="geo-tool" data-geo-tool="angle">∠<span>زاویه</span></button>
              <button class="geo-tool" data-geo-tool="distance">📏<span>فاصله</span></button>
              <button class="geo-tool" data-geo-tool="reflect">⇄<span>قرینه</span></button>
            </div>
          </div>
          <div class="ggb-tab-pane" data-ggb-pane="table" hidden>
            <div class="ggb-algebra-head"><span>جدول مقادیر (Table)</span></div>
            <div id="geo-table-list" class="ggb-table-list"></div>
          </div>
          <div class="ggb-tab-pane" data-ggb-pane="ai" hidden>
            <div class="ggb-algebra-head"><span>دستیار هوشمند هندسه</span></div>
            <div id="geo-ai-log" class="ggb-ai-log">
              <p class="ggb-alg-empty">از ریاضی‌یار بخواه روی صفحه برایت شکل یا نمودار بکشد و توضیح دهد (مثلاً: «یک سهمی بکش» یا «مثلث قائم‌الزاویه بساز»).</p>
            </div>
            <form id="geo-ai-form" class="ggb-input-bar ggb-ai-form">
              <input id="geo-ai-input" type="text" placeholder="از ریاضی‌یار بپرس…">
              <button type="submit" aria-label="ارسال">↑</button>
            </form>
          </div>
        </aside>
        <section class="ggb-suite-canvas">
          <div class="ggb-float-top">
            <button id="geo-undo" title="واگرد" aria-label="واگرد">↶</button>
            <button id="geo-reset" title="بازگرداندن">⟳</button>
            <span id="geo-tool-hint" class="ggb-float-hint">صفحه را بکش یا در بخش جبر معادله بنویس.</span>
          </div>
          <div class="ggb-float-right">
            <button id="geo-home-view" type="button" title="بازگشت به مرکز">⌂</button>
            <button id="geo-zoom-in" type="button" title="بزرگنمایی">+</button>
            <button id="geo-zoom-out" type="button" title="کوچک‌نمایی">−</button>
            <button id="geo-toggle-axes" type="button" title="محورهای مختصات">⌖</button>
            <button id="geo-export-png" type="button" title="دانلود تصویر PNG">⤓</button>
          </div>
          <canvas id="ggb-canvas" class="ggb-canvas" aria-label="صفحهٔ مختصات جئوجبرا"></canvas>
        </section>
      </div>
      <div class="ggb-math-kbd" id="geo-math-kbd">
        <div class="ggb-kbd-keys" dir="ltr">
          <button type="button" data-kbd="x">x</button>
          <button type="button" data-kbd="y">y</button>
          <button type="button" data-kbd="pi">π</button>
          <button type="button" data-kbd="sqrt(">√</button>
          <button type="button" data-kbd="^2">x²</button>
          <button type="button" data-kbd="sin(">sin</button>
          <button type="button" data-kbd="cos(">cos</button>
          <button type="button" data-kbd="abs(">|x|</button>
          <button type="button" data-kbd="7">7</button>
          <button type="button" data-kbd="8">8</button>
          <button type="button" data-kbd="9">9</button>
          <button type="button" data-kbd="+">+</button>
          <button type="button" data-kbd="4">4</button>
          <button type="button" data-kbd="5">5</button>
          <button type="button" data-kbd="6">6</button>
          <button type="button" data-kbd="-">−</button>
          <button type="button" data-kbd="1">1</button>
          <button type="button" data-kbd="2">2</button>
          <button type="button" data-kbd="3">3</button>
          <button type="button" data-kbd="*">×</button>
          <button type="button" data-kbd="0">0</button>
          <button type="button" data-kbd=".">.</button>
          <button type="button" data-kbd="BACK">⌫</button>
          <button type="button" data-kbd="ENTER" class="ggb-kbd-enter">↵</button>
        </div>
      </div>
    </section>`,
  progress: () => `
    <section class="generic-view progress-view">
      <header class="progress-dashboard-hero">
        <div class="progress-dashboard-copy"><p class="eyebrow">پیشرفت تو · پروفایل محلی</p><h1>مسیر یادگیری‌ات را ببین</h1><p>آمار واقعی تمرین‌ها و آزمایش‌های همین پروفایل؛ داده‌ها روی همین دستگاه می‌مانند.</p><span class="progress-local-badge"><i></i> خصوصی و آفلاین</span></div>
        <div class="progress-score-card"><span>پوشش مسیر ۱۳ مبحث</span><strong id="overall-progress">۰٪</strong><div class="progress-score-track"><i id="progress-overall-fill"></i></div><small id="progress-score-caption">با هر پاسخ، این مسیر دقیق‌تر می‌شود.</small></div>
      </header>
      <div class="progress-kpi-grid">
        <article class="progress-kpi"><span class="progress-kpi-icon">◈</span><div><small>مبحث‌های شروع‌شده</small><strong id="progress-topic-count">۰ از ۱۳</strong></div></article>
        <article class="progress-kpi"><span class="progress-kpi-icon mint">▤</span><div><small>پاسخ‌های ثبت‌شده</small><strong id="progress-answers-total">۰</strong></div></article>
        <article class="progress-kpi"><span class="progress-kpi-icon amber">✓</span><div><small>دقت تمرین</small><strong id="progress-accuracy">—</strong></div></article>
        <article class="progress-kpi"><span class="progress-kpi-icon rose">✹</span><div><small>روزهای پیوسته</small><strong id="progress-streak">۰ روز</strong></div></article>
      </div>
      <div class="progress-insights-grid">
        <section class="progress-panel activity-panel"><div class="progress-panel-head"><div><span class="section-kicker">هفت روز اخیر</span><h2>ریتم تمرین</h2></div><span id="progress-week-total" class="progress-panel-chip">۰ فعالیت</span></div><div id="progress-week-bars" class="progress-week-bars" role="img" aria-label="نمودار فعالیت هفت روز اخیر"></div><p class="progress-caption" id="progress-week-caption">از این نسخه به بعد، روزهای تمرین‌شده ثبت می‌شوند.</p></section>
        <aside class="progress-panel next-step-panel"><div class="progress-panel-head"><div><span class="section-kicker">پیشنهاد بعدی</span><h2>یک قدم مناسب</h2></div><span class="next-step-spark">✦</span></div><div id="progress-recommendation"></div><button id="progress-recommend-button" class="progress-recommend-button" type="button" data-lab-topic="probability">رفتن به تمرین پیشنهادی <span aria-hidden="true">←</span></button></aside>
      </div>
      <section class="progress-panel progress-topics-panel"><div class="progress-panel-head"><div><span class="section-kicker">نقشهٔ مهارت‌ها</span><h2>۱۳ مبحث، یک مسیر</h2><p>درستی‌ها و پاسخ‌های هر موضوع از تاریخچهٔ همین پروفایل خوانده می‌شوند.</p></div><label class="progress-filter-label"><span class="visually-hidden">فیلتر موضوع‌ها</span><select id="progress-topic-filter"><option value="all">همهٔ مبحث‌ها</option><option value="started">شروع‌شده</option><option value="unseen">شروع‌نشده</option><option value="review">نیازمند مرور</option><option value="steady">تثبیت‌شده</option></select></label></div><div id="progress-topic-list" class="progress-topic-list"></div></section>
      <section class="progress-panel recent-activity-panel"><div class="progress-panel-head"><div><span class="section-kicker">ثبت‌های تازه</span><h2>آخرین فعالیت‌ها</h2></div><span class="progress-panel-chip">ذخیرهٔ محلی</span></div><div id="progress-recent-list" class="progress-recent-list"></div></section>
    </section>`,
  achievements: () => `
    <section class="generic-view achievements-view">
      <header class="generic-head achievements-hero"><p class="eyebrow">نشان‌های واقعی · پروفایل محلی</p><h1>هر قدم واقعی به چشم می‌آید</h1><p>نشان‌ها از پاسخ‌ها، آزمایش‌ها و استمرار همین پروفایل محاسبه می‌شوند؛ چیزی از قبل باز یا ساختگی نیست.</p><div class="achievement-summary"><strong id="achievements-earned">۰ از ۸</strong><span id="achievements-summary">هنوز نشانی گرفته نشده؛ اولین تمرینت را شروع کن.</span></div></header>
      <div id="achievement-list" class="achievement-grid" aria-live="polite"></div>
    </section>`,
};

const PROGRESS_KEY = "madar.student.v1"; // Legacy key, imported once into the first local profile.
const PROFILES_KEY = "madar.local-profiles.v1";
let selectedAvatar = "✦";
let lastProfileTrigger = null;
let currentViewName = "home";
const probabilityEvents = {
  coin: [
    {
      id: "heads",
      label: "آمدن شیر",
      favorable: [0],
      total: 2,
      numerator: 1,
      denominator: 2,
      reason: "یک حالت مطلوب از دو حالت هم‌شانس: شیر یا خط.",
    },
    {
      id: "tails",
      label: "آمدن خط",
      favorable: [1],
      total: 2,
      numerator: 1,
      denominator: 2,
      reason: "یک حالت مطلوب از دو حالت هم‌شانس: شیر یا خط.",
    },
  ],
  die: [
    {
      id: "even",
      label: "آمدن عدد زوج",
      favorable: [2, 4, 6],
      total: 6,
      numerator: 3,
      denominator: 6,
      reason: "سه عدد زوج (۲، ۴، ۶) از شش وجه تاس.",
    },
    {
      id: "greater4",
      label: "آمدن عدد بزرگ‌تر از ۴",
      favorable: [5, 6],
      total: 6,
      numerator: 2,
      denominator: 6,
      reason: "دو حالت مطلوب (۵ و ۶) از شش وجه تاس.",
    },
    {
      id: "prime",
      label: "آمدن عدد اول",
      favorable: [2, 3, 5],
      total: 6,
      numerator: 3,
      denominator: 6,
      reason: "سه عدد اول (۲، ۳، ۵) از شش وجه تاس.",
    },
    {
      id: "six",
      label: "آمدن عدد ۶",
      favorable: [6],
      total: 6,
      numerator: 1,
      denominator: 6,
      reason: "یک حالت مطلوب (۶) از شش وجه تاس.",
    },
    {
      id: "atMost2",
      label: "آمدن عدد حداکثر ۲",
      favorable: [1, 2],
      total: 6,
      numerator: 2,
      denominator: 6,
      reason: "دو حالت مطلوب (۱ و ۲) از شش وجه تاس.",
    },
    {
      id: "notOne",
      label: "نیامدن عدد ۱",
      favorable: [2, 3, 4, 5, 6],
      total: 6,
      numerator: 5,
      denominator: 6,
      reason: "پنج وجه از شش وجه، عددی غیر از ۱ دارند.",
    },
  ],
};

function defaultGeometryState() {
  return {
    points: [
      { id: "A", x: 190, y: 360 },
      { id: "B", x: 570, y: 360 },
      { id: "C", x: 380, y: 150 },
    ],
    polygons: [{ points: ["A", "B", "C"] }],
    segments: [],
    circles: [],
  };
}

const defaultStudentProgress = () => ({
  profile: { nickname: "آراد" },
  probability: {
    experiments: 0,
    trials: 0,
    answered: 0,
    correct: 0,
    simulationDone: false,
    quizDone: false,
  },
  tutor: { diagnostic: { done: false, score: null, answers: [], completedAt: null }, conversation: [] },
  geometry: defaultGeometryState(),
  questionStudio: { generated: 0, answered: 0, correct: 0, topics: {} },
  activity: [],
});

function readProfileStore() {
  try {
    const stored = JSON.parse(localStorage.getItem(PROFILES_KEY) || "null");
    if (stored && Array.isArray(stored.profiles) && stored.profiles.length) {
      const activeId = stored.profiles.some((profile) => profile.id === stored.activeId)
        ? stored.activeId
        : stored.profiles[0].id;
      return { activeId, profiles: stored.profiles };
    }
  } catch (_) {
    /* A malformed store is replaced with a safe local default. */
  }

  // Migrate progress from the original single-profile prototype without losing it.
  let legacy = null;
  try {
    legacy = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "null");
  } catch (_) {
    legacy = null;
  }
  const defaults = defaultStudentProgress();
  const nickname =
    String(legacy?.profile?.nickname || "آراد")
      .trim()
      .slice(0, 24) || "آراد";
  const id = `local-${Date.now().toString(36)}`;
  const migratedProgress = { ...defaults.probability, ...(legacy?.probability || {}) };
  const store = {
    activeId: id,
    profiles: [
      {
        id,
        name: nickname,
        avatar: nickname.slice(0, 1),
        color: "lilac",
        createdAt: Date.now(),
        progress: {
          probability: migratedProgress,
          tutor: defaults.tutor,
          geometry: defaults.geometry,
          questionStudio: defaults.questionStudio,
        },
      },
    ],
  };
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(store));
  } catch (_) {
    /* App remains usable without persistence. */
  }
  return store;
}

function writeProfileStore(store) {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(store));
  } catch (_) {
    showToast("ذخیره‌سازی محلی در این مرورگر در دسترس نیست.");
  }
}

function getActiveProfile() {
  const store = readProfileStore();
  return store.profiles.find((profile) => profile.id === store.activeId) || store.profiles[0];
}

function normalizeTutorConversation(entries) {
  if (!Array.isArray(entries)) return [];
  return entries
    .filter(
      (entry) =>
        ["user", "assistant"].includes(entry?.role) &&
        typeof entry.text === "string" &&
        Number.isFinite(entry.at) &&
        Number.isFinite(new Date(entry.at).getTime()),
    )
    .slice(-40)
    .map((entry) => ({
      role: entry.role,
      text: entry.text.slice(0, 2000),
      at: entry.at,
      ...(entry.source === "llm" ? { source: "llm" } : {}),
      ...(MadarCurriculum.get(entry.topicId) ? { topicId: entry.topicId } : {}),
      ...(entry.action?.type === "practice" && MadarCurriculum.get(entry.action.topicId)
        ? { action: { type: "practice", topicId: entry.action.topicId } }
        : {}),
    }));
}

function getStudentProgress() {
  const profile = getActiveProfile();
  const defaults = defaultStudentProgress();
  return {
    profile: { nickname: profile?.name || "دانش‌آموز" },
    probability: { ...defaults.probability, ...(profile?.progress?.probability || {}) },
    tutor: {
      ...defaults.tutor,
      ...(profile?.progress?.tutor || {}),
      diagnostic: { ...defaults.tutor.diagnostic, ...(profile?.progress?.tutor?.diagnostic || {}) },
      conversation: normalizeTutorConversation(profile?.progress?.tutor?.conversation),
    },
    geometry: profile?.progress?.geometry || defaults.geometry,
    questionStudio: {
      ...defaults.questionStudio,
      ...(profile?.progress?.questionStudio || {}),
      topics: { ...(profile?.progress?.questionStudio?.topics || {}) },
    },
    activity: Array.isArray(profile?.progress?.activity)
      ? profile.progress.activity
          .filter((item) => Number.isFinite(item?.at) && Number.isFinite(new Date(item.at).getTime()))
          .slice(-400)
      : [],
  };
}

function saveStudentProgress(progress) {
  const store = readProfileStore();
  const active = store.profiles.find((profile) => profile.id === store.activeId);
  if (active)
    active.progress = {
      ...(active.progress || {}),
      probability: { ...progress.probability },
      tutor: {
        ...progress.tutor,
        diagnostic: { ...progress.tutor.diagnostic },
        conversation: normalizeTutorConversation(progress.tutor.conversation),
      },
      geometry: progress.geometry || active.progress?.geometry || defaultGeometryState(),
      questionStudio: { ...progress.questionStudio, topics: { ...progress.questionStudio.topics } },
      activity: (progress.activity || []).slice(-400),
    };
  writeProfileStore(store);
  renderHomeProgress();
  renderActiveProfile();
  if (currentViewName === "progress") renderProgressOverview();
  if (currentViewName === "achievements") renderAchievements();
}

function recordLearningActivity(progress, entry) {
  const activity = Array.isArray(progress.activity) ? progress.activity : [];
  progress.activity = [...activity, { ...entry, at: Date.now() }].slice(-400);
}

function faNum(value, digits = 0) {
  return new Intl.NumberFormat("fa-IR", { maximumFractionDigits: digits }).format(value);
}

function probabilityPercent(numerator, denominator) {
  return `${faNum((numerator / denominator) * 100, 1)}٪`;
}

function renderHomeProgress() {
  const studentProgress = getStudentProgress();
  const probability = studentProgress.probability;
  const probabilityPercentDone =
    (probability.simulationDone ? 34 : 0) +
    (probability.quizDone ? 33 : 0) +
    (probability.correct > 0 ? 33 : 0);
  const module = document.querySelector('[data-module="probability"]');
  if (module) {
    const fill = module.querySelector(".module-progress i");
    const meta = module.querySelector(".module-meta");
    const status = module.querySelector(".module-status");
    if (fill) fill.style.width = `${probabilityPercentDone}%`;
    if (meta)
      meta.innerHTML = `${faNum(probabilityPercentDone)}٪ تکمیل <b>·</b> ${faNum(probability.experiments)} آزمایش انجام‌شده`;
    if (status) {
      status.textContent = probability.simulationDone ? "در حال یادگیری" : "آمادهٔ تجربه";
      status.className = `module-status ${probability.simulationDone ? "in-progress" : "new-status"}`;
    }
  }

  const topicRows = getProgressTopicRows(studentProgress);
  const startedTopics = topicRows.filter((topic) => topic.answered > 0).length;
  const masteredTopics = topicRows.filter((topic) => topic.state === "steady").length;
  const coveredUnits = topicRows.reduce((sum, topic) => sum + Math.min(5, topic.answered), 0);
  const totalUnits = topicRows.length * 5;
  const coursePercent = totalUnits ? Math.round((coveredUnits / totalUnits) * 100) : 0;
  const setText = (id, value) => {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  };
  setText("home-progress-rate", faNum(coursePercent));
  setText("home-progress-topics", `${faNum(startedTopics)} از ${faNum(topicRows.length)} مبحث · ${faNum(coveredUnits)} از ${faNum(totalUnits)} پاسخ معیار`);
  const homeProgressFill = document.getElementById("home-progress-fill");
  if (homeProgressFill) {
    homeProgressFill.style.width = `${coursePercent}%`;
    homeProgressFill.parentElement.setAttribute("aria-valuenow", String(coursePercent));
  }
  setText("home-mastered-count", faNum(masteredTopics));
  setText("home-started-topics", `${faNum(startedTopics)} از ${faNum(topicRows.length)} آغازشده`);
  const activityDots = [...document.querySelectorAll(".skill-dots i")];
  const filledDots = Math.round((startedTopics / Math.max(1, topicRows.length)) * activityDots.length);
  activityDots.forEach((dot, index) => dot.classList.toggle("is-active", index < filledDots));

  const days = getLearningWeekDays(studentProgress.activity);
  const weekCount = days.reduce((sum, day) => sum + day.count, 0);
  const activeDays = days.filter((day) => day.count > 0).length;
  setText("home-week-count", faNum(weekCount));
  setText(
    "home-week-detail",
    weekCount ? `${faNum(activeDays)} روز فعال در هفت روز اخیر` : "هنوز پاسخی یا آزمایشی ثبت نشده",
  );
  renderWeeklyActivityBars(document.getElementById("home-week-bars"), days);
  setText("home-week-summary", weekCount ? `${faNum(weekCount)} فعالیت ثبت‌شده` : "هنوز فعالیتی ثبت نشده");
  setText(
    "home-week-caption",
    weekCount ? `${faNum(activeDays)} روز از هفت روز گذشته فعال بودی.` : "پس از اولین پاسخ یا شبیه‌سازی، نمودار اینجا به‌روز می‌شود.",
  );

  const streak = calculateLearningStreak(studentProgress.activity);
  setText("home-streak-count", `${faNum(streak)} روز`);
  setText("home-streak-label", streak ? "پیاپی فعالیت ثبت کردی" : "هنوز زنجیره‌ای ثبت نشده");

  const recommendation = getLearningRecommendation(studentProgress);
  if (recommendation?.topic) {
    const stats = recommendation.stats;
    const recommendationName = recommendation.topic.shortTitle;
    const recommendationReason = stats.answered
      ? `${faNum(stats.answered)} پاسخ · ${faNum(Math.round((stats.correct / stats.answered) * 100))}٪ دقت`
      : "هنوز پاسخی ثبت نشده؛ با یک تمرین شروع کن.";
    setText("home-focus-topic", recommendationName);
    setText("home-focus-note", recommendationReason);
    setText("home-tutor-suggestion", `تمرین ${recommendationName}`);
    setText("home-tutor-reason", recommendationReason);
  }
}

function getProgressTopicRows(progress = getStudentProgress()) {
  return MadarCurriculum.topics.map((topic) => {
    const stored = progress.questionStudio.topics[topic.id] || {};
    const stats = {
      generated: Number(stored.generated) || 0,
      answered: Number(stored.answered) || 0,
      correct: Number(stored.correct) || 0,
    };
    if (topic.id === "probability") {
      stats.answered += progress.probability.answered;
      stats.correct += progress.probability.correct;
    }
    const accuracy = stats.answered ? stats.correct / stats.answered : null;
    const state =
      stats.answered === 0
        ? "unseen"
        : stats.answered >= 5 && accuracy >= 0.8
          ? "steady"
          : stats.answered >= 2 && accuracy < 0.6
            ? "review"
            : "started";
    return { ...topic, ...stats, accuracy, state };
  });
}

function getLearningRecommendation(progress) {
  const statsByTopic = Object.fromEntries(
    Object.entries(progress.questionStudio.topics || {}).map(([id, stats]) => [id, { ...stats }]),
  );
  if (progress.probability.answered) {
    const probabilityStats = (statsByTopic.probability ||= { generated: 0, answered: 0, correct: 0 });
    probabilityStats.generated = Math.max(probabilityStats.generated || 0, progress.probability.answered);
    probabilityStats.answered = (probabilityStats.answered || 0) + progress.probability.answered;
    probabilityStats.correct = (probabilityStats.correct || 0) + progress.probability.correct;
  }
  const id = MadarQuestionEngine.recommendTopic(statsByTopic);
  return {
    topic: MadarCurriculum.topics.find((item) => item.id === id),
    stats: statsByTopic[id] || {},
  };
}

function getLearningWeekDays(activity = []) {
  const today = new Date();
  return Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - offset));
    const count = activity.filter((item) => new Date(item.at).toDateString() === date.toDateString()).length;
    return {
      date,
      count,
      label: new Intl.DateTimeFormat("fa-IR", { weekday: "short" }).format(date),
    };
  });
}

function renderWeeklyActivityBars(bars, days) {
  if (!bars) return;
  const maxCount = Math.max(1, ...days.map((day) => day.count));
  const today = new Date().toDateString();
  bars.setAttribute(
    "aria-label",
    `فعالیت‌های هفت روز اخیر: ${days.map((day) => `${day.label} ${faNum(day.count)}`).join("، ")}`,
  );
  bars.innerHTML = days
    .map((day) => {
      const height = day.count ? Math.max(13, Math.round((day.count / maxCount) * 100)) : 5;
      const todayClass = day.date.toDateString() === today ? " is-today" : "";
      return `<div class="progress-week-column${todayClass}" aria-label="${day.label}: ${faNum(day.count)} فعالیت"><div class="progress-week-track"><i style="height:${height}%"></i><span>${faNum(day.count)}</span></div><small>${day.label}</small></div>`;
    })
    .join("");
}

function renderProgressTopicList() {
  const list = document.getElementById("progress-topic-list");
  if (!list) return;
  const filter = document.getElementById("progress-topic-filter")?.value || "all";
  const rows = getProgressTopicRows().filter((topic) => filter === "all" || topic.state === filter);
  list.innerHTML = rows.length
    ? rows
        .map((topic) => {
          const percent = topic.accuracy === null ? 0 : Math.round(topic.accuracy * 100);
          const answerProgress = Math.min(100, Math.round((topic.answered / 5) * 100));
          const stateLabel = {
            unseen: "تازه",
            started: "در حال ساخت",
            review: "نیازمند مرور",
            steady: "تثبیت‌شده",
          }[topic.state];
          const accuracyText = topic.accuracy === null ? "بدون پاسخ" : `${faNum(percent)}٪ دقت`;
          return `<article class="progress-topic-row state-${topic.state}">
            <div class="progress-topic-top"><div><span class="progress-topic-strand">${escapeHtml(topic.strand)}</span><h3>${escapeHtml(topic.title)}</h3></div><span class="progress-topic-state">${stateLabel}</span></div>
            <p>${escapeHtml(topic.objectives[0])}</p>
            <div class="progress-topic-stats"><span>${faNum(topic.answered)} پاسخ از ۵</span><b>${accuracyText}</b></div>
            <div class="progress-topic-bar" role="progressbar" aria-label="تمرین‌های ${escapeHtml(topic.shortTitle)}" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${Math.min(5, topic.answered)}"><i style="width:${answerProgress}%"></i></div>
            <button class="progress-topic-action" type="button" data-lab-topic="${topic.id}" aria-label="تمرین ${escapeHtml(topic.title)}">ادامهٔ تمرین <span aria-hidden="true">←</span></button>
          </article>`;
        })
        .join("")
    : '<p class="progress-no-results">در این دسته هنوز مبحثی ثبت نشده است.</p>';
}

function renderProgressActivity(progress) {
  const bars = document.getElementById("progress-week-bars");
  const weekTotal = document.getElementById("progress-week-total");
  const caption = document.getElementById("progress-week-caption");
  if (!bars) return;

  const days = getLearningWeekDays(progress.activity);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  renderWeeklyActivityBars(bars, days);
  if (weekTotal) weekTotal.textContent = `${faNum(total)} فعالیت`;
  if (caption) {
    const activeDays = days.filter((day) => day.count > 0).length;
    caption.textContent = total
      ? `${faNum(activeDays)} روز فعال در این هفته؛ هر ستون یک پاسخ یا آزمایش ثبت‌شده است.`
      : "فعالیت‌های تازه از این نسخه به بعد در همین پروفایل ثبت می‌شوند.";
  }
}

function renderProgressRecentActivity(progress) {
  const list = document.getElementById("progress-recent-list");
  if (!list) return;
  const topicNames = Object.fromEntries(MadarCurriculum.topics.map((topic) => [topic.id, topic.shortTitle]));
  const recent = [...(progress.activity || [])].sort((a, b) => b.at - a.at).slice(0, 6);
  if (!recent.length) {
    list.innerHTML = '<p class="progress-no-results">هنوز فعالیت زمان‌دار ثبت نشده؛ آمار کلی تمرین‌ها همچنان در دسترس است.</p>';
    return;
  }
  list.innerHTML = recent
    .map((item) => {
      const isSimulation = item.kind === "simulation";
      const isCorrect = item.correct === true;
      const title = isSimulation
        ? "اجرای آزمایش احتمال"
        : item.kind === "probability-quiz"
          ? "تمرین احتمال"
          : `تمرین ${topicNames[item.topic] || "ریاضی"}`;
      const detail = isSimulation
        ? `${faNum(item.amount || 0)} بار آزمایش`
        : isCorrect
          ? "پاسخ درست"
          : "برای مرور دوباره";
      const when = new Intl.DateTimeFormat("fa-IR", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(item.at));
      return `<div class="progress-recent-item"><span class="progress-recent-icon ${isSimulation ? "is-simulation" : isCorrect ? "is-correct" : "is-review"}">${isSimulation ? "◉" : isCorrect ? "✓" : "↻"}</span><span class="progress-recent-copy"><strong>${title}</strong><small>${detail}</small></span><time datetime="${new Date(item.at).toISOString()}">${when}</time></div>`;
    })
    .join("");
}

function calculateLearningStreak(activity) {
  const activeDays = new Set(activity.map((item) => new Date(item.at).toDateString()));
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!activeDays.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (activeDays.has(cursor.toDateString()) && streak < 365) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function getAchievementRecords(progress = getStudentProgress()) {
  const topicRows = getProgressTopicRows(progress);
  const totalAnswers = progress.questionStudio.answered + progress.probability.answered;
  const totalCorrect = progress.questionStudio.correct + progress.probability.correct;
  const accuracy = totalAnswers ? totalCorrect / totalAnswers : null;
  const startedTopics = topicRows.filter((topic) => topic.answered > 0).length;
  const masteredTopics = topicRows.filter(
    (topic) => topic.answered >= 5 && topic.accuracy >= 0.8,
  );
  const bestTopic = topicRows
    .filter((topic) => topic.answered > 0)
    .sort((first, second) => {
      const score = (topic) =>
        Math.min(topic.answered / 5, topic.accuracy / 0.8);
      return score(second) - score(first);
    })[0];
  const bestTopicProgress = bestTopic
    ? Math.round(Math.min(bestTopic.answered / 5, bestTopic.accuracy / 0.8) * 100)
    : 0;
  const streak = calculateLearningStreak(progress.activity);
  const trialCount = Number(progress.probability.trials) || 0;
  const experimentCount = Number(progress.probability.experiments) || 0;
  const accuracyProgress = Math.min(
    100,
    Math.round(Math.min(totalAnswers / 5, (accuracy || 0) / 0.8) * 100),
  );
  const accuracyDetail =
    totalAnswers < 5
      ? `${faNum(totalAnswers)} از ۵ پاسخ · دقت فعلی ${accuracy === null ? "—" : `${faNum(Math.round(accuracy * 100))}٪`}`
      : `دقت فعلی ${faNum(Math.round((accuracy || 0) * 100))}٪ · حدنصاب ۸۰٪`;

  return [
    {
      icon: "🌱",
      title: "اولین پاسخ",
      description: "یک تمرین را تا مرحلهٔ ثبت پاسخ پیش بردی.",
      unlocked: totalAnswers >= 1,
      progress: Math.min(100, totalAnswers * 100),
      detail: totalAnswers ? "اولین پاسخ ثبت شد." : "با پاسخ‌دادن به یک تمرین باز می‌شود.",
    },
    {
      icon: "⌕",
      title: "کاوشگر پنج مبحث",
      description: "در چند شاخهٔ متفاوت ریاضی دست به تمرین زدی.",
      unlocked: startedTopics >= 5,
      progress: Math.min(100, Math.round((startedTopics / 5) * 100)),
      detail: `${faNum(startedTopics)} از ۵ مبحث تمرین‌شده`,
    },
    {
      icon: "🗺",
      title: "نقشه‌گرد برنامهٔ درسی",
      description: "دست‌کم یک تمرین از هر یک از ۱۳ مبحث را پاسخ بده.",
      unlocked: startedTopics === topicRows.length,
      progress: Math.min(100, Math.round((startedTopics / topicRows.length) * 100)),
      detail: `${faNum(startedTopics)} از ${faNum(topicRows.length)} مبحث`,
    },
    {
      icon: "◉",
      title: "آزمایشگر احتمال",
      description: "یک شبیه‌سازی احتمال را اجرا کن.",
      unlocked: experimentCount >= 1,
      progress: Math.min(100, experimentCount * 100),
      detail: `${faNum(experimentCount)} اجرای آزمایش`,
    },
    {
      icon: "▤",
      title: "هزار مشاهده",
      description: "در مجموع دست‌کم ۱٬۰۰۰ بار پرتاب سکه یا تاس را شبیه‌سازی کن.",
      unlocked: trialCount >= 1000,
      progress: Math.min(100, Math.round((trialCount / 1000) * 100)),
      detail: `${faNum(trialCount)} از ۱٬۰۰۰ آزمایش`,
    },
    {
      icon: "✹",
      title: "سه روز پیوسته",
      description: "سه روز پیاپی دست‌کم یک پاسخ یا آزمایش ثبت کن.",
      unlocked: streak >= 3,
      progress: Math.min(100, Math.round((streak / 3) * 100)),
      detail: `${faNum(streak)} از ۳ روز پیاپی`,
    },
    {
      icon: "✓",
      title: "دقتِ در حال رشد",
      description: "پس از دست‌کم پنج پاسخ، دقت کلی‌ات را به ۸۰٪ برسان.",
      unlocked: totalAnswers >= 5 && accuracy >= 0.8,
      progress: accuracyProgress,
      detail: accuracyDetail,
    },
    {
      icon: "✦",
      title: "تثبیت یک مهارت",
      description: "در یک مبحث دست‌کم پنج پاسخ بده و دقت آن را به ۸۰٪ برسان.",
      unlocked: masteredTopics.length > 0,
      progress: bestTopicProgress,
      detail: bestTopic
        ? `${bestTopic.shortTitle}: ${faNum(bestTopic.answered)} پاسخ · ${faNum(Math.round((bestTopic.accuracy || 0) * 100))}٪ دقت`
        : "برای شروع، پنج تمرین را در یک مبحث پاسخ بده.",
    },
  ];
}

function renderAchievements() {
  const list = document.getElementById("achievement-list");
  if (!list) return;
  const records = getAchievementRecords();
  const earned = records.filter((record) => record.unlocked).length;
  const earnedNode = document.getElementById("achievements-earned");
  const summaryNode = document.getElementById("achievements-summary");
  if (earnedNode) earnedNode.textContent = `${faNum(earned)} از ${faNum(records.length)}`;
  if (summaryNode)
    summaryNode.textContent = earned
      ? `${faNum(earned)} نشان واقعی بر اساس کارنامهٔ همین پروفایل گرفته‌ای.`
      : "هنوز نشانی گرفته نشده؛ اولین تمرینت را شروع کن.";
  list.innerHTML = records
    .map(
      (record) => `<article class="achievement-card${record.unlocked ? " is-earned" : " is-locked"}">
        <div class="achievement-card-head"><span class="achievement-icon" aria-hidden="true">${record.icon}</span><span class="achievement-state">${record.unlocked ? "گرفته شد" : "در انتظار"}</span></div>
        <h2>${record.title}</h2><p>${record.description}</p>
        <div class="achievement-progress" role="progressbar" aria-label="پیشرفت نشان ${record.title}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${record.unlocked ? 100 : record.progress}"><i style="width:${record.unlocked ? 100 : record.progress}%"></i></div>
        <small class="achievement-detail">${record.detail}</small>
      </article>`,
    )
    .join("");
}

function renderProgressOverview() {
  const overallProgressNode = document.getElementById("overall-progress");
  if (!overallProgressNode) return;
  const progress = getStudentProgress();
  const rows = getProgressTopicRows(progress);
  const totalAnswers = progress.questionStudio.answered + progress.probability.answered;
  const totalCorrect = progress.questionStudio.correct + progress.probability.correct;
  const accuracy = totalAnswers ? Math.round((totalCorrect / totalAnswers) * 100) : null;
  const started = rows.filter((topic) => topic.answered > 0).length;
  const completedUnits = rows.reduce((sum, topic) => sum + Math.min(5, topic.answered), 0);
  const totalUnits = rows.length * 5;
  const percent = totalUnits ? Math.round((completedUnits / totalUnits) * 100) : 0;
  const { topic: recommendation, stats: recommendationStats } = getLearningRecommendation(progress);

  overallProgressNode.textContent = `${faNum(percent)}٪`;
  document.getElementById("progress-overall-fill").style.width = `${percent}%`;
  document.getElementById("progress-score-caption").textContent = `${faNum(completedUnits)} از ${faNum(totalUnits)} پاسخِ معیار برای مرور ثبت شده`;
  document.getElementById("progress-topic-count").textContent = `${faNum(started)} از ${faNum(rows.length)}`;
  document.getElementById("progress-answers-total").textContent = faNum(totalAnswers);
  document.getElementById("progress-accuracy").textContent = accuracy === null ? "—" : `${faNum(accuracy)}٪`;
  document.getElementById("progress-streak").textContent = `${faNum(calculateLearningStreak(progress.activity))} روز`;

  const recommendationNode = document.getElementById("progress-recommendation");
  const recommendationButton = document.getElementById("progress-recommend-button");
  if (recommendationNode && recommendation) {
    const reason =
      recommendationStats.answered > 0
        ? `دقت ثبت‌شده: ${faNum(Math.round((recommendationStats.correct / recommendationStats.answered) * 100))}٪؛ چند تمرین دیگر کمک می‌کند این مهارت تثبیت شود.`
        : "هنوز تمرینی از این مبحث ثبت نشده؛ با یک سؤال کوتاه شروع کن.";
    recommendationNode.innerHTML = `<div class="progress-recommend-card"><span class="progress-recommend-icon">${escapeHtml(recommendation.shortTitle.slice(0, 2))}</span><div><span>${escapeHtml(recommendation.strand)}</span><strong>${escapeHtml(recommendation.title)}</strong><p>${reason}</p></div></div>`;
    recommendationButton.dataset.labTopic = recommendation.id;
  }

  renderProgressActivity(progress);
  renderProgressRecentActivity(progress);
  renderProgressTopicList();
}


function renderActiveProfile() {
  const active = getActiveProfile();
  if (!active) return;
  const name = active.name || "دانش‌آموز";
  const welcome = document.getElementById("welcome-name");
  const sidebarName = document.getElementById("sidebar-profile-name");
  const topName = document.getElementById("top-profile-name");
  const sidebarAvatar = document.getElementById("sidebar-avatar");
  const topAvatar = document.getElementById("top-avatar");
  if (welcome) welcome.textContent = `سلام ${name}،`;
  if (sidebarName) sidebarName.textContent = name;
  if (topName) topName.textContent = name;
  if (sidebarAvatar) sidebarAvatar.textContent = active.avatar || name.slice(0, 1);
  if (topAvatar) topAvatar.textContent = active.avatar || name.slice(0, 1);
  [sidebarAvatar, topAvatar]
    .filter(Boolean)
    .forEach((node) => (node.dataset.profileColor = active.color || "lilac"));
}

function renderProfileList() {
  const list = document.getElementById("profile-list");
  if (!list) return;
  const store = readProfileStore();
  list.innerHTML = store.profiles
    .map(
      (profile) => `
    <div class="profile-row ${profile.id === store.activeId ? "is-active" : ""}">
      <button class="profile-select" type="button" data-profile-id="${profile.id}">
        <span class="profile-modal-avatar ${["lilac", "mint", "peach", "blue"].includes(profile.color) ? profile.color : "lilac"}">${escapeHtml(profile.avatar || profile.name.slice(0, 1))}</span>
        <span class="profile-row-copy"><strong>${escapeHtml(profile.name)}</strong><small>${profile.id === store.activeId ? "پروفایل فعال" : "پروفایل محلی"}</small></span>
        ${profile.id === store.activeId ? '<span class="profile-check">✓</span>' : '<span class="profile-switch-arrow">←</span>'}
      </button>
      ${store.profiles.length > 1 ? `<button class="delete-profile" type="button" data-delete-profile="${profile.id}" aria-label="حذف پروفایل ${escapeHtml(profile.name)}">×</button>` : ""}
    </div>`,
    )
    .join("");
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );
}

function openProfileModal(trigger) {
  lastProfileTrigger = trigger || document.activeElement;
  renderProfileList();
  const modal = document.getElementById("profile-modal");
  modal.hidden = false;
  document.body.classList.add("modal-open");
  document.getElementById("new-profile-name").focus();
}

function closeProfileModal() {
  const modal = document.getElementById("profile-modal");
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove("modal-open");
  lastProfileTrigger?.focus?.();
}

function switchProfile(id) {
  const store = readProfileStore();
  if (!store.profiles.some((profile) => profile.id === id)) return;
  store.activeId = id;
  writeProfileStore(store);
  closeProfileModal();
  renderActiveProfile();
  if (
    currentViewName === "probability" ||
    currentViewName === "progress" ||
    currentViewName === "achievements" ||
    currentViewName === "teacher" ||
    currentViewName === "chat" ||
    currentViewName === "geometry" ||
    currentViewName === "questions"
  )
    setView(currentViewName);
  else renderHomeProgress();
  showToast(`پروفایل ${getActiveProfile().name} فعال شد.`);
}

function createLocalProfile(name, avatar) {
  const cleanName = name.trim().replace(/\s+/g, " ").slice(0, 24);
  if (cleanName.length < 2) {
    document
      .getElementById("new-profile-name")
      .setCustomValidity("نام باید دست‌کم دو نویسه داشته باشد.");
    document.getElementById("new-profile-name").reportValidity();
    return;
  }
  const store = readProfileStore();
  const id = `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const colors = ["lilac", "mint", "peach", "blue"];
  const profile = {
    id,
    name: cleanName,
    avatar,
    color: colors[store.profiles.length % colors.length],
    createdAt: Date.now(),
    progress: {
      probability: defaultStudentProgress().probability,
      tutor: defaultStudentProgress().tutor,
      geometry: defaultStudentProgress().geometry,
      questionStudio: defaultStudentProgress().questionStudio,
    },
  };
  store.profiles.push(profile);
  store.activeId = id;
  writeProfileStore(store);
  closeProfileModal();
  renderActiveProfile();
  if (
    currentViewName === "probability" ||
    currentViewName === "progress" ||
    currentViewName === "achievements" ||
    currentViewName === "teacher" ||
    currentViewName === "chat" ||
    currentViewName === "geometry" ||
    currentViewName === "questions"
  )
    setView(currentViewName);
  else renderHomeProgress();
  showToast(`پروفایل ${cleanName} ساخته شد.`);
}

function deleteLocalProfile(id) {
  const store = readProfileStore();
  if (store.profiles.length <= 1) {
    showToast("باید دست‌کم یک پروفایل روی دستگاه باقی بماند.");
    return;
  }
  const profile = store.profiles.find((item) => item.id === id);
  if (!profile || !window.confirm(`پروفایل «${profile.name}» و پیشرفت ذخیره‌شدهٔ آن پاک شود؟`))
    return;
  store.profiles = store.profiles.filter((item) => item.id !== id);
  if (store.activeId === id) store.activeId = store.profiles[0].id;
  writeProfileStore(store);
  renderProfileList();
  renderActiveProfile();
  if (
    currentViewName === "probability" ||
    currentViewName === "progress" ||
    currentViewName === "achievements" ||
    currentViewName === "teacher" ||
    currentViewName === "chat" ||
    currentViewName === "geometry" ||
    currentViewName === "questions"
  )
    setView(currentViewName);
  else renderHomeProgress();
  showToast("پروفایل و داده‌های محلی آن حذف شد.");
}

const teacherDiagnosticItems = [
  {
    id: "theoretical",
    title: "احتمال نظری",
    question: "تاس سالمی ۶ وجه هم‌شانس دارد. احتمال آمدن عدد زوج چقدر است؟",
    choices: [
      { id: "one-sixth", text: "۱/۶" },
      { id: "one-half", text: "۱/۲" },
      { id: "two-thirds", text: "۲/۳" },
    ],
    answer: "one-half",
    skill: "شمارش حالت‌های مطلوب",
    explanation: "سه وجه زوج از شش وجه داریم؛ ۳/۶ = ۱/۲.",
  },
  {
    id: "experimental",
    title: "احتمال تجربی",
    question: "در ۱۰ پرتاب سکه، شیر ۷ بار آمده است. نسبت تجربیِ شیر چقدر است؟",
    choices: [
      { id: "seven-tenths", text: "۷/۱۰" },
      { id: "one-half", text: "۱/۲" },
      { id: "seven", text: "۷" },
    ],
    answer: "seven-tenths",
    skill: "خواندن نتیجهٔ آزمایش",
    explanation: "احتمال تجربی برابر نسبت رخداد به تعداد اجراهاست: ۷/۱۰.",
  },
  {
    id: "many-trials",
    title: "تکرار آزمایش",
    question: "اگر آزمایش سکه را خیلی بیشتر تکرار کنیم، چه چیزی معمولاً انتظار داریم؟",
    choices: [
      { id: "exact", text: "نتیجه حتماً دقیقاً نصف می‌شود" },
      { id: "closer", text: "نسبت تجربی معمولاً به ۱/۲ نزدیک‌تر می‌شود" },
      { id: "unchanged", text: "نسبت همیشه ثابت می‌ماند" },
    ],
    answer: "closer",
    skill: "تفسیر نوسان و تعداد اجرا",
    explanation:
      "با افزایش تعداد اجراها، نسبت تجربی معمولاً پایدارتر و به احتمال نظری نزدیک‌تر می‌شود؛ نه اینکه در هر نمونه دقیقاً برابر آن باشد.",
  },
];

function renderTeacherQuestions(diagnostic) {
  const list = document.getElementById("diagnostic-question-list");
  if (!list) return;
  const savedAnswers = diagnostic.answers || [];
  list.innerHTML = teacherDiagnosticItems
    .map((item, index) => {
      const savedAnswer = savedAnswers.find((answer) => answer.id === item.id)?.value;
      const selected = savedAnswer;
      return `<article class="diagnostic-question" data-question-card="${item.id}">
      <div class="diagnostic-q-heading"><span>${faNum(index + 1)}</span><div><small>${item.title}</small><strong>${item.question}</strong></div></div>
      <div class="diagnostic-options">${item.choices.map((choice) => `<button type="button" class="diagnostic-option ${selected === choice.id ? "selected" : ""} ${diagnostic.done && choice.id === item.answer ? "is-correct" : ""}" data-diag-question="${item.id}" data-diag-option="${choice.id}" ${diagnostic.done ? "disabled" : ""}>${choice.text}</button>`).join("")}</div>
      ${diagnostic.done ? `<p class="diagnostic-explanation">${savedAnswer === item.answer ? "✓ " : "راهنما: "}${item.explanation}</p>` : ""}
    </article>`;
    })
    .join("");
}

function renderTeacherRecommendation() {
  const target = document.getElementById("teacher-recommendation");
  if (!target) return;
  const state = getStudentProgress();
  const diagnostic = state.tutor.diagnostic;
  const probability = state.probability;
  let headline,
    detail,
    reason,
    actionLabel,
    action = "start-personal-path",
    tag;
  if (!diagnostic.done) {
    headline = "اول نقطهٔ شروع را پیدا کنیم";
    detail = "سه پرسش کوتاه را پاسخ بده تا پیشنهاد بعدی بر اساس دانسته‌های خودت باشد.";
    reason = "هنوز دادهٔ تشخیصی نداریم؛ پس فعلاً دربارهٔ سطح تو حدس نمی‌زنیم.";
    actionLabel = "رفتن به پرسش‌ها";
    action = "start-diagnostic";
    tag = "آمادهٔ سنجش";
  } else if (diagnostic.score <= 1) {
    headline = "از پایه و با تصویر شروع کنیم";
    detail = "یک مرور کوتاه دربارهٔ حالت‌های مطلوب و کل، بعد آزمایش سکه و تاس.";
    reason = `در تشخیص ${faNum(diagnostic.score)} از ۳ پاسخ درست بود؛ مرور مفاهیم پایه می‌تواند کمک کند.`;
    actionLabel = "شروع آزمایش احتمال";
    tag = "مسیر مرور";
  } else if (
    state.questionStudio.answered >= 3 &&
    state.questionStudio.correct / state.questionStudio.answered < 0.55
  ) {
    headline = "روی مهارت‌هایی که سخت‌ترند کار کنیم";
    detail =
      "از سؤال‌ساز یک تمرین کوتاه با راهنمایی مرحله‌ای بگیر؛ پیشنهاد موضوع از عملکرد همین پروفایل می‌آید.";
    reason = `در ${faNum(state.questionStudio.answered)} تمرین اخیر، نسبت پاسخ درست ${faNum((state.questionStudio.correct / state.questionStudio.answered) * 100)}٪ بوده است.`;
    actionLabel = "رفتن به سؤال‌ساز";
    action = "open-question-studio";
    tag = "تمرین هدفمند";
  } else if (!probability.simulationDone) {
    headline = "حالا پیش‌بینی را آزمایش کنیم";
    detail =
      "مفهوم‌ها را تا حد خوبی می‌شناسی؛ یک شبیه‌سازی اجرا کن و نتیجه را با پیش‌بینی‌ات مقایسه کن.";
    reason = `در تشخیص ${faNum(diagnostic.score)} از ۳ پاسخ درست بود و هنوز آزمایشی در این پروفایل ثبت نشده است.`;
    actionLabel = "رفتن به آزمایشگاه";
    tag = "مسیر تجربه";
  } else if (probability.answered && probability.correct / probability.answered < 0.7) {
    headline = "یک تمرین دیگر، با راهنمایی";
    detail = "برای محکم‌شدن درک احتمال، تمرین کوتاه را با راهنمایی مرحله‌ای دوباره انجام بده.";
    reason = `درصد پاسخ‌های درست فعلی ${faNum((probability.correct / probability.answered) * 100)}٪ است؛ پیشنهاد بر اساس پاسخ‌های ثبت‌شدهٔ همین پروفایل است.`;
    actionLabel = "تمرین دوباره";
    tag = "مسیر تمرین";
  } else if (diagnostic.score === 3) {
    headline = "آمادهٔ چالش مقایسه‌ای هستی";
    detail =
      "چند رویداد با احتمال‌های متفاوت را اجرا کن و توضیح بده چرا نتیجهٔ هر بار با پیش‌بینی فرق می‌کند.";
    reason = "هر سه مهارت تشخیصی درست پاسخ داده شده و در این پروفایل آزمایش هم انجام شده است.";
    actionLabel = "بازکردن آزمایشگاه";
    tag = "مسیر چالش";
  } else {
    headline = "یادگیری را با تمرین ادامه بده";
    detail = "یک رویداد تازه انتخاب کن، احتمال نظری‌اش را پیش‌بینی کن و سپس آن را بیازما.";
    reason = "این پیشنهاد از نتیجهٔ تشخیص و تجربهٔ ثبت‌شدهٔ احتمال ساخته شده است.";
    actionLabel = "ادامهٔ تمرین";
    tag = "مسیر تمرین";
  }
  target.innerHTML = `<div class="recommendation-card"><span class="recommendation-tag">${tag}</span><div class="recommendation-illustration">✦</div><h3>${headline}</h3><p>${detail}</p><div class="recommendation-why"><span>◎</span>${reason}</div><button class="recommendation-action" data-action="${action}">${actionLabel}<span>←</span></button></div>`;
  const heroMessage = document.getElementById("teacher-hero-message");
  if (heroMessage)
    heroMessage.textContent = diagnostic.done
      ? `آزمون آغازینت ${faNum(diagnostic.score)} از ۳ شد؛ مسیر را با هم و بر اساس همین نتیجه می‌چینیم.`
      : "با سه پرسش کوتاه، نقطهٔ شروع مناسب خودت را پیدا می‌کنیم.";
  const avatarCaption = document.getElementById("teacher-avatar-caption");
  if (avatarCaption)
    avatarCaption.textContent = `${state.profile.nickname}، ${headline}. ${detail}`;
}

function stopTeacherAvatar() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  document.querySelector(".teacher-avatar-art")?.classList.remove("is-speaking");
  const stop = document.getElementById("teacher-avatar-stop");
  if (stop) stop.hidden = true;
}

function speakTeacherAvatar() {
  const caption = document.getElementById("teacher-avatar-caption");
  if (!caption) return;
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    showToast("صدای گفتاری در این مرورگر پشتیبانی نمی‌شود؛ متن راهنما همچنان در دسترس است.");
    return;
  }
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find((item) => /^fa(-|$)/i.test(item.lang) && item.localService !== false);
  if (!voice) {
    showToast(
      "صدای فارسیِ محلی روی این دستگاه پیدا نشد؛ پیام آواتار به‌صورت متنی نمایش داده می‌شود.",
    );
    return;
  }
  stopTeacherAvatar();
  const utterance = new window.SpeechSynthesisUtterance(caption.textContent);
  utterance.voice = voice;
  utterance.lang = voice.lang || "fa-IR";
  utterance.rate = 0.9;
  utterance.pitch = 1.04;
  const art = document.querySelector(".teacher-avatar-art");
  const stop = document.getElementById("teacher-avatar-stop");
  art?.classList.add("is-speaking");
  if (stop) stop.hidden = false;
  utterance.onend = stopTeacherAvatar;
  utterance.onerror = () => {
    stopTeacherAvatar();
    showToast("پخش صدا انجام نشد؛ متن پیام همچنان قابل‌خواندن است.");
  };
  window.speechSynthesis.speak(utterance);
}

function createTutorMessageNode(entry) {
  const article = document.createElement("article");
  article.className = `tutor-chat-message ${entry.role === "user" ? "is-user" : "is-assistant"}`;
  const speaker = document.createElement("span");
  speaker.className = "tutor-chat-speaker";
  speaker.textContent = entry.role === "user" ? "تو" : entry.source === "llm" ? "ریاضی‌یار · آنلاین" : "ریاضی‌یار · آفلاین";
  const body = document.createElement("p");
  body.textContent = entry.text;
  article.append(speaker, body);
  if (entry.action?.type === "practice") {
    const topic = MadarCurriculum.get(entry.action.topicId);
    if (topic) {
      const action = document.createElement("button");
      action.type = "button";
      action.className = "tutor-chat-action";
      action.dataset.tutorPractice = topic.id;
      action.setAttribute("aria-label", `رفتن به تمرین ${topic.title}`);
      action.textContent = `رفتن به تمرین ${topic.shortTitle} ←`;
      article.append(action);
    }
  }
  const footer = document.createElement("div");
  footer.className = "tutor-chat-meta";
  const time = document.createElement("time");
  time.dateTime = new Date(entry.at).toISOString();
  time.textContent = new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit" }).format(
    new Date(entry.at),
  );
  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "tutor-copy-btn";
  copyBtn.setAttribute("aria-label", "کپی متن پیام");
  copyBtn.textContent = "کپی";
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(entry.text);
      copyBtn.textContent = "کپی شد ✓";
      setTimeout(() => {
        copyBtn.textContent = "کپی";
      }, 1500);
    } catch (_) {
      showToast("کپی خودکار در این مرورگر ممکن نشد.");
    }
  });
  footer.append(time, copyBtn);
  article.append(footer);
  return article;
}

function renderTutorConversation(entries) {
  const log = document.getElementById("tutor-chat-log");
  if (!log) return;
  const history = normalizeTutorConversation(entries);
  log.classList.toggle("has-messages", history.length > 0);
  log.replaceChildren();
  if (!history.length) {
    const welcome = document.createElement("p");
    welcome.className = "tutor-chat-empty";
    welcome.textContent = "سلام! یکی از پیشنهادها را انتخاب کن یا سؤال خودت را بنویس.";
    log.append(welcome);
    return;
  }
  history.forEach((entry) => log.append(createTutorMessageNode(entry)));
  log.scrollTop = log.scrollHeight;
}

function appendTutorMessage(entry) {
  const log = document.getElementById("tutor-chat-log");
  if (!log) return;
  log.querySelector(".tutor-chat-empty")?.remove();
  log.classList.add("has-messages");
  log.append(createTutorMessageNode(entry));
  log.scrollTop = log.scrollHeight;
}

let pendingTutorAttachment = null;
let activeTutorMode = "offline";

function normalizeTutorChats(tutor = {}) {
  const chats = Array.isArray(tutor.chats)
    ? tutor.chats
        .filter((item) => item && typeof item.id === "string")
        .map((item) => ({
          id: item.id,
          title: String(item.title || "گفت‌وگوی جدید").slice(0, 60),
          mode: item.mode === "online" ? "online" : "offline",
          updatedAt: Number(item.updatedAt) || Date.now(),
          messages: normalizeTutorConversation(item.messages),
        }))
    : [];
  if (!chats.length && Array.isArray(tutor.conversation) && tutor.conversation.length) {
    const legacyMessages = normalizeTutorConversation(tutor.conversation);
    const hasOnline = legacyMessages.some((m) => m.source === "llm");
    chats.push({
      id: `chat-${Date.now()}`,
      title: legacyMessages[0]?.text?.slice(0, 42) || "گفت‌وگوی قبلی",
      mode: hasOnline ? "online" : "offline",
      updatedAt: legacyMessages.at(-1)?.at || Date.now(),
      messages: legacyMessages,
    });
  }
  return chats;
}

function getTutorChatState(progress, mode = activeTutorMode) {
  const tutor = progress?.tutor || {};
  const chats = normalizeTutorChats(tutor);
  const modeChats = chats.filter((c) => c.mode === mode);
  let activeChat = modeChats.find((c) => c.id === tutor.activeChatId) || modeChats[0] || null;
  return { chats, modeChats, activeChat };
}

function saveTutorChatState(profileId, chats, activeChatId) {
  const store = readProfileStore();
  const profile = store.profiles.find((item) => item.id === profileId);
  if (!profile) return;
  profile.progress = profile.progress || {};
  profile.progress.tutor = profile.progress.tutor || defaultStudentProgress().tutor;
  profile.progress.tutor.chats = chats;
  profile.progress.tutor.activeChatId = activeChatId || null;
  const active = chats.find((c) => c.id === activeChatId);
  profile.progress.tutor.conversation = active ? normalizeTutorConversation(active.messages) : [];
  writeProfileStore(store);
}

function saveTutorConversationForProfile(profileId, conversation) {
  const store = readProfileStore();
  const profile = store.profiles.find((item) => item.id === profileId);
  if (!profile) return;
  profile.progress = profile.progress || {};
  profile.progress.tutor = profile.progress.tutor || defaultStudentProgress().tutor;
  profile.progress.tutor.conversation = normalizeTutorConversation(conversation);
  writeProfileStore(store);
}

function encodeSharedChat(chat) {
  const payload = {
    title: chat.title || "گفت‌وگو با ریاضی‌یار",
    mode: chat.mode === "online" ? "online" : "offline",
    messages: normalizeTutorConversation(chat.messages).slice(-20),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeSharedChat(hash) {
  const match = String(hash || "").match(/#shared-chat=([A-Za-z0-9_-]+)/);
  if (!match) return null;
  try {
    const base64 = match[1].replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !Array.isArray(parsed.messages)) return null;
    return {
      title: String(parsed.title || "گفت‌وگوی اشتراک‌گذاری‌شده").slice(0, 60),
      mode: parsed.mode === "online" ? "online" : "offline",
      messages: normalizeTutorConversation(parsed.messages),
    };
  } catch (_) {
    return null;
  }
}

function renderTutorChatList(progress) {
  const list = document.getElementById("tutor-chat-list");
  if (!list) return;
  const { modeChats, activeChat } = getTutorChatState(progress, activeTutorMode);
  list.replaceChildren();
  if (!modeChats.length) {
    const empty = document.createElement("p");
    empty.className = "riaziyar-list-empty";
    empty.textContent =
      activeTutorMode === "online"
        ? "هنوز گفت‌وگوی آنلاینی نداری."
        : "هنوز گفت‌وگوی آفلاینی نداری.";
    list.append(empty);
    return;
  }
  modeChats
    .slice()
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .forEach((chat) => {
      const row = document.createElement("div");
      row.className = `riaziyar-chat-item ${activeChat?.id === chat.id ? "is-active" : ""}`;
      row.setAttribute("role", "listitem");
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "riaziyar-chat-item-open";
      openBtn.textContent = chat.title || "گفت‌وگوی جدید";
      openBtn.addEventListener("click", () => {
        const profileId = getActiveProfile().id;
        const { chats } = getTutorChatState(getStudentProgress(), activeTutorMode);
        saveTutorChatState(profileId, chats, chat.id);
        renderTutorChatList(getStudentProgress());
        renderTutorConversation(chat.messages);
        document.getElementById("riaziyar-sidebar")?.classList.remove("is-open");
      });
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "riaziyar-chat-item-del";
      delBtn.setAttribute("aria-label", "حذف این گفت‌وگو");
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        const profileId = getActiveProfile().id;
        const { chats } = getTutorChatState(getStudentProgress(), activeTutorMode);
        const remaining = chats.filter((c) => c.id !== chat.id);
        const nextInMode = remaining.find((c) => c.mode === activeTutorMode);
        saveTutorChatState(profileId, remaining, nextInMode?.id || null);
        const updated = getStudentProgress();
        renderTutorChatList(updated);
        renderTutorConversation(nextInMode?.messages || []);
      });
      row.append(openBtn, delBtn);
      list.append(row);
    });
}

function clearPendingTutorAttachment() {
  pendingTutorAttachment = null;
  const chip = document.getElementById("tutor-file-chip");
  const name = document.getElementById("tutor-file-name");
  const fileInput = document.getElementById("tutor-file-input");
  if (chip) chip.hidden = true;
  if (name) name.textContent = "";
  if (fileInput) fileInput.value = "";
}

async function sendTutorChatMessage(rawMessage) {
  const baseMessage = String(rawMessage || "").trim().slice(0, 300);
  if (!baseMessage && !pendingTutorAttachment) return;
  const attachment = pendingTutorAttachment;
  clearPendingTutorAttachment();
  const displayMessage = attachment
    ? `${baseMessage || "این فایل را بررسی کن:"}\n📎 ${attachment.name}`
    : baseMessage;
  const messageForModel = attachment
    ? `${baseMessage || "این فایل را بررسی کن:"}\n\n[محتوای فایل ${attachment.name}]:\n${attachment.content.slice(0, 1200)}`
    : baseMessage;

  const progress = getStudentProgress();
  const profileId = getActiveProfile().id;
  const { chats, activeChat } = getTutorChatState(progress, activeTutorMode);
  const currentChat = activeChat || {
    id: `chat-${Date.now()}`,
    title: (baseMessage || attachment?.name || "گفت‌وگوی جدید").slice(0, 42),
    mode: activeTutorMode,
    updatedAt: Date.now(),
    messages: [],
  };
  const history = normalizeTutorConversation(currentChat.messages);
  const response = MadarTutorEngine.respond(baseMessage || attachment?.name || "", progress, history);
  const userEntry = {
    role: "user",
    text: displayMessage,
    at: Date.now(),
    ...(response.topicId ? { topicId: response.topicId } : {}),
  };
  const input = document.getElementById("tutor-chat-input");
  const submit = document.querySelector("#tutor-chat-form button[type='submit']");
  const promptButtons = [...document.querySelectorAll("[data-tutor-prompt]")];
  const llmOptIn = activeTutorMode === "online" || document.getElementById("tutor-llm-optin")?.checked === true;
  if (input) {
    input.value = "";
    input.style.height = "auto";
    input.disabled = true;
  }
  if (submit) submit.disabled = true;
  promptButtons.forEach((button) => (button.disabled = true));
  appendTutorMessage(userEntry);

  let reply = response.text;
  let source = "offline";
  const status = document.getElementById("tutor-engine-status-text");
  if (llmOptIn && MadarLLMClient.isConfigured()) {
    if (status) status.textContent = "ریاضی‌یار آنلاین در حال پاسخ‌گویی…";
    try {
      const topic = response.topicId ? MadarCurriculum.get(response.topicId) : null;
      const context = topic
        ? `Topic: ${topic.title}. Learning goals: ${(topic.objectives || []).join("; ")}. Guidance: ${topic.guidance || ""}`
        : "";
      reply = await MadarLLMClient.chat({ message: messageForModel, history, context });
      source = "llm";
    } catch (_) {
      reply = `به سرویس LLM وصل نشدم؛ پاسخ آفلاین: ${response.text}`;
      if (status) status.textContent = "اتصال آنلاین ناموفق · پاسخ آفلاین";
      showToast("ارتباط با LLM برقرار نشد؛ پاسخ آفلاین نمایش داده شد.");
    }
  } else if (llmOptIn) {
    if (status) status.textContent = "اتصال آنلاین هنوز تنظیم نشده · پاسخ آفلاین";
    showToast("اتصال آنلاین هنوز راه‌اندازی نشده؛ پاسخ آفلاین نمایش داده شد.");
  }

  if (/\[(DRAW|POINT|SEGMENT|LINE|RAY|VECTOR|CIRCLE|POLYGON):/i.test(reply)) {
    localStorage.setItem("madar.pendingGeoDraw", reply);
  }
  const assistantEntry = {
    role: "assistant",
    text: reply,
    at: Date.now(),
    ...(source === "llm" ? { source } : {}),
    ...(response.topicId ? { topicId: response.topicId } : {}),
    ...(response.action ? { action: response.action } : {}),
  };
  const updatedMessages = normalizeTutorConversation([...history, userEntry, assistantEntry]);
  const updatedChat = {
    ...currentChat,
    title: currentChat.messages.length ? currentChat.title : (baseMessage || attachment?.name || "گفت‌وگوی جدید").slice(0, 42),
    updatedAt: Date.now(),
    messages: updatedMessages,
  };
  const nextChats = chats.some((c) => c.id === updatedChat.id)
    ? chats.map((c) => (c.id === updatedChat.id ? updatedChat : c))
    : [updatedChat, ...chats];
  saveTutorChatState(profileId, nextChats, updatedChat.id);
  if (getActiveProfile().id === profileId && currentViewName === "chat") {
    appendTutorMessage(assistantEntry);
    renderTutorChatList(getStudentProgress());
  }
  if (input?.isConnected) input.disabled = false;
  if (submit?.isConnected) submit.disabled = false;
  promptButtons.filter((button) => button.isConnected).forEach((button) => (button.disabled = false));
  if (status && source === "llm") status.textContent = "ریاضی‌یار آنلاین پاسخ داد";
  else if (status && !llmOptIn) status.textContent = "ریاضی‌یار آفلاین آماده است";
}

function initTutorChat(progress) {
  const shared = decodeSharedChat(window.location.hash);
  const sharedBanner = document.getElementById("tutor-shared-banner");
  const form = document.getElementById("tutor-chat-form");
  const input = document.getElementById("tutor-chat-input");
  const log = document.getElementById("tutor-chat-log");
  const llmToggle = document.getElementById("tutor-llm-optin");
  const status = document.getElementById("tutor-engine-status-text");
  const modeOfflineBtn = document.getElementById("tutor-mode-offline");
  const modeOnlineBtn = document.getElementById("tutor-mode-online");
  const newChatBtn = document.getElementById("tutor-new-chat");
  const newChatTopBtn = document.getElementById("tutor-new-chat-top");
  const shareBtn = document.getElementById("tutor-share-chat");
  const sidebarToggle = document.getElementById("tutor-sidebar-toggle");
  const sidebar = document.getElementById("riaziyar-sidebar");
  const attachBtn = document.getElementById("tutor-attach-btn");
  const fileInput = document.getElementById("tutor-file-input");
  const fileClear = document.getElementById("tutor-file-clear");

  function syncModeUI(mode) {
    activeTutorMode = mode === "online" ? "online" : "offline";
    if (llmToggle) llmToggle.checked = activeTutorMode === "online";
    modeOfflineBtn?.setAttribute("aria-selected", String(activeTutorMode === "offline"));
    modeOnlineBtn?.setAttribute("aria-selected", String(activeTutorMode === "online"));
    if (status) {
      if (activeTutorMode === "online") {
        status.textContent = MadarLLMClient.isConfigured()
          ? "ریاضی‌یار آنلاین آمادهٔ گفت‌وگوست"
          : "اتصال آنلاین هنوز تنظیم نشده";
      } else {
        status.textContent = "ریاضی‌یار آفلاین آماده است";
      }
    }
    const currentProgress = getStudentProgress();
    const { activeChat } = getTutorChatState(currentProgress, activeTutorMode);
    renderTutorChatList(currentProgress);
    renderTutorConversation(activeChat?.messages || []);
  }

  if (shared) {
    if (sharedBanner) sharedBanner.hidden = false;
    if (form) form.hidden = true;
    renderTutorChatList(progress);
    renderTutorConversation(shared.messages);
    document.getElementById("tutor-exit-shared")?.addEventListener("click", () => {
      history.replaceState(null, "", window.location.pathname + window.location.search);
      if (sharedBanner) sharedBanner.hidden = true;
      if (form) form.hidden = false;
      syncModeUI(activeTutorMode);
    });
  } else {
    if (sharedBanner) sharedBanner.hidden = true;
    if (form) form.hidden = false;
    syncModeUI(activeTutorMode);
  }

  if (llmToggle) {
    llmToggle.disabled = !MadarLLMClient.isConfigured();
    llmToggle.setAttribute("aria-describedby", "tutor-llm-notice");
  }
  modeOfflineBtn?.addEventListener("click", () => syncModeUI("offline"));
  modeOnlineBtn?.addEventListener("click", () => {
    if (!MadarLLMClient.isConfigured()) {
      showToast("اتصال آنلاین هنوز تنظیم نشده است؛ از حالت آفلاین استفاده کن.");
      return;
    }
    syncModeUI("online");
  });
  function startNewChat() {
    const profileId = getActiveProfile().id;
    const { chats } = getTutorChatState(getStudentProgress(), activeTutorMode);
    const fresh = {
      id: `chat-${Date.now()}`,
      title: "گفت‌وگوی جدید",
      mode: activeTutorMode,
      updatedAt: Date.now(),
      messages: [],
    };
    saveTutorChatState(profileId, [fresh, ...chats], fresh.id);
    renderTutorChatList(getStudentProgress());
    renderTutorConversation([]);
    sidebar?.classList.remove("is-open");
    input?.focus();
  }
  newChatBtn?.addEventListener("click", startNewChat);
  newChatTopBtn?.addEventListener("click", startNewChat);
  sidebarToggle?.addEventListener("click", () => {
    sidebar?.classList.toggle("is-open");
    document.querySelector(".riaziyar-chat-view")?.classList.toggle("is-sidebar-collapsed");
  });
  shareBtn?.addEventListener("click", async () => {
    const { activeChat } = getTutorChatState(getStudentProgress(), activeTutorMode);
    if (!activeChat || !activeChat.messages.length) {
      showToast("ابتدا یک گفت‌وگو را شروع کن تا لینک اشتراک‌گذاری ساخته شود.");
      return;
    }
    const url = `${window.location.origin}${window.location.pathname}#shared-chat=${encodeSharedChat(activeChat)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("لینک اشتراک‌گذاری گفت‌وگو کپی شد.");
    } catch (_) {
      showToast("کپی خودکار لینک ممکن نشد.");
    }
  });
  attachBtn?.addEventListener("click", () => fileInput?.click());
  fileClear?.addEventListener("click", clearPendingTutorAttachment);
  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024) {
      showToast("حجم فایل متنی باید کمتر از ۲۰ کیلوبایت باشد.");
      clearPendingTutorAttachment();
      return;
    }
    try {
      const content = await file.text();
      pendingTutorAttachment = { name: file.name, content };
      const chip = document.getElementById("tutor-file-chip");
      const name = document.getElementById("tutor-file-name");
      if (name) name.textContent = `📎 ${file.name}`;
      if (chip) chip.hidden = false;
    } catch (_) {
      showToast("خواندن این فایل ممکن نشد.");
      clearPendingTutorAttachment();
    }
  });
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    sendTutorChatMessage(input?.value);
  });
  input?.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 150)}px`;
  });
  input?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form?.requestSubmit();
    }
  });
  document.querySelectorAll("[data-tutor-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      sendTutorChatMessage(button.dataset.tutorPrompt);
      input?.focus();
    });
  });
  log?.addEventListener("click", (event) => {
    const action = event.target.closest("[data-tutor-practice]");
    if (action) openQuestionStudioForTopic(action.dataset.tutorPractice);
  });
}

function initTeacher() {
  const profile = getActiveProfile();
  const name = document.getElementById("teacher-profile-name");
  const avatar = document.getElementById("teacher-profile-avatar");
  if (name) name.textContent = profile.name;
  if (avatar) avatar.textContent = profile.avatar || profile.name.slice(0, 1);
  const progress = getStudentProgress();
  const diagnostic = progress.tutor.diagnostic;
  renderTeacherQuestions(diagnostic);
  renderTeacherRecommendation();
  const status = document.getElementById("diagnostic-status");
  const feedback = document.getElementById("diagnostic-feedback");
  const submit = document.getElementById("submit-diagnostic");
  const retake = document.getElementById("retake-diagnostic");
  document.getElementById("teacher-avatar-speak").onclick = speakTeacherAvatar;
  document.getElementById("teacher-avatar-stop").onclick = stopTeacherAvatar;
  if (diagnostic.done) {
    status.textContent = `${faNum(diagnostic.score)} از ۳`;
    status.classList.add("complete");
    feedback.textContent = "نتیجه ذخیره شد؛ این فقط راهنمای مسیر یادگیری است، نه نمرهٔ رسمی.";
    submit.disabled = true;
    submit.textContent = "تشخیص ثبت شد";
    retake.hidden = false;
  } else {
    status.textContent = "آماده";
    status.classList.remove("complete");
    feedback.textContent = "برای ساخت مسیر، به هر سه پرسش پاسخ بده.";
    submit.disabled = false;
    submit.innerHTML = "بررسی و ساخت مسیر <span>←</span>";
    retake.hidden = true;
  }
  document.getElementById("submit-diagnostic").onclick = () => {
    const answers = teacherDiagnosticItems.map((item) => ({
      id: item.id,
      value:
        document.querySelector(`[data-diag-question="${item.id}"].selected`)?.dataset.diagOption ||
        null,
    }));
    if (answers.some((answer) => !answer.value)) {
      feedback.textContent =
        "برای اینکه مسیر دقیق‌تری بسازیم، لطفاً برای هر سه پرسش یک گزینه انتخاب کن.";
      feedback.className = "diagnostic-feedback warning";
      return;
    }
    const score = answers.reduce(
      (total, answer, index) =>
        total + (answer.value === teacherDiagnosticItems[index].answer ? 1 : 0),
      0,
    );
    const updated = getStudentProgress();
    updated.tutor.diagnostic = {
      done: true,
      score,
      answers,
      completedAt: new Date().toISOString(),
    };
    saveStudentProgress(updated);
    renderTeacherQuestions(updated.tutor.diagnostic);
    renderTeacherRecommendation();
    status.textContent = `${faNum(score)} از ۳`;
    status.classList.add("complete");
    feedback.textContent = "نتیجه ثبت شد؛ حالا پیشنهاد شخصی‌ات را ببین.";
    feedback.className = "diagnostic-feedback";
    submit.disabled = true;
    submit.textContent = "تشخیص ثبت شد";
    retake.hidden = false;
  };
  document.getElementById("retake-diagnostic").onclick = () => {
    const updated = getStudentProgress();
    updated.tutor.diagnostic = defaultStudentProgress().tutor.diagnostic;
    saveStudentProgress(updated);
    initTeacher();
    document
      .querySelector(".diagnostic-panel")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  document.getElementById("diagnostic-question-list").onclick = (event) => {
    const option = event.target.closest("[data-diag-option]");
    if (!option || option.disabled) return;
    const group = option.closest(".diagnostic-question");
    group
      .querySelectorAll(".diagnostic-option")
      .forEach((button) => button.classList.remove("selected"));
    option.classList.add("selected");
    const feedbackNode = document.getElementById("diagnostic-feedback");
    feedbackNode.textContent = "خوبه؛ اگر آماده‌ای، پاسخ‌ها را بررسی کن.";
    feedbackNode.className = "diagnostic-feedback";
  };
}

let geometryState = null;
let geometryTool = "select";
let geometryPendingPoints = [];
let geometryUndoStack = [];
let geometrySelectedPoint = null;
let geometryDraggedPoint = null;
let geometryDragSaved = false;
let geoSuppressClick = false;
const geoUnit = 100;
const cloneData = (value) => JSON.parse(JSON.stringify(value));

let geoView = { x: 0, y: 0, w: 800, h: 500 };

function getGeoAdaptiveStep() {
  const zoom = 800 / Math.max(1, geoView.w);
  const raw = 90 / (100 * zoom);
  const steps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
  return steps.find((s) => s >= raw) || 50;
}

function applyGeoViewBox() {
  const canvas = document.getElementById("geometry-canvas");
  if (!canvas) return;
  canvas.setAttribute("viewBox", `${geoView.x.toFixed(1)} ${geoView.y.toFixed(1)} ${geoView.w.toFixed(1)} ${geoView.h.toFixed(1)}`);
}

function setGeometryTool(tool) {
  geometryTool = tool;
  geometryPendingPoints = [];
  document
    .querySelectorAll("[data-geo-tool]")
    .forEach((button) => button.classList.toggle("active", button.dataset.geoTool === tool));
  const hints = {
    select: "نقطه‌ها را بکش یا صفحهٔ خالی را برای جابه‌جایی بکش.",
    pan: "صفحهٔ مختصات را بکش تا جابه‌جا شوی.",
    point: "روی صفحه کلیک کن تا نقطه‌ای بسازی.",
    segment: "دو نقطه را انتخاب کن تا پاره‌خط ساخته شود.",
    line: "دو نقطه را انتخاب کن تا خط راست رسم شود.",
    ray: "مبدأ و یک نقطهٔ دیگر را انتخاب کن تا نیم‌خط رسم شود.",
    vector: "نقطهٔ شروع و پایان بردار را انتخاب کن.",
    circle: "مرکز و سپس نقطه‌ای روی محیط دایره را انتخاب کن.",
    triangle: "سه نقطه را انتخاب کن تا مثلث ساخته شود.",
    polygon: "نقطه‌ها را به ترتیب بزن و برای بستن روی نقطهٔ اول کلیک کن.",
    angle: "سه نقطه (ضلع اول، رأس، ضلع دوم) را انتخاب کن تا زاویه اندازه گرفته شود.",
    midpoint: "دو نقطه را انتخاب کن تا نقطهٔ میانی ساخته شود.",
    bisector: "دو نقطه را انتخاب کن تا عمودمنصف رسم شود.",
    distance: "دو نقطه را انتخاب کن تا فاصلهٔ آن‌ها نمایش داده شود.",
  };
  const hint = document.getElementById("geo-tool-hint");
  if (hint) hint.textContent = hints[tool] || "";
}

function saveGeometryUndo() {
  if (!geometryState) return;
  geometryUndoStack.push(cloneData(geometryState));
  if (geometryUndoStack.length > 30) geometryUndoStack.shift();
  const undo = document.getElementById("geo-undo");
  if (undo) undo.disabled = geometryUndoStack.length === 0;
}

function saveGeometryProgress() {
  const progress = getStudentProgress();
  progress.geometry = cloneData(geometryState);
  saveStudentProgress(progress);
}

function geoPoint(id) {
  return geometryState?.points.find((point) => point.id === id);
}
function geoDistance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function geometryCoordinate(event) {
  const canvas = document.getElementById("geometry-canvas");
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || 800;
  const height = rect.height || 500;
  const rawX = ((event.clientX - rect.left) / width) * 800;
  const rawY = ((event.clientY - rect.top) / height) * 500;
  return {
    x: Math.max(20, Math.min(780, Math.round(rawX / 20) * 20)),
    y: Math.max(20, Math.min(480, Math.round(rawY / 20) * 20)),
  };
}

function nextGeometryLabel() {
  const used = new Set(geometryState.points.map((point) => point.id));
  for (let i = 0; i < 26; i++) {
    const label = String.fromCharCode(65 + i);
    if (!used.has(label)) return label;
  }
  return `P${geometryState.points.length + 1}`;
}

function addGeometryPoint(position) {
  saveGeometryUndo();
  const point = { id: nextGeometryLabel(), x: position.x, y: position.y };
  geometryState.points.push(point);
  geometrySelectedPoint = point.id;
  renderGeometryBoard();
  saveGeometryProgress();
  return point.id;
}

function geometryObjectCount() {
  const state = geometryState;
  const pieces = [];
  if (state.points.length) pieces.push(`${faNum(state.points.length)} نقطه`);
  if (state.polygons.length) pieces.push(`${faNum(state.polygons.length)} چندضلعی`);
  if (state.segments.length) pieces.push(`${faNum(state.segments.length)} پاره‌خط`);
  if (state.circles.length) pieces.push(`${faNum(state.circles.length)} دایره`);
  return pieces.join(" · ") || "صفحه خالی است";
}

function renderGeoTable() {
  const tableList = document.getElementById("geo-table-list");
  if (!tableList || !geometryState) return;
  const graphs = Array.isArray(geometryState.graphs) ? geometryState.graphs : [];
  if (!graphs.length) {
    tableList.innerHTML = `<p class="ggb-alg-empty">ابتدا در بخش جبر یک معادله مثل y = 2x + 1 رسم کن.</p>`;
    return;
  }
  const g = graphs[graphs.length - 1];
  const rows = [-2, -1, 0, 1, 2]
    .map((x) => {
      const y = g.a * x * x + g.b * x + g.c;
      return `<tr><td>${x}</td><td>${Number(y.toFixed(2))}</td></tr>`;
    })
    .join("");
  tableList.innerHTML = `<table class="ggb-table"><thead><tr><th>x</th><th>f(x)</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function renderGeometryAxesAndGraphs() {
  const axesLayer = document.getElementById("geo-axes-layer");
  const graphLayer = document.getElementById("geo-graph-layer");
  if (!axesLayer || !graphLayer || !geometryState) return;
  const step = getGeoAdaptiveStep();
  const minor = step / 5;
  const zoom = 800 / Math.max(1, geoView.w);
  const fontSize = (11 / zoom).toFixed(1);
  const xMin = Math.floor((geoView.x - 400) / (100 * step)) * step - step;
  const xMax = Math.ceil((geoView.x + geoView.w - 400) / (100 * step)) * step + step;
  const yMin = Math.floor((250 - (geoView.y + geoView.h)) / (100 * step)) * step - step;
  const yMax = Math.ceil((250 - geoView.y) / (100 * step)) * step + step;
  const topY = geoView.y - 50;
  const botY = geoView.y + geoView.h + 50;
  const leftX = geoView.x - 50;
  const rightX = geoView.x + geoView.w + 50;
  let grid = "";
  for (let x = xMin; x <= xMax; x = Number((x + minor).toFixed(5))) {
    const px = 400 + x * 100;
    const isMajor = Math.abs(Math.round(x / step) * step - x) < 1e-4;
    grid += `<line class="${isMajor ? "geo-grid-major" : "geo-grid-minor"}" x1="${px}" y1="${topY}" x2="${px}" y2="${botY}"/>`;
  }
  for (let y = yMin; y <= yMax; y = Number((y + minor).toFixed(5))) {
    const py = 250 - y * 100;
    const isMajor = Math.abs(Math.round(y / step) * step - y) < 1e-4;
    grid += `<line class="${isMajor ? "geo-grid-major" : "geo-grid-minor"}" x1="${leftX}" y1="${py}" x2="${rightX}" y2="${py}"/>`;
  }
  if (geometryState.showAxes) {
    grid += `<line class="geo-axis" x1="${leftX}" y1="250" x2="${rightX}" y2="250"/><line class="geo-axis" x1="400" y1="${topY}" x2="400" y2="${botY}"/>`;
    for (let x = xMin; x <= xMax; x = Number((x + step).toFixed(4))) {
      if (Math.abs(x) < 1e-6) continue;
      grid += `<text class="geo-axis-label" style="font-size:${fontSize}px" x="${400 + x * 100}" y="${250 + 16 / zoom}">${faNum(x)}</text>`;
    }
    for (let y = yMin; y <= yMax; y = Number((y + step).toFixed(4))) {
      if (Math.abs(y) < 1e-6) continue;
      grid += `<text class="geo-axis-label" style="font-size:${fontSize}px" x="${400 + 14 / zoom}" y="${250 - y * 100}">${faNum(y)}</text>`;
    }
  }
  axesLayer.innerHTML = grid;
  const graphs = Array.isArray(geometryState.graphs) ? geometryState.graphs : [];
  graphLayer.innerHTML = graphs
    .map((g) => {
      const pts = [];
      for (let px = 0; px <= 800; px += 8) {
        const x = (px - 400) / 100;
        const y = g.a * x * x + g.b * x + g.c;
        const py = 250 - y * 100;
        if (Number.isFinite(py) && py >= -200 && py <= 700) pts.push(`${px},${py.toFixed(1)}`);
      }
      return pts.length > 1
        ? `<polyline class="geo-graph-curve" fill="none" points="${pts.join(" ")}"/>`
        : "";
    })
    .join("");
}

function renderGeometryBoard() {
  const drawing = document.getElementById("geo-drawing");
  const pointLayer = document.getElementById("geo-point-layer");
  if (!drawing || !pointLayer || !geometryState) return;
  renderGeometryAxesAndGraphs();
  let markup = "";
  geometryState.polygons.forEach((polygon, index) => {
    const points = polygon.points.map((id) => geoPoint(id)).filter(Boolean);
    if (points.length >= 3)
      markup += `<polygon class="geo-polygon ${geometryState.activeObject?.type === "polygon" && geometryState.activeObject.index === index ? "active-object" : ""}" points="${points.map((point) => `${point.x},${point.y}`).join(" ")}"/>`;
  });
  (geometryState.lines || []).forEach((line) => {
    const a = geoPoint(line.a),
      b = geoPoint(line.b);
    if (a && b && (a.x !== b.x || a.y !== b.y)) {
      const dx = b.x - a.x,
        dy = b.y - a.y;
      markup += `<line class="geo-line-inf" x1="${a.x - dx * 20}" y1="${a.y - dy * 20}" x2="${a.x + dx * 20}" y2="${a.y + dy * 20}"/>`;
    }
  });
  (geometryState.rays || []).forEach((ray) => {
    const a = geoPoint(ray.a),
      b = geoPoint(ray.b);
    if (a && b && (a.x !== b.x || a.y !== b.y)) {
      const dx = b.x - a.x,
        dy = b.y - a.y;
      markup += `<line class="geo-ray" x1="${a.x}" y1="${a.y}" x2="${a.x + dx * 20}" y2="${a.y + dy * 20}"/>`;
    }
  });
  (geometryState.vectors || []).forEach((vec) => {
    const a = geoPoint(vec.a),
      b = geoPoint(vec.b);
    if (a && b && (a.x !== b.x || a.y !== b.y)) {
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const hx1 = b.x - 12 * Math.cos(ang - 0.4),
        hy1 = b.y - 12 * Math.sin(ang - 0.4);
      const hx2 = b.x - 12 * Math.cos(ang + 0.4),
        hy2 = b.y - 12 * Math.sin(ang + 0.4);
      markup += `<line class="geo-vector" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><polygon class="geo-vector-head" points="${b.x},${b.y} ${hx1.toFixed(1)},${hy1.toFixed(1)} ${hx2.toFixed(1)},${hy2.toFixed(1)}"/>`;
    }
  });
  (geometryState.distances || []).forEach((d) => {
    const a = geoPoint(d.a),
      b = geoPoint(d.b);
    if (a && b) {
      const mx = (a.x + b.x) / 2,
        my = (a.y + b.y) / 2;
      markup += `<line class="geo-segment" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><text class="geo-angle-label" x="${mx}" y="${my - 8}">${faNum((geoDistance(a, b) / 100).toFixed(2))}</text>`;
    }
  });
  geometryState.segments.forEach((segment, index) => {
    const a = geoPoint(segment.a),
      b = geoPoint(segment.b);
    if (a && b)
      markup += `<line class="geo-segment ${geometryState.activeObject?.type === "segment" && geometryState.activeObject.index === index ? "active-object" : ""}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
  });
  geometryState.circles.forEach((circle, index) => {
    const center = geoPoint(circle.center),
      rim = geoPoint(circle.rim);
    if (center && rim)
      markup += `<circle class="geo-circle ${geometryState.activeObject?.type === "circle" && geometryState.activeObject.index === index ? "active-object" : ""}" cx="${center.x}" cy="${center.y}" r="${Math.max(2, geoDistance(center, rim))}"/>`;
  });
  (geometryState.angles || []).forEach((ang) => {
    const a = geoPoint(ang.a),
      v = geoPoint(ang.v),
      b = geoPoint(ang.b);
    if (a && v && b) {
      const a1 = Math.atan2(a.y - v.y, a.x - v.x);
      const a2 = Math.atan2(b.y - v.y, b.x - v.x);
      let diff = ((a2 - a1) * 180) / Math.PI;
      if (diff < 0) diff += 360;
      if (diff > 180) diff = 360 - diff;
      const mid = (a1 + a2) / 2;
      markup += `<circle class="geo-angle-arc" cx="${v.x}" cy="${v.y}" r="22"/><text class="geo-angle-label" x="${v.x + Math.cos(mid) * 34}" y="${v.y + Math.sin(mid) * 34}">${faNum(diff.toFixed(1))}°</text>`;
    }
  });
  drawing.innerHTML = markup;
  pointLayer.innerHTML = geometryState.points
    .map(
      (point) =>
        `<g class="geo-point-group ${geometrySelectedPoint === point.id ? "selected" : ""}" data-point-id="${escapeHtml(point.id)}" role="button" tabindex="0" aria-label="نقطهٔ ${escapeHtml(point.id)}، جابه‌جایی با کلیدهای جهت‌نما"><circle cx="${point.x}" cy="${point.y}" r="${geometrySelectedPoint === point.id ? 8 : 6}"/><text x="${point.x + 10}" y="${point.y - 10}">${escapeHtml(point.id)}</text></g>`,
    )
    .join("");
  renderGeometryInspector();
  const count = document.getElementById("geo-object-count");
  if (count) count.textContent = geometryObjectCount();
  const undo = document.getElementById("geo-undo");
  if (undo) undo.disabled = geometryUndoStack.length === 0;
  const algebraList = document.getElementById("geo-algebra-list");
  if (algebraList) {
    const items = [];
    geometryState.points.forEach((p) => {
      const gx = ((p.x - 400) / 100).toFixed(1);
      const gy = ((250 - p.y) / 100).toFixed(1);
      items.push(`<div class="ggb-alg-item"><span class="ggb-dot">●</span><b>${escapeHtml(p.id)}</b><span>= (${gx}, ${gy})</span></div>`);
    });
    geometryState.segments.forEach((s, i) => {
      const a = geoPoint(s.a), b = geoPoint(s.b);
      if (a && b) items.push(`<div class="ggb-alg-item"><span class="ggb-dot seg">╱</span><b>f${i + 1}</b><span>= ${(geoDistance(a, b) / 100).toFixed(2)}</span></div>`);
    });
    (geometryState.graphs || []).forEach((g, i) => {
      items.push(`<div class="ggb-alg-item"><span class="ggb-dot fn">ƒ</span><b>g${i + 1}(x)</b><span>= ${g.a ? `${g.a}x² ` : ""}${g.b ? `${g.b}x ` : ""}${g.c >= 0 ? `+ ${g.c}` : g.c}</span></div>`);
    });
    algebraList.innerHTML = items.join("") || `<p class="ggb-alg-empty">هنوز موردی رسم نشده است.</p>`;
  }
}

function renderGeometryInspector() {
  const state = geometryState;
  const shapeName = document.getElementById("geo-shape-name");
  const boardTitle = document.getElementById("geo-board-title");
  if (!state) return;
  const active = state.activeObject || {
    type: state.polygons.length ? "polygon" : state.circles.length ? "circle" : "segment",
    index: 0,
  };
  let name = "بدون شکل",
    area = "—",
    perimeter = "—",
    sides = "—";
  if (active.type === "polygon" && state.polygons[active.index]) {
    const ids = state.polygons[active.index].points;
    const points = ids.map(geoPoint).filter(Boolean);
    name = `${points.length === 3 ? "مثلث" : "چندضلعی"} ${ids.join("")}`;
    if (points.length >= 3) {
      const lengths = points.map(
        (point, index) => geoDistance(point, points[(index + 1) % points.length]) / geoUnit,
      );
      const signedArea =
        points.reduce(
          (sum, point, index) =>
            sum +
            point.x * points[(index + 1) % points.length].y -
            points[(index + 1) % points.length].x * point.y,
          0,
        ) / 2;
      area = `${faNum(Math.abs(signedArea) / (geoUnit * geoUnit), 2)} واحد²`;
      perimeter = `${faNum(
        lengths.reduce((sum, length) => sum + length, 0),
        2,
      )} واحد`;
      sides = lengths.map((length) => faNum(length, 1)).join(" · ");
    }
  } else if (active.type === "circle" && state.circles[active.index]) {
    const circle = state.circles[active.index],
      center = geoPoint(circle.center),
      rim = geoPoint(circle.rim);
    if (center && rim) {
      const radius = geoDistance(center, rim) / geoUnit;
      name = `دایره با مرکز ${circle.center}`;
      area = `${faNum(Math.PI * radius * radius, 2)} واحد²`;
      perimeter = `${faNum(2 * Math.PI * radius, 2)} واحد`;
      sides = `شعاع: ${faNum(radius, 1)} واحد`;
    }
  } else if (active.type === "segment" && state.segments[active.index]) {
    const segment = state.segments[active.index],
      a = geoPoint(segment.a),
      b = geoPoint(segment.b);
    if (a && b) {
      name = `پاره‌خط ${segment.a}${segment.b}`;
      perimeter = `${faNum(geoDistance(a, b) / geoUnit, 2)} واحد`;
      sides = "۱ پاره‌خط";
      area = "—";
    }
  } else if (state.polygons.length) {
    state.activeObject = { type: "polygon", index: state.polygons.length - 1 };
    return renderGeometryInspector();
  } else if (state.circles.length) {
    state.activeObject = { type: "circle", index: state.circles.length - 1 };
    return renderGeometryInspector();
  } else if (state.segments.length) {
    state.activeObject = { type: "segment", index: state.segments.length - 1 };
    return renderGeometryInspector();
  }
  if (shapeName) shapeName.textContent = name;
  if (boardTitle) boardTitle.textContent = name;
  document.getElementById("geo-area").textContent = area;
  document.getElementById("geo-perimeter").textContent = perimeter;
  document.getElementById("geo-sides").textContent = sides;
  const point = state.points.find((item) => item.id === geometrySelectedPoint);
  document.getElementById("geo-selected-name").textContent = point
    ? `نقطهٔ ${point.id}`
    : "هیچ‌کدام";
  document.getElementById("geo-x").textContent = point ? faNum(point.x / geoUnit, 1) : "—";
  document.getElementById("geo-y").textContent = point ? faNum((500 - point.y) / geoUnit, 1) : "—";
  document.getElementById("geo-delete-point").disabled = !point;
}

function persistNewGeometryObject(type, object) {
  saveGeometryUndo();
  geometryState[type].push(object);
  geometryState.activeObject = {
    type: type === "polygons" ? "polygon" : type === "circles" ? "circle" : "segment",
    index: geometryState[type].length - 1,
  };
  geometryPendingPoints = [];
  renderGeometryBoard();
  saveGeometryProgress();
}

function handleGeometryCanvasClick(event) {
  if (!geometryState || geometryDraggedPoint) return;
  if (geoSuppressClick) {
    geoSuppressClick = false;
    return;
  }
  const targetPoint = event.target.closest("[data-point-id]")?.dataset.pointId || null;
  const position = geometryCoordinate(event);
  if (geometryTool === "pan") return;
  if (geometryTool === "select") {
    geometrySelectedPoint = targetPoint;
    renderGeometryBoard();
    return;
  }
  if (geometryTool === "point") {
    if (!targetPoint) addGeometryPoint(position);
    else {
      geometrySelectedPoint = targetPoint;
      renderGeometryBoard();
    }
    return;
  }
  let pointId = targetPoint;
  if (!pointId) pointId = addGeometryPoint(position);
  else {
    geometrySelectedPoint = pointId;
    renderGeometryBoard();
  }
  if (geometryTool === "segment") {
    if (!geometryPendingPoints.length) {
      geometryPendingPoints = [pointId];
      document.getElementById("geo-tool-hint").textContent =
        `نقطهٔ ${pointId} انتخاب شد؛ نقطهٔ دوم را بزن.`;
    } else if (geometryPendingPoints[0] !== pointId)
      persistNewGeometryObject("segments", { a: geometryPendingPoints[0], b: pointId });
  } else if (geometryTool === "line") {
    if (!geometryPendingPoints.length) {
      geometryPendingPoints = [pointId];
      document.getElementById("geo-tool-hint").textContent =
        `نقطهٔ ${pointId} انتخاب شد؛ نقطهٔ دوم خط را بزن.`;
    } else if (geometryPendingPoints[0] !== pointId) {
      saveGeometryUndo();
      geometryState.lines = geometryState.lines || [];
      geometryState.lines.push({ a: geometryPendingPoints[0], b: pointId });
      geometryPendingPoints = [];
      renderGeometryBoard();
      saveGeometryProgress();
    }
  } else if (geometryTool === "ray") {
    if (!geometryPendingPoints.length) {
      geometryPendingPoints = [pointId];
      document.getElementById("geo-tool-hint").textContent =
        `مبدأ ${pointId} انتخاب شد؛ نقطهٔ دوم نیم‌خط را بزن.`;
    } else if (geometryPendingPoints[0] !== pointId) {
      saveGeometryUndo();
      geometryState.rays = geometryState.rays || [];
      geometryState.rays.push({ a: geometryPendingPoints[0], b: pointId });
      geometryPendingPoints = [];
      renderGeometryBoard();
      saveGeometryProgress();
    }
  } else if (geometryTool === "midpoint") {
    if (!geometryPendingPoints.length) {
      geometryPendingPoints = [pointId];
      document.getElementById("geo-tool-hint").textContent =
        `نقطهٔ ${pointId} انتخاب شد؛ نقطهٔ دوم را بزن.`;
    } else if (geometryPendingPoints[0] !== pointId) {
      const p1 = geoPoint(geometryPendingPoints[0]),
        p2 = geoPoint(pointId);
      if (p1 && p2) addGeometryPoint({ x: Math.round((p1.x + p2.x) / 2), y: Math.round((p1.y + p2.y) / 2) });
      geometryPendingPoints = [];
    }
  } else if (geometryTool === "angle") {
    if (!geometryPendingPoints.includes(pointId)) geometryPendingPoints.push(pointId);
    document.getElementById("geo-tool-hint").textContent =
      `${faNum(geometryPendingPoints.length)} از ۳ نقطه برای زاویه انتخاب شد.`;
    if (geometryPendingPoints.length === 3) {
      saveGeometryUndo();
      geometryState.angles = geometryState.angles || [];
      geometryState.angles.push({
        a: geometryPendingPoints[0],
        v: geometryPendingPoints[1],
        b: geometryPendingPoints[2],
      });
      geometryPendingPoints = [];
      renderGeometryBoard();
      saveGeometryProgress();
    }
  } else if (geometryTool === "circle") {
    if (!geometryPendingPoints.length) {
      geometryPendingPoints = [pointId];
      document.getElementById("geo-tool-hint").textContent =
        `مرکز ${pointId} انتخاب شد؛ نقطه‌ای روی محیط را بزن.`;
    } else if (geometryPendingPoints[0] !== pointId)
      persistNewGeometryObject("circles", { center: geometryPendingPoints[0], rim: pointId });
  } else if (geometryTool === "vector") {
    if (!geometryPendingPoints.length) {
      geometryPendingPoints = [pointId];
      document.getElementById("geo-tool-hint").textContent = `مبدأ بردار ${pointId} انتخاب شد؛ انتهای بردار را بزن.`;
    } else if (geometryPendingPoints[0] !== pointId) {
      saveGeometryUndo();
      geometryState.vectors = geometryState.vectors || [];
      geometryState.vectors.push({ a: geometryPendingPoints[0], b: pointId });
      geometryPendingPoints = [];
      renderGeometryBoard();
      saveGeometryProgress();
    }
  } else if (geometryTool === "polygon") {
    if (geometryPendingPoints.length >= 3 && geometryPendingPoints[0] === pointId) {
      persistNewGeometryObject("polygons", { points: [...geometryPendingPoints] });
    } else if (!geometryPendingPoints.includes(pointId)) {
      geometryPendingPoints.push(pointId);
      document.getElementById("geo-tool-hint").textContent =
        `${faNum(geometryPendingPoints.length)} نقطه انتخاب شد؛ برای بستن روی ${geometryPendingPoints[0]} کلیک کن.`;
    }
  } else if (geometryTool === "bisector") {
    if (!geometryPendingPoints.length) {
      geometryPendingPoints = [pointId];
      document.getElementById("geo-tool-hint").textContent = `نقطهٔ ${pointId} انتخاب شد؛ نقطهٔ دوم را بزن.`;
    } else if (geometryPendingPoints[0] !== pointId) {
      const p1 = geoPoint(geometryPendingPoints[0]),
        p2 = geoPoint(pointId);
      if (p1 && p2) {
        const mx = (p1.x + p2.x) / 2,
          my = (p1.y + p2.y) / 2;
        const dx = -(p2.y - p1.y),
          dy = p2.x - p1.x;
        const mId = addGeometryPoint({ x: Math.round(mx), y: Math.round(my) });
        const nId = addGeometryPoint({ x: Math.round(mx + dx * 0.5), y: Math.round(my + dy * 0.5) });
        geometryState.lines = geometryState.lines || [];
        geometryState.lines.push({ a: mId, b: nId });
        renderGeometryBoard();
        saveGeometryProgress();
      }
      geometryPendingPoints = [];
    }
  } else if (geometryTool === "distance") {
    if (!geometryPendingPoints.length) {
      geometryPendingPoints = [pointId];
      document.getElementById("geo-tool-hint").textContent = `نقطهٔ ${pointId} انتخاب شد؛ نقطهٔ دوم را بزن.`;
    } else if (geometryPendingPoints[0] !== pointId) {
      saveGeometryUndo();
      geometryState.distances = geometryState.distances || [];
      geometryState.distances.push({ a: geometryPendingPoints[0], b: pointId });
      geometryPendingPoints = [];
      renderGeometryBoard();
      saveGeometryProgress();
    }
  } else if (geometryTool === "triangle") {
    if (!geometryPendingPoints.includes(pointId)) geometryPendingPoints.push(pointId);
    document.getElementById("geo-tool-hint").textContent =
      `${faNum(geometryPendingPoints.length)} از ۳ نقطه انتخاب شد.`;
    if (geometryPendingPoints.length === 3)
      persistNewGeometryObject("polygons", { points: [...geometryPendingPoints] });
  }
}

function initGeometryBoard() {
  const canvas = document.getElementById("ggb-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const colors = ["#2563eb", "#dc2626", "#16a34a", "#9333ea", "#ea580c", "#0891b2"];
  let colorIdx = 0;
  const nextColor = () => colors[colorIdx++ % colors.length];

  let view = { ox: 0, oy: 0, scale: 60 }; // scale = pixels per math unit
  let showAxes = true;
  let tool = "select";
  let pending = [];
  let dragPointId = null;
  let panStart = null;
  let undoStack = [];

  let state = {
    points: [
      { id: "A", x: -2, y: 1, color: "#2563eb", visible: true },
      { id: "B", x: 2, y: 1, color: "#2563eb", visible: true },
      { id: "C", x: 0, y: 3, color: "#2563eb", visible: true },
    ],
    objects: [
      { id: "s1", type: "segment", a: "A", b: "B", color: "#16a34a", visible: true },
      { id: "s2", type: "segment", a: "B", b: "C", color: "#16a34a", visible: true },
      { id: "s3", type: "segment", a: "C", b: "A", color: "#16a34a", visible: true },
    ],
    graphs: [],
    sliders: {},
  };

  const cloneState = () => JSON.parse(JSON.stringify(state));
  const pushUndo = () => { undoStack.push(cloneState()); if (undoStack.length > 30) undoStack.shift(); };
  const getPt = (id) => state.points.find((p) => p.id === id);
  const nextLabel = () => {
    const used = new Set(state.points.map((p) => p.id));
    for (let i = 65; i <= 90; i++) {
      const ch = String.fromCharCode(i);
      if (!used.has(ch)) return ch;
    }
    return "P" + (state.points.length + 1);
  };

  function toScreen(mx, my) {
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 500;
    return { x: w / 2 + view.ox + mx * view.scale, y: h / 2 + view.oy - my * view.scale };
  }
  function toMath(sx, sy) {
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 500;
    return { x: (sx - w / 2 - view.ox) / view.scale, y: (h / 2 + view.oy - sy) / view.scale };
  }

  function niceStep() {
    const targetPx = 80;
    const raw = targetPx / view.scale;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / pow;
    if (norm < 1.5) return 1 * pow;
    if (norm < 3.5) return 2 * pow;
    if (norm < 7.5) return 5 * pow;
    return 10 * pow;
  }

  function evalExpr(expr, xVal) {
    try {
      let s = String(expr || "")
        .replace(/\s+/g, "")
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/−/g, "-")
        .replace(/\^/g, "**")
        .replace(/(\d)([a-zA-Z(])/g, "$1*$2")
        .replace(/([a-zA-Z)])(\d)/g, "$1*$2")
        .replace(/\bpi\b/gi, "Math.PI")
        .replace(/\be\b/g, "Math.E")
        .replace(/\b(sin|cos|tan|sqrt|abs|log|exp)\b/g, "Math.$1");
      const scope = { x: xVal, ...state.sliders };
      const keys = Object.keys(scope);
      const vals = Object.values(scope);
      const fn = new Function(...keys, "return (" + s + ");");
      const res = fn(...vals);
      return Number.isFinite(res) ? res : NaN;
    } catch (_) {
      return NaN;
    }
  }

  function draw() {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 500;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    const step = niceStep();
    const minor = step / 5;
    const left = toMath(0, 0).x;
    const right = toMath(w, 0).x;
    const top = toMath(0, 0).y;
    const bottom = toMath(0, h).y;

    // Minor grid
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#e2e8f0";
    ctx.beginPath();
    for (let x = Math.floor(left / minor) * minor; x <= right; x += minor) {
      const sx = Math.round(toScreen(x, 0).x) + 0.5;
      ctx.moveTo(sx, 0); ctx.lineTo(sx, h);
    }
    for (let y = Math.floor(bottom / minor) * minor; y <= top; y += minor) {
      const sy = Math.round(toScreen(0, y).y) + 0.5;
      ctx.moveTo(0, sy); ctx.lineTo(w, sy);
    }
    ctx.stroke();

    // Major grid
    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath();
    for (let x = Math.floor(left / step) * step; x <= right; x += step) {
      const sx = Math.round(toScreen(x, 0).x) + 0.5;
      ctx.moveTo(sx, 0); ctx.lineTo(sx, h);
    }
    for (let y = Math.floor(bottom / step) * step; y <= top; y += step) {
      const sy = Math.round(toScreen(0, y).y) + 0.5;
      ctx.moveTo(0, sy); ctx.lineTo(w, sy);
    }
    ctx.stroke();

    // Axes
    if (showAxes) {
      const origin = toScreen(0, 0);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, Math.round(origin.y) + 0.5); ctx.lineTo(w, Math.round(origin.y) + 0.5);
      ctx.moveTo(Math.round(origin.x) + 0.5, 0); ctx.lineTo(Math.round(origin.x) + 0.5, h);
      ctx.stroke();

      ctx.fillStyle = "#475569";
      ctx.font = "11px system-ui, sans-serif";
      ctx.textAlign = "center";
      for (let x = Math.floor(left / step) * step; x <= right; x += step) {
        if (Math.abs(x) < 1e-9) continue;
        const sx = toScreen(x, 0).x;
        const label = Number(x.toFixed(4)).toString();
        ctx.fillText(label, sx, Math.min(h - 6, Math.max(14, origin.y + 15)));
      }
      ctx.textAlign = "left";
      for (let y = Math.floor(bottom / step) * step; y <= top; y += step) {
        if (Math.abs(y) < 1e-9) continue;
        const sy = toScreen(0, y).y;
        const label = Number(y.toFixed(4)).toString();
        ctx.fillText(label, Math.min(w - 28, Math.max(6, origin.x + 6)), sy + 4);
      }
    }

    // Graphs
    state.graphs.forEach((g) => {
      if (!g.visible) return;
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let started = false;
      for (let sx = 0; sx <= w; sx += 2) {
        const mx = toMath(sx, 0).x;
        const my = evalExpr(g.expr, mx);
        if (!Number.isFinite(my) || Math.abs(my) > 1e5) { started = false; continue; }
        const sy = toScreen(mx, my).y;
        if (sy < -500 || sy > h + 500) { started = false; continue; }
        if (!started) { ctx.moveTo(sx, sy); started = true; }
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    });

    // Geometry objects
    state.objects.forEach((obj) => {
      if (!obj.visible) return;
      ctx.strokeStyle = obj.color;
      ctx.fillStyle = obj.color;
      ctx.lineWidth = 2;
      if (obj.type === "segment" || obj.type === "line" || obj.type === "ray" || obj.type === "vector") {
        const p1 = getPt(obj.a), p2 = getPt(obj.b);
        if (!p1 || !p2) return;
        const s1 = toScreen(p1.x, p1.y), s2 = toScreen(p2.x, p2.y);
        const dx = s2.x - s1.x, dy = s2.y - s1.y;
        ctx.beginPath();
        if (obj.type === "segment" || obj.type === "vector") {
          ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y);
        } else if (obj.type === "ray") {
          ctx.moveTo(s1.x, s1.y); ctx.lineTo(s1.x + dx * 50, s1.y + dy * 50);
        } else {
          ctx.moveTo(s1.x - dx * 50, s1.y - dy * 50); ctx.lineTo(s1.x + dx * 50, s1.y + dy * 50);
        }
        ctx.stroke();
        if (obj.type === "vector" && (dx || dy)) {
          const ang = Math.atan2(dy, dx);
          ctx.beginPath();
          ctx.moveTo(s2.x, s2.y);
          ctx.lineTo(s2.x - 12 * Math.cos(ang - 0.35), s2.y - 12 * Math.sin(ang - 0.35));
          ctx.lineTo(s2.x - 12 * Math.cos(ang + 0.35), s2.y - 12 * Math.sin(ang + 0.35));
          ctx.closePath();
          ctx.fill();
        }
      } else if (obj.type === "semicircle") {
        const p1 = getPt(obj.a), p2 = getPt(obj.b);
        if (!p1 || !p2) return;
        const s1 = toScreen(p1.x, p1.y), s2 = toScreen(p2.x, p2.y);
        const cx = (s1.x + s2.x) / 2, cy = (s1.y + s2.y) / 2;
        const rad = Math.hypot(s2.x - s1.x, s2.y - s1.y) / 2;
        const ang = Math.atan2(s2.y - s1.y, s2.x - s1.x);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2, rad), ang, ang + Math.PI, true);
        ctx.stroke();
      } else if (obj.type === "distance") {
        const p1 = getPt(obj.a), p2 = getPt(obj.b);
        if (!p1 || !p2) return;
        const s1 = toScreen(p1.x, p1.y), s2 = toScreen(p2.x, p2.y);
        ctx.beginPath();
        ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y);
        ctx.stroke();
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText(dist.toFixed(2), (s1.x + s2.x) / 2 + 6, (s1.y + s2.y) / 2 - 6);
      } else if (obj.type === "circle") {
        const c = getPt(obj.a), r = getPt(obj.b);
        if (!c || !r) return;
        const sc = toScreen(c.x, c.y), sr = toScreen(r.x, r.y);
        const rad = Math.hypot(sr.x - sc.x, sr.y - sc.y);
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, Math.max(2, rad), 0, Math.PI * 2);
        ctx.stroke();
      } else if (obj.type === "polygon") {
        const pts = obj.points.map(getPt).filter(Boolean).map((p) => toScreen(p.x, p.y));
        if (pts.length >= 3) {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          pts.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
          ctx.closePath();
          ctx.fillStyle = obj.color + "22";
          ctx.fill();
          ctx.stroke();
        }
      } else if (obj.type === "angle") {
        const p1 = getPt(obj.a), v = getPt(obj.v), p2 = getPt(obj.b);
        if (!p1 || !v || !p2) return;
        const sv = toScreen(v.x, v.y), s1 = toScreen(p1.x, p1.y), s2 = toScreen(p2.x, p2.y);
        const a1 = Math.atan2(s1.y - sv.y, s1.x - sv.x);
        const a2 = Math.atan2(s2.y - sv.y, s2.x - sv.x);
        let deg = Math.abs(((a2 - a1) * 180) / Math.PI);
        if (deg > 180) deg = 360 - deg;
        ctx.beginPath();
        ctx.arc(sv.x, sv.y, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText(deg.toFixed(1) + "°", sv.x + 26, sv.y - 6);
      }
    });

    // Points
    state.points.forEach((p) => {
      if (!p.visible) return;
      const sp = toScreen(p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText(p.id, sp.x + 9, sp.y - 8);
    });
  }

  function renderAlgebra() {
    const list = document.getElementById("geo-algebra-list");
    if (!list) return;
    list.replaceChildren();
    const addRow = (color, visible, label, onToggle, onDelete, extra) => {
      const row = document.createElement("div");
      row.className = "ggb-alg-item";
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "ggb-vis-dot";
      dot.style.background = visible ? color : "transparent";
      dot.style.borderColor = color;
      dot.onclick = () => { onToggle(); draw(); renderAlgebra(); };
      const txt = document.createElement("span");
      txt.className = "ggb-alg-text";
      txt.textContent = label;
      const del = document.createElement("button");
      del.type = "button";
      del.className = "ggb-alg-del";
      del.textContent = "✕";
      del.onclick = () => { pushUndo(); onDelete(); draw(); renderAlgebra(); };
      row.append(dot, txt);
      if (extra) row.append(extra);
      row.append(del);
      list.append(row);
    };
    Object.entries(state.sliders).forEach(([name, val]) => {
      const slider = document.createElement("input");
      slider.type = "range"; slider.min = "-5"; slider.max = "5"; slider.step = "0.1"; slider.value = String(val);
      slider.oninput = () => { state.sliders[name] = Number(slider.value); draw(); };
      addRow("#6366f1", true, name + " = " + val, () => {}, () => { delete state.sliders[name]; }, slider);
    });
    state.graphs.forEach((g, idx) => {
      addRow(g.color, g.visible, "f" + (idx + 1) + "(x) = " + g.expr, () => { g.visible = !g.visible; }, () => { state.graphs.splice(idx, 1); });
    });
    state.points.forEach((p, idx) => {
      addRow(p.color, p.visible, p.id + " = (" + p.x.toFixed(2) + ", " + p.y.toFixed(2) + ")", () => { p.visible = !p.visible; }, () => { state.points.splice(idx, 1); });
    });
    state.objects.forEach((o, idx) => {
      addRow(o.color, o.visible, o.type + " (" + (o.a || o.points?.join(",")) + (o.b ? "," + o.b : "") + ")", () => { o.visible = !o.visible; }, () => { state.objects.splice(idx, 1); });
    });
  }

  function renderTable() {
    const tbl = document.getElementById("geo-table-list");
    if (!tbl) return;
    if (!state.graphs.length) {
      tbl.innerHTML = "<p class=\"ggb-alg-empty\">ابتدا در بخش جبر یک تابع مثل y = x^2 بنویس.</p>";
      return;
    }
    const g = state.graphs[state.graphs.length - 1];
    const rows = [-2, -1, 0, 1, 2].map((x) => "<tr><td>" + x + "</td><td>" + Number(evalExpr(g.expr, x).toFixed(2)) + "</td></tr>").join("");
    tbl.innerHTML = "<table class=\"ggb-table\"><thead><tr><th>x</th><th>f(x)</th></tr></thead><tbody>" + rows + "</tbody></table>";
  }

  function findHitPoint(sx, sy) {
    return state.points.find((p) => {
      if (!p.visible) return false;
      const sp = toScreen(p.x, p.y);
      return Math.hypot(sp.x - sx, sp.y - sy) <= 12;
    });
  }

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    const hit = findHitPoint(sx, sy);
    if (e.button === 1 || e.button === 2 || (tool === "select" && !hit)) {
      panStart = { x: e.clientX, y: e.clientY, ox: view.ox, oy: view.oy };
      canvas.style.cursor = "grabbing";
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      return;
    }
    if (tool === "select" && hit) {
      pushUndo();
      dragPointId = hit.id;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      return;
    }
    const m = toMath(sx, sy);
    const ptId = hit ? hit.id : (() => {
      pushUndo();
      const id = nextLabel();
      state.points.push({ id, x: Number(m.x.toFixed(2)), y: Number(m.y.toFixed(2)), color: "#2563eb", visible: true });
      return id;
    })();
    if (tool === "point") { pending = []; draw(); renderAlgebra(); return; }
    pending.push(ptId);
    if ((tool === "segment" || tool === "line" || tool === "ray" || tool === "vector" || tool === "circle" || tool === "semicircle" || tool === "distance") && pending.length === 2) {
      if (pending[0] !== pending[1]) {
        pushUndo();
        state.objects.push({ id: "o" + Date.now(), type: tool, a: pending[0], b: pending[1], color: nextColor(), visible: true });
      }
      pending = [];
    } else if (tool === "midpoint" && pending.length === 2) {
      const p1 = getPt(pending[0]), p2 = getPt(pending[1]);
      if (p1 && p2) {
        pushUndo();
        state.points.push({ id: nextLabel(), x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2, color: "#9333ea", visible: true });
      }
      pending = [];
    } else if (tool === "reflect" && pending.length === 2) {
      const p1 = getPt(pending[0]), p2 = getPt(pending[1]);
      if (p1 && p2) {
        pushUndo();
        state.points.push({ id: nextLabel(), x: 2 * p2.x - p1.x, y: 2 * p2.y - p1.y, color: "#ea580c", visible: true });
      }
      pending = [];
    } else if ((tool === "perpendicular" || tool === "parallel" || tool === "bisector") && pending.length === 2) {
      const p1 = getPt(pending[0]), p2 = getPt(pending[1]);
      if (p1 && p2) {
        pushUndo();
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const mx = tool === "bisector" ? (p1.x + p2.x) / 2 : p1.x;
        const my = tool === "bisector" ? (p1.y + p2.y) / 2 : p1.y;
        const nx = tool === "parallel" ? mx + dx : mx - dy;
        const ny = tool === "parallel" ? my + dy : my + dx;
        const aId = tool === "bisector" ? (() => { const id = nextLabel(); state.points.push({ id, x: mx, y: my, color: "#0891b2", visible: true }); return id; })() : pending[0];
        const bId = nextLabel();
        state.points.push({ id: bId, x: nx, y: ny, color: "#0891b2", visible: false });
        state.objects.push({ id: "o" + Date.now(), type: "line", a: aId, b: bId, color: "#0891b2", visible: true });
      }
      pending = [];
    } else if (tool === "square" && pending.length === 2) {
      const p1 = getPt(pending[0]), p2 = getPt(pending[1]);
      if (p1 && p2) {
        pushUndo();
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const p3Id = nextLabel(); state.points.push({ id: p3Id, x: p2.x - dy, y: p2.y + dx, color: "#2563eb", visible: true });
        const p4Id = nextLabel(); state.points.push({ id: p4Id, x: p1.x - dy, y: p1.y + dx, color: "#2563eb", visible: true });
        state.objects.push({ id: "o" + Date.now(), type: "polygon", points: [pending[0], pending[1], p3Id, p4Id], color: nextColor(), visible: true });
      }
      pending = [];
    } else if (tool === "triangle" && pending.length === 3) {
      pushUndo();
      state.objects.push({ id: "o" + Date.now(), type: "polygon", points: [...pending], color: nextColor(), visible: true });
      pending = [];
    } else if (tool === "angle" && pending.length === 3) {
      pushUndo();
      state.objects.push({ id: "o" + Date.now(), type: "angle", a: pending[0], v: pending[1], b: pending[2], color: "#7556e8", visible: true });
      pending = [];
    } else if (tool === "polygon" && pending.length >= 3 && pending[0] === ptId && pending.length > 3) {
      pending.pop();
      pushUndo();
      state.objects.push({ id: "o" + Date.now(), type: "polygon", points: [...pending], color: nextColor(), visible: true });
      pending = [];
    }
    draw();
    renderAlgebra();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (dragPointId) {
      const rect = canvas.getBoundingClientRect();
      const m = toMath(e.clientX - rect.left, e.clientY - rect.top);
      const p = getPt(dragPointId);
      if (p) { p.x = m.x; p.y = m.y; draw(); renderAlgebra(); }
    } else if (panStart) {
      view.ox = panStart.ox + (e.clientX - panStart.x);
      view.oy = panStart.oy + (e.clientY - panStart.y);
      draw();
    }
  });
  const endPointer = () => {
    dragPointId = null;
    panStart = null;
    canvas.style.cursor = tool === "select" ? "grab" : "crosshair";
  };
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    view.scale = Math.max(8, Math.min(400, view.scale * factor));
    draw();
  }, { passive: false });

  const toolHints = {
    select: "نقطه‌ها را بکش یا فضای خالی را برای جابه‌جایی صفحه بکش.",
    point: "روی صفحه کلیک کن تا یک نقطهٔ جدید بسازی.",
    midpoint: "دو نقطه را انتخاب کن تا نقطهٔ میانی آن‌ها ساخته شود.",
    segment: "دو نقطه را انتخاب کن تا پاره‌خط بین آن‌ها رسم شود.",
    line: "دو نقطه را انتخاب کن تا خط راست بی‌پایان رسم شود.",
    ray: "مبدأ و یک نقطهٔ دیگر را انتخاب کن تا نیم‌خط رسم شود.",
    vector: "نقطهٔ شروع و پایان بردار را انتخاب کن.",
    perpendicular: "دو نقطه را انتخاب کن تا خط عمود بر آن رسم شود.",
    parallel: "دو نقطه را انتخاب کن تا خط موازی با آن رسم شود.",
    bisector: "دو نقطه را انتخاب کن تا عمودمنصف پاره‌خط رسم شود.",
    circle: "مرکز دایره و سپس یک نقطه روی محیط آن را انتخاب کن.",
    semicircle: "دو سرِ قطر را انتخاب کن تا نیم‌دایره رسم شود.",
    triangle: "سه نقطه را انتخاب کن تا مثلث ساخته شود.",
    polygon: "نقطه‌ها را به ترتیب بزن و برای بستن، دوباره روی نقطهٔ اول کلیک کن.",
    square: "دو رأسِ یک ضلع را انتخاب کن تا مربع ساخته شود.",
    angle: "سه نقطه (ضلع اول، رأس، ضلع دوم) را انتخاب کن تا زاویه اندازه گرفته شود.",
    distance: "دو نقطه را انتخاب کن تا فاصلهٔ دقیق آن‌ها نمایش داده شود.",
    reflect: "ابتدا نقطهٔ اصلی و سپس نقطهٔ مرکز تقارن را انتخاب کن.",
  };
  document.querySelectorAll("[data-geo-tool]").forEach((btn) => {
    btn.onclick = () => {
      tool = btn.dataset.geoTool;
      pending = [];
      document.querySelectorAll("[data-geo-tool]").forEach((b) => b.classList.toggle("active", b === btn));
      const hint = document.getElementById("geo-tool-hint");
      if (hint) hint.textContent = toolHints[tool] || toolHints.select;
    };
  });
  document.getElementById("geo-algebra-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("geo-algebra-input");
    const raw = (inp?.value || "").trim();
    if (!raw) return;
    const ptMatch = raw.match(/^([A-Za-z])\s*=\s*\(\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*\)$/);
    const sliderMatch = raw.match(/^([a-z])\s*=\s*([+-]?\d*\.?\d+)$/);
    if (ptMatch) {
      pushUndo();
      state.points.push({ id: ptMatch[1].toUpperCase(), x: Number(ptMatch[2]), y: Number(ptMatch[3]), color: "#2563eb", visible: true });
    } else if (sliderMatch && sliderMatch[1] !== "x" && sliderMatch[1] !== "y") {
      pushUndo();
      state.sliders[sliderMatch[1]] = Number(sliderMatch[2]);
    } else {
      const expr = raw.replace(/^(y|f\(x\))\s*=\s*/i, "");
      pushUndo();
      state.graphs.push({ expr, color: nextColor(), visible: true });
    }
    if (inp) inp.value = "";
    draw();
    renderAlgebra();
  });
  document.getElementById("geo-clear-all")?.addEventListener("click", () => { pushUndo(); state = { points: [], objects: [], graphs: [], sliders: {} }; draw(); renderAlgebra(); });
  document.getElementById("geo-undo")?.addEventListener("click", () => { if (undoStack.length) { state = undoStack.pop(); draw(); renderAlgebra(); } });
  document.getElementById("geo-reset")?.addEventListener("click", () => { initGeometryBoard(); });
  document.getElementById("geo-home-view")?.addEventListener("click", () => { view = { ox: 0, oy: 0, scale: 60 }; draw(); });
  document.getElementById("geo-zoom-in")?.addEventListener("click", () => { view.scale = Math.min(400, view.scale * 1.25); draw(); });
  document.getElementById("geo-zoom-out")?.addEventListener("click", () => { view.scale = Math.max(8, view.scale * 0.8); draw(); });
  document.getElementById("geo-toggle-axes")?.addEventListener("click", () => { showAxes = !showAxes; draw(); });
  document.getElementById("geo-export-png")?.addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "geogebra-madar.png";
    a.click();
  });
  document.querySelectorAll("[data-ggb-tab]").forEach((btn) => {
    btn.onclick = () => {
      const tab = btn.dataset.ggbTab;
      const panel = document.getElementById("ggb-suite-panel");
      const wasActive = btn.classList.contains("active");
      if (wasActive && panel) {
        panel.hidden = !panel.hidden;
        setTimeout(draw, 20);
        return;
      }
      if (panel) panel.hidden = false;
      document.querySelectorAll("[data-ggb-tab]").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll("[data-ggb-pane]").forEach((p) => { const s = p.dataset.ggbPane === tab; p.classList.toggle("active", s); p.hidden = !s; });
      if (tab === "table") renderTable();
      setTimeout(draw, 20);
    };
  });
  document.getElementById("geo-kbd-toggle")?.addEventListener("click", () => {
    const kbd = document.getElementById("geo-math-kbd");
    if (kbd) kbd.hidden = !kbd.hidden;
  });
  function applyAiDrawCommands(rawText) {
    const text = String(rawText || "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    let drew = false;
    for (const m of text.matchAll(/\[CIRCLE:\s*([A-Za-z])\s*,\s*([+-]?\d*\.?\d+)\s*\]/gi)) {
      const cId = m[1].toUpperCase();
      let center = getPt(cId);
      if (!center) { center = { id: cId, x: 0, y: 0, color: "#2563eb", visible: true }; state.points.push(center); }
      const rId = nextLabel();
      state.points.push({ id: rId, x: center.x + Math.abs(Number(m[2])), y: center.y, color: "#2563eb", visible: true });
      state.objects.push({ id: "o" + Date.now() + Math.random(), type: "circle", a: cId, b: rId, color: nextColor(), visible: true });
      drew = true;
    }
    for (const m of text.matchAll(/\[CIRCLE:\s*\(\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*\)\s*,\s*([+-]?\d*\.?\d+)\s*\]/gi)) {
      const cx = Number(m[1]), cy = Number(m[2]), r = Math.abs(Number(m[3]));
      const cId = nextLabel(); state.points.push({ id: cId, x: cx, y: cy, color: "#2563eb", visible: true });
      const rId = nextLabel(); state.points.push({ id: rId, x: cx + r, y: cy, color: "#2563eb", visible: true });
      state.objects.push({ id: "o" + Date.now() + Math.random(), type: "circle", a: cId, b: rId, color: nextColor(), visible: true });
      drew = true;
    }
    const drawMatches = [...text.matchAll(/\[DRAW:\s*([^\]]+)\]/gi)];
    drawMatches.forEach((m) => {
      const expr = m[1].replace(/^(y|f\(x\))\s*=\s*/i, "").trim();
      if (expr) {
        state.graphs.push({ expr, color: nextColor(), visible: true });
        drew = true;
      }
    });
    const ptMatches = [...text.matchAll(/\[POINT:\s*([A-Za-z])\s*=\s*\(\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*\)\]/gi)];
    ptMatches.forEach((m) => {
      const id = m[1].toUpperCase();
      if (!getPt(id)) {
        state.points.push({ id, x: Number(m[2]), y: Number(m[3]), color: "#2563eb", visible: true });
        drew = true;
      }
    });
    const segMatches = [...text.matchAll(/\[SEGMENT:\s*([A-Za-z])\s*,\s*([A-Za-z])\s*\]/gi)];
    segMatches.forEach((m) => {
      state.objects.push({ id: "o" + Date.now() + Math.random(), type: "segment", a: m[1].toUpperCase(), b: m[2].toUpperCase(), color: nextColor(), visible: true });
      drew = true;
    });
    if (drew) { draw(); renderAlgebra(); }
  }
  document.getElementById("geo-ai-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const inp = document.getElementById("geo-ai-input");
    const log = document.getElementById("geo-ai-log");
    const q = (inp?.value || "").trim();
    if (!q || !log) return;
    inp.value = "";
    const addMsg = (role, txt) => {
      log.querySelector(".ggb-alg-empty")?.remove();
      const div = document.createElement("div");
      div.className = `ggb-ai-msg ${role === "user" ? "is-user" : "is-bot"}`;
      div.textContent = txt.replace(/\[(DRAW|POINT|SEGMENT):[^\]]+\]/gi, "").trim();
      log.append(div);
      log.scrollTop = log.scrollHeight;
    };
    addMsg("user", q);
    let reply = "";
    if (MadarLLMClient.isConfigured()) {
      try {
        const boardSummary = `Points: ${state.points.map((p) => `${p.id}(${p.x.toFixed(1)},${p.y.toFixed(1)})`).join(", ")}. Graphs: ${state.graphs.map((g) => g.expr).join(", ")}.`;
        const context = `You are RiaziYar teaching on a GeoGebra-like board. Current board: ${boardSummary}. You can draw on the board by including tags like [DRAW: x^2 - 2] or [POINT: P=(1,2)] or [SEGMENT: A,B] in your reply. Explain clearly in Persian.`;
        reply = await MadarLLMClient.chat({ message: q, history: [], context });
      } catch (_) {
        reply = "";
      }
    }
    if (!reply) {
      if (/سهمی|درجه\s*دو|parabola/i.test(q)) {
        reply = "این یک سهمی با معادلهٔ y = x^2 - 2 است که روی صفحه رسم کردم؛ رأس آن در (0, -2) قرار دارد. [DRAW: x^2 - 2]";
      } else if (/خط|معادله/i.test(q)) {
        reply = "نمودار خط راست y = 2x + 1 را رسم کردم؛ شیب خط ۲ و عرض از مبدأ ۱ است. [DRAW: 2*x + 1]";
      } else if (/مثلث|فیثاغورس/i.test(q)) {
        reply = "یک مثلث قائم‌الزاویه با رأس‌های D، E و F رسم کردم. [POINT: D=(0,0)] [POINT: E=(3,0)] [POINT: F=(0,4)] [SEGMENT: D,E] [SEGMENT: E,F] [SEGMENT: F,D]";
      } else {
        reply = MadarTutorEngine.respond(q, getStudentProgress(), []).text;
      }
    }
    let drew = applyAiDrawCommands(reply);
    if (!drew && /نیم[\s‌]*دایره/i.test(q)) {
      const numMatch = q.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).match(/(\d*\.?\d+)/);
      const d = numMatch ? Number(numMatch[1]) : 4;
      const p1 = nextLabel(); state.points.push({ id: p1, x: 0, y: 0, color: "#2563eb", visible: true });
      const p2 = nextLabel(); state.points.push({ id: p2, x: d, y: 0, color: "#2563eb", visible: true });
      state.objects.push({ id: "o" + Date.now(), type: "semicircle", a: p1, b: p2, color: nextColor(), visible: true });
      draw(); renderAlgebra();
      drew = true;
    }
    addMsg("bot", drew ? `${reply}\n✓ روی صفحه رسم شد.` : reply);
  });
  document.querySelectorAll("[data-kbd]").forEach((btn) => {
    btn.onclick = () => {
      const inp = document.getElementById("geo-algebra-input");
      if (!inp) return;
      const k = btn.dataset.kbd;
      if (k === "BACK") inp.value = inp.value.slice(0, -1);
      else if (k === "ENTER") document.getElementById("geo-algebra-form")?.requestSubmit();
      else inp.value += k;
      inp.focus();
    };
  });
  window.addEventListener("resize", draw);
  draw();
  renderAlgebra();
}

function greatestCommonDivisor(a, b) {
  return b ? greatestCommonDivisor(b, a % b) : Math.abs(a);
}
function reducedFraction(n, d) {
  const gcd = greatestCommonDivisor(n, d) || 1;
  return `${n / gcd}/${d / gcd}`;
}
function shuffleArray(values) {
  return [...values].sort(() => Math.random() - 0.5);
}

function resolveQuestionTopic(choice, progress) {
  if (choice !== "auto") return choice;
  const topic = MadarQuestionEngine.recommendTopic(progress.questionStudio.topics || {});
  if (progress.tutor.diagnostic.done && progress.questionStudio.generated === 0) {
    if (progress.tutor.diagnostic.score === 3) return "similarity";
    if (progress.tutor.diagnostic.score <= 1) return "probability";
  }
  return topic;
}

function resolveQuestionDifficulty(choice, progress) {
  if (choice !== "adaptive") return choice;
  const diagnostic = progress.tutor.diagnostic;
  if (diagnostic.done && diagnostic.score <= 1) return "easy";
  if (progress.questionStudio.answered >= 3) {
    const accuracy = progress.questionStudio.correct / progress.questionStudio.answered;
    if (accuracy < 0.55) return "easy";
    if (accuracy >= 0.85) return "challenge";
  }
  if (diagnostic.done && diagnostic.score === 3) return "challenge";
  return "standard";
}

function numericOptions(correct, distractors) {
  const values = [Number(correct)];
  [
    ...distractors,
    Number(correct) + 2,
    Number(correct) - 2,
    Number(correct) + 3,
    Number(correct) - 3,
  ].forEach((value) => {
    if (Number.isFinite(value) && !values.includes(value) && values.length < 4) values.push(value);
  });
  return shuffleArray(values).map((value) => ({ value: String(value), label: faNum(value) }));
}

function createGeneratedQuestion(topic, difficulty) {
  return MadarQuestionEngine.generate(topic, difficulty);
}

function renderQuestionStudioStats() {
  const stats = getStudentProgress().questionStudio;
  document.getElementById("qs-stat-generated").textContent = faNum(stats.generated);
  document.getElementById("qs-stat-answered").textContent = faNum(stats.answered);
  document.getElementById("qs-stat-correct").textContent = faNum(stats.correct);
  const note = document.getElementById("qs-performance-note");
  if (stats.answered === 0) note.textContent = "با هر پاسخ، سطح پیشنهادی دقیق‌تر می‌شود.";
  else {
    const accuracy = stats.correct / stats.answered;
    note.textContent =
      accuracy < 0.55
        ? "پیشنهاد بعدی: مرور آسان‌تر و راهنمایی بیشتر."
        : accuracy >= 0.85
          ? "عملکرد عالی؛ آمادهٔ سؤال چالشی‌تری."
          : "پیشنهاد بعدی: تمرین هم‌سطح برای تثبیت.";
  }
}

function setQuestionAdaptiveMessage() {
  const progress = getStudentProgress();
  const topic = resolveQuestionTopic(document.getElementById("qs-topic").value, progress);
  const difficulty = resolveQuestionDifficulty(
    document.getElementById("qs-difficulty").value,
    progress,
  );
  document.getElementById("qs-adaptive-message").textContent =
    `${questionTopicNames[topic]} · سطح ${difficulty === "easy" ? "آسان" : difficulty === "challenge" ? "چالشی" : "معمولی"}، بر اساس سابقهٔ همین پروفایل.`;
}

function renderGeneratedQuestion(question) {
  document.getElementById("qs-topic-tag").textContent = questionTopicNames[question.topic];
  document.getElementById("qs-difficulty-tag").textContent =
    question.difficulty === "easy"
      ? "آسان"
      : question.difficulty === "challenge"
        ? "چالشی"
        : "معمولی";
  const progress = getStudentProgress().questionStudio;
  document.getElementById("qs-question-number").textContent = `سؤال ${faNum(progress.generated)}`;
  document.getElementById("qs-question-content").innerHTML =
    `<h2>${question.prompt}</h2><p>${question.context}</p>`;
  document.getElementById("qs-options").innerHTML = question.options
    .map(
      (option) =>
        `<button type="button" class="generated-option" data-question-answer="${escapeHtml(option.value)}">${escapeHtml(option.label)}</button>`,
    )
    .join("");
  document.getElementById("qs-feedback").textContent = "";
  document.getElementById("qs-feedback").className = "generated-feedback";
  document.getElementById("qs-solution").hidden = true;
  document.getElementById("qs-solution").innerHTML = "";
  document.getElementById("qs-check-button").disabled = true;
  document.getElementById("qs-check-button").hidden = false;
  document.getElementById("qs-next-button").hidden = true;
  document.getElementById("qs-hint-button").disabled = false;
  document.getElementById("qs-hint-button").innerHTML = "راهنمایی مرحله‌ای <span>↓</span>";
  generatedQuestionHintIndex = 0;
  generatedQuestionAttempts = 0;
  generatedQuestionAnswered = false;
  selectedGeneratedAnswer = null;
  document.getElementById("qs-options").onclick = (event) => {
    const option = event.target.closest("[data-question-answer]");
    if (!option || option.disabled) return;
    document
      .querySelectorAll(".generated-option")
      .forEach((button) => button.classList.remove("selected"));
    option.classList.add("selected");
    selectedGeneratedAnswer = option.dataset.questionAnswer;
    document.getElementById("qs-check-button").disabled = false;
  };
}

function generateStudioQuestion() {
  const progress = getStudentProgress();
  const topic = resolveQuestionTopic(document.getElementById("qs-topic").value, progress);
  const difficulty = resolveQuestionDifficulty(
    document.getElementById("qs-difficulty").value,
    progress,
  );
  currentGeneratedQuestion = createGeneratedQuestion(topic, difficulty);
  progress.questionStudio.generated += 1;
  progress.questionStudio.topics[topic] ||= { generated: 0, answered: 0, correct: 0 };
  progress.questionStudio.topics[topic].generated += 1;
  saveStudentProgress(progress);
  renderGeneratedQuestion(currentGeneratedQuestion);
  renderQuestionStudioStats();
  setQuestionAdaptiveMessage();
}

function checkGeneratedAnswer() {
  if (!currentGeneratedQuestion || !selectedGeneratedAnswer || generatedQuestionAnswered) return;
  const feedback = document.getElementById("qs-feedback");
  const correct = MadarQuestionEngine.isCorrect(currentGeneratedQuestion, selectedGeneratedAnswer);
  if (!correct && generatedQuestionAttempts === 0) {
    generatedQuestionAttempts++;
    feedback.textContent = "هنوز درست نیست؛ یک راهنمایی بگیر و دوباره تلاش کن.";
    feedback.className = "generated-feedback retry";
    [...document.querySelectorAll(".generated-option")]
      .find((button) => button.dataset.questionAnswer === selectedGeneratedAnswer)
      ?.classList.add("incorrect");
    selectedGeneratedAnswer = null;
    document.querySelectorAll(".generated-option").forEach((button) => {
      button.classList.remove("selected", "incorrect");
    });
    document.getElementById("qs-check-button").disabled = true;
    return;
  }
  generatedQuestionAnswered = true;
  const progress = getStudentProgress();
  progress.questionStudio.answered += 1;
  const topicStats = (progress.questionStudio.topics[currentGeneratedQuestion.topic] ||= {
    generated: 0,
    answered: 0,
    correct: 0,
  });
  topicStats.answered += 1;
  if (correct) {
    progress.questionStudio.correct += 1;
    topicStats.correct += 1;
  }
  recordLearningActivity(progress, {
    kind: "question",
    topic: currentGeneratedQuestion.topic,
    correct,
  });
  saveStudentProgress(progress);
  const correctOption = [...document.querySelectorAll(".generated-option")].find(
    (button) => button.dataset.questionAnswer === currentGeneratedQuestion.answer,
  );
  correctOption?.classList.add("correct");
  document.querySelectorAll(".generated-option").forEach((button) => (button.disabled = true));
  feedback.textContent = correct
    ? "آفرین، پاسخ درست است!"
    : "پاسخ درست را بررسی کن؛ مرحله‌به‌مرحله حلش می‌کنیم.";
  feedback.className = `generated-feedback ${correct ? "correct-feedback" : "wrong-feedback"}`;
  const solution = document.getElementById("qs-solution");
  solution.hidden = false;
  solution.innerHTML = `<strong>راه‌حل وارسی‌شده</strong><ol>${currentGeneratedQuestion.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`;
  document.getElementById("qs-check-button").hidden = true;
  document.getElementById("qs-next-button").hidden = false;
  document.getElementById("qs-hint-button").disabled = true;
  renderQuestionStudioStats();
  setQuestionAdaptiveMessage();
}

function syncTopicAtlasSelection() {
  const selectedTopic = document.getElementById("qs-topic")?.value;
  document.querySelectorAll("[data-atlas-topic]").forEach((card) => {
    const selected = selectedTopic === card.dataset.atlasTopic;
    card.classList.toggle("selected", selected);
    card.setAttribute("aria-pressed", String(selected));
  });
}

function initQuestionStudio() {
  const topic = document.getElementById("qs-topic");
  if (!topic) return;
  if (
    pendingQuestionTopic &&
    [...topic.options].some((option) => option.value === pendingQuestionTopic)
  )
    topic.value = pendingQuestionTopic;
  pendingQuestionTopic = null;
  topic.addEventListener("change", () => {
    setQuestionAdaptiveMessage();
    syncTopicAtlasSelection();
  });
  document.getElementById("qs-topic-atlas")?.addEventListener("click", (event) => {
    const card = event.target.closest("[data-atlas-topic]");
    if (!card) return;
    topic.value = card.dataset.atlasTopic;
    syncTopicAtlasSelection();
    generateStudioQuestion();
    document
      .getElementById("qs-question-content")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  document.getElementById("qs-difficulty").addEventListener("change", setQuestionAdaptiveMessage);
  document.getElementById("qs-generate").addEventListener("click", generateStudioQuestion);
  document.getElementById("qs-check-button").addEventListener("click", checkGeneratedAnswer);
  document.getElementById("qs-next-button").addEventListener("click", generateStudioQuestion);
  document.getElementById("qs-hint-button").addEventListener("click", () => {
    if (!currentGeneratedQuestion || generatedQuestionAnswered) return;
    const feedback = document.getElementById("qs-feedback");
    const hint =
      currentGeneratedQuestion.hints[
        Math.min(generatedQuestionHintIndex, currentGeneratedQuestion.hints.length - 1)
      ];
    feedback.textContent = `راهنمایی ${faNum(Math.min(generatedQuestionHintIndex + 1, currentGeneratedQuestion.hints.length))}: ${hint}`;
    feedback.className = "generated-feedback hint-feedback";
    generatedQuestionHintIndex++;
    if (generatedQuestionHintIndex >= currentGeneratedQuestion.hints.length)
      document.getElementById("qs-hint-button").innerHTML = "همهٔ راهنمایی‌ها نمایش داده شد";
  });
  const topicsMini = document.getElementById("qs-topics-mini");
  if (topicsMini)
    topicsMini.innerHTML = `<small>موضوع‌های قابل‌تمرین · ${faNum(MadarQuestionEngine.topics.length)} مبحث</small>${MadarQuestionEngine.topics.map((item) => `<span>${escapeHtml(item.shortTitle)}</span>`).join("")}`;
  renderQuestionStudioStats();
  setQuestionAdaptiveMessage();
  syncTopicAtlasSelection();
  generateStudioQuestion();
}

function initProfileControls() {
  const form = document.getElementById("create-profile-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.getElementById("new-profile-name");
    input.setCustomValidity("");
    createLocalProfile(input.value, selectedAvatar);
    if (!document.getElementById("profile-modal").hidden) input.focus();
    else {
      form.reset();
      selectedAvatar = "✦";
      document
        .querySelectorAll(".avatar-choice")
        .forEach((button, index) => {
          const selected = index === 0;
          button.classList.toggle("selected", selected);
          button.setAttribute("aria-pressed", String(selected));
        });
    }
  });
  document
    .getElementById("new-profile-name")
    .addEventListener("input", (event) => event.target.setCustomValidity(""));
  document.querySelectorAll(".avatar-choice").forEach((button) =>
    button.addEventListener("click", () => {
      selectedAvatar = button.dataset.avatarValue;
      document
        .querySelectorAll(".avatar-choice")
        .forEach((item) => {
          const selected = item === button;
          item.classList.toggle("selected", selected);
          item.setAttribute("aria-pressed", String(selected));
        });
    }),
  );
  document.addEventListener("click", (event) => {
    const profile = event.target.closest("[data-profile-id]");
    if (profile) {
      switchProfile(profile.dataset.profileId);
      return;
    }
    const remove = event.target.closest("[data-delete-profile]");
    if (remove) {
      deleteLocalProfile(remove.dataset.deleteProfile);
      return;
    }
    if (event.target.closest("[data-close-profile]") || event.target.id === "profile-modal")
      closeProfileModal();
  });
  document.addEventListener("keydown", (event) => {
    const modal = document.getElementById("profile-modal");
    if (event.key === "Escape") {
      closeProfileModal();
      return;
    }
    if (event.key !== "Tab" || !modal || modal.hidden) return;
    const focusable = [...modal.querySelectorAll('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')].filter(
      (node) => !node.hidden && node.getAttribute("aria-hidden") !== "true",
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

function getEventConfig(experiment, eventId) {
  return (
    probabilityEvents[experiment].find((item) => item.id === eventId) ||
    probabilityEvents[experiment][0]
  );
}

function renderEventChoices() {
  const experimentNode = document.getElementById("prob-experiment");
  const eventNode = document.getElementById("prob-event");
  if (!experimentNode || !eventNode) return;
  const experiment = experimentNode.value;
  eventNode.innerHTML = probabilityEvents[experiment]
    .map((item) => `<option value="${item.id}">${item.label}</option>`)
    .join("");
  renderTheory();
}

function renderTheory() {
  const experimentNode = document.getElementById("prob-experiment");
  const eventNode = document.getElementById("prob-event");
  if (!experimentNode || !eventNode) return;
  const experiment = experimentNode.value;
  const event = getEventConfig(experiment, eventNode.value);
  const fraction = document.getElementById("prob-theory-fraction");
  const percent = document.getElementById("prob-theory-percent");
  const reason = document.getElementById("prob-theory-reason");
  const title = document.getElementById("sim-event-title");
  const theoryBar = document.getElementById("theory-bar");
  const theoryLabel = document.getElementById("theory-label");
  if (fraction) fraction.textContent = `${faNum(event.numerator)}/${faNum(event.denominator)}`;
  if (percent) percent.textContent = probabilityPercent(event.numerator, event.denominator);
  if (reason) reason.textContent = event.reason;
  if (title) title.textContent = event.label;
  if (theoryBar) theoryBar.style.width = `${(event.numerator / event.denominator) * 100}%`;
  if (theoryLabel) theoryLabel.textContent = probabilityPercent(event.numerator, event.denominator);
  resetCurrentSimulation(false);
}

function updateProbabilityStats() {
  const data = getStudentProgress().probability;
  const experiments = document.getElementById("prob-exp-count");
  const trials = document.getElementById("prob-trial-count");
  const correct = document.getElementById("prob-correct-count");
  const pctNode = document.getElementById("prob-progress-percent");
  const fill = document.getElementById("prob-progress-fill");
  if (!experiments) return;
  const pct =
    (data.simulationDone ? 34 : 0) + (data.quizDone ? 33 : 0) + (data.correct > 0 ? 33 : 0);
  experiments.textContent = faNum(data.experiments);
  trials.textContent = faNum(data.trials);
  correct.innerHTML = `${faNum(data.correct)} <i>/ ${faNum(data.answered)}</i>`;
  pctNode.textContent = `${faNum(pct)}٪`;
  fill.style.width = `${pct}%`;
  const journeySim = document.getElementById("journey-sim");
  const journeyQuiz = document.getElementById("journey-quiz");
  const journeyLabel = document.getElementById("journey-progress-label");
  const journeyFill = document.getElementById("journey-bar-fill");
  const journeyMessage = document.getElementById("journey-message");
  const completeSteps = 1 + (data.simulationDone ? 1 : 0) + (data.quizDone ? 1 : 0);
  if (data.simulationDone) journeySim?.classList.add("complete");
  if (data.quizDone) journeyQuiz?.classList.add("complete");
  journeyLabel.textContent = `${faNum(completeSteps)} از ۳`;
  journeyFill.style.width = `${(completeSteps / 3) * 100}%`;
  journeyMessage.textContent =
    completeSteps === 3
      ? "آفرین؛ این مسیر را کامل کردی!"
      : data.simulationDone
        ? "حالا یک سؤال کوتاه را حل کن."
        : "برای شروع، آزمایش را اجرا کن.";
}

let latestProbabilityRun = null;
function resetCurrentSimulation(clearInsight = true) {
  latestProbabilityRun = null;
  const successCount = document.getElementById("sim-success-count");
  const failureCount = document.getElementById("sim-failure-count");
  const observedBar = document.getElementById("observed-bar");
  const observedLabel = document.getElementById("observed-label");
  const sampleSize = document.getElementById("sim-sample-size");
  const recent = document.getElementById("recent-outcomes");
  const insight = document.getElementById("sim-insight");
  if (!successCount) return;
  successCount.textContent = "۰";
  failureCount.textContent = "۰";
  observedBar.style.width = "0%";
  observedLabel.textContent = "—";
  sampleSize.textContent = "هنوز آزمایشی اجرا نشده";
  recent.innerHTML = '<span class="outcome-empty">بعد از اجرا اینجا می‌آیند</span>';
  if (clearInsight)
    insight.innerHTML =
      "<span>✧</span> پیش از اجرا، حدس بزن نتیجهٔ واقعی به پیش‌بینی نزدیک می‌شود یا نه.";
}

function runProbabilitySimulation() {
  const experiment = document.getElementById("prob-experiment").value;
  const event = getEventConfig(experiment, document.getElementById("prob-event").value);
  const count = Number(document.getElementById("prob-trials").value);
  let successes = 0;
  const outcomes = [];
  for (let i = 0; i < count; i++) {
    const result =
      experiment === "coin" ? Math.floor(Math.random() * 2) : Math.floor(Math.random() * 6) + 1;
    const isSuccess = event.favorable.includes(result);
    if (isSuccess) successes++;
    outcomes.push({ result, isSuccess });
  }
  const ratio = successes / count;
  latestProbabilityRun = { count, successes, ratio, outcomes, experiment, event };
  document.getElementById("sim-success-count").textContent = faNum(successes);
  document.getElementById("sim-failure-count").textContent = faNum(count - successes);
  document.getElementById("sim-sample-size").textContent = `${faNum(count)} بار آزمایش شد`;
  document.getElementById("observed-bar").style.width = `${ratio * 100}%`;
  document.getElementById("observed-label").textContent = probabilityPercent(successes, count);
  const visible = outcomes.slice(-12);
  document.getElementById("recent-outcomes").innerHTML = visible
    .map((outcome) => {
      const label =
        experiment === "coin" ? (outcome.result === 0 ? "ش" : "خ") : faNum(outcome.result);
      return `<span class="outcome-tile ${outcome.isSuccess ? "hit" : ""}" title="${outcome.isSuccess ? "رخداد مطلوب" : "سایر رخدادها"}">${label}</span>`;
    })
    .join("");
  const theoretical = event.numerator / event.denominator;
  const diff = Math.abs(ratio - theoretical);
  const insight = document.getElementById("sim-insight");
  if (count < 50)
    insight.innerHTML = `<span>✧</span> در نمونهٔ کوچک ${faNum(count)}تایی، نوسان طبیعی است. دوباره اجرا کن و مقایسه را ادامه بده.`;
  else if (diff < 0.06)
    insight.innerHTML = `<span>✓</span> نتیجهٔ این بار به پیش‌بینی نظری نزدیک است؛ اجرای دیگر می‌تواند تصویر را روشن‌تر کند.`;
  else
    insight.innerHTML = `<span>↗</span> این بار فاصله بیشتر است. شانس در نمونه‌های محدود اثر دارد؛ آزمایش را با دفعات بیشتر تکرار کن.`;

  const progress = getStudentProgress();
  progress.probability.experiments += 1;
  progress.probability.trials += count;
  progress.probability.simulationDone = true;
  recordLearningActivity(progress, { kind: "simulation", topic: "probability", amount: count });
  saveStudentProgress(progress);
  updateProbabilityStats();
}

const probabilityQuestionBank = [
  {
    key: "even",
    prompt: "در پرتاب یک تاس سالم، احتمال آمدن عدد زوج چقدر است؟",
    context: "عددهای زوج روی تاس را مشخص کن و آن‌ها را با کل وجه‌ها مقایسه کن.",
    n: 1,
    d: 2,
    explain: "سه وجه زوج از شش وجه داریم؛ پس ۳/۶ ساده می‌شود به ۱/۲.",
  },
  {
    key: "greater4",
    prompt: "در پرتاب یک تاس سالم، احتمال آمدن عددی بزرگ‌تر از ۴ چقدر است؟",
    context: "حالت‌های مطلوب ۵ و ۶ هستند.",
    n: 1,
    d: 3,
    explain: "دو حالت مطلوب از شش حالت داریم: ۲/۶ = ۱/۳.",
  },
  {
    key: "six",
    prompt: "در پرتاب یک تاس سالم، احتمال آمدن عدد ۶ چقدر است؟",
    context: "چند وجه از شش وجه، عدد ۶ دارند؟",
    n: 1,
    d: 6,
    explain: "فقط یک وجه از شش وجه، عدد ۶ دارد؛ پس احتمال ۱/۶ است.",
  },
  {
    key: "prime",
    prompt: "در پرتاب یک تاس سالم، احتمال آمدن عدد اول چقدر است؟",
    context: "عددهای اول روی تاس را به یاد بیاور: ۲، ۳ و ۵.",
    n: 1,
    d: 2,
    explain: "سه عدد اول از شش وجه داریم: ۳/۶ = ۱/۲.",
  },
  {
    key: "notOne",
    prompt: "در پرتاب یک تاس سالم، احتمال نیامدن عدد ۱ چقدر است؟",
    context: "از شش وجه، فقط یک وجه عدد ۱ است؛ بقیه را بشمار.",
    n: 5,
    d: 6,
    explain: "پنج وجه از شش وجه عددی غیر از ۱ دارند؛ پس احتمال ۵/۶ است.",
  },
  {
    key: "coin",
    prompt: "در پرتاب یک سکهٔ سالم، احتمال آمدن شیر چقدر است؟",
    context: "سکه دو روی هم‌شانس دارد.",
    n: 1,
    d: 2,
    explain: "یک حالت مطلوب از دو حالت ممکن داریم: ۱/۲.",
  },
];
let currentProbabilityQuestion = null;
let selectedProbabilityAnswer = null;
let probabilityQuestionAttempts = 0;

function makeNewProbabilityQuestion() {
  let candidates = probabilityQuestionBank.filter(
    (item) => item.key !== currentProbabilityQuestion?.key,
  );
  currentProbabilityQuestion = candidates[Math.floor(Math.random() * candidates.length)];
  selectedProbabilityAnswer = null;
  probabilityQuestionAttempts = 0;
  document.getElementById("quiz-question").textContent = currentProbabilityQuestion.prompt;
  document.getElementById("quiz-context").textContent = currentProbabilityQuestion.context;
  const progress = getStudentProgress().probability;
  document.getElementById("quiz-question-number").textContent =
    `تمرین ${faNum(progress.answered + 1)}`;
  document.getElementById("quiz-feedback").textContent = "";
  document.getElementById("check-prob-answer").disabled = true;
  document.getElementById("check-prob-answer").textContent = "بررسی پاسخ";
  const choices = ["1/6", "1/3", "1/2", "2/3", "5/6"];
  document.getElementById("quiz-options").innerHTML = choices
    .map((value) => {
      const localized = value.replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
      return `<button class="quiz-option" type="button" data-quiz-answer="${value}">${localized}</button>`;
    })
    .join("");
}

function submitProbabilityAnswer() {
  if (
    !currentProbabilityQuestion ||
    !selectedProbabilityAnswer ||
    !document.getElementById("check-prob-answer")
  )
    return;
  const feedback = document.getElementById("quiz-feedback");
  const correct = `${currentProbabilityQuestion.n}/${currentProbabilityQuestion.d}`;
  if (selectedProbabilityAnswer === correct) {
    const progress = getStudentProgress();
    progress.probability.answered += 1;
    progress.probability.correct += 1;
    progress.probability.quizDone = true;
    recordLearningActivity(progress, { kind: "probability-quiz", topic: "probability", correct: true });
    saveStudentProgress(progress);
    document.querySelectorAll(".quiz-option").forEach((button) => (button.disabled = true));
    document.querySelector(`[data-quiz-answer="${correct}"]`)?.classList.add("correct-answer");
    feedback.className = "quiz-feedback success-feedback";
    feedback.textContent = `درست است! ${currentProbabilityQuestion.explain}`;
    document.getElementById("check-prob-answer").disabled = true;
    document.getElementById("check-prob-answer").textContent = "آفرین!";
    updateProbabilityStats();
    return;
  }
  probabilityQuestionAttempts++;
  const selected = document.querySelector(`[data-quiz-answer="${selectedProbabilityAnswer}"]`);
  selected?.classList.add("wrong-answer");
  feedback.className = "quiz-feedback retry-feedback";
  if (probabilityQuestionAttempts === 1) {
    feedback.textContent = `هنوز نه؛ یک بار دیگر فکر کن. راهنما: ${currentProbabilityQuestion.context}`;
    selectedProbabilityAnswer = null;
    document.querySelectorAll(".quiz-option").forEach((button) => {
      button.classList.remove("selected", "wrong-answer");
      button.disabled = false;
    });
    document.getElementById("check-prob-answer").disabled = true;
    document.getElementById("check-prob-answer").textContent = "تلاش دوباره";
  } else {
    const progress = getStudentProgress();
    progress.probability.answered += 1;
    progress.probability.quizDone = true;
    recordLearningActivity(progress, { kind: "probability-quiz", topic: "probability", correct: false });
    saveStudentProgress(progress);
    document.querySelectorAll(".quiz-option").forEach((button) => (button.disabled = true));
    document.querySelector(`[data-quiz-answer="${correct}"]`)?.classList.add("correct-answer");
    feedback.className = "quiz-feedback explained-feedback";
    feedback.textContent = `پاسخ درست ${correct.replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)])} است. ${currentProbabilityQuestion.explain}`;
    document.getElementById("check-prob-answer").disabled = true;
    document.getElementById("check-prob-answer").textContent = "پاسخ ثبت شد";
    updateProbabilityStats();
  }
}

function initProbabilityLab() {
  const experiment = document.getElementById("prob-experiment");
  if (!experiment) return;
  experiment.addEventListener("change", renderEventChoices);
  document.getElementById("prob-event").addEventListener("change", renderTheory);
  document.getElementById("run-prob-sim").addEventListener("click", runProbabilitySimulation);
  document
    .getElementById("reset-prob-sim")
    .addEventListener("click", () => resetCurrentSimulation());
  document
    .getElementById("new-prob-question")
    .addEventListener("click", makeNewProbabilityQuestion);
  document.getElementById("check-prob-answer").addEventListener("click", submitProbabilityAnswer);
  document.getElementById("show-prob-hint").addEventListener("click", () => {
    const hint = document.getElementById("prob-hint-content");
    hint.hidden = !hint.hidden;
    document.getElementById("show-prob-hint").innerHTML = hint.hidden
      ? "راهنمایی <span>↓</span>"
      : "بستن راهنما <span>↑</span>";
  });
  document.getElementById("quiz-options").addEventListener("click", (event) => {
    const button = event.target.closest("[data-quiz-answer]");
    if (!button || button.disabled) return;
    document.querySelectorAll(".quiz-option").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    selectedProbabilityAnswer = button.dataset.quizAnswer;
    document.getElementById("check-prob-answer").disabled = false;
    document.getElementById("check-prob-answer").textContent = "بررسی پاسخ";
  });
  document.getElementById("quiz-options").addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.matches("[data-quiz-answer]")) event.target.click();
  });
  renderEventChoices();
  makeNewProbabilityQuestion();
  updateProbabilityStats();
}

function showToast(message) {
  toast.querySelector("p").textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function filterLabTopics() {
  const search = document.getElementById("labs-search");
  const strandFilter = document.getElementById("labs-strand-filter");
  const cards = [...document.querySelectorAll("[data-lab-topic-card]")];
  const query = (search?.value || "").trim().toLocaleLowerCase("fa");
  const strand = strandFilter?.value || "all";
  let visible = 0;

  cards.forEach((card) => {
    const matchesText = card.dataset.topicTitle.toLocaleLowerCase("fa").includes(query);
    const topic = MadarCurriculum.topics.find((item) => item.id === card.dataset.topicId);
    const matchesStrand = strand === "all" || topic?.strand === strand;
    const show = matchesText && matchesStrand;
    card.hidden = !show;
    if (show) visible += 1;
  });

  const count = document.getElementById("labs-results-count");
  if (count) count.textContent = `${faNum(visible)} مبحث`;
  const empty = document.getElementById("labs-empty");
  if (empty) empty.hidden = visible > 0;
}

function initLabsView() {
  const search = document.getElementById("labs-search");
  const strandFilter = document.getElementById("labs-strand-filter");
  search?.addEventListener("input", filterLabTopics);
  strandFilter?.addEventListener("change", filterLabTopics);
  filterLabTopics();
}

function openQuestionStudioForTopic(topicId) {
  if (!MadarQuestionEngine.topics.some((topic) => topic.id === topicId)) return;
  pendingQuestionTopic = topicId;
  setView("questions");
}

function setView(name) {
  if (name === "home") {
    window.location.hash = "home";
    window.location.reload();
    return;
  }
  const view = pageTemplates[name];
  if (!view) return;
  if (currentViewName === "teacher") stopTeacherAvatar();
  viewRoot.innerHTML = view();
  currentViewName = name;
  crumb.textContent = pageNames[name] || "فضای یادگیری";
  document.querySelectorAll(".nav-item").forEach((item) => {
    const active = item.dataset.view === name;
    item.classList.toggle("active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  window.location.hash = name;
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (name === "labs") initLabsView();
  if (name === "probability") initProbabilityLab();
  if (name === "teacher") initTeacher();
  if (name === "chat") initTutorChat(getStudentProgress());
  if (name === "geometry") initGeometryBoard();
  if (name === "questions") initQuestionStudio();
  if (name === "progress") {
    renderProgressOverview();
    document
      .getElementById("progress-topic-filter")
      ?.addEventListener("change", renderProgressTopicList);
  }
  if (name === "achievements") renderAchievements();
}

document.querySelectorAll("[data-view]").forEach((button) =>
  button.addEventListener("click", () => {
    if (button.dataset.view === "home") {
      window.location.hash = "home";
      window.location.reload();
    } else setView(button.dataset.view);
  }),
);

document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-view-link]");
  if (link) return setView(link.dataset.viewLink);
  const labTopic = event.target.closest("[data-lab-topic]");
  if (labTopic) return openQuestionStudioForTopic(labTopic.dataset.labTopic);
  const module = event.target.closest("[data-module]");
  if (module) {
    const name =
      module.dataset.module === "geometry"
        ? "geometry"
        : module.dataset.module === "probability"
          ? "probability"
          : "labs";
    setView(name);
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  if (action === "probability" || action === "start-mission") {
    setView("probability");
    return;
  }
  if (action === "open-recommended-practice") {
    const recommendation = getLearningRecommendation(getStudentProgress());
    if (recommendation.topic) openQuestionStudioForTopic(recommendation.topic.id);
    return;
  }
  if (action === "streak") {
    setView("progress");
    return;
  }
  if (action === "profile") {
    openProfileModal(event.target.closest('[data-action="profile"]'));
    return;
  }
  if (action === "start-diagnostic") {
    document
      .querySelector(".diagnostic-panel")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.querySelector(".diagnostic-question .diagnostic-option")?.focus();
    return;
  }
  if (action === "start-personal-path") {
    setView("probability");
    return;
  }
  if (action === "open-question-studio") {
    setView("questions");
    return;
  }
  if (action === "teacher") {
    setView("teacher");
    return;
  }
  if (action === "clear-prob-progress") {
    if (window.confirm("پیشرفت آزمایشگاه احتمال از این دستگاه پاک شود؟")) {
      const progress = getStudentProgress();
      progress.probability = defaultStudentProgress().probability;
      saveStudentProgress(progress);
      setView("probability");
      showToast("پیشرفت این آزمایشگاه پاک شد.");
    }
    return;
  }
  const messages = {
    notifications: "فعلاً اعلان تازه‌ای نداری.",
    tip: "نکتهٔ امروز: قبل از محاسبه، همهٔ حالت‌های ممکن را مشخص کن.",
    "avatar-preview":
      "آواتار دوبعدی، صدای اختیاری و زیرنویس در مرحلهٔ معلم هوشمند پیاده‌سازی می‌شوند.",
    "learn-validation":
      "پاسخ‌ها باید با قواعد محاسباتی بررسی شوند؛ مدل زبانی به‌تنهایی مرجع ریاضی نیست.",
    "question-flow":
      "جریان انتخاب مبحث، دشواری و نوع سؤال طراحی شده؛ موتور تولید در مرحلهٔ بعد ساخته می‌شود.",
    tool: "ابزار رسم انتخاب شد؛ بوم پویا در مرحلهٔ محیط هندسه پیاده‌سازی می‌شود.",
    "ar-preview": "برای AR همیشه نمای سه‌بعدی جایگزین در نظر می‌گیریم.",
    "geometry-preview": "بوم رسم هنوز نمایشی است؛ موتور هندسی در مرحلهٔ بعد اضافه می‌شود.",
    diag: "مرحلهٔ تشخیص اولیه در نقشهٔ معلم هوشمند قرار دارد.",
    path: "ساخت مسیر شخصی با نقشهٔ درسی و پیشرفت محلی انجام خواهد شد.",
    hints: "راهنمایی‌ها باید گام‌به‌گام باشند، نه افشای فوری پاسخ.",
    review: "گزارش مرور و مهارت‌ها در مرحلهٔ پیشرفت ساخته می‌شود.",
    skills: "آمار فعلی صرفاً دادهٔ نمونه برای طراحی رابط است.",
    continue: "پیشرفت واقعی پس از ساخت ذخیره‌ساز محلی ثبت می‌شود.",
    probability: "آزمایشگاه احتمال در نقشهٔ ماژول‌های آموزشی است.",
    algebra: "ماژول جبر در نقشهٔ محتوایی پایهٔ نهم قرار دارد.",
    numbers: "ماژول عدد و ریشه در نقشهٔ محتوایی پایهٔ نهم قرار دارد.",
    inequalities: "مبحث نامعادله در نقشهٔ محتوایی پایهٔ نهم قرار دارد.",
    missions: "مأموریت‌های ترکیبی پس از ساخت ماژول‌های اصلی اضافه می‌شوند.",
  };
  showToast(messages[action] || "این بخش در نقشهٔ ساخت پروژه قرار دارد.");
});

let deferredInstallPrompt = null;
let offlineShellReady = false;

function updateOfflineStatus() {
  const node = document.getElementById("offline-status");
  if (!node) return;
  const text = node.querySelector("span");
  if (!navigator.onLine) {
    node.classList.add("is-offline");
    text.textContent = offlineShellReady
      ? "آفلاین · نسخهٔ ذخیره‌شده آماده است"
      : "آفلاین · بارگذاری نخستین نیازمند اینترنت است";
  } else {
    node.classList.remove("is-offline");
    text.textContent = offlineShellReady ? "نسخهٔ آفلاین آماده است" : "نسخهٔ وب در حال آماده‌سازی";
  }
}

async function initOfflineShell() {
  updateOfflineStatus();
  if (!("serviceWorker" in navigator)) {
    const label = document.querySelector("#offline-status span");
    if (label) label.textContent = "ذخیرهٔ محلی فعال · نصب در این مرورگر پشتیبانی نمی‌شود";
    return;
  }
  try {
    await navigator.serviceWorker.register("./service-worker.js", { scope: "./" });
    await navigator.serviceWorker.ready;
    offlineShellReady = true;
    updateOfflineStatus();
  } catch (error) {
    const label = document.querySelector("#offline-status span");
    if (label) label.textContent = "برای اجرای آفلاین، برنامه را از HTTPS یا localhost باز کن";
  }
}

function initInstallPrompt() {
  const button = document.getElementById("install-app");
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    button.hidden = false;
  });
  button.addEventListener("click", async () => {
    if (!deferredInstallPrompt) {
      showToast("در منوی مرورگر گزینهٔ «افزودن به صفحهٔ اصلی» یا «نصب برنامه» را انتخاب کن.");
      return;
    }
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    button.hidden = true;
  });
  window.addEventListener("appinstalled", () => {
    button.hidden = true;
    showToast("مدار به دستگاهت اضافه شد؛ حالا می‌توانی آن را مستقل باز کنی.");
  });
  window.addEventListener("online", updateOfflineStatus);
  window.addEventListener("offline", updateOfflineStatus);
}

// Use the device's Persian calendar where supported; no external date service is required.
const dateNode = document.getElementById("today-date");
if (dateNode) {
  try {
    dateNode.textContent = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date());
  } catch (_) {
    /* Keep the static fallback text. */
  }
}

  const sidebarCollapseBtn = document.getElementById("main-sidebar-collapse");
  if (sidebarCollapseBtn) {
    const applyCollapsed = (collapsed) => {
      document.body.classList.toggle("sidebar-collapsed", collapsed);
      localStorage.setItem("madar.sidebarCollapsed", collapsed ? "1" : "0");
    };
    applyCollapsed(localStorage.getItem("madar.sidebarCollapsed") === "1");
    sidebarCollapseBtn.addEventListener("click", () => {
      applyCollapsed(!document.body.classList.contains("sidebar-collapsed"));
    });
  }
  initProfileControls();
initVisualThemePicker();
initInstallPrompt();
initOfflineShell();
readProfileStore(); // Initialize or migrate the first local profile.
renderActiveProfile();
const initialView = window.location.hash.slice(1);
if (window.location.hash.startsWith("#shared-chat=")) setView("chat");
else if (initialView && initialView !== "home" && pageTemplates[initialView]) setView(initialView);
renderHomeProgress();
