/* Offline, deterministic, validated question generation for the grade-nine prototype. */
(function (root, factory) {
  const curriculum = root.MadarCurriculum || (typeof require === 'function' ? require('./curriculum.js') : null);
  const api = factory(curriculum);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MadarQuestionEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (curriculum) {
  'use strict';

  if (!curriculum) throw new Error('Curriculum metadata is required before the question engine.');

  const LEVELS = Object.freeze(['easy', 'standard', 'challenge']);
  const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  let sequence = 0;

  function seededRandom(seed) {
    if (seed === undefined || seed === null) return Math.random;
    let state = (Number(seed) >>> 0) || 0x6d2b79f5;
    return function random() {
      state += 0x6d2b79f5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function integer(rng, min, max) {
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  function choose(rng, list) {
    return list[Math.floor(rng() * list.length)];
  }

  function shuffle(rng, list) {
    const result = [...list];
    for (let index = result.length - 1; index > 0; index--) {
      const other = Math.floor(rng() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  function gcd(first, second) {
    let a = Math.abs(first);
    let b = Math.abs(second);
    while (b !== 0) [a, b] = [b, a % b];
    return a || 1;
  }

  function fraction(numerator, denominator) {
    const sign = denominator < 0 ? -1 : 1;
    const divisor = gcd(numerator, denominator);
    const top = sign * numerator / divisor;
    const bottom = Math.abs(denominator) / divisor;
    return bottom === 1 ? String(top) : `${top}/${bottom}`;
  }

  function persian(value) {
    return String(value).replace(/[0-9]/g, digit => PERSIAN_DIGITS[Number(digit)]);
  }

  function signedTerm(value, variable = '') {
    const magnitude = persian(Math.abs(value));
    if (value < 0) return `− ${magnitude}${variable}`;
    return `+ ${magnitude}${variable}`;
  }

  function formatLinear(coefficient, constant, variable = 'x') {
    let head;
    if (coefficient === 1) head = variable;
    else if (coefficient === -1) head = `−${variable}`;
    else head = `${persian(coefficient)}${variable}`;
    if (!constant) return head;
    return `${head} ${signedTerm(constant)}`;
  }

  function fractionOptions(rng, correct) {
    const candidates = ['1/6', '1/3', '1/2', '2/3', '5/6'];
    const pool = candidates.filter(value => value !== correct);
    const selected = [correct, ...shuffle(rng, pool).slice(0, 3)];
    return shuffle(rng, selected).map(value => ({
      value,
      label: value.replace(/[0-9]/g, digit => PERSIAN_DIGITS[Number(digit)])
    }));
  }

  function numericOptions(rng, correct, distractors) {
    const answer = String(correct);
    const values = [answer];
    for (const value of distractors) {
      const candidate = String(value);
      if (!values.includes(candidate) && values.length < 4) values.push(candidate);
    }
    let offset = 1;
    while (values.length < 4) {
      for (const candidate of [Number(correct) + offset, Number(correct) - offset]) {
        if (!values.includes(String(candidate))) values.push(String(candidate));
        if (values.length === 4) break;
      }
      offset++;
    }
    return shuffle(rng, values).map(value => ({ value, label: persian(value) }));
  }

  function stringOptions(rng, correct, distractors) {
    const values = [String(correct)];
    for (const item of distractors) {
      const value = String(item);
      if (!values.includes(value) && values.length < 4) values.push(value);
    }
    let offset = 1;
    while (values.length < 4) values.push(`${correct} + ${offset++}`);
    return shuffle(rng, values).map(value => ({ value, label: value.replace(/[0-9]/g, digit => PERSIAN_DIGITS[Number(digit)]) }));
  }

  function makeQuestion(topic, difficulty, prompt, context, answer, options, hints, steps, data) {
    const definition = curriculum.get(topic);
    return {
      id: `${topic}-${difficulty}-${++sequence}`,
      topic,
      topicTitle: definition.shortTitle,
      difficulty,
      prompt,
      context,
      answer: String(answer),
      options,
      hints,
      steps,
      data
    };
  }

  function generateProbability(rng, difficulty) {
    const events = [
      { prompt: 'در پرتاب یک تاس سالم، احتمال آمدن عدد زوج چقدر است؟', n: 3, d: 6, favorable: '۲، ۴ و ۶', hint: 'عددهای زوج روی تاس را مشخص کن.' },
      { prompt: 'در پرتاب یک تاس سالم، احتمال آمدن عددی بزرگ‌تر از ۴ چقدر است؟', n: 2, d: 6, favorable: '۵ و ۶', hint: 'حالت‌های مطلوب بزرگ‌تر از ۴ را بشمار.' },
      { prompt: 'در پرتاب یک تاس سالم، احتمال نیامدن عدد ۱ چقدر است؟', n: 5, d: 6, favorable: '۲، ۳، ۴، ۵ و ۶', hint: 'از شش وجه، فقط یک وجه عدد ۱ دارد.' },
      { prompt: 'در پرتاب یک سکهٔ سالم، احتمال آمدن شیر چقدر است؟', n: 1, d: 2, favorable: 'شیر', hint: 'سکه دو روی هم‌شانس دارد.' },
      { prompt: 'در پرتاب یک تاس سالم، احتمال آمدن عدد اول چقدر است؟', n: 3, d: 6, favorable: '۲، ۳ و ۵', hint: 'عددهای اول را از میان شش وجه پیدا کن.' },
      { prompt: 'در پرتاب یک تاس سالم، احتمال آمدن عدد حداکثر ۲ چقدر است؟', n: 2, d: 6, favorable: '۱ و ۲', hint: 'عددهای کوچک‌تر یا مساوی ۲ را بشمار.' }
    ];
    const event = difficulty === 'easy' ? events[3] : choose(rng, events);
    const answer = fraction(event.n, event.d);
    const options = fractionOptions(rng, answer);
    return makeQuestion(
      'probability', difficulty,
      event.prompt,
      'حالت‌های مطلوب را بر تعداد همهٔ حالت‌های هم‌شانس تقسیم کن.',
      answer,
      options,
      [event.hint, `تعداد حالت‌های مطلوب ${persian(event.n)} و کل حالت‌ها ${persian(event.d)} است.`],
      ['احتمال نظری = تعداد حالت‌های مطلوب ÷ تعداد حالت‌های کل', `${persian(event.n)} ÷ ${persian(event.d)} = ${answer.replace(/[0-9]/g, digit => PERSIAN_DIGITS[Number(digit)])}`, `حالت‌های مطلوب در این سؤال: ${event.favorable}.`],
      { numerator: event.n, denominator: event.d, expected: answer }
    );
  }

  function generateLinearEquation(rng, difficulty) {
    const ranges = {
      easy: { a: [2, 4], x: [1, 8], b: [1, 9] },
      standard: { a: [2, 8], x: [-6, 11], b: [-12, 15] },
      challenge: { a: [4, 11], x: [-10, 14], b: [-18, 18] }
    }[difficulty];
    const a = integer(rng, ...ranges.a);
    const solution = integer(rng, ...ranges.x);
    let b = integer(rng, ...ranges.b);
    if (b === 0) b = 5;
    const c = a * solution + b;
    const prompt = `معادله را حل کن: ${persian(a)}x ${b < 0 ? '− ' + persian(Math.abs(b)) : '+ ' + persian(b)} = ${persian(c)}`;
    const answer = String(solution);
    const distractors = [solution + (b < 0 ? -1 : 1), -solution, Math.round(c / a), solution + 2, solution - 2];
    return makeQuestion(
      'linear-equations', difficulty, prompt,
      'مقدار x را پیدا کن؛ ابتدا جملهٔ ثابت را با عمل معکوس حذف کن.',
      answer, numericOptions(rng, solution, distractors),
      ['برای تنهاگذاشتن ax، جملهٔ ثابت را با عمل معکوس از دو طرف حذف کن.', `در پایان دو طرف را بر ضریب x یعنی ${persian(a)} تقسیم کن.`],
      [`${persian(a)}x = ${persian(c - b)}`, `x = ${persian(c - b)} ÷ ${persian(a)}`, `x = ${persian(solution)}`],
      { a, b, c, expected: solution }
    );
  }

  function generateSimilarity(rng, difficulty) {
    if (difficulty === 'easy') {
      const small = integer(rng, 2, 8);
      const scale = integer(rng, 2, 4);
      const expected = small * scale;
      return makeQuestion(
        'similarity', difficulty,
        `دو مثلث متشابه‌اند. ضلع ${persian(small)} سانتی‌متری مثلث کوچک با ضریب تشابه ${persian(scale)} بزرگ شده است. طول ضلع متناظر در مثلث بزرگ چقدر است؟`,
        'ضلع متناظر در مثلث بزرگ برابر ضلع کوچک ضرب‌در ضریب تشابه است.',
        expected, numericOptions(rng, expected, [small + scale, small * (scale - 1), expected + small]),
        ['ضریب تشابه، طول ضلع متناظر را چند برابر می‌کند.', `${persian(small)} را در ضریب تشابه ضرب کن.`],
        [`ضلع بزرگ = ضلع کوچک × ضریب تشابه`, `${persian(small)} × ${persian(scale)} = ${persian(expected)} سانتی‌متر`],
        { mode: 'length', small, scale, expected }
      );
    }
    if (difficulty === 'standard') {
      const small = integer(rng, 2, 9);
      const scale = integer(rng, 2, 5);
      const large = small * scale;
      return makeQuestion(
        'similarity', difficulty,
        `در دو مثلث متشابه، ضلع ${persian(small)} سانتی‌متری با ضلع ${persian(large)} سانتی‌متری متناظر است. ضریب تشابه از کوچک به بزرگ چقدر است؟`,
        'نسبت ضلع بزرگ‌تر به ضلع متناظر کوچک‌تر را حساب کن.',
        scale, numericOptions(rng, scale, [small, large, scale + 1]),
        ['برای ضریب تشابه، اندازهٔ ضلع بزرگ‌تر را بر ضلع کوچک‌تر تقسیم کن.', `${persian(large)} ÷ ${persian(small)} را ساده کن.`],
        ['ضریب تشابه = ضلع بزرگ ÷ ضلع کوچک', `${persian(large)} ÷ ${persian(small)} = ${persian(scale)}`],
        { mode: 'scale', small, large, expected: scale }
      );
    }
    const referenceSmall = integer(rng, 2, 6);
    const scale = integer(rng, 2, 4);
    const referenceLarge = referenceSmall * scale;
    const targetSmall = integer(rng, 3, 9);
    const expected = targetSmall * scale;
    return makeQuestion(
      'similarity', difficulty,
      `در دو مثلث متشابه، ضلع ${persian(referenceSmall)} سانتی‌متری با ضلع ${persian(referenceLarge)} سانتی‌متری متناظر است. اگر ضلع دیگری در مثلث کوچک ${persian(targetSmall)} سانتی‌متر باشد، ضلع متناظر در مثلث بزرگ چند سانتی‌متر است؟`,
      'ابتدا ضریب تشابه را از یک جفت ضلع متناظر پیدا کن؛ سپس آن را برای ضلع مجهول به‌کار ببر.',
      expected, numericOptions(rng, expected, [targetSmall, expected + scale, targetSmall + scale]),
      [`ضریب تشابه = ${persian(referenceLarge)} ÷ ${persian(referenceSmall)}.`, `طول مجهول را در ضریب تشابه ضرب کن.`],
      [`ضریب تشابه = ${persian(referenceLarge)} ÷ ${persian(referenceSmall)} = ${persian(scale)}`, `${persian(targetSmall)} × ${persian(scale)} = ${persian(expected)} سانتی‌متر`],
      { mode: 'second-length', referenceSmall, referenceLarge, targetSmall, scale, expected }
    );
  }

  function generateRealNumbers(rng, difficulty) {
    const range = difficulty === 'easy' ? 8 : difficulty === 'challenge' ? 35 : 20;
    let first = integer(rng, -range, range);
    let second = integer(rng, -range, range);
    while (second === first) second = integer(rng, -range, range);
    const relation = first < second ? '<' : '>';
    const options = shuffle(rng, [
      { value: '<', label: 'کمتر از  <' },
      { value: '>', label: 'بزرگ‌تر از  >' },
      { value: '=', label: 'برابر با  =' }
    ]);
    return makeQuestion(
      'real-numbers', difficulty,
      `رابطهٔ درست را انتخاب کن: ${persian(first)}  ؟  ${persian(second)}`,
      'روی محور اعداد فکر کن؛ عددی که راست‌تر است بزرگ‌تر است.',
      relation, options,
      ['اگر هر دو عدد منفی‌اند، قدرمطلق بزرگ‌تر به معنی عدد کوچک‌تر است.', 'عددها را روی محور اعداد مقایسه کن.'],
      [`${persian(first)} نسبت به ${persian(second)} ${relation === '<' ? 'در سمت چپ' : 'در سمت راست'} قرار می‌گیرد.`, `پس ${persian(first)} ${relation} ${persian(second)}.`],
      { first, second, expected: relation }
    );
  }

  function generateRadicals(rng, difficulty) {
    const squareFree = difficulty === 'easy' ? [2, 3, 5] : [2, 3, 5, 6, 7, 10];
    const coefficient = integer(rng, 2, difficulty === 'challenge' ? 8 : 6);
    const radicand = choose(rng, squareFree);
    const number = coefficient * coefficient * radicand;
    const answer = `${persian(coefficient)}√${persian(radicand)}`;
    const options = [answer, `${persian(coefficient + 1)}√${persian(radicand)}`, `${persian(coefficient)}√${persian(radicand + 1)}`, `${persian(Math.max(1, coefficient - 1))}√${persian(radicand)}`];
    return makeQuestion(
      'radicals', difficulty,
      `ریشه را ساده کن: √${persian(number)}`,
      'بزرگ‌ترین مربع کامل را از زیر رادیکال بیرون بکش.',
      answer, shuffle(rng, [...new Set(options)]).map(label => ({ value: label, label })),
      ['عدد زیر رادیکال را به حاصل‌ضرب یک مربع کامل و یک عامل باقی‌مانده تبدیل کن.', `مربع کامل ${persian(coefficient * coefficient)} را جدا کن.`],
      [`${persian(number)} = ${persian(coefficient * coefficient)} × ${persian(radicand)}`, `√${persian(number)} = √${persian(coefficient * coefficient)} × √${persian(radicand)}`, `پاسخ: ${answer}`],
      { number, coefficient, radicand, expected: answer }
    );
  }

  function generateAbsoluteValue(rng, difficulty) {
    const center = integer(rng, difficulty === 'easy' ? -4 : -9, difficulty === 'challenge' ? 12 : 8);
    const distance = integer(rng, 1, difficulty === 'challenge' ? 9 : 6);
    const roots = [center - distance, center + distance].sort((a, b) => a - b);
    const answer = roots.join(',');
    const distractorPairs = [
      [center - distance, center - distance + 1],
      [center + distance],
      [center - distance - 1, center + distance + 1]
    ].map(pair => pair.join(','));
    const options = stringOptions(rng, answer, distractorPairs).map(item => ({ ...item, label: item.label.replace(',', ' و x=') }));
    options.find(item => item.value === answer).label = `x=${persian(roots[0])} یا x=${persian(roots[1])}`;
    return makeQuestion(
      'absolute-value', difficulty,
      `معادله را حل کن: |x ${center >= 0 ? '− ' + persian(center) : '+ ' + persian(Math.abs(center))}| = ${persian(distance)}`,
      'قدر مطلق فاصله از عدد مرکزی است؛ معمولاً دو جواب خواهیم داشت.',
      answer, options,
      [`x باید به فاصلهٔ ${persian(distance)} واحد از ${persian(center)} باشد.`, 'یک بار به اندازهٔ d جلو برو و یک بار به همان اندازه عقب بیا.'],
      [`x = ${persian(center)} − ${persian(distance)} یا x = ${persian(center)} + ${persian(distance)}`, `جواب‌ها: ${persian(roots[0])} و ${persian(roots[1])}`],
      { center, distance, roots, expected: answer }
    );
  }

  function generateIdentities(rng, difficulty) {
    const first = integer(rng, 2, difficulty === 'challenge' ? 16 : 10);
    const second = integer(rng, 2, difficulty === 'challenge' ? 14 : 9);
    const kind = choose(rng, ['sum-square', 'difference-square', 'conjugates']);
    let expression, expected, steps;
    if (kind === 'sum-square') {
      expression = `(${persian(first)} + ${persian(second)})²`;
      expected = (first + second) ** 2;
      steps = [`از اتحاد (a+b)²=a²+2ab+b² استفاده کن.`, `${persian(first)}² + ۲×${persian(first)}×${persian(second)} + ${persian(second)}² = ${persian(expected)}`];
    } else if (kind === 'difference-square') {
      expression = `(${persian(first)} − ${persian(second)})²`;
      expected = (first - second) ** 2;
      steps = [`از اتحاد (a−b)²=a²−2ab+b² استفاده کن.`, `(${persian(first)} − ${persian(second)})² = ${persian(expected)}`];
    } else {
      expression = `(${persian(first)} + ${persian(second)})(${persian(first)} − ${persian(second)})`;
      expected = first * first - second * second;
      steps = [`از اتحاد مزدوج (a+b)(a−b)=a²−b² استفاده کن.`, `${persian(first)}² − ${persian(second)}² = ${persian(expected)}`];
    }
    const answer = String(expected);
    return makeQuestion(
      'identities', difficulty,
      `با کمک اتحاد مناسب مقدار عبارت را پیدا کن: ${expression}`,
      'ابتدا نوع اتحاد را تشخیص بده؛ سپس مقدارها را جای‌گذاری کن.',
      answer, numericOptions(rng, expected, [expected + first, expected - second, first * second]),
      ['به شکل پرانتزها نگاه کن: دو جمله با علامت یکسان، دو مربع تفاضل، یا مزدوج؟', 'فرمول اتحاد را بنویس و بعد عددها را جای‌گذاری کن.'],
      steps,
      { kind, first, second, expected }
    );
  }

  function generatePolynomialDivision(rng, difficulty) {
    const a = integer(rng, 1, difficulty === 'challenge' ? 12 : 8);
    const b = integer(rng, -8, difficulty === 'challenge' ? 14 : 9);
    const middle = b - a;
    const constant = -a * b;
    const quotient = `x${b < 0 ? ' − ' + persian(Math.abs(b)) : ' + ' + persian(b)}`;
    const polynomial = `x²${middle < 0 ? ' − ' + persian(Math.abs(middle)) : ' + ' + persian(middle)}x${constant < 0 ? ' − ' + persian(Math.abs(constant)) : ' + ' + persian(constant)}`;
    const divisor = `x${a < 0 ? ' + ' + persian(Math.abs(a)) : ' − ' + persian(a)}`;
    const answer = `x+${b}`;
    const options = stringOptions(rng, answer, [`x+${b + 1}`, `x+${b - 1}`, `x-${b}`]).map(item => ({ ...item, label: item.label.replace('x+', 'x + ').replace('x-', 'x − ') }));
    const correct = options.find(item => item.value === answer);
    if (correct) correct.label = quotient;
    return makeQuestion(
      'polynomial-division', difficulty,
      `خارج‌قسمت را بیاب: (${polynomial}) ÷ (${divisor})`,
      'از رابطهٔ عامل و حاصل‌ضرب استفاده کن؛ ضرب پاسخ در مقسوم‌علیه باید مقسوم را بسازد.',
      answer, options,
      [`به دنبال دو دوجمله‌ای بگرد که حاصل‌ضربشان صورت کسر باشد.`, `مقسوم را می‌توان به شکل (${divisor})(${quotient}) نوشت.`],
      [`(${divisor})(${quotient}) = ${polynomial}`, `پس خارج‌قسمت ${quotient} است.`],
      { a, b, middle, constant, expected: answer }
    );
  }

  function generateLinearFunction(rng, difficulty) {
    const m = integer(rng, difficulty === 'easy' ? 1 : -6, difficulty === 'challenge' ? 9 : 6) || 2;
    const b = integer(rng, -12, 14);
    const x = integer(rng, -7, 10);
    const y = m * x + b;
    const equation = `y = ${formatLinear(m, b)}`;
    return makeQuestion(
      'linear-functions', difficulty,
      `در رابطهٔ ${equation}، اگر x=${persian(x)} باشد، y چند است؟`,
      'مقدار x را جای‌گذاری کن و ترتیب عملیات را رعایت کن.',
      y, numericOptions(rng, y, [m + x + b, m * x - b, y + m]),
      ['ابتدا m را در x ضرب کن.', 'سپس مقدار b را اضافه کن؛ اگر b منفی است، آن را کم کن.'],
      [`y = (${persian(m)} × ${persian(x)}) ${b < 0 ? '− ' + persian(Math.abs(b)) : '+ ' + persian(b)}`, `y = ${persian(y)}`],
      { m, b, x, expected: y }
    );
  }

  function generateSystem(rng, difficulty) {
    const bound = difficulty === 'easy' ? 5 : difficulty === 'challenge' ? 12 : 8;
    const x = integer(rng, -bound, bound);
    const y = integer(rng, -bound, bound);
    const a1 = integer(rng, 1, 4), b1 = integer(rng, 1, 4);
    const a2 = integer(rng, 1, 4), b2 = integer(rng, 1, 4);
    if (a1 * b2 === a2 * b1) return generateSystem(rng, difficulty);
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    const answer = `${x},${y}`;
    const pair = (first, second) => `(${persian(first)}، ${persian(second)})`;
    const options = shuffle(rng, [
      { value: answer, label: pair(x, y) },
      { value: `${x + 1},${y}`, label: pair(x + 1, y) },
      { value: `${x},${y + 1}`, label: pair(x, y + 1) },
      { value: `${x + 1},${y + 1}`, label: pair(x + 1, y + 1) }
    ]);
    const eq = (a, b, c) => `${persian(a)}x + ${persian(b)}y = ${persian(c)}`;
    return makeQuestion(
      'systems', difficulty,
      `جواب دستگاه را به‌صورت (x، y) انتخاب کن:<br>${eq(a1, b1, c1)}<br>${eq(a2, b2, c2)}`,
      'زوج مرتب باید هر دو معادله را هم‌زمان برقرار کند.',
      answer, options,
      ['یک زوج مرتب را در معادلهٔ اول جای‌گذاری کن.', 'همان زوج را در معادلهٔ دوم هم بررسی کن.'],
      [`x=${persian(x)} و y=${persian(y)} را در معادلهٔ اول قرار می‌دهیم: ${persian(c1)}=${persian(c1)}.`, `در معادلهٔ دوم نیز ${persian(c2)}=${persian(c2)}.`, `پس جواب دستگاه ${pair(x, y)} است.`],
      { a1, b1, c1, a2, b2, c2, x, y, expected: answer }
    );
  }

  function generateInequality(rng, difficulty) {
    const a = integer(rng, 1, difficulty === 'challenge' ? 11 : 7);
    const boundary = integer(rng, -9, 12);
    const b = integer(rng, -12, 15);
    const c = a * boundary + b;
    const answer = `x<${boundary}`;
    const options = shuffle(rng, [
      { value: answer, label: `x < ${persian(boundary)}` },
      { value: `x>${boundary}`, label: `x > ${persian(boundary)}` },
      { value: `x<${boundary + 1}`, label: `x < ${persian(boundary + 1)}` },
      { value: `x<${boundary - 1}`, label: `x < ${persian(boundary - 1)}` }
    ]);
    const equation = `${persian(a)}x ${b < 0 ? '− ' + persian(Math.abs(b)) : '+ ' + persian(b)} < ${persian(c)}`;
    return makeQuestion(
      'inequalities', difficulty,
      `نامعادله را حل کن: ${equation}`,
      'جملهٔ ثابت را حذف کن و سپس بر ضریب مثبت x تقسیم کن.',
      answer, options,
      ['عمل معکوس را روی هر دو طرف انجام بده.', `چون ضریب x مثبت و برابر ${persian(a)} است، جهت علامت عوض نمی‌شود.`],
      [`${persian(a)}x < ${persian(c - b)}`, `x < ${persian((c - b) / a)}`, `جواب: x < ${persian(boundary)}`],
      { a, b, c, boundary, expected: answer }
    );
  }

  function generateSolids(rng, difficulty) {
    const kind = choose(rng, ['cone', 'pyramid', 'sphere']);
    let coefficient, prompt, formula, data;
    if (kind === 'cone') {
      const radius = integer(rng, 1, difficulty === 'challenge' ? 6 : 4);
      const height = 3 * integer(rng, 1, difficulty === 'challenge' ? 8 : 5);
      coefficient = radius * radius * height / 3;
      prompt = `مخروطی شعاع قاعدهٔ ${persian(radius)} و ارتفاع ${persian(height)} سانتی‌متر دارد. حجم دقیق آن چند π سانتی‌متر مکعب است؟`;
      formula = 'حجم مخروط = (۱/۳)πr²h';
      data = { kind, radius, height, expected: coefficient };
    } else if (kind === 'pyramid') {
      const baseArea = 3 * integer(rng, 2, difficulty === 'challenge' ? 12 : 8);
      const height = integer(rng, 2, difficulty === 'challenge' ? 12 : 8);
      coefficient = baseArea * height / 3;
      prompt = `هرم قائمی با مساحت قاعدهٔ ${persian(baseArea)} سانتی‌متر مربع و ارتفاع ${persian(height)} سانتی‌متر داریم. حجم آن را به‌شکل ضریبِ π ننویس؛ حجم چند سانتی‌متر مکعب است؟`;
      formula = 'حجم هرم = (۱/۳) × مساحت قاعده × ارتفاع';
      data = { kind, baseArea, height, expected: coefficient };
    } else {
      const radius = 3 * integer(rng, 1, difficulty === 'challenge' ? 7 : 4);
      coefficient = 4 * radius * radius * radius / 3;
      prompt = `کره‌ای به شعاع ${persian(radius)} سانتی‌متر داریم. حجم دقیق آن را به‌شکل ضریبِ π بنویس.`;
      formula = 'حجم کره = (۴/۳)πr³';
      data = { kind, radius, expected: coefficient };
    }
    const answer = kind === 'pyramid' ? String(coefficient) : `${coefficient}π`;
    const distractors = kind === 'pyramid'
      ? [coefficient * 3, coefficient + 3, Math.max(0, coefficient - 3)]
      : [`${coefficient * 3}π`, `${coefficient + 1}π`, `${Math.max(0, coefficient - 1)}π`];
    const options = kind === 'pyramid'
      ? numericOptions(rng, coefficient, distractors)
      : shuffle(rng, [answer, ...distractors]).map(value => ({ value, label: value.replace(/[0-9]/g, digit => PERSIAN_DIGITS[Number(digit)]) }));
    return makeQuestion(
      'solids', difficulty, prompt,
      'نوع جسم را تشخیص بده و فرمول حجم مناسب را جای‌گذاری کن.',
      answer, options,
      ['فرمول این جسم را با ضریب‌های یک‌سوم یا چهار‌سوم بررسی کن.', formula],
      [formula, `با جای‌گذاری اندازه‌ها، ضریب به ${persian(coefficient)} می‌رسد.`, `پاسخ دقیق: ${answer.replace(/[0-9]/g, digit => PERSIAN_DIGITS[Number(digit)])}`],
      data
    );
  }

  function generateSets(rng, difficulty) {
    const first = new Set(), second = new Set();
    const bound = difficulty === 'easy' ? 5 : difficulty === 'challenge' ? 12 : 8;
    const countA = integer(rng, 2, 4), countB = integer(rng, 2, 4);
    while (first.size < countA) first.add(integer(rng, 1, bound));
    while (second.size < countB) second.add(integer(rng, 1, bound));
    const union = new Set([...first, ...second]);
    const intersection = [...first].filter(value => second.has(value));
    const mode = choose(rng, ['union', 'intersection']);
    const expected = mode === 'union' ? union.size : intersection.length;
    const setText = values => `{${[...values].sort((a, b) => a - b).map(persian).join('، ')}}`;
    const operation = mode === 'union' ? 'اجتماع' : 'اشتراک';
    return makeQuestion(
      'sets', difficulty,
      `اگر A=${setText(first)} و B=${setText(second)} باشد، تعداد عضوهای A ${mode === 'union' ? '∪' : '∩'} B چند است؟`,
      mode === 'union' ? 'در اجتماع، همهٔ عضوهای دو مجموعه را بدون تکرار بشمار.' : 'در اشتراک، فقط عضوهایی را بشمار که در هر دو مجموعه هستند.',
      expected, numericOptions(rng, expected, [first.size + second.size, Math.max(0, expected - 1), expected + 1]),
      [mode === 'union' ? 'عضو مشترک را فقط یک بار بشمار.' : 'عضوهایی را پیدا کن که در هر دو مجموعه دیده می‌شوند.', `عملگر سؤال ${operation} است.`],
      [`A ${mode === 'union' ? '∪' : '∩'} B = ${setText(mode === 'union' ? union : intersection)}`, `تعداد عضوها ${persian(expected)} است.`],
      { first: [...first], second: [...second], mode, expected }
    );
  }

  const generators = Object.freeze({
    probability: generateProbability,
    'linear-equations': generateLinearEquation,
    similarity: generateSimilarity,
    'real-numbers': generateRealNumbers,
    radicals: generateRadicals,
    'absolute-value': generateAbsoluteValue,
    identities: generateIdentities,
    'polynomial-division': generatePolynomialDivision,
    'linear-functions': generateLinearFunction,
    systems: generateSystem,
    inequalities: generateInequality,
    solids: generateSolids,
    sets: generateSets
  });

  function normalizeDigits(text) {
    return String(text)
      .replace(/[۰-۹]/g, digit => String(PERSIAN_DIGITS.indexOf(digit)))
      .replace(/[٠-٩]/g, digit => String(ARABIC_DIGITS.indexOf(digit)))
      .replace(/[−﹣–]/g, '-')
      .replace(/[،؛]/g, ',')
      .replace(/[\u200e\u200f\u061c]/g, '')
      .replace(/\s+/g, '');
  }

  function normalizeFraction(text) {
    const value = normalizeDigits(text);
    const match = value.match(/^(-?\d+)\/(\d+)$/);
    if (!match) return value;
    return fraction(Number(match[1]), Number(match[2]));
  }

  function normalizeAnswer(question, answer) {
    const value = normalizeDigits(answer).toLowerCase();
    if (question.topic === 'probability' && /^-?\d+\/\d+$/.test(value)) return normalizeFraction(value);
    if (question.topic === 'absolute-value') {
      return value.split(',').map(Number).filter(Number.isFinite).sort((a, b) => a - b).join(',');
    }
    if (question.topic === 'systems') {
      const match = value.match(/\(?(-?\d+),(-?\d+)\)?/);
      return match ? `${Number(match[1])},${Number(match[2])}` : value;
    }
    return value;
  }

  const mathematicalChecks = Object.freeze({
    probability(question) {
      const { numerator, denominator, expected } = question.data;
      return denominator > 0 && numerator >= 0 && numerator <= denominator && fraction(numerator, denominator) === expected;
    },
    'linear-equations'(question) {
      const { a, b, c, expected } = question.data;
      return Number.isInteger(expected) && a * expected + b === c && String(expected) === question.answer;
    },
    similarity(question) {
      const data = question.data;
      if (data.mode === 'length') return data.small * data.scale === data.expected && String(data.expected) === question.answer;
      if (data.mode === 'scale') return data.small * data.expected === data.large && String(data.expected) === question.answer;
      return data.referenceSmall * data.scale === data.referenceLarge && data.targetSmall * data.scale === data.expected && String(data.expected) === question.answer;
    },
    'real-numbers'(question) {
      const { first, second, expected } = question.data;
      return expected === (first < second ? '<' : '>') && question.answer === expected;
    },
    radicals(question) {
      const { number, coefficient, radicand, expected } = question.data;
      return coefficient * coefficient * radicand === number && expected === question.answer && expected === `${persian(coefficient)}√${persian(radicand)}`;
    },
    'absolute-value'(question) {
      const { center, distance, roots, expected } = question.data;
      return distance > 0 && roots.length === 2 && roots[0] === center - distance && roots[1] === center + distance && expected === question.answer;
    },
    identities(question) {
      const { kind, first, second, expected } = question.data;
      const value = kind === 'sum-square' ? (first + second) ** 2 : kind === 'difference-square' ? (first - second) ** 2 : first * first - second * second;
      return value === expected && String(expected) === question.answer;
    },
    'polynomial-division'(question) {
      const { a, b, middle, constant, expected } = question.data;
      return middle === b - a && constant === -a * b && expected === `x+${b}` && expected === question.answer;
    },
    'linear-functions'(question) {
      const { m, b, x, expected } = question.data;
      return m * x + b === expected && String(expected) === question.answer;
    },
    systems(question) {
      const { a1, b1, c1, a2, b2, c2, x, y, expected } = question.data;
      return a1 * x + b1 * y === c1 && a2 * x + b2 * y === c2 && expected === `${x},${y}` && expected === question.answer;
    },
    inequalities(question) {
      const { a, b, c, boundary, expected } = question.data;
      return a > 0 && a * boundary + b === c && expected === `x<${boundary}` && expected === question.answer;
    },
    solids(question) {
      const data = question.data;
      let coefficient;
      if (data.kind === 'cone') coefficient = data.radius * data.radius * data.height / 3;
      else if (data.kind === 'pyramid') coefficient = data.baseArea * data.height / 3;
      else coefficient = 4 * data.radius ** 3 / 3;
      const expected = data.kind === 'pyramid' ? String(coefficient) : `${coefficient}π`;
      return Number.isInteger(coefficient) && coefficient === data.expected && expected === question.answer;
    },
    sets(question) {
      const data = question.data;
      const first = new Set(data.first), second = new Set(data.second);
      const expected = data.mode === 'union' ? new Set([...first, ...second]).size : [...first].filter(value => second.has(value)).length;
      return expected === data.expected && String(expected) === question.answer;
    }
  });

  function validateQuestion(question) {
    if (!question || !curriculum.get(question.topic) || !LEVELS.includes(question.difficulty)) return false;
    if (typeof question.prompt !== 'string' || !question.prompt.trim()) return false;
    if (!Array.isArray(question.options) || question.options.length < 3) return false;
    if (!Array.isArray(question.hints) || question.hints.length < 1) return false;
    if (!Array.isArray(question.steps) || question.steps.length < 1) return false;
    const values = question.options.map(option => normalizeAnswer(question, option.value));
    const unique = new Set(values);
    if (unique.size !== values.length) return false;
    if (values.filter(value => value === normalizeAnswer(question, question.answer)).length !== 1) return false;
    const check = mathematicalChecks[question.topic];
    return typeof check === 'function' && check(question);
  }

  function generate(topic, difficulty = 'standard', seed) {
    if (!curriculum.get(topic)) throw new RangeError(`Unknown grade-nine topic: ${topic}`);
    if (!LEVELS.includes(difficulty)) throw new RangeError(`Unknown difficulty: ${difficulty}`);
    const rng = seededRandom(seed);
    const question = generators[topic](rng, difficulty);
    question.id = `${topic}-${difficulty}-${seed ?? ++sequence}`;
    question.topicTitle = curriculum.get(topic).shortTitle;
    if (!validateQuestion(question)) throw new Error(`Generated question failed validation: ${topic}/${difficulty}`);
    return question;
  }

  function generateBatch(topic, difficulty = 'standard', count = 5, seed = Date.now()) {
    const safeCount = Math.max(1, Math.min(100, Math.floor(Number(count) || 1)));
    return Array.from({ length: safeCount }, (_, index) => generate(topic, difficulty, Number(seed) + index));
  }

  function isCorrect(question, answer) {
    if (!validateQuestion(question)) return false;
    return normalizeAnswer(question, answer) === normalizeAnswer(question, question.answer);
  }

  function recommendTopic(topicStats = {}) {
    const ids = curriculum.ids();
    const unseen = ids.filter(id => !topicStats[id] || topicStats[id].generated === 0);
    if (unseen.length) return unseen[0];
    const practiced = ids.filter(id => topicStats[id] && topicStats[id].answered > 0);
    if (!practiced.length) return ids[0];
    return practiced.sort((first, second) => {
      const a = topicStats[first], b = topicStats[second];
      const accuracyA = a.correct / a.answered, accuracyB = b.correct / b.answered;
      return accuracyA - accuracyB || a.generated - b.generated;
    })[0];
  }

  return Object.freeze({
    curriculum,
    levels: LEVELS,
    topics: curriculum.topics,
    supports(topic) { return Boolean(generators[topic]); },
    generate,
    generateBatch,
    validateQuestion,
    isCorrect,
    normalizeAnswer,
    recommendTopic
  });
});
