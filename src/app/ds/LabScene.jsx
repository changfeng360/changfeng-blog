import { addr } from "./machine";
import { labDefaults, field } from "./labData";
import { labIndex } from "./labLessons";
import { glyph, pretty, generalText } from "./labTrace";
const seq = (n) => Array.from({ length: n }, (_, i) => i);
const vertex = 300000;
export function labLayout(frame, board) {
  const { group, n } = frame.lab,
    at = {};
  if (group === 0)
    for (let i = 0; i < n; i++) {
      const angle = Math.PI + (2 * Math.PI * i) / n;
      const pair =
        n === 6
          ? [
              [42, 192],
              [179, 124],
              [179, 260],
              [344, 124],
              [344, 260],
              [476, 192],
            ][i]
          : [255 + 211 * Math.cos(angle), 192 + 85 * Math.sin(angle)];
      at[vertex + i] = board.positions[vertex + i] ?? {
        x: pair[0],
        y: pair[1],
      };
    }
  return { width: 940, height: 380, at, all: [], main: [] };
}
export function LabInputs({ s, params, prepare, change }) {
  const [k] = labIndex.get(s.op),
    label = field(k);
  const enter = (e) => {
    if (e.key === "Enter") prepare();
  };
  const [a, p] = params.input.split("|");
  const chars = (label, index, value) => (
    <label>
      {label}
      <input
        aria-label={label}
        value={value}
        onKeyDown={enter}
        onChange={(e) => {
          const v = e.target.value.replaceAll("|", "");
          change("input", {
            target: { value: index ? a + "|" + v : v + "|" + p },
          });
        }}
      />
    </label>
  );
  const title =
    k < 12
      ? "边用空格分隔，0-1:4 表示从 0 到 1，权值为 4"
      : k >= 33 && k <= 35
      ? "用圆括号嵌套，逗号分隔单个原子"
      : "整数用逗号分隔，按 Enter 应用";
  return (
    <>
      {k < 12 && (
        <label>
          顶点数
          <input
            aria-label="顶点数"
            type="number"
            min="2"
            max="7"
            value={params.pos}
            onChange={(e) => change("pos", e)}
            onKeyDown={enter}
          />
        </label>
      )}
      {k >= 12 && k < 24 ? (
        <>
          {![19, 20, 22].includes(k) && chars("主串", 0, a)}
          {k !== 16 && chars("模式串", 1, p)}
        </>
      ) : (
        <label>
          {k < 12
            ? "边"
            : k >= 33 && k <= 35
            ? "广义表"
            : k === 43
            ? "颜色"
            : k > 24 && k <= 32
            ? "按行"
            : "数组"}
          <input
            aria-label="示例数据"
            title={title}
            className="treeInput"
            value={params.input}
            onChange={(e) => change("input", e)}
            onKeyDown={enter}
          />
        </label>
      )}
      {label && (
        <label>
          {label}
          <input
            aria-label={label}
            type="number"
            value={params.x}
            onChange={(e) => change("x", e)}
            onKeyDown={enter}
          />
        </label>
      )}
      <button className="reuse" onClick={() => prepare(labDefaults(s.op))}>
        恢复样例
      </button>
    </>
  );
}
export function LabMemory({ frame, row }) {
  const arrays = Object.entries(frame.stack[0]?.vars || {}).filter(
    ([, o]) => o.array
  );
  return (
    <>
      <small>连续存储 · int 4 B · {frame.lab.bytes} B</small>
      {!arrays.length && <p>尚未执行数组声明</p>}
      <table>
        <thead>
          <tr>
            <th>地址</th>
            <th>元素</th>
            <th>值</th>
          </tr>
        </thead>
        <tbody>
          {arrays.flatMap(([key, o]) =>
            o.val.map((v, i) =>
              row(o.address + 4 * i, key + i, [
                addr(o.address + 4 * i),
                key + "[" + i + "]",
                v ?? "—",
              ])
            )
          )}
        </tbody>
      </table>
    </>
  );
}
function editEdge(d, a, b, apply) {
  if (a === b || !apply) return;
  const w = prompt(
    "边 " +
      a +
      (d.directed ? " → " : " — ") +
      b +
      " 的权值（1–99，输入 0 删除）",
    d.A[a * d.n + b] || 1
  );
  if (w == null) return;
  if (!/^\d{1,2}$/.test(w)) {
    alert("请输入 0 到 99 的整数");
    return;
  }
  const arr = d.A.slice();
  arr[a * d.n + b] = +w;
  if (!d.directed) arr[b * d.n + a] = +w;
  apply(
    arr
      .flatMap((x, i) => {
        const u = Math.floor(i / d.n),
          v = i % d.n;
        return x && (d.directed || u < v) ? [u + "-" + v + ":" + x] : [];
      })
      .join(" ")
  );
}
export function LabActions({ frame, selected, board, setBoard, labEdit }) {
  const d = frame.lab,
    { k, group, addresses, v } = d,
    id = selected[0];
  let note = "";
  if (id >= vertex && id < vertex + d.n) note = "顶点 " + (id - vertex);
  for (const [name, start] of Object.entries(addresses)) {
    const i = (id - start) / 4;
    if (i >= 0 && i < v[name]?.length)
      note = name + "[" + i + "] = " + pretty(v[name][i]) + " · " + addr(id);
  }
  if (!group)
    return (
      <>
        <button
          className="treeAction"
          onClick={() => setBoard({ ...board, matrix: !board.matrix })}
        >
          {board.matrix ? "返回算法视图" : "编辑邻接矩阵"}
        </button>
        <span className="arrayRead">
          {note || (board.matrix ? "双击格子改边" : "拖动顶点 · 双击改边权")}
        </span>
      </>
    );
  const shuffle = () => {
    const a = d.A.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const z = Math.floor(Math.random() * (i + 1));
      [a[i], a[z]] = [a[z], a[i]];
    }
    labEdit(a.join(", "));
  };
  return (
    <>
      {group === 4 && (
        <button className="treeAction" onClick={shuffle}>
          打乱顺序
        </button>
      )}
      <span className="arrayRead">
        {note ||
          (group === 1
            ? "点选字符查看码点"
            : k >= 33 && k <= 35
            ? "40 左括号 · 41 右括号"
            : "双击原数组改值")}
      </span>
    </>
  );
}
export function LabScene({
  frame,
  board,
  selected,
  depth,
  dark,
  down,
  tool,
  labEdit,
}) {
  const d = frame.lab,
    { k, j, n, group, v, addresses, last, op } = d;
  const [ink, sub, base, line, blue, light, hot, warm, green, mint, red, pink] =
    dark
      ? [
          "#e3eeff",
          "#a4bbda",
          "#19283c",
          "#385371",
          "#8cbaff",
          "#1e395d",
          "#ffbf6f",
          "#4c351a",
          "#62dbb6",
          "#173e3b",
          "#ff9896",
          "#512e3b",
        ]
      : [
          "#1e385f",
          "#607699",
          "#fbfdff",
          "#ccdbee",
          "#2668da",
          "#e5efff",
          "#cf690b",
          "#fff0d2",
          "#078370",
          "#d8f7ec",
          "#d94c4b",
          "#ffe5e4",
        ];
  const tone = (
    dark
      ? ["#ffbc72", "#ffa2c4", "#48d4e8", "#b8b0ff", "#ffa078"]
      : ["#cc690f", "#c13f80", "#0089ac", "#6353d8", "#ce5134"]
  )[group];
  const text = (
    x,
    y,
    s,
    color = ink,
    size = 16,
    width = 220,
    align = "middle",
    weight = 600
  ) => (
    <text
      x={x}
      y={y}
      textAnchor={align}
      dominantBaseline="central"
      fontWeight={weight}
      fontSize={Math.min(
        size,
        width /
          Math.max(
            1,
            Array.from(String(s)).reduce(
              (l, c) => l + (c.charCodeAt(0) > 255 ? 1 : 0.61),
              0
            )
          )
      )}
      fill={color}
      pointerEvents="none"
    >
      {s}
    </text>
  );
  const rule = (x, y, u, z, c = line) => (
    <line x1={x} y1={y} x2={u} y2={z} stroke={c} strokeWidth={1.5} />
  );
  const ptr = (name, i) =>
    (addresses[name] ?? (name === "A" ? 131072 : 131328)) + i * 4;
  const hit = (name, i) =>
    !last && frame.touches.some((t) => t.name === name && t.key === i);
  const state = (name, i, mode) =>
    selected.includes(ptr(name, i)) ? "selected" : hit(name, i) ? "hot" : mode;
  const colors = (m) =>
    m === "hot"
      ? [warm, hot]
      : m === "done"
      ? [mint, green]
      : m === "selected"
      ? [light, blue]
      : m === "failed"
      ? [pink, red]
      : m === "off"
      ? [line, sub]
      : [base, ink];
  const press = (e, name, i) => {
    if (tool === "move") down?.(e, ptr(name, i), "cell");
  };
  const edit = (name, i) => {
    if (
      !labEdit ||
      tool !== "move" ||
      name !== "A" ||
      group === 1 ||
      (k >= 33 && k <= 35)
    )
      return;
    if (!group) return editEdge(d, Math.floor(i / n), i % n, labEdit);
    if (i >= d.A.length) return;
    const a = d.A.slice(),
      value = prompt("修改初始数组 A[" + i + "]", a[i]);
    if (value === null) return;
    if (!/^-?\d+$/.test(value.trim())) {
      alert("请输入整数");
      return;
    }
    a[i] = +value;
    labEdit(a.join(", "));
  };
  const cell = (x, y, w, h, name, i, val, mode = "", size = 18) => {
    const m = state(name, i, mode),
      [bg, c] = colors(m);
    return (
      <g
        key={name + i}
        className="labCell"
        data-cell={name + i}
        onPointerDown={(e) => press(e, name, i)}
        onDoubleClick={() => edit(name, i)}
      >
        <title>
          {name +
            "[" +
            i +
            "] = " +
            pretty(v[name]?.[i] ?? val) +
            (addresses[name] ? " · " + addr(ptr(name, i)) : "")}
        </title>
        <rect
          x={x - w / 2 + 1.5}
          y={y - h / 2}
          width={w - 3}
          height={h}
          rx={Math.min(7, h * 0.19)}
          fill={bg}
          stroke={m ? c : line}
          strokeWidth={m ? 2 : 1.6}
        />
        {text(x, y, pretty(val), c, size, w - 8)}
      </g>
    );
  };
  const strip = (
    x,
    y,
    width,
    name,
    a,
    label,
    mode = () => "",
    indices = true,
    max = 59,
    offset = 0
  ) => {
    const w = Math.min(max, width / Math.max(1, a.length)),
      h = Math.min(max === 44 ? 21 : 40, w * 0.94);
    return (
      <g>
        {label && text(x - 15, y, label, sub, 15, 100, "end")}
        {!a.length && text(x + 5, y, "空", sub, 15, 70, "start")}
        {a.map((z, i) => (
          <g key={i}>
            {cell(x + w * (i + 0.5), y, w, h, name, i + offset, z, mode(i), 17)}
            {indices &&
              text(
                x + w * (i + 0.5),
                y + h / 2 + 14,
                i + offset,
                sub,
                12,
                w - 2
              )}
          </g>
        ))}
      </g>
    );
  };
  const grid = (x, y, name, a, r, c, w, mode, offset = 0) => (
    <g>
      {seq(c).map((i) => (
        <g key={i}>{text(x + i * w, y - w * 0.77, i, sub, 12)}</g>
      ))}
      {seq(r).map((i) => (
        <g key={i}>
          {text(x - w * 0.79, y + i * w, i, sub, 12)}
          {seq(c).map((j) => {
            const p = i * c + j + offset;
            return cell(
              x + j * w,
              y + i * w,
              w,
              w - 3,
              name,
              p,
              a[p],
              mode?.(p, i, j) ?? "",
              Math.min(18, w * 0.54)
            );
          })}
        </g>
      ))}
    </g>
  );
  const out = frame.output.join("").trim();
  const values = out ? out.split(/\s+/) : [];
  const vars = (names) =>
    names
      .filter((a) => Number.isInteger(v[a]))
      .map((a) => a + " = " + pretty(v[a]))
      .join("    ");
  function graph() {
    const at = labLayout(frame, board).at,
      points = seq(n).map((i) => at[vertex + i]),
      matrix = board.matrix || k === 8 || k === 11;
    const { u, v: to } = v;
    const label = board.matrix
      ? "邻接矩阵 A · 0 表示没有边"
      : k === 8
      ? "距离矩阵 D"
      : k === 11
      ? "可达矩阵 D"
      : k === 1 && j === 2
      ? "各点的出边"
      : k === 2
      ? "显式栈 S"
      : k === 3
      ? "队列 Q"
      : k === 6
      ? "分量标签 D"
      : k === 10
      ? "事件时间"
      : k === 0 && j
      ? "已统计边数  " + (v.edges ?? 0)
      : k === 9
      ? "剩余入度 D"
      : k === 5
      ? "候选边权 D"
      : k === 7
      ? "最短距离 D"
      : k === 4
      ? "分量编号 D"
      : "计数 D";
    const done = (i) =>
      v.seen?.[i] ||
      ([3, 4].includes(k) && v.D?.[i] >= 0) ||
      ([9, 10].includes(k) && v.Q?.slice(0, v.front).includes(i));
    const key = matrix && v.D && !board.matrix ? "D" : "A",
      w = Math.min(45, 192 / n);
    const right = (y, name, a, label) =>
      strip(608, y, 310, name, a ?? [], label, () => "", false, 48);
    const main = k === 2 ? "S" : k === 3 ? "Q" : k === 10 ? "early" : "D";
    const aux =
      k === 2
        ? v.S?.slice(0, v.top)
        : k === 3
        ? v.Q?.slice(v.front, v.rear)
        : v[main]?.slice(0, n);
    const second = [5, 7].includes(k)
      ? "parent"
      : k === 10
      ? "late"
      : k === 9
      ? "Q"
      : k === 2
      ? "seen"
      : k === 1 && j === 2
      ? "offset"
      : "D";
    return (
      <g>
        {points.map((p, a) =>
          points.map((q, b) => {
            const z = a * n + b,
              weight = v.A[z];
            if (!weight || (!d.directed && a >= b) || a === b) return null;
            const dx = q.x - p.x,
              dy = q.y - p.y,
              dist = Math.hypot(dx, dy) || 1,
              ex = dx / dist,
              ey = dy / dist;
            const lift = d.directed && v.A[b * n + a] ? 16 : 0;
            const x = p.x + ex * 24 - ey * lift * 0.5,
              y = p.y + ey * 24 + ex * lift * 0.5,
              endX = q.x - ex * 26 - ey * lift * 0.5,
              endY = q.y - ey * 26 + ex * lift * 0.5;
            const active =
              hit("A", z) ||
              (!d.directed && hit("A", b * n + a)) ||
              (!last && u === a && to === b && frame.access && group === 0);
            const chosen =
              v.chosen?.[z] === 2 ||
              v.parent?.[b] === a ||
              (!d.directed && v.parent?.[a] === b) ||
              (k === 10 && j && values.includes(a + "-" + b));
            const c = active
              ? hot
              : chosen
              ? green
              : dark
              ? "#7d9fc9"
              : "#869fc1";
            return (
              <g
                key={z}
                onDoubleClick={() =>
                  tool === "move" && editEdge(d, a, b, labEdit)
                }
                onPointerDown={(e) => {
                  if (tool === "move") e.stopPropagation();
                }}
                className="labEdge"
              >
                <line
                  x1={x}
                  y1={y}
                  x2={endX}
                  y2={endY}
                  stroke={c}
                  strokeWidth={active || chosen ? 3.8 : 2}
                />
                {d.directed && (
                  <path
                    d={
                      "M" +
                      (endX - 10 * ex - 5 * ey) +
                      " " +
                      (endY - 10 * ey + 5 * ex) +
                      " L" +
                      endX +
                      " " +
                      endY +
                      " L" +
                      (endX - 10 * ex + 5 * ey) +
                      " " +
                      (endY - 10 * ey - 5 * ex)
                    }
                    stroke={c}
                    fill="none"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                )}
                <g
                  transform={
                    "translate(" + (x + endX) / 2 + " " + (y + endY) / 2 + ")"
                  }
                >
                  <rect
                    x="-12"
                    y="-10"
                    width="24"
                    height="20"
                    rx="7"
                    fill={active ? warm : base}
                  />
                  {text(0, 0, weight, chosen || active ? c : sub, 14)}
                </g>
              </g>
            );
          })
        )}
        {points.map((p, i) => {
          const m = selected.includes(vertex + i)
            ? "selected"
            : !last && (i === u || (k === 2 && i === v.u))
            ? "hot"
            : done(i)
            ? "done"
            : "";
          const [bg, c] = colors(m);
          return (
            <g
              className="dsNode labVertex"
              data-vertex={i}
              key={i}
              transform={"translate(" + p.x + " " + p.y + ")"}
              onPointerDown={(e) => tool === "move" && down?.(e, vertex + i)}
            >
              <circle r="22" cy="3" fill={line} />
              <circle
                r="22"
                fill={bg}
                stroke={m ? c : tone}
                strokeWidth="2.5"
              />
              {text(0, 0, i, m ? c : tone, 20)}
              {m === "hot" && (
                <circle
                  r="28"
                  stroke={c}
                  strokeDasharray="4 4"
                  strokeWidth="1.6"
                  fill="none"
                />
              )}
            </g>
          );
        })}
        {rule(515, 87, 515, 299)}
        {text(540, 87, label, tone, 17, 330, "start")}
        {matrix ? (
          grid(
            727 - ((n - 1) * w) / 2,
            122 + (192 - n * w) / 2 + w * 0.25,
            key,
            v[key],
            n,
            n,
            w,
            (p, a, b) =>
              v[key][p] && v[key][p] !== 100000 ? "done" : a === b ? "off" : ""
          )
        ) : k === 1 && j === 2 ? (
          seq(n).map((i) => (
            <g key={i}>
              {text(565, 119 + i * 28, i, blue, 16)}
              {text(
                608,
                119 + i * 28,
                v.offset && v.size != null
                  ? (v.B || [])
                      .slice(
                        v.offset[i],
                        i < v.u
                          ? v.offset[i + 1]
                          : i === v.u
                          ? v.size
                          : v.offset[i]
                      )
                      .join(" → ") || "—"
                  : "—",
                ink,
                16,
                305,
                "start"
              )}
            </g>
          ))
        ) : (
          <>
            {k === 0 && j
              ? text(540, 143, "只统计矩阵上三角的边", sub, 16, 320, "start")
              : right(130, main, aux ?? seq(n).map(() => "·"), main)}
            {second !== main &&
              right(
                192,
                second,
                second === "Q"
                  ? v.Q?.slice(v.front, v.rear)
                  : v[second]?.slice(0, n),
                second
              )}
            {text(
              540,
              236,
              k === 6
                ? "选中边"
                : k === 7 || k === 5
                ? "候选与结果"
                : "程序输出",
              sub,
              14,
              180,
              "start"
            )}
            {text(540, 271, out || "等待输出", blue, 18, 370, "start")}
          </>
        )}
        {text(
          255,
          307,
          d.directed ? "有向图  ·  箭头表示方向" : "无向图  ·  数字表示边权",
          sub,
          14
        )}
      </g>
    );
  }

  function strings() {
    const only = [19, 20, 22].includes(k),
      prefix = only || (k === 21 && !d.phase),
      dual = k === 17 || k === 18 || (k === 21 && d.phase);
    const a = v.A.slice(0, n),
      p = v.P.slice(0, d.m);
    const shift = Math.max(
      0,
      Math.min(
        Math.max(n - 1, 0),
        k === 21
          ? d.alignment
          : last && v.ans >= 0 && k === 17
          ? v.ans
          : v.start ?? 0
      )
    );
    const length = Math.max(
      1,
      only ? p.length : n,
      dual ? shift + p.length : p.length,
      k === 14 || k === 15 ? n + p.length : 0
    );
    const w = Math.min(
        60,
        780 / Math.max(length, dual || k === 21 ? n + p.length - 1 : 1)
      ),
      x = 109;
    const pos = dual ? shift : 0;
    const code = (name, a, y, mode) =>
      strip(x, y, w * a.length, name, a.map(glyph), "", mode, true, w);
    const result = k === 14 || k === 15;
    const rowName = only ? "模式 P" : "主串 A";
    const matched = (i) =>
      dual && i < (last && v.ans >= 0 && k !== 18 ? d.m : v.j ?? 0)
        ? "done"
        : "";
    const matchedA = (i) =>
      (!last && dual && i >= pos && i < pos + (v.j ?? 0)) ||
      (last &&
        [17, 21].includes(k) &&
        values.some((z) => +z >= 0 && i >= +z && i < +z + d.m))
        ? "done"
        : k === 16 && (i < v.i || i > v.j)
        ? "done"
        : "";
    const showP = !only && k !== 16 && !(k === 14 && !j);
    const pi = Array.isArray(v.pi) ? v.pi : p.map(() => "·");
    const title = (y, s) => text(86, y, s, sub, 15, 86, "end");
    return (
      <g>
        {title(121, rowName)}
        {only
          ? code("P", p, 121, (i) =>
              i < v.j || (k === 19 && i < v.best) ? "done" : ""
            )
          : code("A", a, 121, matchedA)}
        {showP && title(202, "模式 P")}
        {showP && (
          <g
            style={{
              transform: "translateX(" + pos * w + "px)",
              transition: "transform .2s ease",
            }}
          >
            {code("P", p, 202, matched)}
          </g>
        )}
        {only &&
          k !== 19 &&
          strip(x, 204, w * p.length, "pi", pi, "π", (_) => "", true, w)}
        {only && k === 19 && (
          <>
            {title(204, "后缀")}
            {strip(
              x,
              204,
              w * (v.len || 1),
              "P",
              p.slice(Math.max(0, p.length - (v.len || 0))).map(glyph),
              "",
              (i) => (i < v.i ? "done" : ""),
              true,
              w,
              Math.max(0, p.length - (v.len || 0))
            )}
          </>
        )}
        {k === 21 &&
          strip(
            x,
            279,
            w * p.length,
            "pi",
            pi,
            "π",
            (i) => (i === v.j - 1 ? "selected" : ""),
            false,
            w
          )}
        {k === 20 &&
          j &&
          v.B &&
          strip(x, 279, w * p.length, "B", v.B, "next", () => "", false, w)}
        {k === 23 &&
          strip(x, 279, 780, "B", v.B || [], "长度 B", () => "", false, w)}
        {result &&
          strip(
            x,
            showP ? 281 : 210,
            780,
            "B",
            (v.B || []).slice(0, v.size || 0).map(glyph),
            "结果 B",
            () => "done",
            false,
            w
          )}
        {k === 16 && (
          <>
            {rule(x, 194, x + w * n, 194)}
            {text(
              x,
              230,
              last ? frame.msg : "左右游标相向移动，比较对称位置",
              tone,
              20,
              760,
              "start"
            )}
          </>
        )}
        {!result &&
          ![16, 21, 23].includes(k) &&
          !(k === 20 && j) &&
          text(
            x,
            285,
            last
              ? frame.msg
              : prefix
              ? "前后缀重合的长度决定回退位置"
              : dual
              ? "当前对齐位置  " + shift + "     ·     已匹配  " + (v.j ?? 0)
              : "逐项比较字符的 Unicode 码点",
            blue,
            17,
            770,
            "start"
          )}
      </g>
    );
  }
  function matrices() {
    if (k === 24)
      return (
        <>
          {strip(
            98,
            156,
            815,
            "A",
            v.A,
            "A",
            (i) => (i === d.x ? "done" : ""),
            true,
            68
          )}
          {text(
            100,
            255,
            "基址  " +
              addr(addresses.A ?? 131072) +
              "    +    4 × " +
              d.x +
              "    =    " +
              addr(ptr("A", d.x)),
            tone,
            21,
            780,
            "start"
          )}
        </>
      );
    if (k >= 33) {
      let level = 0;
      const w = Math.min(52, 825 / n),
        x = 455 - (n * w) / 2;
      const nesting = v.A.map((a) => {
        if (a === 40) level++;
        const h = level;
        if (a === 41) level--;
        return h;
      });
      return (
        <g>
          {text(45, 107, generalText(v.A), tone, 19, 820, "start")}
          {v.A.map((a, i) => {
            const y =
              140 +
              (nesting[i] - 1) * Math.min(25, 100 / Math.max(1, ...nesting));
            return (
              <g key={i}>
                {i > 0 &&
                  rule(
                    x + (i - 0.5) * w,
                    140 +
                      (nesting[i - 1] - 1) *
                        Math.min(25, 100 / Math.max(1, ...nesting)),
                    x + (i + 0.5) * w,
                    y
                  )}
                {cell(
                  x + (i + 0.5) * w,
                  y,
                  w,
                  30,
                  "A",
                  i,
                  glyph(a),
                  i === (v.i ?? v.p)
                    ? "hot"
                    : [40, 41].includes(a)
                    ? "selected"
                    : "done"
                )}
              </g>
            );
          })}
          {text(
            45,
            284,
            last
              ? frame.msg
              : "当前层  " +
                  (v.depth || 0) +
                  "      ·      " +
                  (k === 34
                    ? "已取出  " + generalText((v.B || []).slice(0, v.size))
                    : "最大层  " +
                      (v.best || 0) +
                      "      ·      计数  " +
                      (v.count || 0)),
            blue,
            18,
            825,
            "start"
          )}
        </g>
      );
    }
    if (k === 26)
      return (
        <>
          {[0, 1].map((i) => (
            <g key={i}>
              {text(
                220 + 445 * i,
                115,
                "平面 " + i,
                i === d.x ? tone : sub,
                17
              )}
              {grid(
                163 + 445 * i,
                175,
                "A",
                v.A,
                2,
                3,
                57,
                () => (i === d.x ? "done" : ""),
                i * 6
              )}
            </g>
          ))}
          {text(450, 300, "偏移 = " + d.x + " × 6 + i × 3 + j", tone, 17)}
        </>
      );
    const side = d.side,
      w = Math.min(63, 191 / side);
    const triple = k === 31 || k === 32,
      sideBySide = k === 27 || k === 32;
    const name = k === 32 ? "C" : "B",
      a = v[name] ?? [];
    const reg = (_, i, h) =>
      ((k === 28 || (k === 29 && !j)) && i >= h) ||
      (k === 29 && j && i <= h) ||
      (k === 30 && Math.abs(i - h) <= 1) ||
      (triple && v.A[i * side + h])
        ? "done"
        : "";
    const packed = (a, name, x, top) => {
      const total = Math.min(16, Math.floor((v.size || 0) / 3));
      return seq(total).map((i) => (
        <g key={i}>
          {strip(
            x + Math.floor(i / 8) * 170,
            top + (i % 8) * 24,
            152,
            name,
            a.slice(i * 3, i * 3 + 3),
            "",
            () => "",
            false,
            44,
            i * 3
          )}
        </g>
      ));
    };
    const count = k === 27 ? n : v.size ?? 0;
    return (
      <g>
        {grid(
          185 - ((side - 1) * w) / 2,
          200 - ((side - 1) * w) / 2,
          "A",
          v.A,
          side,
          side,
          w,
          reg
        )}
        {rule(372, 90, 372, 300)}
        {text(
          406,
          103,
          triple
            ? (k === 32 && v.C ? "转置三元组 C" : "三元组 B") +
                "    ·    行 / 列 / 值"
            : k === 27
            ? j
              ? "原地交换"
              : "转置结果 B"
            : "连续存储 B",
          tone,
          17,
          500,
          "start"
        )}
        {triple ? (
          <g>
            {packed(v.C || v.B || [], v.C ? "C" : "B", 415, 138)}
            {k === 32 &&
              v.offset &&
              text(
                759,
                174,
                "起点  " + v.offset.join(" "),
                sub,
                15,
                158,
                "start"
              )}
          </g>
        ) : sideBySide && !j ? (
          grid(526, 156, "B", a, side, side, 41)
        ) : (
          <>
            {[0, 8].map(
              (i) =>
                count > i && (
                  <g key={i}>
                    {strip(
                      408,
                      i ? 220 : 155,
                      490,
                      name,
                      a.slice(i, Math.min(count, i + 8)),
                      "",
                      () => "done",
                      true,
                      57,
                      i
                    )}
                  </g>
                )
            )}
            {!a.length &&
              text(
                408,
                163,
                k === 27
                  ? "上三角 ↔ 下三角"
                  : k === 28
                  ? "比较 A[i,j] 和 A[j,i]"
                  : k === 30
                  ? "检查 |i−j| > 1 的元素"
                  : "等待写入",
                sub,
                18,
                475,
                "start"
              )}
            {text(
              408,
              290,
              last ? frame.msg : vars(["i", "j", "size"]),
              blue,
              16,
              494,
              "start"
            )}
          </>
        )}
      </g>
    );
  }

  function search() {
    const a = v.A.slice(0, k === 37 && !j ? n + 1 : n),
      target = d.x;
    const mode = (i) =>
      last && v.ans === i && k !== 46
        ? "done"
        : i === v.mid && !last
        ? "selected"
        : v.lo != null &&
          v.hi != null &&
          (i < v.lo ||
            i >= v.hi + (k === 39 || (k === 38 && j) || k === 44 ? 0 : 1))
        ? "off"
        : "";
    const result = text(
      465,
      k === 47 ? 308 : 295,
      last
        ? frame.msg
        : vars(["lo", "mid", "hi", "i", "best", "p", "h", "count", "step"]) ||
            "目标键  " + target,
      blue,
      17,
      852
    );
    if (k === 42 || k === 43) {
      const points = [],
        edges = [];
      function walk(lo, hi, depth, p) {
        if (lo > hi) return;
        const i = Math.floor((lo + hi) / 2),
          idx =
            k === 43
              ? Math.pow(2, depth) - 1 + Math.floor(i / Math.pow(2, 3 - depth))
              : i;
        const x = 48 + ((i + 0.5) * 600) / n,
          y = 112 + depth * 51;
        if (p) edges.push(<g key={idx}>{rule(p.x, p.y, x, y)}</g>);
        const color =
          k === 43
            ? a[idx]
              ? red
              : ink
            : hit("A", idx) || (!last && v.mid === idx)
            ? hot
            : (values.includes(String(a[idx])) && !j) || (last && v.ans === idx)
            ? green
            : tone;
        points.push(
          <g
            key={idx}
            className="labCell"
            onPointerDown={(e) => press(e, "A", idx)}
            onDoubleClick={() => edit("A", idx)}
          >
            <circle
              cx={x}
              cy={y}
              r="20"
              fill={k === 43 ? (a[idx] ? red : "#26354d") : base}
              stroke={color}
              strokeWidth="2.4"
            />
            {(hit("A", idx) || selected.includes(ptr("A", idx))) && (
              <circle
                cx={x}
                cy={y}
                r="25"
                stroke={hot}
                strokeWidth="2"
                strokeDasharray="4 3"
                fill="none"
              />
            )}
            {text(
              x,
              y,
              k === 43 ? idx : a[idx],
              k === 43 ? "#fff" : color,
              16,
              32
            )}
          </g>
        );
        walk(lo, i - 1, depth + 1, { x, y });
        walk(i + 1, hi, depth + 1, { x, y });
      }
      walk(0, n - 1, 0, null);
      return (
        <>
          {edges}
          {points}
          {text(
            674,
            131,
            k === 43 ? "颜色按层序给出" : "目标键  " + target,
            tone,
            18,
            230,
            "start"
          )}
          {text(
            674,
            178,
            k === 43 ? "0 黑  ·  1 红" : "沿中点缩小区间",
            sub,
            16,
            230,
            "start"
          )}
          {text(
            674,
            226,
            k === 43 && j ? "黑高  " + (v.B || []).join(" ") : out,
            blue,
            16,
            232,
            "start"
          )}
          {result}
        </>
      );
    }
    if (k === 44)
      return (
        <>
          {rule(468, 126, 240, 207)}
          {rule(468, 126, 700, 207)}
          {cell(
            468,
            126,
            80,
            42,
            "A",
            3,
            a[3],
            v.mid != null ? "selected" : ""
          )}
          {strip(141, 215, 198, "A", a.slice(0, 3), "", mode, false, 66)}
          {strip(
            j ? 568 : 601,
            215,
            j ? 264 : 198,
            "A",
            a.slice(j ? 3 : 4),
            "",
            (i) => mode((j ? 3 : 4) + i),
            false,
            66,
            j ? 3 : 4
          )}
          {text(
            700,
            115,
            j ? "分隔键也保留在叶页" : "根页直接保存记录",
            sub,
            15
          )}
          {result}
        </>
      );
    const w = Math.min(69, 795 / a.length),
      x = 102;
    const aux = k === 41 || k >= 45;
    return (
      <>
        {strip(x, aux ? 116 : 172, 795, "A", a, "键 A", mode, true, w)}
        {!aux && (
          <>
            {v.lo != null && v.hi != null && v.lo <= v.hi && (
              <path
                d={
                  "M" +
                  (x + w * v.lo + 2) +
                  " 137v-10H" +
                  (x +
                    w *
                      Math.min(
                        a.length,
                        v.hi + (k === 39 || (k === 38 && j) ? 0 : 1)
                      ) -
                    2) +
                  "v10"
                }
                fill="none"
                stroke={tone}
                strokeWidth={2.4}
              />
            )}
            {text(
              458,
              244,
              "目标  " +
                target +
                "     ·     " +
                (k === 37 && !j
                  ? "最后一格为哨兵"
                  : k === 39 || (k === 38 && j)
                  ? "左闭右开区间"
                  : k === 38
                  ? "两端均包含"
                  : "从候选位置开始比较"),
              sub,
              16
            )}
          </>
        )}
        {aux &&
          k !== 47 &&
          strip(
            x,
            218,
            795,
            "B",
            (v.B || seq(k === 41 ? Math.ceil(n / 3) : 11).map(() => "·"))
              .slice(0, k === 41 ? Math.ceil(n / 3) : 11)
              .map((t) =>
                k === 46 && Number.isInteger(t) ? (t < 0 ? "·" : a[t]) : t
              ),
            k === 41 ? "块最大" : k === 45 ? "频次" : "槽位",
            (i) =>
              v.h === i ? "selected" : k === 46 && i === v.ans ? "done" : "",
            true,
            69
          )}
        {k === 47 &&
          seq(5).map((h) => {
            const chain = [],
              seen = new Set();
            let p = v.head?.[h];
            while (p >= 0 && p < n && !seen.has(p)) {
              chain.push(p);
              seen.add(p);
              p = v.next?.[p];
            }
            return (
              <g key={h}>
                {text(135 + h * 170, 187, "桶 " + h, v.h === h ? hot : sub, 14)}
                {chain.map((z, i) => {
                  const cols = Math.min(3, chain.length);
                  return (
                    <g key={z}>
                      {cell(
                        135 + h * 170 + ((i % 3) - (cols - 1) / 2) * 54,
                        212 + Math.floor(i / 3) * 22,
                        43,
                        20,
                        "A",
                        z,
                        a[z],
                        z === v.p ? "hot" : "selected",
                        13
                      )}
                      {i % 3 < 2 &&
                        i < chain.length - 1 &&
                        text(
                          135 + h * 170 + ((i % 3) - (cols - 1) / 2) * 54 + 27,
                          212 + Math.floor(i / 3) * 22,
                          "→",
                          sub,
                          13
                        )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        {result}
      </>
    );
  }
  function sorting() {
    const a = v.A.slice(0, n),
      w = Math.min(87, 834 / n),
      x = 467 - (w * n) / 2;
    const max = Math.max(...a, ...d.A, 0),
      min = Math.min(...a, ...d.A, 0),
      span = Math.max(1, max - min);
    const counts = k === 56 || k === 57,
      buffer = counts || k === 55 || k === 58;
    const height = buffer ? 88 : 128,
      y = 112 + (height * max) / span;
    const sorted = (i) =>
      (last &&
        !(
          (k === 52 && !j) ||
          (k === 56 && !j) ||
          (k === 57 && !j) ||
          k === 58
        )) ||
      (k === 54 && i >= v.end) ||
      ([51, 53].includes(k) &&
        ((k === 51 ? j : !j) ? i < v.pass : i >= n - v.pass)) ||
      (k === 52 && !j && last && i === v.p);
    const name =
      k === 56 || (k === 57 && Array.isArray(v.count))
        ? "count"
        : k === 58 && !v.B
        ? "R"
        : "B";
    const aux = Array.isArray(v[name]) ? v[name] : [];
    return (
      <>
        {rule(x, y, x + w * n, y)}
        {a.map((val, i) => {
          const h = Math.max(4, (Math.abs(val) * height) / span),
            left = x + w * i + w * 0.12;
          const m = state(
            "A",
            i,
            sorted(i)
              ? "done"
              : !last && (v.best === i || v.mid === i || v.p === i)
              ? "selected"
              : ""
          );
          const c = m ? colors(m)[1] : dark ? "#d68a97" : "#c36170";
          return (
            <g
              key={i}
              className="labCell"
              data-cell={"A" + i}
              onPointerDown={(e) => press(e, "A", i)}
              onDoubleClick={() => edit("A", i)}
            >
              <rect
                x={left}
                y={val < 0 ? y : y - h}
                height={h}
                width={w * 0.76}
                rx="5"
                fill={c}
                fillOpacity={m ? 0.35 : 0.14}
                stroke={c}
                strokeWidth="2.2"
                style={{ transition: "y .19s, height .19s, fill .16s" }}
              />
              {text(
                x + w * (i + 0.5),
                val < 0 ? y + h + 15 : y - h - 15,
                val,
                c,
                18,
                w - 4
              )}
              {text(
                x + w * (i + 0.5),
                height + 112 + (min < 0 ? 37 : 17),
                i,
                sub,
                13
              )}
            </g>
          );
        })}
        {buffer &&
          strip(
            123,
            280,
            790,
            name,
            aux.slice(0, name === "R" ? v.runs : undefined),
            name === "count" ? "桶" : name === "R" ? "段首" : "缓冲 B",
            (i) =>
              frame.access?.key === i && frame.access?.name === name
                ? "hot"
                : "",
            counts,
            61
          )}
        {!buffer &&
          text(
            470,
            301,
            k === 59
              ? "键比较  " +
                  (v.checks || 0) +
                  "    ·    写入  " +
                  (v.writes || 0)
              : last
              ? frame.msg
              : vars([
                  "lo",
                  "hi",
                  "gap",
                  "pivot",
                  "key",
                  "pass",
                  "end",
                  "best",
                  "child",
                ]) || "橙色为当前访问  ·  蓝色为候选  ·  绿色为已就位",
            blue,
            17,
            850
          )}
      </>
    );
  }
  const head =
    group === 0
      ? ["start", "u", "v", "k", "total", "duration"]
      : group === 1
      ? ["start", "i", "j", "len", "ans", "count"]
      : group === 2
      ? ["i", "j", "p", "size", "count"]
      : group === 3
      ? ["key", "lo", "mid", "hi", "h", "step"]
      : ["i", "j", "p", "pass", "gap", "width", "place", "end"];
  return (
    <g className="labScene" fontFamily="Consolas, Microsoft YaHei, sans-serif">
      {text(32, 68, op, tone, 20, 317, "start", 700)}
      {text(
        908,
        65,
        vars(head) ||
          [
            "边权矩阵 A",
            "主串 A  ·  模式 P",
            "按下标读取",
            "查找路径",
            "数组 A",
          ][group],
        sub,
        15,
        group ? 540 : 360,
        "end"
      )}
      {[graph, strings, matrices, search, sorting][group]()}
    </g>
  );
}
