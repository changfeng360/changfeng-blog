"use strict";

const $ = selector => document.querySelector(selector);
const main = $("#main");
const dialog = $("dialog");
const subjectKey = "changfeng.shuati.subject";
const labels = {maogai: "毛概", mayuan: "马原"};
const courses = {};
let key, subject, chapters, state, multi;
const isMulti = q => Array.isArray(q.answer);
const equal = (a,b) => Array.isArray(b)
  ? Array.isArray(a) && a.length === b.length && b.every((v,j) => a[j] === v)
  : a === b;
const esc = str => str.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const typeName = q => isMulti(q) ? "多选题" : q.choices.length ? "单选题" : "判断题";
const chapterName = i => chapters[i].split(" ")[0];
const chapterIds = c => ids.filter(i => bank[i].chapter === c);
const modes = {
  all: "顺序练习", random: "随机练习", single: "单选题", judge: "判断题", multi: "多选题", chapters: "章节练习",
  read: "背题模式", exam: "模拟考试", wrong: "错题本", star: "我的收藏"
};
const paths = {
  moon: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 1.5V14m0 3h.01",
  next: "m9 6 6 6-6 6", prev: "m15 6-6 6 6 6", arrow: "M4 12h16m-6-6 6 6-6 6",
  close: "M6 6l12 12M6 18 18 6",
  all: "M9 5h12M9 12h12M9 19h12M3 5h.5M3 12h.5M3 19h.5",
  random: "M3 5h2c6 0 8 14 14 14h2m-3-3 3 3-3 3M3 19h2q2 0 4-3m5-8q2-3 5-3h2m-3-3 3 3-3 3",
  single: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 12l3 3 5-6",
  multi: "M3 4h6v6H3zM3 14h6v6H3zM13 7l2 2 5-5M13 17l2 2 5-5",
  chapters: "M3 5h8l2 2h8v13H3zM7 12h10M7 16h6",
  judge: "M3 7l3 3 5-6M14 14l6 6m0-6-6 6M4 20 20 4",
  exam: "M9 5H5v16h14V5h-4M9 3h6v4H9zM9 12h6m-6 4h4",
  read: "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  wrong: "M5 3h14v18H5zM3 7h3m-3 5h3m-3 5h3m6-9v5m0 3h.01",
  star: "m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1z",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  check: "m5 12 4 4L19 6", reset: "M3 4v6h6M3 10a9 9 0 1 1 2 8"
};
function icon(name, size = 21) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}

