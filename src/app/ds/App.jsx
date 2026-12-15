"use client";
import { useState, useEffect, useRef } from "react";
import {
  Sun,
  Moon,
  ArrowUpRight,
  ArrowRight,
  FlaskConical,
  Search,
  Bookmark,
  BookOpen,
  ChevronRight,
  Download,
  Upload,
  Database,
  History,
  Check,
  Network,
  Minus,
  Plus,
  Scan,
  X,
  LayoutGrid,
  Settings2,
  GraduationCap,
} from "lucide-react";
import { catalog, Doodle, HeroTree, Logo, Preview } from "./Art";
import { labData } from "./labData";
import { isArrayOp, kindOf } from "./flows";
import { lessons, chapterOf, chapters, progress } from "./lessons";
import { save } from "./export";
import { chain } from "./machine";
import Studio, { newSession } from "./Studio";
const key = "changfeng.ds.1";
const initial = {
  version: 1,
  dark: false,
  stars: [],
  done: [],
  recent: [],
  sessions: {},
  session: null,
  saves: [],
  cpp: false,
  program: false,
  depth: 1,
  speed: 1,
};
const tabs = [
  ["home", "学习首页"],
  ["map", "知识地图"],
  ["lab", "实验室"],
  ["me", "我的学习"],
];
const validIdx = (i, max) => Number.isInteger(i) && i >= 0 && i < max;
function validSession(s) {
  if (
    !s ||
    !validIdx(s.id, lessons.length) ||
    !lessons[s.id][8].includes(s.op) ||
    typeof s.code !== "string" ||
    s.code.length > 24000 ||
    typeof s.input !== "string" ||
    !Number.isInteger(s.step) ||
    !Array.isArray(s.board?.marks) ||
    !Array.isArray(s.board?.extra) ||
    !s.board?.positions
  )
    return false;
  if (!!s.base?.lab !== chapterOf(s.id) >= 3) return false;
  if (s.base?.lab) {
    try {
      labData(s.op, s.input, +s.pos, +s.x);
    } catch {
      return false;
    }
  }
  if (
    !Number.isInteger(s.base?.root) ||
    !!s.base?.flow !== isArrayOp(s.op) ||
    !!s.base?.tree !== (chapterOf(s.id) === 2) ||
    (s.base?.flow &&
      (!Array.isArray(s.base.flow.cells) ||
        s.base.flow.cap !== s.base.flow.cells.length ||
        s.base.flow.cap > 64 ||
        s.base.flow.cap < 1 ||
        s.base.flow.kind !== kindOf(s.op) ||
        !s.base.flow.cells.every(Number.isSafeInteger) ||
        ![s.base.flow.front, s.base.flow.rear, s.base.flow.top].every(
          Number.isSafeInteger
        ))) ||
    typeof s.program !== "boolean" ||
    typeof s.cpp !== "boolean" ||
    (s.draft != null && typeof s.draft !== "string") ||
    !Number.isInteger(+s.pos) ||
    !Number.isInteger(+s.x) ||
    !Object.values(s.board.positions).every(
      (o) => Number.isFinite(o.x) && Number.isFinite(o.y)
    ) ||
    !Array.isArray(s.base?.nodes) ||
    s.base.nodes.length > 64 ||
    !s.base.nodes.every(
      (n) =>
        Number.isInteger(n.id) &&
        (!s.base.tree ||
          [n.left, n.right, n.ltag, n.rtag].every(Number.isInteger)) &&
        (n.data == null || Number.isInteger(n.data)) &&
        (n.next == null || Number.isInteger(n.next))
    )
  )
    return false;
  return (
    s.board.marks.every(
      (m) =>
        typeof m.text === "string" ||
        (Array.isArray(m.points) &&
          m.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)))
    ) &&
    s.board.extra.every(
      (o) =>
        Array.isArray(o.nodes) &&
        o.nodes.every((n) => Number.isInteger(n.id) && Number.isInteger(n.data))
    )
  );
}
function valid(s) {
  return (
    s?.version === 1 &&
    [s.stars, s.done, s.recent, s.saves].every(Array.isArray) &&
    s.stars.every((n) => validIdx(n, 8)) &&
    s.done.concat(s.recent).every((n) => validIdx(n, lessons.length)) &&
    (!s.session || validSession(s.session)) &&
    (!s.sessions || Object.values(s.sessions).every(validSession)) &&
    s.saves.every(
      (o) => typeof o.name === "string" && validSession(o.session)
    ) &&
    validIdx(s.depth, 3) &&
    [0.5, 1, 1.5, 2, 3].includes(s.speed)
  );
}
function Modal({ title, close, children }) {
  return (
    <div
      className="dsModal"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section role="dialog" aria-modal="true" aria-label={title}>
        <div className="row between">
          <h2>{title}</h2>
          <button className="icon" aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
function Knowledge({ choose }) {
  const [zoom, set] = useState(1),
    [offset, move] = useState([0, 0]),
    drag = useRef(null),
    plane = useRef(null);
  useEffect(() => {
    const el = plane.current;
    function zoomMap(e) {
      if (!e.ctrlKey || !e.deltaY) return;
      e.preventDefault();
      set((z) => Math.min(2.5, Math.max(0.5, z + (e.deltaY > 0 ? -0.1 : 0.1))));
    }
    el.addEventListener("wheel", zoomMap, { passive: false });
    return () => el.removeEventListener("wheel", zoomMap);
  }, []);
  return (
    <div
      ref={plane}
      className="knowledge dots"
      onPointerDown={(e) => {
        if (e.target.closest("button")) return;
        drag.current = [e.clientX - offset[0], e.clientY - offset[1]];
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (drag.current)
          move([e.clientX - drag.current[0], e.clientY - drag.current[1]]);
      }}
      onPointerUp={() => (drag.current = null)}
    >
      <div
        className="mapPlane"
        style={{
          transform:
            "translate(" +
            offset[0] +
            "px," +
            offset[1] +
            "px) scale(" +
            zoom +
            ")",
        }}
      >
        <svg viewBox="0 0 1000 540" preserveAspectRatio="none">
          {catalog.map((c, i) => {
            const y = 67 + (i % 4) * 135,
              x = i < 4 ? 188 : 810;
            return (
              <path
                key={i}
                d={"M500 270 C " + x + " 270 500 " + y + " " + x + " " + y}
                stroke={c[3]}
                fill="none"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            );
          })}
        </svg>
        <div className="mapRoot">
          <Logo />
          数据结构
        </div>
        {catalog.map(([n, , , c, b, a], i) => (
          <button
            key={n}
            style={{
              top: 12.5 + 25 * (i % 4) + "%",
              left: i < 4 ? "18.8%" : "81%",
              borderColor: c,
              background: b,
            }}
            onClick={() => choose(i)}
          >
            <strong style={{ color: c }}>{n}</strong>
            <small>{a.slice(0, 2).join(" · ")}</small>
          </button>
        ))}
      </div>
      <div className="tools">
        <button
          className="icon"
          title="缩小"
          onClick={() => set(Math.max(0.5, zoom - 0.1))}
        >
          <Minus />
        </button>
        {Math.round(zoom * 100)}%
        <button
          className="icon"
          title="放大"
          onClick={() => set(Math.min(2.5, zoom + 0.1))}
        >
          <Plus />
        </button>
        <button
          className="icon"
          title="居中"
          onClick={() => {
            set(1);
            move([0, 0]);
          }}
        >
          <Scan />
        </button>
      </div>
    </div>
  );
}
export default function App() {
  const [prefs, write] = useState(initial),
    [ready, load] = useState(false),
    [page, setPage] = useState("home"),
    [modal, show] = useState(null),
    [query, search] = useState(""),
    [filter, chooseFilter] = useState("全部"),
    [toast, message] = useState(""),
    [menu, open] = useState(false);
  const file = useRef(),
    timer = useRef(),
    failed = useRef(false);
  function notify(text) {
    clearTimeout(timer.current);
    message(text);
    timer.current = setTimeout(() => message(""), 2900);
  }
  function update(change) {
    write((p) => {
      const next = {
        ...p,
        ...(typeof change === "function" ? change(p) : change),
      };
      if (p.session && next.session?.id !== p.session.id)
        next.sessions = { ...p.sessions, [p.session.id]: p.session };
      return next;
    });
  }
  function go(p) {
    location.hash = p;
    setPage(p);
    open(false);
    show(null);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    let p = initial;
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (valid(data)) p = data;
    } catch {
      notify("无法读取本地数据，可导入备份");
    }
    function route() {
      const dest = location.hash.slice(1);
      setPage(
        ["home", "learn", "lab", "map", "me"].includes(dest) ? dest : "home"
      );
      show(null);
      open(false);
      window.scrollTo(0, 0);
    }
    const esc = (e) => {
      if (e.key === "Escape") {
        show(null);
        open(false);
      }
    };
    write(p);
    load(true);
    route();
    window.addEventListener("hashchange", route);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("hashchange", route);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(prefs));
    } catch {
      if (!failed.current) {
        failed.current = true;
        notify("本地保存失败，请到我的学习导出备份");
      }
    }
  }, [prefs, ready]);
  const studio = page === "learn" || page === "lab";
  const s = prefs.session,
    done = prefs.done;
  useEffect(() => {
    if (studio && ready && !prefs.session)
      write((p) => ({ ...p, session: newSession(0, p), recent: [0] }));
  }, [studio, ready, prefs.session]);
  function enter(id = s?.id ?? 0, dest = "learn", saved = null) {
    const session =
      saved ||
      (s && s.id === id ? s : prefs.sessions?.[id] || newSession(id, prefs));
    update({
      session,
      recent: [id, ...prefs.recent.filter((n) => n !== id)].slice(0, 6),
    });
    go(dest);
  }
  function choose(i) {
    if (i < chapters.length)
      enter(prefs.recent.find((id) => chapterOf(id) === i) ?? i * 12);
    else show(i);
  }
  function star(i) {
    update({
      stars: prefs.stars.includes(i)
        ? prefs.stars.filter((k) => k !== i)
        : [i, ...prefs.stars],
    });
  }
  function backup() {
    save("数据结构学习备份.json", JSON.stringify(prefs), "application/json");
  }
  async function restore(e) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      if (f.size > 8000000) throw Error();
      const json = JSON.parse(await f.text());
      if (json.experiment) {
        const experiment = json.experiment;
        if (!validSession(experiment)) throw Error();
        enter(experiment.id, "lab", experiment);
        notify("已导入实验画布");
        return;
      }
      if (json.board && Array.isArray(json.nodes)) {
        const sess = {
          ...newSession(0, { cpp: prefs.cpp, program: false }),
          board: json.board,
          base: { nodes: json.nodes, root: json.root },
        };
        if (!validSession(sess)) throw Error();
        sess.input = chain(sess.base)
          .filter((n) => !n.head)
          .map((n) => n.data ?? 0)
          .join(", ");
        enter(0, "lab", sess);
        notify("已导入实验画布");
        return;
      }
      if (!valid(json)) throw Error();
      if (confirm("将用备份替换此浏览器的学习数据，确定继续吗？")) {
        write(json);
        go("me");
        notify("已恢复学习数据");
      }
    } catch {
      notify("无法导入，请选择有效的学习备份 JSON");
    }
  }
  const card = (i) => {
    const [name, desc, , c, b] = catalog[i];
    return (
      <article
        key={name}
        className="course"
        style={{ "--tint": b, "--color": c }}
      >
        <button type="button" className="openCourse" onClick={() => choose(i)}>
          <div className="picture">
            <Doodle i={i} />
          </div>
          <div className="label">
            <h3>
              {name}
              <ChevronRight size={18} />
            </h3>
            <p>{desc}</p>
            <div className="meta">
              {i < chapters.length ? (
                <>
                  <BookOpen size={14} />
                  12 节 <span className="slash">·</span>{" "}
                  {progress(done, i)
                    ? "已完成 " + progress(done, i) + " 节"
                    : "可交互学习"}
                </>
              ) : (
                <>
                  <Network size={14} />
                  概念预览
                </>
              )}
            </div>
          </div>
        </button>
        <button
          className={"star icon " + (prefs.stars.includes(i) ? "marked" : "")}
          title={prefs.stars.includes(i) ? "取消收藏" : "收藏" + name}
          onClick={() => star(i)}
        >
          <Bookmark
            size={18}
            fill={prefs.stars.includes(i) ? "currentColor" : "none"}
          />
        </button>
      </article>
    );
  };
  const visible = catalog
    .map((_, i) => i)
    .filter(
      (i) =>
        (filter === "全部" ||
          filter === catalog[i][2] ||
          (filter === "已收藏" && prefs.stars.includes(i))) &&
        [
          ...catalog[i].slice(0, 2),
          ...catalog[i][5],
          ...lessons
            .slice(i * 12, (i + 1) * 12)
            .flatMap((l) => [l[0], ...l[8]]),
        ]
          .join("")
          .toLowerCase()
          .includes(query.trim().toLowerCase())
    );
  const nav = (p) => (p === "lab" ? enter(undefined, p) : go(p));
  return (
    <div
      className={
        "ds " + (prefs.dark ? "night " : "") + (studio ? "studioPage" : "")
      }
    >
      {!studio && (
        <header className="topbar">
          <div className="wrap">
            <button className="brand" onClick={() => go("home")}>
              <Logo />
              数据结构可视化
            </button>
            <nav>
              {tabs.map(([p, t]) => (
                <button
                  key={p}
                  onClick={() => nav(p)}
                  className={p === page ? "current" : ""}
                >
                  {t}
                </button>
              ))}
            </nav>
            <div className="row actions">
              <button
                className="icon"
                title={prefs.dark ? "浅色模式" : "深色模式"}
                onClick={() => update({ dark: !prefs.dark })}
              >
                {prefs.dark ? <Sun /> : <Moon />}
              </button>
              <i />
              <a href="/">
                返回博客 <ArrowUpRight size={16} />
              </a>
              <button
                className="icon mobile"
                aria-label="导航"
                onClick={() => open(!menu)}
              >
                <LayoutGrid />
              </button>
            </div>
            {menu && (
              <div className="mobileNav">
                {tabs.map(([p, t]) => (
                  <button key={p} onClick={() => nav(p)}>
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>
      )}
      {studio && s && (
        <Studio
          {...{ prefs, update, enter, go, notify, backup, star }}
          mode={page}
        />
      )}
      {!studio && (
        <div className="wrap content">
          {page === "home" && (
            <>
              <section className="hero">
                <div className="heroText">
                  <div className="eyebrow">
                    <span />
                    DATA STRUCTURE VISUALIZER
                  </div>
                  <h1>
                    数据结构
                    <span>
                      可视化
                      <svg viewBox="0 0 210 14" preserveAspectRatio="none">
                        <path
                          d="M3 11Q84 -3 207 7Q104 3 19 12"
                          stroke="currentColor"
                          fill="none"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </h1>
                  <p>跟随动画理解原理，动手写代码验证每一步。</p>
                  <div className="row">
                    <button className="primary" onClick={() => enter()}>
                      {s ? "继续学习" : "开始学习"}
                      <ArrowRight size={19} />
                    </button>
                    <button className="secondary" onClick={() => nav("lab")}>
                      <FlaskConical size={18} />
                      进入实验室
                    </button>
                  </div>
                </div>
                <HeroTree />
              </section>
              {s && (
                <button className="recent" onClick={() => enter()}>
                  <History size={17} />
                  <strong>上次学习</strong> {chapters[chapterOf(s.id)]} ·{" "}
                  {lessons[s.id][0]}
                  <span>{progress(done, chapterOf(s.id))} / 12 节</span>
                  <ChevronRight size={16} />
                </button>
              )}
              <div className="courseHead row between">
                <h2>课程目录</h2>
                <label className="search">
                  <Search size={17} />
                  <input
                    aria-label="搜索课程"
                    placeholder="搜索课程或知识点"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                  {query && (
                    <button aria-label="清空搜索" onClick={() => search("")}>
                      <X size={14} />
                    </button>
                  )}
                </label>
              </div>
              <div className="filters">
                {["全部", "线性表", "非线性结构", "算法", "已收藏"].map((n) => (
                  <button
                    key={n}
                    className={filter === n ? "on" : ""}
                    onClick={() => chooseFilter(n)}
                  >
                    {n === "已收藏" && <Bookmark size={14} />}
                    {n}
                  </button>
                ))}
              </div>
              <div className="courses">{visible.map(card)}</div>
              {!visible.length && (
                <div className="empty">
                  {filter === "已收藏"
                    ? "点击课程卡片右上角的书签即可收藏。"
                    : "没有找到匹配课程。"}{" "}
                  <button
                    onClick={() => {
                      search("");
                      chooseFilter("全部");
                    }}
                  >
                    查看全部
                  </button>
                </div>
              )}
            </>
          )}
          {page === "map" && (
            <>
              <div className="pageIntro">
                <h1>知识地图</h1>
                <p>拖动画布，按住 Ctrl 滚动滚轮缩放，点击分支查看课程。</p>
              </div>
              <Knowledge choose={choose} />
            </>
          )}
          {page === "me" && (
            <>
              <div className="pageIntro row between">
                <div>
                  <h1>我的学习</h1>
                  <p>记录保存在当前浏览器中，可通过备份迁移到其他设备。</p>
                </div>
                <div className="row">
                  <button
                    className="secondary"
                    onClick={() => file.current.click()}
                  >
                    <Upload size={16} />
                    导入备份或实验
                  </button>
                  <button className="primary" onClick={backup}>
                    <Download size={16} />
                    导出备份
                  </button>
                  <input
                    hidden
                    ref={file}
                    type="file"
                    accept=".json"
                    onChange={restore}
                  />
                </div>
              </div>
              <div className="dashboard">
                <section>
                  <h3>
                    <GraduationCap />
                    学习进度　{done.length} / {lessons.length} 节
                  </h3>
                  <progress max={lessons.length} value={done.length} />
                  {chapters.map((name, ch) => (
                    <div key={ch}>
                      <h4 className="courseProgress">
                        {name}　{progress(done, ch)} / 12
                      </h4>
                      <div className="progressList">
                        {lessons.map(
                          (a, i) =>
                            chapterOf(i) === ch && (
                              <button key={i} onClick={() => enter(i)}>
                                {done.includes(i) ? (
                                  <Check size={15} />
                                ) : (
                                  String((i % 12) + 1).padStart(2, "0")
                                )}{" "}
                                {a[0]}
                              </button>
                            )
                        )}
                      </div>
                    </div>
                  ))}
                </section>
                <section>
                  <h3>
                    <History />
                    最近访问
                  </h3>
                  {!s && <p>还没有学习记录</p>}
                  {prefs.recent.map((i) => (
                    <button className="meLine" key={i} onClick={() => enter(i)}>
                      {lessons[i][0]}
                      <ChevronRight />
                    </button>
                  ))}
                  <button className="primary" onClick={() => enter()}>
                    {s ? "继续学习" : "开始学习"}
                    <ArrowRight size={16} />
                  </button>
                </section>
                <section>
                  <h3>
                    <Database />
                    实验存档
                  </h3>
                  {!prefs.saves.length && (
                    <p>在实验室中点击保存，即可在这里重新打开实验。</p>
                  )}
                  {prefs.saves.map((o, i) => (
                    <div className="row" key={i}>
                      <button
                        className="meLine"
                        onClick={() => enter(o.session.id, "lab", o.session)}
                      >
                        {o.name}
                        <ChevronRight />
                      </button>
                      <button
                        className="icon"
                        title="删除存档"
                        onClick={() => {
                          if (confirm("删除这份存档？"))
                            update({
                              saves: prefs.saves.filter((_, j) => j !== i),
                            });
                        }}
                      >
                        <X />
                      </button>
                    </div>
                  ))}
                </section>
              </div>
              <h2 className="favTitle">我的收藏</h2>
              <div className="courses">{prefs.stars.map(card)}</div>
              {!prefs.stars.length && (
                <button className="secondary" onClick={() => go("home")}>
                  浏览课程
                </button>
              )}
            </>
          )}
          <footer>
            <span>数据结构可视化　·　长风</span>
            <button onClick={() => go("me")}>
              <Settings2 size={15} /> 数据与设置
            </button>
          </footer>
        </div>
      )}
      {modal !== null && (
        <Modal
          title={catalog[modal][0] + " · 概念预览"}
          close={() => show(null)}
        >
          <Preview i={modal} />
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
