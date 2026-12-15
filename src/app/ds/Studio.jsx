import { useState, useEffect, useRef, useMemo } from "react";
import {
  ArrowLeft,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  StepBack,
  StepForward,
  Moon,
  Sun,
  BookOpen,
  FlaskConical,
  Save,
  Bookmark,
  ChevronDown,
  ChevronRight,
  List,
  Check,
  Lightbulb,
  RotateCcw,
  Code2,
  CircleHelp,
  X,
  ArrowRight,
  Shuffle,
  SquareTerminal,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import { addr, chain } from "./machine";
import { runLesson, ordered, indices } from "./flowTrace";
import { kindOf, isArrayOp, defaults, fixedInput } from "./flows";
import { lessons, example, chapters, chapterOf, progress } from "./lessons";
import { eventAt, teachingText } from "./trace";
import { treeDefaults, treeType, parseTree } from "./treeLessons";
import { editTree, treeValues, asInput } from "./treeModel";
import { labDefaults } from "./labData";
import { LabInputs, LabMemory } from "./LabScene";
import { TreeInputs, TreeMemory } from "./TreeScene";
import Board, { blank } from "./Board";
export function newSession(id, p) {
  if (id >= 12) {
    const op = lessons[id][8][0],
      { input, pos, x } =
        id >= 36 ? labDefaults(op) : id >= 24 ? treeDefaults(op) : defaults(op);
    return {
      id,
      op,
      input,
      pos,
      x,
      cpp: p.cpp,
      program: p.program,
      step: 0,
      board: blank(),
      ...example(
        op,
        id >= 36
          ? input
          : id >= 24
          ? parseTree(input)
          : input
          ? input.split(",").map(Number)
          : [],
        pos,
        x,
        p.cpp,
        p.program
      ),
    };
  }
  const values = id === 8 ? [10, 20, 20, 30] : [10, 20, 30, 40],
    op = lessons[id][8][0],
    x = id === 4 ? 30 : 25,
    pos = 3;
  return {
    id,
    op,
    input: values.join(", "),
    pos,
    x,
    cpp: p.cpp,
    program: p.program,
    step: 0,
    board: blank(),
    ...example(op, values, pos, x, p.cpp, p.program),
  };
}
function Syntax({ line }) {
  return line
    .split(
      /(\/\/.*|".*?"|\b(?:Node|int|void|while|if|else|return|for|new|delete|struct|typedef|bool|LinkList|NULL|nullptr|sizeof|break|continue|std|cout)\b|\b\d+\b)/g
    )
    .map((a, i) =>
      i % 2 === 0 ? (
        a
      ) : (
        <span
          key={i}
          className={
            a.startsWith("//")
              ? "comment"
              : a.startsWith('"')
              ? "string"
              : /^\d/.test(a)
              ? "num"
              : "keyword"
          }
        >
          {a}
        </span>
      )
    );
}
function Editor({
  s,
  frame,
  update,
  run,
  reset,
  dirty,
  selected,
  breaks,
  toggle,
}) {
  const area = useRef(),
    paint = useRef(),
    nums = useRef();
  const code = s.draft ?? s.code,
    lines = code.split("\n");
  const names = Object.entries(frame.stack?.at(-1)?.vars || {})
    .filter(([, v]) => v.ptr && selected.includes(v.val))
    .map(([n]) => n);
  function sync() {
    paint.current.style.transform =
      "translate(" +
      -area.current.scrollLeft +
      "px," +
      -area.current.scrollTop +
      "px)";
    nums.current.style.transform =
      "translateY(" + -area.current.scrollTop + "px)";
  }
  useEffect(() => {
    const a = area.current;
    if (dirty || !a || !frame.line) return;
    const y = (frame.line - 1) * 23;
    if (y < a.scrollTop || y > a.scrollTop + a.clientHeight - 40)
      a.scrollTop = Math.max(0, y - a.clientHeight * 0.4);
    sync();
  }, [frame.line, dirty]);
  function key(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      run();
      return;
    }
    if (e.key !== "Tab") return;
    e.preventDefault();
    const a = e.target,
      start = a.selectionStart,
      end = a.selectionEnd;
    const prefix = code.slice(0, start).match(/[a-zA-Z_]\w*$/)?.[0];
    const word =
      prefix &&
      [
        "while",
        "return",
        "nullptr",
        "next",
        "data",
        "malloc",
        "sizeof",
        "printf",
        "Node",
        "NULL",
        "free",
        "delete",
        "struct",
      ].find((w) => w.startsWith(prefix) && w !== prefix);
    const insert = word ? word.slice(prefix.length) : "  ";
    update({ draft: code.slice(0, start) + insert + code.slice(end) });
    requestAnimationFrame(() =>
      a.setSelectionRange(start + insert.length, start + insert.length)
    );
  }
  return (
    <div className="editor">
      <div className="editorTop row between">
        <span>
          <Code2 size={15} /> {s.program ? "main" : s.id < 12 ? "list" : "demo"}
          .{s.cpp ? "cpp" : "c"}
          {dirty ? " ●" : ""}
        </span>
        <div className="row">
          <button title="恢复标准代码" className="icon" onClick={reset}>
            <RotateCcw size={15} />
          </button>
          <button className="run" onClick={run}>
            <Play size={13} fill="currentColor" />
            运行
          </button>
        </div>
      </div>
      <div className="codeBody">
        <div className="gutter">
          <div ref={nums}>
            {lines.map((_, i) => (
              <button
                key={i}
                className={breaks.includes(i + 1) ? "bp" : ""}
                onClick={() => toggle(i + 1)}
                title="切换断点"
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
        <div className="area">
          <div ref={paint}>
            {lines.map((line, i) => (
              <div
                key={i}
                className={
                  !dirty && frame.line === i + 1
                    ? frame.error
                      ? "badline"
                      : "codeLine"
                    : names.some((n) => line.split(/\W/).includes(n))
                    ? "linkLine"
                    : ""
                }
              >
                <Syntax line={line} />{" "}
              </div>
            ))}
          </div>
          <textarea
            spellCheck={false}
            aria-label="代码编辑器"
            maxLength={24000}
            wrap="off"
            ref={area}
            value={code}
            onChange={(e) => update({ draft: e.target.value })}
            onKeyDown={key}
            onScroll={sync}
          />
        </div>
      </div>
      <div className="editorBottom">
        <SquareTerminal size={14} />
        {dirty
          ? "代码已修改，运行后更新演示"
          : frame.output?.length
          ? "输出　" + frame.output.join("")
          : "点击行号设置断点 · Ctrl + Enter 运行"}
      </div>
    </div>
  );
}
function Panel({ name, on, frame, selected, select, frames, position }) {
  const vars = frame.stack?.at(-1)?.vars || {};
  const choose = (id) => {
    if (id) select(selected.includes(id) ? [] : [id]);
  };
  const row = (id, key, cells) => (
    <tr
      key={key}
      onClick={() => choose(id)}
      className={
        id && selected.includes(id)
          ? "chosen"
          : id && id === frame.focus
          ? "hot"
          : ""
      }
    >
      {cells.map((v, i) => (
        <td key={i}>{v}</td>
      ))}
    </tr>
  );
  const live = frame.nodes.filter((n) => !n.dead).length;
  return (
    <div className="viewPanel">
      <h4>
        {name}
        <button className="icon" title="关闭视图" onClick={on}>
          <X size={14} />
        </button>
      </h4>
      {name === "内存" && frame.flow && (
        <>
          <small>
            连续数组 A · 每格 4 B · {frame.flow.ready ? "执行中" : "初始布局"}
          </small>
          <table>
            <thead>
              <tr>
                <th>地址</th>
                <th>下标</th>
                <th>值</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {frame.flow.cells.map((v, i) =>
                row(frame.flow.address + i * 4, i, [
                  addr(frame.flow.address + i * 4),
                  "A[" + i + "]",
                  v ?? "?",
                  indices(frame.flow).includes(i) ? "有效" : "空闲",
                ])
              )}
            </tbody>
          </table>
        </>
      )}
      {name === "内存" && frame.tree && <TreeMemory frame={frame} row={row} />}
      {name === "内存" && frame.lab && <LabMemory {...{ frame, row }} />}
      {name === "内存" && !frame.lab && !frame.flow && !frame.tree && (
        <>
          <small>模拟堆 · Node 16 B</small>
          <table>
            <thead>
              <tr>
                <th>地址</th>
                <th>data</th>
                <th>next</th>
              </tr>
            </thead>
            <tbody>
              {frame.nodes.map((n) =>
                row(n.id, n.id, [
                  addr(n.id),
                  n.dead ? "已释放" : n.head ? "H" : n.data ?? "?",
                  n.dead ? "—" : addr(n.next),
                ])
              )}
            </tbody>
          </table>
        </>
      )}
      {name === "变量" && (
        <>
          <small>当前栈帧 · 模拟地址</small>
          <table>
            <thead>
              <tr>
                <th>变量</th>
                <th>类型</th>
                <th>值</th>
                <th>地址</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(vars).map(([k, o], i) =>
                row(o.ptr ? o.val : 0, k, [
                  k,
                  o.array
                    ? (o.pointerItems ? "Node *[" : "int[") + o.val.length + "]"
                    : o.ptr
                    ? "指针"
                    : "int",
                  o.array ? "见内存" : o.ptr ? addr(o.val) : o.val ?? "?",
                  o.array
                    ? addr(o.address)
                    : addr(65280 - (frame.stack.length - 1) * 512 - i * 8),
                ])
              )}
            </tbody>
          </table>
        </>
      )}
      {name === "调用栈" &&
        [...frame.stack].reverse().map(({ n, vars }, i) => (
          <div className="stackItem" key={i}>
            #{frame.stack.length - i}　{n}( )
            <div>
              {Object.entries(vars).map(([k, v]) => (
                <button key={k} onClick={() => v.ptr && choose(v.val)}>
                  {k} ={" "}
                  {v.array
                    ? "int[" + v.val.length + "]"
                    : v.ptr
                    ? addr(v.val)
                    : v.val ?? "?"}
                </button>
              ))}
            </div>
          </div>
        ))}
      {name === "统计" && (
        <>
          <div className="counts">
            {[
              [frame.lab ? "数组访问" : "字段访问", frame.stats.reads],
              ["比较", frame.stats.compares],
              ["赋值", frame.stats.writes],
              ["栈峰值", frame.stats.peak],
              frame.lab
                ? ["数组空间", frame.lab.bytes + " B"]
                : frame.flow
                ? ["数组空间", frame.flow.cap * 4 + " B"]
                : frame.tree?.A
                ? ["数组空间", frame.tree.A.length * 4 + " B"]
                : ["堆占用", live * (frame.tree ? 32 : 16) + " B"],
            ].map(([k, v]) => (
              <span key={k}>
                {k}
                <b>{v}</b>
              </span>
            ))}
          </div>
          <svg viewBox="0 0 260 56" width="100%" height="52">
            {["reads", "writes", "compares"].map((key, i) => (
              <polyline
                fill="none"
                stroke={["#2569f2", "#0aab86", "#ef9425"][i]}
                strokeWidth="2"
                key={key}
                points={frames
                  .slice(0, position + 1)
                  .map(
                    (f, j) =>
                      (j * 260) / Math.max(1, frames.length - 1) +
                      "," +
                      (53 -
                        (50 * f.stats[key]) /
                          Math.max(1, ...Object.values(frames.at(-1).stats)))
                  )
                  .join(" ")}
              />
            ))}
          </svg>
          <small>蓝 · 字段访问　绿 · 赋值　橙 · 比较</small>
        </>
      )}
    </div>
  );
}
function Guide({ s, done, complete, enter, mode, go }) {
  const a = lessons[s.id];
  return (
    <div className="guide" key={s.id}>
      <div className="kicker">
        {chapters[chapterOf(s.id)]}　/　第{" "}
        {String((s.id % 12) + 1).padStart(2, "0")} 节
      </div>
      <h2>{a[1]}</h2>
      <p>{a[2]}</p>
      <h4>原理解析</h4>
      <p>{a[3]}</p>
      <div className="hint">
        <strong>
          <Lightbulb size={17} />
          跟着做
        </strong>
        <p>{a[4]}</p>
      </div>
      <h4>实际应用</h4>
      <p>
        {[
          "试听播放列表时，从当前曲目沿 next 进入下一首。两首相邻的歌可以存放在完全不同的文件夹。",
          "让两个窗口引用同一条待办事项。从其中一个窗口改名，另一个窗口立即读到新名字。",
          "维护任务队列时，让一个常驻的头结点守住入口。即使处理掉所有任务，入口也始终存在。",
          "日志按到达顺序尾插，最早的记录排在前面。若希望最近的记录先显示，可以改用头插。",
          "在哈希表的一个冲突桶内，需要沿链逐一比较键，直到找到记录或到达表尾。",
          "在播放列表的当前曲目后插播一首歌，只需保留原来的下一首，再接上新歌。",
          "清理过期的会话记录时，必须先把它从活动链中摘除，再回收该记录占用的内存。",
          "一个只记录下一页地址的分页接口可以用循环读取。页面很多时，迭代能避免调用栈持续增长。",
          "两台设备各自生成按时间排序的记录，用有序归并能一次扫描生成完整的时间线。",
          "检查一串互相引用的任务是否会回到原点，可以让快慢指针同时沿着依赖关系前进。",
          "缓存淘汰时若只删掉索引却忘记释放数据块，长期运行会使仍在使用的堆空间不断增大。",
          "照片墙频繁按序号跳转，适合使用数组。维护空闲内存块时，若已有前驱，链式组织方便拆接。",
        ][s.id] ?? a[9]}
      </p>
      <h4>复杂度</h4>
      <p className="cost">{a[5]}</p>
      {s.id === 11 && (
        <table>
          <thead>
            <tr>
              <th>操作</th>
              <th>顺序表</th>
              <th>单链表</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["按位读取", "O(1)", "O(n)"],
              ["头插", "O(n)", "O(1)"],
              ["已知前驱后插", "O(n)", "O(1)"],
            ].map((r) => (
              <tr key={r[0]}>
                {r.map((x, j) => (
                  <td key={j}>{x}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <details>
        <summary>{a[6]}</summary>
        <p>{a[7]}</p>
      </details>
      <button
        className="secondary"
        onClick={() => go(mode === "learn" ? "lab" : "learn")}
      >
        <FlaskConical size={16} />
        在实验室探索
      </button>
      <button
        className="primary"
        onClick={() => {
          complete();
          if (s.id % 12 < 11) enter(s.id + 1);
          else go("me");
        }}
      >
        {s.id % 12 === 11 ? "完成本章" : done ? "下一节" : "完成并进入下一节"}
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
const panelNames = ["代码", "内存", "变量", "调用栈", "统计"];
function treePace(event) {
  if (!event) return 0.16;
  return (
    {
      访问: 0.95,
      返回: 0.36,
      深入: 0.42,
      赋值: 0.34,
      写入: 0.55,
      输出: 0.68,
      创建: 0.38,
      连接: 0.75,
    }[event.label] ?? 0.46
  );
}
export default function Studio({
  prefs,
  update,
  enter,
  go,
  mode,
  notify,
  star,
}) {
  const s = prefs.session,
    lesson = lessons[s.id],
    ch = chapterOf(s.id),
    kind = ch >= 3 ? "lab" + ch : treeType(s.op) ?? kindOf(s.op),
    fixed = fixedInput(s.op),
    learn = mode === "learn",
    dirty = s.draft != null && s.draft !== s.code;
  const [playing, play] = useState(false),
    [full, setFull] = useState(false),
    [selected, select] = useState([]),
    [showDir, dir] = useState(false),
    [help, explain] = useState(false),
    [views, panels] = useState(["代码"]),
    [side, fold] = useState(true),
    [width, resize] = useState(390),
    [left, resizeLeft] = useState(355),
    [breaks, setBreaks] = useState([]),
    [history, hist] = useState({ past: [], future: [] }),
    [params, fields] = useState({ input: s.input, x: s.x, pos: s.pos });
  const delay = 1050 / prefs.speed;
  const frames = useMemo(
    () => runLesson(s),
    [s.code, s.base, s.program, s.op, s.input, s.custom, s.x, s.pos]
  );
  const events = useMemo(
    () => frames.map((f, i) => eventAt(frames[i - 1], f)),
    [frames]
  );
  const position = Math.min(Math.max(0, s.step), frames.length - 1),
    frame = frames[position],
    last = frames.length - 1;
  function patch(o) {
    update((p) => ({ session: { ...p.session, ...o } }));
  }
  function step(to) {
    play(false);
    patch({ step: Math.max(0, Math.min(to, last)) });
  }
  function start() {
    if (dirty) {
      run();
      return;
    }
    if (position === last) patch({ step: 0 });
    play(!playing);
  }
  function remember() {
    hist((h) => ({ past: [...h.past, s], future: [] }));
  }
  function back(forward) {
    const a = forward ? "future" : "past",
      b = forward ? "past" : "future";
    if (!history[a].length) return;
    play(false);
    const snap = history[a].at(-1);
    hist({ [a]: history[a].slice(0, -1), [b]: [...history[b], s] });
    update({ session: snap });
    fields({ input: snap.input, x: snap.x, pos: snap.pos });
  }
  function change(base) {
    play(false);
    remember();
    const values = ordered({ ...base, kind }),
      input = values.join(", ");
    fields({ ...params, input });
    patch({
      base,
      input,
      step: 0,
      program: false,
      ...(s.program
        ? {
            code: example(s.op, values, s.pos, s.x, s.cpp, false).code,
            draft: null,
          }
        : {}),
    });
    if (s.program) notify("手动编辑已转至函数模式，代码会使用画布中的数据");
  }
  function prepare(options = {}, auto = false, resume = null) {
    const next = { ...s, ...params, ...options },
      values =
        ch >= 3
          ? next.input
          : ch === 2
          ? parseTree(next.input)
          : next.input.trim()
          ? next.input
              .trim()
              .split(/[,，\s]+/)
              .map(Number)
          : [];
    if (
      ch < 2 &&
      (values.length > 16 ||
        values.some((n) => !Number.isInteger(n) || Math.abs(n) > 99999))
    )
      return notify("请输入最多 16 个整数，范围为 −99999 到 99999");
    if (
      isArrayOp(next.op) &&
      kindOf(next.op) !== "convert" &&
      values.length > (kindOf(next.op) === "ring" ? 5 : 6)
    )
      return notify(
        kindOf(next.op) === "ring"
          ? "循环队列保留一个空位，最多 5 项"
          : "顺序存储示例最多 6 项"
      );
    if (
      kindOf(next.op) === "ring" &&
      (!Number.isInteger(+next.pos) ||
        +next.pos < 0 ||
        +next.pos > 5 ||
        next.pos === "")
    )
      return notify("队首下标请填写 0 到 5");
    if (kindOf(next.op) === "convert" && (+next.x < 0 || +next.x > 99999))
      return notify("请输入 0 到 99999 的整数");
    if (
      !isArrayOp(next.op) &&
      chapterOf(next.id) === 0 &&
      (!Number.isInteger(+next.pos) ||
        +next.pos < 1 ||
        +next.pos > 64 ||
        next.pos === "")
    )
      return notify("位序应为 1–64 的整数");
    if (
      next.x === "" ||
      !Number.isInteger(+next.x) ||
      Math.abs(+next.x) > 99999
    )
      return notify("数值应为范围内的整数");
    if ((dirty || s.custom) && !confirm("重新生成将替换当前草稿，是否继续？"))
      return;
    let result;
    if (
      ch === 2 &&
      (next.pos === "" ||
        !Number.isInteger(+next.pos) ||
        Math.abs(+next.x) > 9999)
    )
      return notify("请输入有效的整数参数（−9999 到 9999）");
    try {
      result = example(
        next.op,
        values,
        +next.pos,
        +next.x,
        next.cpp,
        next.program,
        resume
      );
    } catch (e) {
      notify(e.message);
      return;
    }
    remember();
    play(auto);
    setBreaks([]);
    select([]);
    const session = {
      ...next,
      ...result,
      board: resume ? s.board : blank(),
      step: resume ? (kind === "stack" ? 2 : 3) : 0,
      draft: null,
      custom: false,
    };
    update((p) => ({
      session,
      cpp: next.cpp,
      program: next.program,
      recent: [next.id, ...p.recent.filter((i) => i !== next.id)].slice(0, 6),
    }));
    fields({ input: next.input, x: next.x, pos: next.pos });
  }
  function treeEdit(action, id, value, target) {
    play(false);
    if (
      ["avl", "heap", "union", "huffman"].includes(kind) ||
      s.op === "逐步建树"
    )
      return notify("这个示例请使用上方参数或样例切换");
    if (position !== 0 && position !== last)
      return notify("请先回到第一步或最后一步再修改树形");
    const source = position === 0 ? s.base : frame;
    try {
      const values = editTree(source, action, id, value, target);
      prepare({ input: asInput(values) });
    } catch (e) {
      notify(e.message);
    }
  }
  function useTreeResult() {
    try {
      let v = frame.tree.A
        ? frame.tree.A.slice(0, frame.tree.n)
        : treeValues(frame);
      if (kind === "heap" && s.op === "堆排序")
        v = frame.tree.A.slice(0, frame.tree.limit);
      fields({ ...params, input: asInput(v) });
      notify("当前结果已填入数据栏");
    } catch (e) {
      notify(e.message);
    }
  }
  const quickOps = {
    12: ["入栈", "出栈"],
    17: ["入队", "出队"],
    19: ["循环入队", "循环出队"],
    22: ["队尾加入", "队首取出", "队首加入", "队尾取出"],
  }[s.id];
  function nextOperation(op, x) {
    const f = frame.flow;
    if (!f || f.invalid || f.cap !== 6 || s.custom || dirty)
      return notify("请先恢复标准示例后连续操作");
    prepare({ op, input: ordered(frame).join(", "), pos: f.front, x }, true, f);
  }
  function run() {
    if (dirty) {
      remember();
      patch({ code: s.draft, step: 0, draft: null, custom: true });
    } else patch({ step: 0 });
    play(true);
  }
  function saveExperiment() {
    const name = prompt(
      "存档名称",
      s.op + " · " + new Date().toLocaleString("zh-CN")
    );
    if (name) {
      update({ saves: [{ name, session: s }, ...prefs.saves] });
      notify("已保存到「我的学习」");
    }
  }
  function toggle(n) {
    panels((v) => (v.includes(n) ? v.filter((x) => x !== n) : [...v, n]));
    fold(true);
  }
  function handleResize(e, isLeft) {
    e.preventDefault();
    const start = e.clientX;
    const move = (ev) =>
      (isLeft ? resizeLeft : resize)(
        Math.max(
          260,
          Math.min(
            window.innerWidth * 0.52,
            (isLeft ? left : width) + (ev.clientX - start) * (isLeft ? 1 : -1)
          )
        )
      );
    window.addEventListener("pointermove", move);
    window.addEventListener(
      "pointerup",
      () => window.removeEventListener("pointermove", move),
      { once: true }
    );
  }
  useEffect(() => {
    play(false);
    select([]);
    setBreaks([]);
    hist({ past: [], future: [] });
    fields({ input: s.input, x: s.x, pos: s.pos });
    dir(false);
  }, [s.id]);
  useEffect(() => {
    if (!playing) return;
    if (position >= last) {
      play(false);
      return;
    }
    const timer = setTimeout(
      () => {
        let next = position + 1;
        if (frame.lab && prefs.depth < 2 && !s.custom) {
          while (
            next < last &&
            !events[next] &&
            !breaks.includes(frames[next].line) &&
            next - position < Math.max(6, Math.ceil(last / 24))
          )
            next++;
        }
        patch({ step: next });
        if (breaks.includes(frames[next].line)) play(false);
      },
      frame.lab
        ? delay *
            (events[position]
              ? Math.max(0.17, Math.min(0.72, 55 / last))
              : 0.22)
        : frame.tree
        ? delay * treePace(events[position])
        : delay
    );
    return () => clearTimeout(timer);
  }, [
    playing,
    position,
    delay,
    last,
    frames,
    breaks,
    events,
    frame.tree,
    frame.lab,
    prefs.depth,
    s.custom,
  ]);
  useEffect(() => {
    function key(e) {
      if (e.key === "Escape") {
        dir(false);
        explain(false);
        setFull(false);
      }
      if (e.target.closest("textarea,input,select,[contenteditable]")) return;
      if (e.key === "ArrowLeft") step(position - 1);
      if (e.key === "ArrowRight") step(position + 1);
      if (e.code === "Space") {
        e.preventDefault();
        start();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        back(e.shiftKey);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const activeViews = views.filter((n) => n !== "代码");
  const editor = (
    <Editor
      {...{ s, frame, selected, dirty, breaks, run }}
      update={(o) => {
        play(false);
        patch(o);
      }}
      reset={() => prepare()}
      toggle={(n) =>
        setBreaks((b) => (b.includes(n) ? b.filter((i) => i !== n) : [...b, n]))
      }
    />
  );
  const inspectors = activeViews.map((n) => (
    <Panel
      key={n}
      {...{ frame, selected, select, frames, position }}
      name={n}
      on={() => toggle(n)}
    />
  ));
  const opList = learn ? [lesson] : lessons.slice(ch * 12, (ch + 1) * 12);
  function changeOp(e) {
    const [index, name] = e.target.value.split(":");
    if (ch >= 3) {
      prepare({
        ...(+index !== s.id ? labDefaults(name) : {}),
        op: name,
        id: +index,
      });
      return;
    }
    if (ch === 2) {
      const preset =
        +index !== s.id ||
        kind === "avl" ||
        (kind === "heap" && params.input === treeDefaults(s.op).input);
      const def = treeDefaults(name);
      prepare({
        ...(preset ? def : kind === "bst" ? { x: def.x } : {}),
        op: name,
        id: +index,
      });
      return;
    }
    const fresh =
      ch === 1 &&
      (+index !== s.id ||
        fixedInput(name) ||
        fixed ||
        name === "循环入队" ||
        name === "队首加入");
    prepare({ ...(fresh ? defaults(name) : {}), op: name, id: +index });
  }
  const valChange = (k, e) => fields({ ...params, [k]: e.target.value });
  const small = (title, Icon, fn, disabled = false) => (
    <button
      className="icon"
      aria-label={title}
      title={title}
      disabled={disabled}
      onClick={fn}
    >
      <Icon size={18} />
    </button>
  );
  const command = (
    <div className="command">
      <select
        aria-label="演示操作"
        value={s.id + ":" + s.op}
        onChange={changeOp}
      >
        {opList.map((l) => {
          const i = lessons.indexOf(l);
          return (
            <optgroup label={l[0]} key={i}>
              {l[8].map((n) => (
                <option key={n} value={i + ":" + n}>
                  {n}
                </option>
              ))}
            </optgroup>
          );
        })}
      </select>
      {ch >= 3 ? (
        <LabInputs {...{ s, params, prepare }} change={valChange} />
      ) : ch === 2 ? (
        <TreeInputs {...{ s, params, prepare }} change={valChange} />
      ) : (
        kind !== "convert" && (
          <>
            <label>
              数据
              <input
                aria-label={ch ? "初始数据" : "链表数据"}
                readOnly={!!fixed}
                title={
                  fixed
                    ? "此示例固定边界数据"
                    : kind === "linkedStack" || kind === "stack"
                    ? "从栈底到栈顶"
                    : "按访问顺序输入"
                }
                value={params.input}
                onChange={(e) => valChange("input", e)}
                onKeyDown={(e) => e.key === "Enter" && prepare()}
                placeholder="空表"
              />
            </label>
            {!fixed &&
              small("随机数据", Shuffle, () =>
                prepare({
                  input: Array.from(
                    { length: 4 },
                    () => Math.floor(Math.random() * 90) + 10
                  ).join(", "),
                })
              )}
          </>
        )
      )}
      {kind === "ring" && (
        <label>
          队首
          <input
            type="number"
            min={0}
            max={5}
            value={params.pos}
            aria-label="队首下标"
            onChange={(e) => valChange("pos", e)}
          />
        </label>
      )}
      {[
        "按位插入",
        "按位删除",
        "按位查找",
        "倒数第 k 项",
        "错误顺序",
        "安全删除",
      ].includes(s.op) && (
        <label>
          {s.op.includes("倒数") ? "k" : "位序"}
          <input
            type="number"
            aria-label="位序"
            value={params.pos}
            onChange={(e) => valChange("pos", e)}
          />
        </label>
      )}
      {ch < 2 &&
        (/插入|按值|指针别名|错误顺序|入栈|入队|压入|加入|满队出入/.test(
          s.op
        ) ||
          kind === "convert") && (
          <label>
            {kind === "convert" ? "十进制数" : "值"}
            <input
              type="number"
              aria-label="数值"
              value={params.x}
              onChange={(e) => valChange("x", e)}
            />
          </label>
        )}
      {!learn &&
        ch < 3 &&
        position > 0 &&
        !frame.error &&
        !fixed &&
        kind !== "convert" &&
        !["avl", "huffman"].includes(kind) && (
          <button
            className="reuse"
            title="将当前结构中的数据用于下一次演示"
            onClick={() => {
              if (ch === 2) return useTreeResult();
              const input = ordered(frame).join(", ");
              fields({
                ...params,
                input,
                ...(kind === "ring" ? { pos: frame.flow.front } : {}),
              });
              notify("当前结果已填入数据栏，选择操作或点击演示");
            }}
          >
            沿用结果
          </button>
        )}
      <button className="primary" onClick={() => prepare({}, true)}>
        演示
      </button>
    </div>
  );
  const selectedVars = Object.entries(frame.stack.at(-1)?.vars || {})
    .filter(([, v]) => v.ptr && selected.includes(v.val))
    .map(([k]) => k);
  return (
    <div
      className={
        "studio " + (learn ? "reading " : "lab ") + (full ? "fullscreen" : "")
      }
      style={{ "--left": left + "px", "--right": width + "px" }}
    >
      <div className="studioNav">
        <div className="row">
          {small("返回首页", ArrowLeft, () => go("home"))}
          <button onClick={() => dir(!showDir)}>
            <List size={17} />
            {chapters[ch]} <ChevronDown size={14} />
          </button>
          <span className="crumb">/　{lesson[0]}</span>
        </div>
        <div className="seg">
          <button className={learn ? "on" : ""} onClick={() => go("learn")}>
            <BookOpen size={16} />
            学习模式
          </button>
          <button className={!learn ? "on" : ""} onClick={() => go("lab")}>
            <FlaskConical size={16} />
            实验模式
          </button>
        </div>
        <div className="row">
          {small("语法与操作说明", CircleHelp, () => explain(!help))}
          {small("保存实验", Save, saveExperiment)}
          <button
            className="icon"
            title={"收藏" + chapters[ch]}
            onClick={() => star(ch)}
          >
            <Bookmark
              size={18}
              fill={prefs.stars.includes(ch) ? "currentColor" : "none"}
            />
          </button>
          {small("切换主题", prefs.dark ? Sun : Moon, () =>
            update({ dark: !prefs.dark })
          )}
        </div>
      </div>
      {showDir && (
        <>
          <div className="scrim" onClick={() => dir(false)} />
          <aside className="chapter">
            <h3>
              {chapters[ch]}　·　{progress(prefs.done, ch)} / 12
            </h3>
            {lessons.map(
              ([n], i) =>
                chapterOf(i) === ch && (
                  <button
                    key={n}
                    className={s.id === i ? "on" : ""}
                    onClick={() => {
                      dir(false);
                      enter(i, mode);
                    }}
                  >
                    {String((i % 12) + 1).padStart(2, "0")}　{n}
                    {prefs.done.includes(i) ? (
                      <Check size={15} />
                    ) : (
                      <ChevronRight size={14} />
                    )}
                  </button>
                )
            )}
          </aside>
        </>
      )}
      {help && (
        <div className="dsModal" onClick={() => explain(false)}>
          <section onClick={(e) => e.stopPropagation()}>
            <div className="row between">
              <h2>运行与操作说明</h2>
              {small("关闭", X, () => explain(false))}
            </div>
            <p>
              时间轴下方的小圆点标记了分配、赋值、改链、释放和输出。点击可跳到对应步骤。
            </p>
            <p>
              按住 Ctrl 滚动滚轮缩放画布，松开 Ctrl 后滚动页面。
              空格播放或暂停，方向键逐步前进或后退，Esc
              退出演示。拖动结点调整布局，双击修改数值，从右侧圆点拖到另一结点改写
              next，拖向空白断开。
            </p>
            {ch >= 3 ? (
              <p>
                上方输入数据后按 Enter
                重新生成示例。点选格子可对照内存，双击数字原数组可修改初始值。图的顶点可拖动，双击边可改权，权值填
                0 删除边。普通滚轮滚动网页，Ctrl
                加滚轮缩放。自动播放突出关键步骤，方向键可逐行查看，深入模式会播放全部语句。串以
                Unicode 码点表示，矩阵以一维数组按行保存。程序输出保留原始整数。
              </p>
            ) : ch === 2 ? (
              <p>
                树形输入按层序排列，用 #
                标记空孩子。点击结点查看地址，双击修改值。选择「连接」后，从子树根拖到新父结点的左半边或右半边即可改接。树形修改会重新生成示例。函数模式以
                T 为根，支持 Node 的 data、left、right、ltag、rtag
                字段以及指针数组。堆和并查集使用数组 A。树形实验上限为 1600 步。
              </p>
            ) : (
              <p>
                函数模式默认使用带头结点的 L，以最后一个函数为入口。可用
                Node、LNode、LinkList，字段为 data、next。完整程序从 main()
                空堆开始，用 L 标记主表入口。示例结构体按固定的结点布局模拟。
              </p>
            )}
            <p>
              教学解释器支持整数、单级指针、条件、循环、函数递归、malloc /
              free、new / delete、简单 printf 和 cout。Tab
              补全常用关键字。支持一维 int 数组（最多 64
              项）。在顺序栈与队列中用 A、top 或 front、rear
              联动画布，点击格子查看地址。暂不模拟通用编译器、多维数组、模板、引用、指针算术和任意结构体。变量按函数保存，地址为模拟值。最多
              64 次分配、32 层调用、{ch >= 3 ? 3000 : ch === 2 ? 1600 : 650}{" "}
              步。
            </p>
            <p>
              用「演示」按输入数据生成标准代码，用编辑器的「运行」执行当前代码。顺序栈、顺序队列、循环队列和双端队列可用画布左下角的按钮连续操作。也可以把栈顶、队首或双端队列的端点拖出原格，触发对应操作。切换示例前可点保存创建存档。副表只用于视觉对照。GIF
              最多采样 60 帧。
            </p>
          </section>
        </div>
      )}
      <div className="studioBody">
        {learn && (
          <>
            <Guide
              {...{ s, enter, go, mode }}
              done={prefs.done.includes(s.id)}
              complete={() =>
                update({ done: [...new Set([...prefs.done, s.id])] })
              }
            />
            <div
              className="split"
              onPointerDown={(e) => handleResize(e, true)}
            />
          </>
        )}
        <div className="stage">
          <div className="controls">
            {command}
            <div className="viewLine">
              <div className="viewTabs">
                {panelNames.map((n) => (
                  <button
                    key={n}
                    onClick={() => toggle(n)}
                    className={views.includes(n) ? "on" : ""}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="viewTabs">
                <select
                  aria-label="讲解深度"
                  value={prefs.depth}
                  onChange={(e) => update({ depth: +e.target.value })}
                >
                  {["简洁", "详细", "深入"].map((n, i) => (
                    <option key={n} value={i}>
                      {n}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="语言"
                  value={s.cpp ? 1 : 0}
                  onChange={(e) => prepare({ cpp: !!+e.target.value })}
                >
                  <option value="0">C</option>
                  <option value="1">C++</option>
                </select>
                <select
                  aria-label="编程模式"
                  value={s.program ? 1 : 0}
                  onChange={(e) => prepare({ program: !!+e.target.value })}
                >
                  <option value="0">函数模式</option>
                  <option value="1">完整程序</option>
                </select>
                {!learn &&
                  small(
                    side ? "折叠面板" : "显示面板",
                    side ? PanelRightClose : PanelRightOpen,
                    () => fold(!side)
                  )}
              </div>
            </div>
          </div>
          <Board
            labEdit={(input) => prepare({ input })}
            treeEdit={treeEdit}
            key={kind || "list"}
            session={s}
            quickOps={
              !frame.error && !dirty && !s.custom && frame.flow?.cap === 6
                ? quickOps
                : null
            }
            nextOperation={nextOperation}
            nextX={params.x}
            setX={(x) => fields({ ...params, x })}
            event={events[position]}
            previous={frames[position - 1]}
            {...{
              frame,
              board: s.board,
              history,
              selected,
              select,
              frames,
              position,
              delay,
              full,
              setFull,
              notify,
              change,
            }}
            depth={prefs.depth}
            dark={prefs.dark}
            setBoard={(board) => {
              remember();
              patch({ board });
            }}
            undo={() => back(false)}
            redo={() => back(true)}
            pause={() => play(false)}
          />
          <div className="transport">
            <div
              className={"caption " + (frame.error ? "bad" : "")}
              aria-live="polite"
            >
              <span>
                {frame.error
                  ? "错误"
                  : position === last
                  ? "结束"
                  : "第 " + frame.line + " 行"}
              </span>
              <strong>
                {teachingText(
                  events[position],
                  frame,
                  s,
                  position === last,
                  prefs.depth
                )}
              </strong>
              {selectedVars.length > 0 && (
                <em>
                  {selectedVars.join(", ")} → {addr(selected[0])}
                </em>
              )}
            </div>
            {prefs.depth === 2 && (
              <div className="deep">
                {s.code.split("\n")[frame.line - 1]}　·　
                {frame.lab
                  ? frame.lab.bytes
                  : frame.flow
                  ? frame.flow.cap * 4
                  : frame.tree?.A
                  ? frame.tree.A.length * 4
                  : frame.nodes.filter((n) => !n.dead).length *
                    (frame.tree ? 32 : 16)}{" "}
                B　·　栈深度 {frame.stack.length}
              </div>
            )}
            <div className="player">
              {small("第一步", SkipBack, () => step(0), !position)}
              {small("上一步", StepBack, () => step(position - 1), !position)}
              <button
                className="play"
                title={playing ? "暂停" : "播放"}
                onClick={start}
              >
                {playing ? (
                  <Pause fill="currentColor" size={15} />
                ) : (
                  <Play fill="currentColor" size={15} />
                )}
              </button>
              {small(
                "下一步",
                StepForward,
                () => step(position + 1),
                position === last
              )}
              {small(
                "最后一步",
                SkipForward,
                () => step(last),
                position === last
              )}
              <div className="timeline">
                <input
                  type="range"
                  min="0"
                  max={last}
                  value={position}
                  aria-label="执行进度"
                  onChange={(e) => step(+e.target.value)}
                />
                {last > 1 &&
                  events.map(
                    (event, i) =>
                      event && (
                        <button
                          key={i}
                          className={i === position ? "here" : ""}
                          style={{ left: (i * 100) / last + "%" }}
                          title={i + 1 + " · " + event.label}
                          aria-label={
                            "跳至第 " + (i + 1) + " 步 " + event.label
                          }
                          onClick={() => step(i)}
                        />
                      )
                  )}
              </div>
              <small>
                {position + 1} / {last + 1}
              </small>
              <select
                aria-label="速度"
                value={prefs.speed}
                onChange={(e) => update({ speed: +e.target.value })}
              >
                {[0.5, 1, 1.5, 2, 3].map((n) => (
                  <option key={n} value={n}>
                    {n}×
                  </option>
                ))}
              </select>
            </div>
          </div>
          {learn && views.length > 0 && (
            <div className="below">
              {views.includes("代码") && editor}
              {activeViews.length > 0 && (
                <div className="inspectors">{inspectors}</div>
              )}
            </div>
          )}
        </div>
        {!learn && side && views.length > 0 && (
          <>
            <div
              className="split"
              onPointerDown={(e) => handleResize(e, false)}
            />
            <div className="rightPanel">
              {views.includes("代码") && editor}
              {activeViews.length > 0 && (
                <div className="inspectors">{inspectors}</div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
