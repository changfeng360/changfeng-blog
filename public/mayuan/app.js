"use strict";

const $ = selector => document.querySelector(selector);
const main = $("#main");
const dialog = $("dialog");
const key = "changfeng.mayuan.v1";
const modes = {
  all: "顺序练习", random: "随机练习", single: "单选题", judge: "判断题",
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
let state = { history: {}, stars: [], runs: {}, last: "all" };
try {
  const blog = JSON.parse(localStorage.getItem("pixel-blog-settings") || "{}");
  state.theme = blog.theme;
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved?.runs && saved.history && Array.isArray(saved.stars)) state = saved;
} catch { $("#storage").hidden = false; }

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
theme();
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
  $("#brand").innerHTML = '<h1>马原随身练</h1>';
  main.innerHTML = `
    <section class="hero glass">
      <h2>马克思主义基本原理 · 题库四</h2>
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
    <div class="section-title"><h2>练习模式</h2><span>01 // PRACTICE</span></div>
    <section class="tiles">
      ${menu("all","按原题顺序") + menu("random","打乱题序")}
      ${menu("single",singles.length+" 题") + menu("judge",judges.length+" 题")}
      ${menu("read","直接看答案") + menu("exam","60 题 · 100 分")}
    </section>
    <div class="section-title"><h2>我的复习</h2><span>02 // REVIEW</span></div>
    <section class="tiles review">
      ${menu("wrong",wrong+" 题") + menu("star",state.stars.length+" 题")}
    </section>`;
  topOfPage();
}
function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length-1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function start(mode, reset = false) {
  let run = state.runs[mode];
  if (mode === "wrong" || mode === "star") {
    const order = mode === "wrong" ? wrongIds() : state.stars.slice();
    if (!order.length) return toast(mode === "wrong" ? "还没有错题" : "点击题目右上角的星标即可收藏");
    run = { mode, order, pos: 0, picks: {} };
  } else if (!run || run.finished || reset) {
    let order = ids;
    if (mode === "random") order = shuffle(ids);
    if (mode === "single") order = singles;
    if (mode === "judge") order = judges;
    if (mode === "exam") {
      order = [...shuffle(singles).slice(0,40), ...shuffle(judges).slice(0,20)];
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
  const read = mode === "read";
  const exam = mode === "exam" && !finished;
  const reveal = read || finished || (!exam && pick !== undefined);
  const buttons = q.choices.length ? q.choices : ["正确", "错误"];
  const label = k => q.choices.length ? "ABCD"[k] : buttons[k];
  const last = pos === order.length - 1;
  $("#brand").innerHTML = `<button data-action="home">${icon("prev")} ${modes[mode]}</button>`;
  const choices = buttons.map((text, k) => {
    const right = reveal && k === q.answer;
    const selected = pick === k;
    const kind = right ? "correct" : selected ? (reveal ? "incorrect" : "picked") : "";
    return `<button class="option ${kind}" data-action="pick" data-index="${k}"
      aria-pressed="${selected}" ${reveal ? "disabled" : ""}>
      <span class="letter">${q.choices.length ? label(k) : k ? "×" : "√"}</span>
      <span>${text}</span>${right || (selected && reveal) ? icon(right ? "check" : "close") : ""}
    </button>`;
  }).join("");
  const feedback = read ? "背题" : pick === undefined ? "未作答" : pick === q.answer ? "回答正确" : "回答错误";
  const end = finished ? "查看成绩" : exam ? "交卷" : read ? "完成背题" : "完成练习";
  main.innerHTML = `
    <div class="question-head">
      <button data-action="sheet" class="link">${icon("grid",18)} 答题卡</button>
      <span>${pos+1} / ${order.length}</span>
      <button data-action="reset" class="link">${icon("reset",17)} 重练</button>
    </div>
    ${meter(pos+1,order.length)}
    <article class="glass question">
      <div class="meta"><span class="kicker">${q.choices.length ? "单选题" : "判断题"} · ${q.n}</span>${starButton(i)}</div>
      <h2>${q.text}</h2>
      <div class="choices">${choices}</div>
      ${reveal ? `<div role="status" class="feedback">
        <strong class="${read || pick === q.answer ? "good" : "bad"}">${feedback}</strong>
        <b>正确答案　${label(q.answer)}</b>
        ${q.explanation ? `<p>${q.explanation}</p>` : ""}
      </div>` : ""}
      ${exam ? `<p class="sub">已答 ${Object.keys(picks).length} 题，交卷后显示答案。</p>` : ""}
    </article>
    <div class="actions glass">
      <button data-action="prev" ${pos === 0 ? "disabled" : ""}>${icon("prev",17)} 上一题</button>
      <button data-action="${last ? "finish" : "next"}" class="primary">${last ? end : "下一题"} ${icon("next",17)}</button>
    </div>`;
  if (scroll) topOfPage();
}
function choose(k) {
  const {mode, order, pos, picks, finished} = session;
  const id = order[pos];
  if (finished || mode === "read" || (mode !== "exam" && picks[id] !== undefined)) return;
  picks[id] = k;
  if (mode !== "exam") state.history[id] = k === bank[id].answer;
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
  const cells = order.map((i, k) => {
    const value = picks[i];
    const name = value === undefined ? "" : exam ? "picked" : value === bank[i].answer ? "correct" : "incorrect";
    return `<button data-action="jump" data-index="${k}" class="cell ${name}" aria-current="${pos===k}">${k+1}</button>`;
  }).join("");
  modal("答题卡", `<p class="sub">${read ? "选择题号跳转" : exam ? "蓝色为已答题目" : "绿色为答对，红色为答错"}</p>
    <div class="numbers">${cells}</div>
    <button class="primary wide" data-action="finish">${finished ? "查看成绩" : exam ? "交卷" : read ? "完成背题" : "完成练习"}</button>`);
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
  let score = 0, right = 0;
  for (const i of order) {
    const ok = picks[i] === bank[i].answer;
    if (exam && !finished) state.history[i] = ok;
    if (ok) {
      right++;
      score += bank[i].choices.length ? 2 : 1;
    }
  }
  session.finished = true;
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
    <p>进度保存在这台设备上。主屏幕和浏览器的记录可能分开，建议固定从一个入口使用。清除网站数据会删除进度。</p>
    <p>每题按最近一次作答统计，答对即移出错题本。背题不计进度。各练习模式单独续练，错题和收藏每次按当前列表生成。</p>
    <h3>模拟考试</h3>
    <p>随机抽取 40 道单选（每题 2 分）和 20 道判断（每题 1 分）。交卷前可以改答案，未答题按错误计入错题本。</p>
    <p>题目与答案来自《马克思主义基本原理》客观题题库（四），仅原题附解析时显示解析。</p>`);
}
const actions = {
  home, help, sheet, prev: () => jump(session.pos-1), next: () => jump(session.pos+1),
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
    theme();
    save();
  },
  reload: () => location.reload()
};
document.addEventListener("click", e => {
  const button = e.target.closest("button[data-action]");
  if (!button) return;
  if (dialog.open) dialog.close();
  actions[button.dataset.action]?.(button);
});
async function offline() {
  const status = $("#offline");
  try {
    await navigator.serviceWorker.register("sw.js", {scope: "/mayuan/"});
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
    const response = await fetch("questions.json");
    if (!response.ok) throw new Error();
    bank = await response.json();
    ids = bank.map((_,i) => i);
    singles = ids.filter(i => bank[i].choices.length);
    judges = ids.filter(i => !bank[i].choices.length);
    home();
    offline();
  } catch {
    main.innerHTML = '<p>题库加载失败，请检查网络后重试。</p><button class="primary" data-action="reload">重新加载</button>';
    $("#offline").textContent = "";
  }
}
init();