let bank, ids, singles, judges, session;
function selectSubject(value) {
  subject = value === "mayuan" ? "mayuan" : "maogai";
  key = `changfeng.${subject}.v1`;
  const course = courses[subject];
  bank = course.questions;
  chapters = course.chapters;
  ids = bank.map((_,i) => i);
  singles = ids.filter(i => bank[i].choices.length && !isMulti(bank[i]));
  multi = ids.filter(i => isMulti(bank[i]));
  judges = ids.filter(i => !bank[i].choices.length);
  chapters.forEach((_, c) => { modes["chapter"+c] = chapterName(c); });
  state = { history: {}, stars: [], runs: {}, last: "all" };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.runs && saved.history && Array.isArray(saved.stars)) state = saved;
    localStorage.setItem(subjectKey, subject);
    state.theme = localStorage.getItem("changfeng.shuati.theme") || state.theme ||
      JSON.parse(localStorage.getItem("changfeng.mayuan.v1") || "{}").theme ||
      JSON.parse(localStorage.getItem("pixel-blog-settings") || "{}").theme;
  } catch { $("#storage").hidden = false; }
  document.title = labels[subject] + " · 随身刷题";
  theme();
  home();
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch { $("#storage").hidden = false; }
}
function theme() {
  const dark = state.theme === "dark" ||
    (state.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  $('meta[name="theme-color"]').content = dark ? "#111724" : "#edf5ff";
  $("#theme").innerHTML = icon(dark ? "sun" : "moon");
  $("#theme").ariaLabel = dark ? "切换浅色模式" : "切换深色模式";
}
$("#help").innerHTML = icon("help");
let timer;
function toast(text) {
  clearTimeout(timer);
  $("#toast").textContent = text;
  timer = setTimeout(() => { $("#toast").textContent = ""; }, 2000);
}
function topOfPage() {
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function modal(title, html) {
  dialog.innerHTML = `<div class="dialog-heading"><h2 id="dialog-title">${title}</h2>
    <button data-action="close" class="round" aria-label="关闭">${icon("close")}</button></div>${html}`;
  dialog.showModal();
  dialog.scrollTop = 0;
  window.quizPad?.render(true);
}
function wrongIds() {
  return ids.filter(i => state.history[i] === false);
}
function meter(count, total) {
  return `<progress value="${count}" max="${total}" aria-label="进度"></progress>`;
}
function menu(mode, sub) {
  return `<button data-action="start" data-mode="${mode}" class="tile glass ${mode}">
    <span class="symbol">${icon(mode, 23)}</span>
    <span>${modes[mode]}<small>${sub}</small></span>${icon("next", 15)}</button>`;
}
function home() {
  session = null;
  const count = Object.keys(state.history).length;
  const wrong = wrongIds().length;
  const rate = count ? Math.round((count - wrong) / count * 100) + "%" : "—";
  const last = state.runs[state.last];
  const resume = last && !last.finished;
  const percent = Math.floor(100 * count / ids.length);
  $("#brand").innerHTML = "<h1>随身刷题</h1>";
  const mao = subject === "maogai";
  const tabs = Object.keys(labels).map(id => `<button data-action="course" data-id="${id}"
    aria-pressed="${id===subject}">${labels[id]}<small>${courses[id].questions.length} 题</small></button>`).join("");
  main.innerHTML = `
    <nav class="courses" aria-label="选择课程">${tabs}</nav>
    <section class="hero glass">
      <h2>${mao ? "毛泽东思想和中国特色社会主义理论体系概论" : "马克思主义基本原理 · 题库四"}</h2>
      <div class="summary">
        <div><div class="count">${count} <small>/ ${ids.length} 题</small></div>
        <p class="sub">已答对 ${count-wrong} 题 · 待巩固 ${wrong} 题</p></div>
        <div class="ring" style="--progress:${count / ids.length}turn">
          <b>${percent}%</b><small>完成度</small>
        </div>
      </div>
      <div class="stats">
      <button class="primary" data-action="start" data-mode="${resume ? state.last : "all"}">
        ${resume ? "继续" + modes[state.last] : "开始顺序练习"} ${icon("arrow", 18)}
      </button>
        <span class="sub">正确率 <b>${rate}</b></span>
      </div>
    </section>
    ${window.awards?.entry()||""}
    <div class="section-title"><h2>练习模式</h2><span>01 // PRACTICE</span></div>
    <section class="tiles ${mao ? "expanded" : ""}">
      ${menu("all","按原题顺序") + menu("random","打乱题序")}
      ${mao ? menu("chapters","导论及八章") : ""}
      ${menu("read","直接看答案")}
      ${menu("single",singles.length+" 题")}
      ${mao ? menu("multi",multi.length+" 题") : ""}
      ${menu("judge",judges.length+" 题")}
      ${menu("exam","60题 · 100分")}
    </section>
    <div class="section-title"><h2>我的复习</h2><span>02 // REVIEW</span></div>
    <section class="tiles review">
      ${menu("wrong",wrong+" 题") + menu("star",state.stars.length+" 题")}
    </section>`;
  topOfPage();
  window.quizPad?.render(true);
}
function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length-1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function chapterList() {
  const rows = chapters.map((title,c) => {
    const list = chapterIds(c);
    const count = list.filter(i => state.history[i] !== undefined).length;
    return `<button class="chapter-row" data-action="start" data-mode="chapter${c}">
      <span><small>${chapterName(c)}</small>${esc(title.slice(title.indexOf(" ")+1))}
        ${meter(count,list.length)}</span><b>${count} / ${list.length}</b>${icon("next",16)}</button>`;
  }).join("");
  modal("章节练习", `<p>按章节继续练习，右侧显示本章已答题数。</p><div class="chapter-list">${rows}</div>`);
}
function start(mode, reset = false) {
  if (mode === "chapters") return chapterList();
  let run = state.runs[mode];
  if (mode === "wrong" || mode === "star") {
    const order = mode === "wrong" ? wrongIds() : state.stars.slice();
    if (!order.length) return toast(mode === "wrong" ? "还没有错题" : "点击题目右上角的星标即可收藏");
    run = { mode, order, pos: 0, picks: {} };
  } else if (!run || run.finished || reset) {
    let order = ids;
    if (mode === "random") order = shuffle(ids);
    if (mode === "single") order = singles;
    if (mode === "multi") order = multi;
    if (/^chapter[0-8]$/.test(mode)) order = chapterIds(Number(mode.slice(7)));
    if (mode === "judge") order = judges;
    if (mode === "exam") {
      order = [...shuffle(singles).slice(0,multi.length ? 30 : 40),
        ...shuffle(multi).slice(0,10), ...shuffle(judges).slice(0,20)];
    }
    run = { mode, order, pos: 0, picks: {} };
    state.runs[mode] = run;
  }
  if (mode !== "wrong" && mode !== "star") state.last = mode;
  session = run;
  save();
  showQuestion();
}
function starButton(i) {
  const on = state.stars.includes(i);
  return `<button class="round favorite" data-action="star" aria-label="收藏" aria-pressed="${on}">${icon("star")}</button>`;
}
function showQuestion(scroll = true) {
  const {mode, order, pos, picks, finished} = session;
  const i = order[pos];
  const q = bank[i];
  const pick = picks[i];
  const multiple = isMulti(q);
  const checked = pick ?? session.drafts?.[i] ?? [];
  const read = mode === "read";
  const exam = mode === "exam" && !finished;
  const reveal = read || finished || (!exam && pick !== undefined);
  const buttons = q.choices.length ? q.choices : ["正确", "错误"];
  const label = k => q.choices.length ? "ABCD"[k] : buttons[k];
  const display = value => Array.isArray(value) ? value.map(label).join("、") : label(value);
  const last = pos === order.length - 1;
  $("#brand").innerHTML = `<button data-action="home">${icon("prev")} ${labels[subject]} · ${modes[mode]}</button>`;
  const choices = buttons.map((text, k) => {
    const right = reveal && (multiple ? q.answer.includes(k) : k === q.answer);
    const selected = multiple ? checked.includes(k) : pick === k;
    const kind = right ? "correct" : selected ? (reveal ? "incorrect" : "picked") : "";
    return `<button class="option ${kind} ${multiple ? "multi-option" : ""}" data-action="pick" data-index="${k}"
      aria-pressed="${selected}" ${reveal ? "disabled" : ""}>
      <span class="letter">${q.choices.length ? label(k) : k ? "×" : "√"}</span>
      <span>${esc(text)}</span>${right || (selected && reveal) ? icon(right ? "check" : "close") : ""}
    </button>`;
  }).join("");
  const feedback = read ? "背题" : pick === undefined ? "未作答" : equal(pick,q.answer) ? "回答正确" : "回答错误";
  const end = finished ? "查看成绩" : exam ? "交卷" : read ? "完成背题" : "完成练习";
  main.innerHTML = `
    <div class="question-head">
      <button data-action="sheet" class="link">${icon("grid",18)} 答题卡</button>
      <span>${pos+1} / ${order.length}</span>
      <button data-action="reset" class="link">${icon("reset",17)} 重练</button>
    </div>
    ${meter(pos+1,order.length)}
    <article class="glass question">
      <div class="meta"><span class="kicker">${chapters.length ? chapterName(q.chapter)+" · " : ""}${typeName(q)} · 第 ${q.n} 题</span>${starButton(i)}</div>
      <h2>${esc(q.text)}</h2>
      ${multiple && !reveal ? `<p class="multi-note">${exam ? "可多选，选项自动保存" : "选好后点击确认答案"} · 全部选对才得分</p>` : ""}
      <div class="choices">${choices}</div>
      ${multiple && !exam && !reveal ? `<button data-action="commit" class="primary wide commit" ${!checked.length ? "disabled" : ""}>确认答案${checked.length ? " · "+display(checked) : ""}</button>` : ""}
      ${reveal ? `<div role="status" class="feedback">
        <strong class="${read || equal(pick,q.answer) ? "good" : "bad"}">${feedback}</strong>
        <b>正确答案　${display(q.answer)}</b>
        ${pick !== undefined && !equal(pick,q.answer) ? `<span class="user-pick">你的答案　${display(pick)}</span>` : ""}
        ${q.explanation ? `<p>${esc(q.explanation)}</p>` : ""}
      </div>` : ""}
      ${exam ? `<p class="sub">已答 ${Object.keys(picks).length} 题，交卷后显示答案。</p>` : ""}
    </article>
    <div class="actions glass">
      <button data-action="prev" ${pos === 0 ? "disabled" : ""}>${icon("prev",17)} 上一题</button>
      <button data-action="${last ? "finish" : "next"}" class="primary">${last ? end : "下一题"} ${icon("next",17)}</button>
    </div>`;
  if (scroll) topOfPage();
  window.quizPad?.render(scroll);
}
function gradePractice(id) {
  const correct = equal(session.picks[id],bank[id].answer);
  const cleared = correct && state.history[id] === false;
  state.history[id] = correct;
  window.quizPad?.feedback(correct);
  window.awards?.settle([id],cleared);
}
function choose(k) {
  const {mode, order, pos, picks, finished} = session;
  const id = order[pos];
  if (finished || mode === "read" || (mode !== "exam" && picks[id] !== undefined)) return;
  if (isMulti(bank[id])) {
    const choices = mode === "exam" ? picks : (session.drafts ??= {});
    const before = choices[id] || [];
    const after = before.includes(k) ? before.filter(x => x !== k) : [...before,k].sort((a,b) => a-b);
    if (after.length) choices[id] = after;
    else delete choices[id];
  } else {
    picks[id] = k;
    if (mode !== "exam") gradePractice(id);
  }
  if (mode === "exam" && window.awards) {
    session.meta ??= {};
    if (picks[id] === undefined) delete session.meta[id];
    else session.meta[id] = window.awards.input();
  }
  save();
  showQuestion(false);
}
function commit() {
  const {mode, order, pos, picks, drafts, finished} = session;
  const id = order[pos];
  if (finished || mode === "exam" || mode === "read" || picks[id] !== undefined || !drafts?.[id]?.length) return;
  picks[id] = drafts[id];
  delete drafts[id];
  gradePractice(id);
  save();
  showQuestion(false);
}
function jump(pos) {
  if (pos < 0 || pos >= session.order.length) return;
  session.pos = pos;
  save();
  showQuestion();
}
function sheet() {
  const {order, picks, pos, mode, finished} = session;
  const read = mode === "read";
  const exam = mode === "exam" && !finished;
  const grouped = ["all","single","multi","judge","read","exam"].includes(mode) || mode.startsWith("chapter");
  let group;
  const cells = order.map((i, k) => {
    const q = bank[i];
    const title = mode === "exam" || !chapters.length ? typeName(q) : chapterName(q.chapter);
    let heading = "";
    if (grouped && title !== group) {
      heading = (k ? "</div>" : "") + `<h3 class="group">${title}</h3><div class="numbers">`;
      group = title;
    }
    const value = picks[i];
    const name = value === undefined ? "" : exam ? "picked" : equal(value,bank[i].answer) ? "correct" : "incorrect";
    return heading + `<button data-action="jump" data-index="${k}" class="cell ${name}" aria-current="${pos===k}">${k+1}</button>`;
  }).join("");
  modal("答题卡", `<p class="sub">${read ? "选择题号跳转" : exam ? "蓝色为已答题目" : "绿色为答对，红色为答错"}</p>
    ${grouped ? "" : '<div class="numbers">'}${cells}</div><div class="sheet-end">
    <button class="primary wide" data-action="finish">${finished ? "查看成绩" : exam ? "交卷" : read ? "完成背题" : "完成练习"}</button></div>`);
  dialog.querySelector('[aria-current="true"]').scrollIntoView({ block: "nearest" });
}
function finish(confirmed = false) {
  const {order, mode, picks, finished} = session;
  const exam = mode === "exam";
  const left = order.filter(i => picks[i] === undefined);
  if (mode === "read") {
    session.finished = true;
    save();
    return home();
  }
  if (!finished && !confirmed && exam) {
    return modal("确认交卷？", `<p>${left.length ? "还有 " + left.length + " 题未作答，未答题计零分。" : "交卷后可以查看答案和解析。"}</p>
      <button class="primary wide" data-action="submit">确认交卷</button>`);
  }
  if (!finished && !exam && left.length) {
    toast("已跳到第一道未答题");
    return jump(order.indexOf(left[0]));
  }
  const hadWrong = exam && !finished && wrongIds().length > 0;
  let score = 0, right = 0;
  for (const i of order) {
    const ok = equal(picks[i],bank[i].answer);
    if (exam && !finished) state.history[i] = ok;
    if (ok) {
      right++;
      score += bank[i].choices.length ? 2 : 1;
    }
  }
  session.finished = true;
  if (exam && !finished) {
    const answered = order.filter(i => picks[i] !== undefined);
    answered.sort((a,b) => (session.meta?.[a]?.at || 0) - (session.meta?.[b]?.at || 0));
    window.awards?.settle(answered,hadWrong,score);
    delete session.meta;
  }
  save();
  modal(exam ? "考试成绩" : "练习完成", `<h1>${exam ? score + " 分" : Math.round(right/order.length*100) + "%"}</h1>
    <p>答对 ${right} 题，答错 ${order.length-right-left.length} 题，未答 ${left.length} 题。</p>
    <div class="pair"><button data-action="sheet">查看答题卡</button><button class="primary" data-action="home">回到题库</button></div>`);
  showQuestion(false);
}

function help() {
  modal("使用说明", `
    <h3>添加到 iPhone 主屏幕</h3>
    <p>用 Safari 打开本页，点「分享」→「添加到主屏幕」。如有「作为网页 App 打开」，请开启。首次从桌面打开时保持联网，等页底显示「可离线使用」。</p>
    <h3>练习记录</h3>
    <p>在首页切换马原与毛概，两门课分别记录进度、错题和收藏。进度保存在这台设备上。主屏幕和浏览器的记录可能分开，建议固定从一个入口使用。清除网站数据会删除进度。</p>
    <p>每题按最近一次作答统计，答对即移出错题本。背题不计进度。各练习模式单独续练，错题和收藏每次按当前列表生成。</p>
    <h3>模拟考试</h3>
    <p>${multi.length ? "练习卷自设为 30 道单选、10 道多选、20 道判断。选择题每题 2 分，多选须全部选对，判断每题 1 分。" : "随机抽取 40 道单选（每题 2 分）和 20 道判断（每题 1 分）。"}交卷前可以改答案，未答题按错误计入错题本。</p>
    <p>${multi.length ? "题目来自《毛概课程试题库2026》。第五章多选第 4 题原卷只标 C。第六章判断第 7 题参考同章单选第 22 题补充答案。" : "题目与答案来自《马克思主义基本原理》客观题题库（四），仅原题附解析时显示解析。"}</p>`);
}
const actions = {
  course: button => {
    if (location.hash) history.replaceState(null,"",location.pathname);
    selectSubject(button.dataset.id);
  },
  awards: () => window.awards?.open(),
  controller: () => window.quizPad?.settings(),
  home, help, sheet, commit, prev: () => jump(session.pos-1), next: () => jump(session.pos+1),
  start: button => start(button.dataset.mode),
  pick: button => choose(Number(button.dataset.index)),
  jump: button => jump(Number(button.dataset.index)),
  finish: () => finish(), submit: () => finish(true),
  reset: () => modal("重新开始？", `<p>将重新开始本轮${modes[session.mode]}，保留累计进度、错题和收藏。</p>
    <button class="primary wide" data-action="restart">重新开始</button>`),
  restart: () => {
    const mode = session.mode;
    if ((mode === "wrong" && !wrongIds().length) || (mode === "star" && !state.stars.length)) return home();
    start(mode, true);
  },
  star: button => {
    const i = session.order[session.pos];
    if (state.stars.includes(i)) state.stars = state.stars.filter(id => id !== i);
    else state.stars.push(i);
    save();
    button.outerHTML = starButton(i);
    toast(state.stars.includes(i) ? "已收藏" : "已取消收藏");
  },
  theme: () => {
    state.theme = document.documentElement.classList.contains("dark") ? "light" : "dark";
    try { localStorage.setItem("changfeng.shuati.theme",state.theme); } catch { $("#storage").hidden=false; }
    theme();
    save();
  },
  reload: () => location.reload()
};
document.addEventListener("click", e => {
  const button = e.target.closest("button[data-action]");
  if (!button || button.disabled) return;
  if (dialog.open) dialog.close();
  actions[button.dataset.action]?.(button);
});
async function offline() {
  const status = $("#offline");
  try {
    await navigator.serviceWorker.register("sw.js", {scope: "/shuati/"});
    await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((_, reject) => setTimeout(reject, 25000))
    ]);
    status.innerHTML = icon("check",15) + "可离线使用 · 记录保存在本机";
  } catch {
    status.textContent = "离线准备未完成，请联网刷新";
  }
}
async function init() {
  try {
    await Promise.all(Object.keys(labels).map(async id => {
      const response = await fetch(id + ".json");
      if (!response.ok) throw new Error();
      const data = await response.json();
      courses[id] = id === "mayuan" ? {questions:data, chapters:[]} : data;
    }));
    window.awards?.init();
    let preferred;
    try { preferred = localStorage.getItem(subjectKey); } catch { $("#storage").hidden=false; }
    selectSubject(location.hash === "#mayuan" ? "mayuan" : preferred);
    offline();
  } catch {
    main.innerHTML = '<p>题库加载失败，请检查网络后重试。</p><button class="primary" data-action="reload">重新加载</button>';
    $("#offline").textContent = "";
  }
}
init();
