/* Deterministic, offline tutoring logic. This is an explainable expert system, not a generative LLM. */
(function (root, factory) {
  const curriculum = root.MadarCurriculum || (typeof require === "function" ? require("./curriculum.js") : null);
  const questionEngine = root.MadarQuestionEngine || (typeof require === "function" ? require("./question-engine.js") : null);
  const api = factory(curriculum, questionEngine);
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.MadarTutorEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (curriculum, questionEngine) {
  "use strict";

  if (!curriculum || !questionEngine) throw new Error("Curriculum and question engine are required.");

  const aliases = {
    probability: ["احتمال", "سکه", "تاس", "فضای نمونه", "احتمال تجربی", "احتمال نظری"],
    "linear-equations": ["معادله", "مجهول", "تساوی", "حل معادله"],
    similarity: ["تشابه", "مثلث متشابه", "ضلع متناظر", "نسبت تشابه"],
    "real-numbers": ["عدد حقیقی", "عددهای حقیقی", "محور اعداد", "عدد گویا"],
    radicals: ["ریشه", "رادیکال", "جذر", "ریشه گیری"],
    "absolute-value": ["قدر مطلق", "فاصله از صفر", "معادله قدرمطلق"],
    identities: ["اتحاد", "مربع دو جمله", "اتحاد مزدوج", "اتحادهای جبری"],
    "polynomial-division": ["تقسیم چندجمله ای", "چندجمله ای", "باقی مانده چندجمله ای"],
    "linear-functions": ["تابع خطی", "شیب", "عرض از مبدا", "نمودار خط"],
    systems: ["دستگاه معادلات", "دستگاه دو معادله", "دو معادله دو مجهول"],
    inequalities: ["نامعادله", "نامساوی", "علامت نامعادله"],
    solids: ["حجم", "مخروط", "هرم", "کره", "اجسام فضایی"],
    sets: ["اشتراک", "اجتماع", "تفاضل مجموعه", "مجموعه ها"],
  };

  function normalize(text) {
    return String(text || "")
      .normalize("NFKC")
      .toLocaleLowerCase("fa")
      .replace(/[يى]/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/[\u0640\u200c]/g, " ")
      .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
      .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
      .replace(/\s+/g, " ")
      .trim();
  }

  function detectTopic(message) {
    const text = normalize(message);
    const candidates = [];
    for (const [id, terms] of Object.entries(aliases)) {
      for (const term of terms) {
        const normalizedTerm = normalize(term);
        if (text.includes(normalizedTerm)) candidates.push({ id, length: normalizedTerm.length });
      }
    }
    candidates.sort((first, second) => second.length - first.length);
    return candidates[0]?.id || null;
  }

  function detectIntent(message) {
    const text = normalize(message);
    if (/پیشرفت|کارنامه|عملکرد|چند تا پاسخ|چند پاسخ|درصد درست|دقت من/.test(text)) return "progress";
    if (/تمرین|سوال|سؤال|آزمون|بساز|بسازید/.test(text)) return "practice";
    if (/راهنمایی|کمک|گیر کردم|نمی دانم|نمیدانم|اشتباه/.test(text)) return "hint";
    if (/توضیح|چرا|چطور|چیست|چیه|یعنی|مفهوم|یاد بده|درس بده/.test(text)) return "explain";
    if (/^(سلام|درود|وقت بخیر|خوبی)[!.؟ ]*$/.test(text)) return "greeting";
    return "unknown";
  }

  function getRecommendation(progress) {
    const topicStats = Object.fromEntries(
      Object.entries(progress?.questionStudio?.topics || {}).map(([id, stats]) => [id, { ...stats }]),
    );
    const probability = progress?.probability || {};
    if (Number(probability.answered) > 0) {
      const stats = (topicStats.probability ||= { generated: 0, answered: 0, correct: 0 });
      stats.generated = Math.max(Number(stats.generated) || 0, Number(probability.answered) || 0);
      stats.answered = (Number(stats.answered) || 0) + (Number(probability.answered) || 0);
      stats.correct = (Number(stats.correct) || 0) + (Number(probability.correct) || 0);
    }
    const id = questionEngine.recommendTopic(topicStats);
    return curriculum.get(id) || curriculum.topics[0];
  }

  function getTopicStats(progress, topicId) {
    const stored = progress?.questionStudio?.topics?.[topicId] || {};
    let answered = Number(stored.answered) || 0;
    let correct = Number(stored.correct) || 0;
    if (topicId === "probability") {
      answered += Number(progress?.probability?.answered) || 0;
      correct += Number(progress?.probability?.correct) || 0;
    }
    return { answered, correct, accuracy: answered ? correct / answered : null };
  }

  function persianNumber(value) {
    return new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 }).format(value);
  }

  function respond(message, progress = {}, history = []) {
    const text = String(message || "").trim();
    const explicitTopicId = detectTopic(text);
    const contextEntry = [...history]
      .reverse()
      .find((entry) => curriculum.get(entry?.topicId || entry?.action?.topicId));
    const contextTopicId = contextEntry?.topicId || contextEntry?.action?.topicId || null;
    const topicId = explicitTopicId || contextTopicId;
    const intent = detectIntent(text);
    const topic = topicId ? curriculum.get(topicId) : null;
    const recommendation = getRecommendation(progress);
    const target = topic || recommendation;
    const topicStats = getTopicStats(progress, target.id);

    if (intent === "greeting") {
      return {
        intent,
        topicId: null,
        text: "سلام! من راهنمای آموزشی آفلاینم، نه مدل زبانی مولد. می‌توانم مفهوم یک مبحث را توضیح بدهم، راهنمایی مرحله‌ای بدهم، تمرین پیشنهاد کنم یا پیشرفت ثبت‌شده‌ات را خلاصه کنم. از کدام مبحث شروع کنیم؟",
        action: null,
      };
    }

    if (intent === "progress") {
      const questionStudio = progress.questionStudio || {};
      const probability = progress.probability || {};
      const answered = (Number(questionStudio.answered) || 0) + (Number(probability.answered) || 0);
      const correct = (Number(questionStudio.correct) || 0) + (Number(probability.correct) || 0);
      const accuracy = answered ? Math.round((correct / answered) * 100) : null;
      const rows = curriculum.topics.filter((item) => {
        const stats = getTopicStats(progress, item.id);
        return stats.answered > 0;
      }).length;
      return {
        intent,
        topicId: topic?.id || null,
        text: answered
          ? `در این پروفایل ${persianNumber(answered)} پاسخ ثبت شده و ${accuracy === null ? "هنوز دقتی نداریم" : `دقت کلی ${persianNumber(accuracy)}٪ است`}. در ${persianNumber(rows)} مبحث تمرین کرده‌ای. این آمار فقط از پاسخ‌های ذخیره‌شده می‌آید.`
          : "هنوز پاسخی در این پروفایل ثبت نشده است. با یک سؤال کوتاه شروع کن تا بتوانم بر پایهٔ دادهٔ واقعی بازخورد بدهم.",
        action: answered ? null : { type: "practice", topicId: recommendation.id },
      };
    }

    if (intent === "practice") {
      return {
        intent,
        topicId: target.id,
        text: `برای تمرین ${target.shortTitle} آماده‌ای. سؤال بعدی در کارگاه سؤال‌سازی ساخته می‌شود و پاسخ آن پیش از نمایش وارسی خواهد شد.`,
        action: { type: "practice", topicId: target.id },
      };
    }

    if (intent === "hint" || intent === "explain") {
      const opening = intent === "hint" ? "یک راهنمایی برای شروع:" : `برای فهم ${target.shortTitle}:`;
      const objective = target.objectives?.[0] || "مفهوم را با یک نمونهٔ ساده بررسی کن.";
      const focusedExplanation =
        intent === "explain" &&
        target.id === "probability" &&
        /فرق|تفاوت|مقایسه|اختلاف|چرا/.test(normalize(text))
          ? "احتمال نظری را با شمردن حالت‌ها پیش‌بینی می‌کنیم؛ احتمال تجربی از نتیجه‌های واقعاً مشاهده‌شده به دست می‌آید. در تعداد اجرای کم، اختلافشان طبیعی است."
          : "";
      const attemptNote = topicStats.answered
        ? ` تا اینجا ${persianNumber(topicStats.answered)} پاسخ در این مبحث داری؛ اول خودت این گام را امتحان کن.`
        : " فعلاً پاسخ ثبت‌شده‌ای از این مبحث ندارم، پس از سطح پایه شروع می‌کنیم.";
      return {
        intent,
        topicId: target.id,
        text: `${opening} ${focusedExplanation} ${target.guidance} هدف این گام: ${objective}.${attemptNote}`,
        action: intent === "hint" ? { type: "practice", topicId: target.id } : null,
      };
    }

    return {
      intent: "unknown",
      topicId: target.id,
      text: topic
        ? `موضوع ${topic.shortTitle} را پیدا کردم. می‌توانم مفهومش را توضیح بدهم، یک راهنمایی بدهم، یا برایت تمرین بسازم. کدام را می‌خواهی؟`
        : "متوجه درخواستت نشدم. نام یکی از مبحث‌ها را بگو و مشخص کن توضیح، راهنمایی، تمرین یا خلاصهٔ پیشرفت می‌خواهی.",
      action: topic ? { type: "practice", topicId: topic.id } : null,
    };
  }

  return Object.freeze({ normalize, detectTopic, detectIntent, respond });
});
