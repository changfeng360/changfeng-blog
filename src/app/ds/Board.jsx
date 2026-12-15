import { LabScene, LabActions, labLayout } from "./LabScene";
import { indices } from "./flowTrace";
import { TreeScene, TreeActions } from "./TreeScene";
import { treeLayout } from "./treeTrace";
import ArrayScene, { flowLayout } from "./ArrayScene";
import { useEffect, useState, useRef } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  MousePointer2,
  Hand,
  Link2,
  Pencil,
  Highlighter,
  Eraser,
  Type,
  Undo2,
  Redo2,
  Maximize2,
  Minimize2,
  Scan,
  Minus,
  Plus,
  Download,
  LayoutGrid,
  Trash2,
  Pointer,
  SquareDashedMousePointer,
  Unlink,
  Focus,
} from "lucide-react";
import { allocate, chain, addr } from "./machine";
import { exportCanvas, save } from "./export";
export const blank = () => ({ positions: {}, marks: [], extra: [] });
function layout(frame, board) {
  if (frame.lab) return labLayout(frame, board);
  if (frame.tree) return treeLayout(frame, board);
  if (frame.flow) return flowLayout(frame.flow);
  const main = chain(frame),
    all = frame.nodes.filter((n) => !n.dead),
    other = all.filter((n) => !main.includes(n)),
    at = { ...board.positions };
  const rows = [
    main,
    ...(other.length ? [other] : []),
    ...board.extra.map((o) => o.nodes),
  ];
  let cols = 4;
  rows.forEach((row, j) => {
    cols = Math.max(cols, row.length);
    row.forEach(
      (n, i) =>
        (at[n.id] ??= {
          x: 94 + 154 * i,
          y: other.length || rows.length > 1 ? 112 + j * 122 : 156,
        })
    );
  });
  const width = cols * 154 + 80,
    height = Math.max(320, rows.length * 136 + 60);
  return {
    at,
    main,
    all: [...all, ...board.extra.flatMap((o) => o.nodes)],
    width,
    height,
  };
}
function Scene({
  labEdit,
  frame,
  board,
  event,
  previous,
  selected = [],
  depth = 1,
  dark = false,
  down,
  tool,
  drag,
}) {
  const { at, main, all } = layout(frame, board);
  const vars = frame.stack?.at(-1)?.vars || {};
  const ink = dark ? "#baccea" : "#465d82",
    muted = dark ? "#b1c2df" : "#6c809d",
    blue = dark ? "#8fbcff" : "#2466d9";
  const size = all.length;
  const oldAt =
    !frame.lab && !frame.tree && previous && event && depth
      ? layout(previous, board).at
      : null;
  return (
    <g
      fontFamily="Consolas, Microsoft YaHei, monospace"
      fontSize="15"
      textAnchor="middle"
      fill={ink}
    >
      <defs>
        {[ink, blue, "#e48916"].map((c, i) => (
          <marker
            id={"arrow" + i}
            key={c}
            refX="8"
            refY="5"
            markerWidth="8"
            markerHeight="8"
            orient="auto"
          >
            <path
              d="M1 1 L8 5 1 9"
              fill="none"
              stroke={c}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </marker>
        ))}
      </defs>
      {oldAt &&
        previous.nodes.map((n) => {
          const p = oldAt[n.id],
            q = at[n.id];
          if (!p || n.dead || (q && Math.hypot(p.x - q.x, p.y - q.y) < 86))
            return null;
          return (
            <g
              key={n.id}
              className="trail"
              pointerEvents="none"
              fill="none"
              stroke={blue}
              strokeWidth="1.8"
              strokeDasharray="5 5"
            >
              <rect x={p.x - 47} y={p.y - 26} rx="8" width="94" height="52" />
              {q && (
                <path
                  d={
                    "M" +
                    p.x +
                    " " +
                    p.y +
                    " Q" +
                    (p.x + q.x) / 2 +
                    " " +
                    (Math.min(p.y, q.y) - 58) +
                    " " +
                    q.x +
                    " " +
                    q.y
                  }
                />
              )}
            </g>
          );
        })}
      {frame.lab && (
        <LabScene
          {...{ frame, board, depth, dark, selected, down, tool, labEdit }}
        />
      )}
      {frame.flow && (
        <ArrayScene {...{ frame, depth, dark, selected, down, tool }} />
      )}
      {frame.tree && (
        <TreeScene
          {...{ frame, board, selected, depth, dark, down, tool, drag }}
        />
      )}
      {!frame.lab && !frame.tree && !frame.flow && !size && (
        <text x="345" y="151" fill={muted}>
          {frame.root ? "无有效结点" : "L → NULL　·　空表"}
        </text>
      )}
      {!frame.tree &&
        all.map((o) => {
          const a = at[o.id],
            b = at[o.next],
            x = a.x + 31,
            y = a.y,
            color = frame.focus === o.id ? 2 : selected.includes(o.id) ? 1 : 0;
          let d = "M" + x + " " + y;
          if (!b) d += " l47 0";
          else if (b.x > a.x + 100 && Math.abs(b.y - y) < 38)
            d +=
              " Q" +
              (x + b.x - 55) / 2 +
              " " +
              (y - 4) +
              " " +
              (b.x - 55) +
              " " +
              b.y;
          else if (b.y > y + 45)
            d +=
              " Q" +
              (x + 64) +
              " " +
              (y + 15) +
              " " +
              (b.x + 10) +
              " " +
              (b.y - 31);
          else if (b.y < y - 45)
            d +=
              " Q" + (x + 50) + " " + (y - 15) + " " + b.x + " " + (b.y + 31);
          else
            d +=
              " C" +
              [x + 90, y + 95, b.x - 35, b.y + 110, b.x - 14, b.y + 31].join(
                " "
              );
          return (
            <g key={"e" + o.id} pointerEvents="none">
              <path
                key={o.next}
                className={
                  event?.id === o.id && event?.to !== undefined
                    ? "traceArrow"
                    : ""
                }
                d={d}
                fill="none"
                stroke={[ink, blue, "#e48916"][color]}
                strokeWidth="2.4"
                markerEnd={"url(#arrow" + color + ")"}
              />
              {!b && (
                <text
                  x={x + 51}
                  y={y + 5}
                  textAnchor="start"
                  fontSize="14"
                  fill={o.next ? "#e65757" : muted}
                >
                  {o.next ? "失效" : addr(o.next)}
                </text>
              )}
            </g>
          );
        })}
      {!frame.tree &&
        all.map((o) => {
          const p = at[o.id],
            hot = frame.focus === o.id,
            chosen = selected.includes(o.id),
            loose = !main.includes(o) && o.id > 0;
          const color = hot
            ? "#e38a16"
            : chosen
            ? blue
            : loose
            ? "#ad6bde"
            : o.head
            ? "#179979"
            : blue;
          const names = Object.entries(vars)
            .filter(([k, v]) => k !== "L" && v.ptr && v.val === o.id)
            .map(([k]) => k);
          if (o.id === frame.root) names.unshift("L");
          return (
            <g
              className="dsNode"
              key={o.id}
              style={{
                transform: "translate(" + p.x + "px," + p.y + "px)",
                transition: drag ? "none" : "transform .36s ease",
              }}
              onPointerDown={(e) => down?.(e, o.id)}
              onDoubleClick={(e) => down?.(e, o.id, "edit")}
            >
              <title>{addr(o.id) + " · next = " + addr(o.next)}</title>
              {(hot || chosen) && (
                <rect
                  x="-55"
                  y="-34"
                  width="110"
                  height="68"
                  fill="none"
                  stroke={color}
                  strokeDasharray="5 5"
                  rx="15"
                  strokeWidth="1.7"
                />
              )}
              <path
                d="M-42 -26 Q0 -28 41 -26 Q48 -26 48 -18 L47 19 Q47 26 39 26 L-41 27 Q-48 27 -48 18 L-48 -18 Q-48 -26 -42 -26Z"
                strokeWidth="2.5"
                fill={
                  dark
                    ? "#202f48"
                    : hot
                    ? "#ffefcb"
                    : o.head
                    ? "#dff8ec"
                    : loose
                    ? "#f4e8ff"
                    : "#e6efff"
                }
                stroke={color}
              />
              <path d="M14 -26l-1 52" strokeWidth="2" stroke={color} />
              <text
                x="-17"
                y="7"
                fontWeight="bold"
                fontSize={String(o.data).length > 4 ? 14 : 21}
                fill={color}
              >
                {o.head ? "H" : o.data ?? "?"}
              </text>
              <circle cx="31" cy="0" r="4" fill={color} />
              <circle
                cx="31"
                cy="0"
                r="13"
                fill="transparent"
                style={{ cursor: "crosshair" }}
                onPointerDown={(e) => down?.(e, o.id, "link")}
              />
              {names.length > 0 && (
                <g fill={color}>
                  <text y="-59" fontWeight="bold">
                    {names.join(", ")}
                  </text>
                  <path
                    d="M0 -53v18l-5 -6m5 6l5 -6"
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                  />
                </g>
              )}
              {depth > 0 && (
                <text y="51" fontSize="14" fill={muted}>
                  {depth === 2
                    ? addr(o.id)
                    : o.head
                    ? "头结点"
                    : loose
                    ? "独立结点"
                    : o.id < 0
                    ? "副表"
                    : frame.kind === "linkedStack" && main.indexOf(o) === 1
                    ? "栈顶"
                    : frame.kind === "linkedQueue" && main.indexOf(o) === 1
                    ? main.length === 2
                      ? "队首 / 队尾"
                      : "队首"
                    : frame.kind === "linkedQueue" && main.at(-1) === o
                    ? "队尾"
                    : "第 " +
                      (main.indexOf(o) + (main[0]?.head ? 0 : 1)) +
                      " 项"}
                </text>
              )}
            </g>
          );
        })}
      {drag?.kind === "take" &&
        frame.flow &&
        Math.hypot(drag.to.x - drag.from.x, drag.to.y - drag.from.y) > 8 && (
          <g
            pointerEvents="none"
            transform={"translate(" + drag.to.x + "," + drag.to.y + ")"}
          >
            <rect
              x="-32"
              y="-18"
              width="64"
              height="36"
              rx="7"
              fill="#2468e5"
            />
            <text y="5" fill="white" fontWeight="bold">
              {frame.flow.cells[(drag.id - frame.flow.address) / 4]}
            </text>
          </g>
        )}
      {board.marks.map((m, i) =>
        m.text ? (
          <text key={i} x={m.x} y={m.y} fill={blue} fontSize="21">
            {m.text}
          </text>
        ) : (
          <polyline
            key={i}
            points={m.points.map((p) => [p.x, p.y].join(",")).join(" ")}
            fill="none"
            stroke={m.hi ? "#ffc62d" : blue}
            strokeWidth={m.hi ? 17 : 3}
            opacity={m.hi ? 0.44 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )
      )}
      {drag?.kind === "link" && (
        <path
          d={
            "M" +
            (at[drag.id].x + (frame.tree ? 0 : 31)) +
            " " +
            at[drag.id].y +
            "L" +
            drag.to.x +
            " " +
            drag.to.y
          }
          stroke={blue}
          strokeWidth="2.5"
          strokeDasharray="6 4"
          markerEnd="url(#arrow1)"
          fill="none"
        />
      )}
      {drag?.kind === "box" && (
        <rect
          x={Math.min(drag.from.x, drag.to.x)}
          y={Math.min(drag.from.y, drag.to.y)}
          width={Math.abs(drag.from.x - drag.to.x)}
          height={Math.abs(drag.from.y - drag.to.y)}
          fill="#387bec22"
          stroke={blue}
          strokeDasharray="5 4"
        />
      )}
      {tool === "laser" && drag && (
        <circle
          cx={drag.to.x}
          cy={drag.to.y}
          r="8"
          fill="#ef3838"
          stroke="#ff999955"
          strokeWidth="14"
        />
      )}
    </g>
  );
}
const tools = [
  ["move", "选择与移动", MousePointer2],
  ["hand", "平移画布", Hand],
  ["box", "框选", SquareDashedMousePointer],
  ["link", "拖拽连接指针", Link2],
  ["pen", "画笔", Pencil],
  ["hi", "荧光笔", Highlighter],
  ["text", "文字", Type],
  ["erase", "擦除批注", Eraser],
  ["laser", "激光笔", Pointer],
];
const view = (w, h) => [-30, -10, w + 60, h + 20].join(" ");
export default function Board({
  labEdit,
  treeEdit,
  session,
  quickOps,
  nextOperation,
  nextX,
  setX,
  frame,
  event,
  previous,
  board,
  setBoard,
  change,
  history,
  undo,
  redo,
  selected,
  select,
  dark,
  depth,
  frames,
  position,
  delay,
  pause,
  full,
  setFull,
  notify,
}) {
  const svg = useRef(null),
    [tool, pick] = useState("move"),
    [drag, setDrag] = useState(),
    [temp, setTemp] = useState(),
    [zoom, setZoom] = useState(1),
    [offset, pan] = useState({ x: 0, y: 0 }),
    [menu, open] = useState(false),
    [focus, follow] = useState(false);
  useEffect(() => {
    const canvas = svg.current;
    function zoomWithCtrl(event) {
      if (!event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      const factor = event.deltaY > 0 ? 0.9 : 1.1;
      setZoom((z) => Math.min(5, Math.max(0.25, z * factor)));
    }
    // Only modified wheel events on the canvas override the browser's zoom.
    canvas.addEventListener("wheel", zoomWithCtrl, { passive: false });
    return () => canvas.removeEventListener("wheel", zoomWithCtrl);
  }, []);
  const data = temp || board,
    { at, all, width, height } = layout(frame, data);
  const center = focus && at[frame.focus],
    w = (width + 60) / zoom,
    h = (height + 20) / zoom;
  const shift = {
    x: (center?.x ?? width / 2) - w / 2 + offset.x,
    y: (center?.y ?? height / 2) - h / 2 + offset.y,
  };
  function point(e) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.current.getScreenCTM().inverse()
    );
  }
  function mutate(fn) {
    const state = structuredClone({ root: frame.root, nodes: frame.nodes });
    fn(state);
    change(state);
  }
  function down(e, id, kind) {
    e.stopPropagation();
    pause();
    if (kind === "cell") {
      select(selected.includes(id) ? [] : [id]);
      if (quickOps) {
        svg.current.setPointerCapture(e.pointerId);
        const p = point(e);
        setDrag({ kind: "take", id, from: p, to: p });
      }
      return;
    }
    if (e.button > 1 || (kind === "edit" && tool !== "move")) return;
    const p = point(e),
      o = all.find((n) => n.id === id);
    if (kind === "edit" && tool === "move") {
      if (!o || o.head || id < 0) return;
      const v = prompt("修改数据域（整数）", o.data);
      if (v !== null && /^-?\d{1,6}$/.test(v))
        frame.tree
          ? treeEdit("edit", id, +v)
          : mutate((s) => (s.nodes.find((n) => n.id === id).data = +v));
      return;
    }
    let k = tool;
    if (e.button === 1 || (!id && k === "move")) k = "hand";
    if (kind === "link" && tool === "move") k = "link";
    if (k === "text") {
      const text = prompt("输入批注");
      if (text)
        setBoard({
          ...board,
          marks: [...board.marks, { x: p.x, y: p.y, text }],
        });
      return;
    }
    if (k === "erase") {
      const marks = board.marks.filter(
        (m) =>
          !(m.points || [m]).some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 27)
      );
      setBoard({ ...board, marks });
      return;
    }
    if (k === "link" && (!id || id < 0)) {
      notify(
        frame.tree
          ? "从子树根拖至新父结点的左侧或右侧"
          : "从主表结点拖到目标结点，松开即可改写 next"
      );
      return;
    }
    if (k === "move" && !selected.includes(id)) select([id]);
    if (k === "hand" && !id) select([]);
    const capture = frame.tree && id ? e.currentTarget : svg.current;
    capture.setPointerCapture(e.pointerId);
    setDrag({
      kind: k,
      id,
      from: p,
      to: p,
      screen: [e.clientX, e.clientY],
      offset,
    });
    if (k === "pen" || k === "hi")
      setTemp({
        ...board,
        marks: [
          ...board.marks,
          { hi: k === "hi", points: [{ x: p.x, y: p.y }] },
        ],
      });
  }
  function move(e) {
    if (!drag) return;
    const p = point(e),
      { kind, id, from, screen } = drag;
    if (kind === "hand") {
      const s = svg.current.getScreenCTM().a;
      pan({
        x: drag.offset.x - (e.clientX - screen[0]) / s,
        y: drag.offset.y - (e.clientY - screen[1]) / s,
      });
      return;
    }
    if (kind === "move") {
      const positions = { ...board.positions },
        orig = layout(frame, board).at;
      for (const key of selected.includes(id) ? selected : [id])
        if (orig[key])
          positions[key] = {
            x: orig[key].x + p.x - from.x,
            y: orig[key].y + p.y - from.y,
          };
      setTemp({ ...board, positions });
    }
    if (kind === "pen" || kind === "hi")
      setTemp((t) => ({
        ...t,
        marks: [
          ...board.marks,
          {
            hi: kind === "hi",
            points: [...t.marks.at(-1).points, { x: p.x, y: p.y }],
          },
        ],
      }));
    setDrag({ ...drag, to: p });
  }
  function end(e) {
    if (!drag) return;
    if (temp) setBoard(temp);
    const p = point(e),
      { kind, id, from } = drag;
    if (
      kind === "take" &&
      quickOps &&
      Math.hypot(p.x - from.x, p.y - from.y) > 54
    ) {
      const f = frame.flow,
        i = (id - f.address) / 4,
        slots = indices(f);
      if (slots.length && i === (f.kind === "stack" ? slots.at(-1) : slots[0]))
        nextOperation(quickOps[1], nextX);
      else if (quickOps[3] && i === slots.at(-1))
        nextOperation(quickOps[3], nextX);
      else
        notify(
          f.kind === "stack" ? "只能移出栈顶" : "只能从允许的端点取出元素"
        );
    }
    if (kind === "link" && frame.tree) {
      const target = all
        .filter((n) => n.id !== id)
        .sort(
          (a, b) =>
            Math.hypot(at[a.id].x - p.x, at[a.id].y - p.y) -
            Math.hypot(at[b.id].x - p.x, at[b.id].y - p.y)
        )[0];
      if (
        target &&
        Math.hypot(at[target.id].x - p.x, at[target.id].y - p.y) < 34
      )
        treeEdit(
          "move",
          id,
          p.x < at[target.id].x ? "left" : "right",
          target.id
        );
      else notify("拖到新父结点的左半边或右半边再松开");
    } else if (kind === "link") {
      const target = all.find(
        (n) =>
          n.id > 0 &&
          Math.abs(at[n.id].x - p.x) < 53 &&
          Math.abs(at[n.id].y - p.y) < 32
      );
      if (Math.hypot(p.x - from.x, p.y - from.y) > 8) {
        mutate(
          (s) => (s.nodes.find((n) => n.id === id).next = target?.id || 0)
        );
        notify(target ? "已改写 next → " + addr(target.id) : "next 已置空");
      }
    }
    if (kind === "box")
      select(
        all
          .filter(
            (n) =>
              (at[n.id].x - p.x) * (at[n.id].x - from.x) <= 0 &&
              (at[n.id].y - p.y) * (at[n.id].y - from.y) <= 0
          )
          .map((n) => n.id)
      );
    setDrag(null);
    setTemp(null);
  }
  function reset() {
    pan({ x: 0, y: 0 });
    setZoom(1);
    follow(false);
  }
  function addList() {
    const str = prompt("副表数据（逗号分隔，用于画布对照）", "5,15,25");
    if (!str) return;
    const vals = str.split(/[,， ]+/).map(Number);
    if (vals.length > 12 || !vals.every(Number.isSafeInteger))
      return notify("请输入 1 至 12 个整数");
    const start = -100 * (board.extra.length + 1);
    setBoard({
      ...board,
      extra: [
        ...board.extra,
        {
          nodes: vals.map((data, i) => ({
            id: start - i,
            data,
            next: i === vals.length - 1 ? 0 : start - i - 1,
          })),
        },
      ],
    });
    reset();
  }
  function remove(unlink) {
    if (!selected.length) return notify("先选中一个结点");
    if (selected[0] < 0)
      return setBoard({
        ...board,
        extra: board.extra.filter(
          (row) => !row.nodes.some((n) => selected.includes(n.id))
        ),
      });
    mutate((s) => {
      for (const id of selected) {
        const n = s.nodes.find((n) => n.id === id);
        if (!n) continue;
        if (unlink) n.next = 0;
        else if (!n.head) {
          s.nodes.forEach((o) => {
            if (o.next === id) o.next = n.next === id ? 0 : n.next;
          });
          if (s.root === id) s.root = n.next;
          n.dead = true;
        }
      }
    });
    select([]);
  }
  async function download(type) {
    open(false);
    pause();
    if (type === "JSON")
      return save(
        frame.lab
          ? session.op + "实验.json"
          : frame.tree
          ? "树与二叉树实验.json"
          : frame.kind || frame.flow
          ? "栈与队列实验.json"
          : "单链表实验.json",
        JSON.stringify(
          frame.lab || frame.tree || frame.kind || frame.flow
            ? { experiment: session }
            : { board, root: frame.root, nodes: frame.nodes }
        ),
        "application/json"
      );
    const div = document.createElement("div"),
      root = createRoot(div);
    try {
      await exportCanvas(
        (i) => {
          const f = frames[i] || frame,
            box = layout(f, board);
          flushSync(() =>
            root.render(
              <svg
                width="1600"
                height="680"
                viewBox={view(box.width, box.height)}
              >
                <rect
                  x="-2000%"
                  y="-2000%"
                  width="5000%"
                  height="5000%"
                  fill="white"
                />
                <Scene frame={f} board={board} depth={depth} />
              </svg>
            )
          );
          return div.firstChild;
        },
        type,
        frames.length,
        position,
        delay
      );
    } catch {
      notify("导出失败，请重试");
    } finally {
      root.unmount();
    }
  }
  const icon = (Icon, title, fn, on = false, disabled = false) => (
    <button
      type="button"
      key={title}
      title={title}
      aria-label={title}
      disabled={disabled}
      className={"icon " + (on ? "active" : "")}
      onClick={fn}
    >
      <Icon size={16} />
    </button>
  );
  return (
    <section className={"board " + (full ? "present" : "")}>
      <div className="tools">
        {tools
          .filter(([k]) =>
            frame.tree
              ? k !== "link" ||
                (!frame.tree.A &&
                  !["avl", "huffman"].includes(frame.tree.kind) &&
                  session.op !== "逐步建树")
              : (!frame.lab && !frame.flow) || !["link", "box"].includes(k)
          )
          .map(([k, title, I]) =>
            icon(
              I,
              frame.tree && k === "link"
                ? "连接子树 · 拖到新父结点的左侧或右侧"
                : title,
              () => pick(k),
              k === tool
            )
          )}
        <i />
        {icon(Undo2, "撤销", undo, false, !history.past.length)}
        {icon(Redo2, "重做", redo, false, !history.future.length)}
        {icon(LayoutGrid, "自动排列", () => {
          setBoard({ ...board, positions: {} });
          reset();
        })}
        {icon(
          Focus,
          "跟随当前结点",
          () => {
            if (focus) reset();
            else {
              follow(true);
              setZoom(1.55);
              pan({ x: 0, y: 0 });
            }
          },
          focus
        )}
        {icon(Download, "导出画布", () => open(!menu))}
        {icon(
          full ? Minimize2 : Maximize2,
          full ? "退出演示" : "全屏演示",
          () => setFull(!full)
        )}
      </div>
      {event && depth > 0 && !menu && (
        <div className="annotation" key={position}>
          {event.label}
        </div>
      )}
      {menu && (
        <div className="boardMenu">
          {["SVG", "PNG", "GIF", "JSON"].map((t) => (
            <button key={t} onClick={() => download(t)}>
              导出 {t}
              {t === "GIF" ? " · 最多 60 帧" : ""}
            </button>
          ))}
        </div>
      )}
      <svg
        ref={svg}
        className={"world " + tool}
        viewBox={[shift.x, shift.y, w, h].join(" ")}
        onPointerDown={(e) => down(e)}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={() => {
          setDrag(null);
          setTemp(null);
        }}
      >
        <Scene
          labEdit={labEdit}
          {...{
            frame,
            event,
            previous,
            selected,
            depth,
            dark,
            down,
            tool,
            drag,
          }}
          board={data}
        />
      </svg>
      <div className="boardFoot">
        <div className="tools">
          {frame.lab ? (
            <LabActions {...{ frame, selected, board, setBoard, labEdit }} />
          ) : frame.tree ? (
            <TreeActions
              {...{ session, frame, board, setBoard, selected, notify }}
              edit={treeEdit}
            />
          ) : frame.flow ? (
            <>
              {quickOps && (
                <div className="repeatOp">
                  <input
                    aria-label="连续操作数值"
                    value={nextX}
                    onChange={(e) => setX(e.target.value)}
                    type="number"
                  />
                  {quickOps.map((op) => (
                    <button
                      key={op}
                      title={"在当前结果上" + op}
                      onClick={() => nextOperation(op, nextX)}
                    >
                      {op.replace("循环", "")}
                    </button>
                  ))}
                </div>
              )}
              <span className="arrayRead">
                {selected.length
                  ? "A[" +
                    (selected[0] - frame.flow.address) / 4 +
                    "]  ·  " +
                    addr(selected[0])
                  : "int 数组 · " + frame.flow.cap * 4 + " B"}
              </span>
            </>
          ) : (
            <>
              {icon(Plus, "添加独立结点", () => {
                const v = prompt("新结点数据", "25");
                if (v && /^-?\d{1,6}$/.test(v))
                  mutate((s) => {
                    if (s.nodes.length >= 64) return notify("结点数已达上限");
                    const id = allocate(s.nodes, +v, 0);
                    if (!s.root) s.root = id;
                  });
              })}
              <button onClick={addList}>副表</button>
              {icon(
                Unlink,
                "断开后继",
                () => remove(true),
                false,
                !selected.length || selected[0] < 0
              )}
              {icon(
                Trash2,
                "删除选中结点或副表",
                () => remove(false),
                false,
                !selected.length
              )}
            </>
          )}
        </div>
        <div className="tools">
          {icon(Minus, "缩小", () => setZoom(Math.max(0.25, zoom - 0.15)))}
          <button onClick={reset} title="按住 Ctrl 滚动滚轮缩放画布，点击重置">
            {Math.round(zoom * 100)}%
          </button>
          {icon(Plus, "放大", () => setZoom(Math.min(5, zoom + 0.15)))}
          {icon(Scan, "居中", reset)}
        </div>
      </div>
    </section>
  );
}
