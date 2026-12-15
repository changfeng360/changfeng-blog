import { addr } from "./machine";
import { treeLayout } from "./treeTrace";
import { treeArray, treeType, treeDefaults } from "./treeLessons";

const tint = (dark) =>
  dark
    ? [
        "#ddedff",
        "#a5bad3",
        "#52d9b8",
        "#163f3d",
        "#83b4ff",
        "#1a395d",
        "#f9bc63",
        "#4f371f",
        "#bac5ff",
        "#19283e",
        "#39526e",
      ]
    : [
        "#20385b",
        "#667e9e",
        "#07876d",
        "#d7f7ec",
        "#2167d7",
        "#e2eeff",
        "#d4740a",
        "#ffedc8",
        "#8260cc",
        "#ffffff",
        "#d6e1ef",
      ];
function fit(text, width, size = 17) {
  return Math.min(
    size,
    width /
      Math.max(
        1,
        [...String(text)].reduce(
          (n, ch) => n + (ch.charCodeAt(0) > 255 ? 1 : 0.61),
          0
        )
      )
  );
}
export function TreeScene({
  frame,
  board,
  selected,
  depth,
  dark,
  down,
  tool,
  drag,
}) {
  const t = frame.tree,
    { op, kind, A } = t;
  const {
    at,
    all,
    by,
    links,
    threads,
    levels,
    children,
    radius: r,
    balance,
    codes,
    roots,
    forest,
    maxDepth,
  } = treeLayout(frame, board);
  const [
    ink,
    sub,
    green,
    mint,
    blue,
    sky,
    orange,
    sand,
    purple,
    paper,
    border,
  ] = tint(dark);
  const target = selected.find((id) => by.has(id)),
    inspect = by.get(target);
  const path = new Set(t.path),
    visited = new Set(t.visited);
  const focus = frame.focus;
  const data = (id) => by.get(id)?.data ?? "·";
  const binary = !forest && kind !== "union";
  const count = all.length,
    leaves = all.filter((n) => children.get(n.id).length === 0);
  const active = by.get(focus),
    slots = A && A.slice(0, t.limit);
  const move = (e, id) => {
    if (tool === "move" || tool === "link")
      down?.(e, id, A ? "cell" : undefined);
  };
  const text = (
    x,
    y,
    s,
    color = ink,
    size = 16,
    weight = 500,
    align = "start",
    width = 293
  ) => (
    <text
      x={x}
      y={y}
      dominantBaseline="central"
      fill={color}
      fontSize={fit(s, width, size)}
      textAnchor={align}
      fontWeight={weight}
    >
      {s}
    </text>
  );
  const pathColor = (id) => (path.has(id) ? blue : green);
  function edgeLine({ a, z, label }, i) {
    const from = kind === "union" ? z : a,
      to = kind === "union" ? a : z;
    const p = at[from],
      q = at[to];
    if (!p || !q) return null;
    const dx = q.x - p.x,
      dy = q.y - p.y,
      dist = Math.hypot(dx, dy) || 1,
      vx = dx / dist,
      vy = dy / dist;
    const on =
      focus === to || target === to || (path.has(from) && path.has(to));
    const c = on ? blue : dark ? "#7393bf" : "#809bbc";
    const x = p.x + r * vx,
      y = p.y + r * vy,
      u = q.x - (r + 3) * vx,
      v = q.y - (r + 3) * vy;
    const arrow = kind === "union" || kind === "forest";
    return (
      <g key={a + "-" + z + "-" + i} pointerEvents="none">
        <path
          d={
            "M" +
            x +
            " " +
            y +
            " Q" +
            ((x + u) / 2 - 2) +
            " " +
            ((y + v) / 2 + 1) +
            " " +
            u +
            " " +
            v
          }
          fill="none"
          stroke={c}
          strokeWidth={on ? 3 : 2.35}
          strokeLinecap="round"
        />
        {arrow && (
          <path
            d={
              "M" +
              (u - 9 * vx - 4 * vy) +
              " " +
              (v - 9 * vy + 4 * vx) +
              " L" +
              u +
              " " +
              v +
              " L" +
              (u - 9 * vx + 4 * vy) +
              " " +
              (v - 9 * vy - 4 * vx)
            }
            stroke={c}
            strokeLinecap="round"
            strokeWidth="2"
            fill="none"
          />
        )}
        {depth > 0 &&
          binary &&
          r >= 17 &&
          dist > 62 &&
          kind !== "heap" &&
          kind !== "thread" &&
          text(
            (x + u) / 2 + (dx < 0 ? -12 : 12),
            (y + v) / 2 - 4,
            kind === "huffman" ? (label === "L" ? "0" : "1") : label,
            kind === "huffman" ? purple : sub,
            13,
            700,
            "middle"
          )}
      </g>
    );
  }
  function info() {
    const headline = inspect ? "结点 " + inspect.data : op;
    const open =
      kind === "forest"
        ? forest
          ? "长子与兄弟 · 森林视图"
          : "左孩子 · 右兄弟"
        : kind === "avl"
        ? "BF = 左高 − 右高"
        : kind === "union"
        ? "箭头指向父结点"
        : kind === "heap"
        ? "根下标为 0"
        : t.rule ||
          "共 " + count + " 个结点　·　" + (count ? maxDepth + 1 : 0) + " 层";
    let rows = [];
    if (inspect) {
      const i = inspect.index,
        deg = children.get(target).length;
      rows = [
        [A ? "数组地址" : "模拟地址", addr(target)],
        [
          "层次 · 度",
          String(levels[target] + 1) + " 层　·　" + deg + " 个孩子",
        ],
      ];
      if (A) rows.push(["数组元素", "A[" + i + "] = " + A[i]]);
      else if (forest)
        rows.push([
          "孩子序列",
          children.get(target).map(data).join(" → ") || "无",
        ]);
      else
        rows.push([
          "左" +
            (inspect.ltag ? "线索" : "孩子") +
            " / 右" +
            (inspect.rtag ? "线索" : "孩子"),
          (inspect.left ? data(inspect.left) : "NULL") +
            "　/　" +
            (inspect.right ? data(inspect.right) : "NULL"),
        ]);
    } else if (kind === "heap")
      rows = [
        ["有效堆大小", t.n + " / " + t.limit],
        ["当前堆顶", count ? A[0] : "空堆"],
        ["当前数组位置", frame.access ? "A[" + frame.access.key + "]" : "—"],
      ];
    else if (kind === "union")
      rows = [
        ["集合个数", A.filter((n) => n < 0).length],
        [
          "根与集合大小",
          roots
            .map((id) => data(id) + " (" + -A[by.get(id).index] + ")")
            .join("  "),
        ],
        ["查找位置", active?.data ?? "—"],
      ];
    else if (kind === "huffman")
      rows = [
        ["当前根权值", roots.map(data).join(" · ") || "等待建树"],
        ["累计 WPL", t.wpl ?? 0],
        [
          "叶子编码",
          op === "前缀编码" ? "左边取 0，右边取 1" : "每次合并两个最小权值",
        ],
      ];
    else if (kind === "avl")
      rows = [
        ["当前根", data(frame.root)],
        ["根的平衡因子", balance[frame.root] ?? "—"],
        ["中序检验", frame.output.join(" → ").trim() || "旋转后进行"],
      ];
    else if (kind === "thread")
      rows = [
        ["线索指针数", threads.length],
        ["当前结点", active?.data ?? "—"],
        t.walk
          ? ["访问序列", frame.output.join(" → ").trim() || "等待访问"]
          : [
              "左侧 / 右侧",
              active
                ? [
                    active.ltag
                      ? "前驱 " + (active.left ? data(active.left) : "NULL")
                      : active.left
                      ? "左孩子"
                      : "空",
                    active.rtag
                      ? "后继 " + (active.right ? data(active.right) : "NULL")
                      : active.right
                      ? "右孩子"
                      : "空",
                  ].join(" / ")
                : "点选结点查看指针",
            ],
      ];
    else if (t.walk || kind === "stackTree" || kind === "queueTree")
      rows = [
        ["当前结点", active?.data ?? (t.isLast ? "完成" : "—")],
        [
          t.auxLabel,
          t.aux
            .filter((id) => by.has(id))
            .map(data)
            .join(" → ") || "空",
        ],
        [
          op === "访问叶子" ? "已访问的叶子" : "访问序列",
          frame.output.join(" → ").trim() || "等待访问",
        ],
      ];
    else
      rows = [
        ["当前结点", active?.data ?? "—"],
        [
          kind === "forest" ? "根结点" : "叶子结点",
          (kind === "forest"
            ? roots.map(data)
            : leaves.map((o) => o.data)
          ).join(" · ") || "无",
        ],
        [
          frame.output.length ? "输出" : "递归路径",
          frame.output.join(" ").trim() || t.path.map(data).join(" → ") || "—",
        ],
      ];
    return (
      <g>
        <path stroke={border} strokeWidth="1.8" d="M565 76v216" />
        {text(599, 90, headline, green, 22, 700)}
        {text(600, 122, inspect ? "点击空白处返回演示" : open, sub, 15)}
        {rows.map(([label, z], i) => {
          const y = 161 + i * 54,
            v = String(z);
          const parts = v.includes("→")
            ? v.split("→").map((a) => a.trim())
            : [];
          return (
            <g key={label}>
              {text(600, y, label, sub, 14)}
              {parts.length > 8 ? (
                <>
                  {text(
                    600,
                    y + 17,
                    parts.slice(0, 8).join(" → "),
                    blue,
                    14,
                    600
                  )}
                  {text(600, y + 34, parts.slice(8).join(" → "), blue, 14, 600)}
                </>
              ) : (
                text(600, y + 24, v, i === 2 ? blue : ink, 18, 600)
              )}
            </g>
          );
        })}
      </g>
    );
  }
  return (
    <g
      className="treeScene"
      fontFamily="Consolas,Microsoft YaHei, sans-serif"
      fill={ink}
    >
      {links.map(edgeLine)}
      {threads.map(({ a, z, left }, i) => {
        const p = at[a],
          q = at[z],
          sign = left ? -1 : 1;
        return (
          <path
            key={i}
            fill="none"
            stroke={purple}
            strokeWidth="2"
            strokeDasharray="4 5"
            markerEnd="url(#treeThread)"
            d={
              "M" +
              (p.x + sign * r) +
              " " +
              p.y +
              " Q" +
              (q.x + sign * (r + 40)) +
              " " +
              (p.y + 24) +
              " " +
              (q.x + sign * (r + 4)) +
              " " +
              q.y
            }
          />
        );
      })}
      <defs>
        <marker
          id="treeThread"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path fill={purple} d="M1 1L9 5 1 9Z" />
        </marker>
      </defs>
      {!count &&
        text(
          264,
          176,
          kind === "huffman"
            ? "准备合并叶子权值"
            : kind === "heap"
            ? "空堆"
            : "空树　T = NULL",
          sub,
          19,
          500,
          "middle"
        )}
      {all.map((o) => {
        const p = at[o.id],
          v = o.data ?? "?",
          hot = focus === o.id,
          chosen = selected.includes(o.id),
          done = visited.has(o.id);
        const c = chosen ? blue : hot ? orange : done ? green : pathColor(o.id);
        const bg = chosen
          ? sky
          : hot
          ? sand
          : done
          ? green
          : path.has(o.id)
          ? sky
          : mint;
        const label =
          kind === "avl"
            ? "BF " + balance[o.id]
            : kind === "huffman" &&
              op === "前缀编码" &&
              !children.get(o.id).length
            ? codes[o.id]
            : A
            ? kind === "heap"
              ? "[" + o.index + "]"
              : A[o.index] < 0
              ? "大小 " + -A[o.index]
              : ""
            : depth === 2
            ? addr(o.id)
            : "";
        return (
          <g
            key={o.id}
            className="dsNode treeNode"
            data-id={o.id}
            data-value={v}
            style={{
              transform: "translate(" + p.x + "px," + p.y + "px)",
              transition: drag ? "none" : "transform .34s ease",
            }}
            onPointerDown={(e) => move(e, o.id)}
            onDoubleClick={(e) => !A && down?.(e, o.id, "edit")}
          >
            <title>
              {v + " · 第 " + (levels[o.id] + 1) + " 层 · " + addr(o.id)}
            </title>
            {(chosen || hot) && (
              <circle
                r={r + 6}
                stroke={c}
                fill="none"
                strokeDasharray="5 4"
                strokeWidth="1.7"
              />
            )}
            <circle cy="3" r={r} fill={c} opacity=".13" />
            <ellipse
              rx={r}
              ry={r - 0.5}
              stroke={c}
              strokeWidth="2.5"
              fill={bg}
            />
            <ellipse
              rx={r + 1}
              ry={r - 1}
              stroke={c}
              strokeWidth="1.1"
              transform="rotate(-32)"
              opacity=".45"
              fill="none"
            />
            {text(
              0,
              0,
              v,
              done && !hot && !chosen ? paper : c,
              Math.min(r * 0.93, 22),
              700,
              "middle",
              r * 1.68
            )}
            {label &&
              r >= 12 &&
              text(
                0,
                r + 12,
                label,
                kind === "avl" && Math.abs(balance[o.id]) > 1
                  ? orange
                  : kind === "huffman"
                  ? purple
                  : sub,
                13,
                600,
                "middle",
                Math.min(67, r * 3)
              )}
            {done && r >= 16 && (
              <g transform={"translate(" + r * 0.88 + " " + -r * 0.83 + ")"}>
                <circle r="9.5" fill={paper} stroke={green} strokeWidth="1.5" />
                {text(
                  0,
                  0,
                  t.visited.indexOf(o.id) + 1,
                  green,
                  11,
                  700,
                  "middle"
                )}
              </g>
            )}
          </g>
        );
      })}
      {slots && (
        <g>
          {slots.map((v, i) => {
            const id = t.address + 4 * i,
              w = Math.min(56, 523 / slots.length),
              used = i < t.n,
              c =
                focus === id
                  ? orange
                  : selected.includes(id)
                  ? blue
                  : used
                  ? green
                  : sub;
            return (
              <g
                key={i}
                className="treeSlot"
                onPointerDown={(e) => move(e, id)}
                transform={
                  "translate(" +
                  (272 + (i - (slots.length - 1) / 2) * w) +
                  " 280)"
                }
                style={{ cursor: "pointer" }}
              >
                <rect
                  x={-w / 2 + 2}
                  y="-14"
                  width={w - 4}
                  height="28"
                  fill={focus === id ? sand : used ? mint : sky}
                  stroke={c}
                  rx="6"
                  strokeWidth="1.5"
                />
                {text(0, 0, v ?? "·", c, 16, 700, "middle", w - 6)}
                {text(0, 25, i, sub, 12, 400, "middle")}
              </g>
            );
          })}
        </g>
      )}
      {info()}
    </g>
  );
}
export function TreeActions({
  session,
  frame,
  board,
  setBoard,
  selected,
  edit,
  notify,
}) {
  const kind = treeType(session.op),
    id = selected[0];
  if (kind === "forest")
    return (
      <button
        className="treeAction"
        onClick={() =>
          setBoard({ ...board, binary: !board.binary, positions: {} })
        }
      >
        {board.binary ? "切换到森林" : "切换到二叉表示"}
      </button>
    );
  if (kind === "avl")
    return <span className="arrayRead">BF = 左高 − 右高</span>;
  if (kind === "huffman" || treeArray(kind) || session.op === "逐步建树")
    return (
      <span className="arrayRead">
        {treeArray(kind) ? "点选数组与树形结点" : "点击结点查看详情"}
      </span>
    );
  function add(action) {
    if (!id && action !== "root") return notify("先选中一个父结点");
    const v = prompt("输入新结点的整数值", "5");
    if (v == null) return;
    if (!/^-?\d{1,4}$/.test(v.trim()))
      return notify("请输入 −9999 到 9999 的整数");
    edit(action, id, +v);
  }
  return (
    <div className="repeatOp">
      {!frame.root ? (
        <button onClick={() => add("root")}>添加根</button>
      ) : (
        <>
          <button onClick={() => add("left")}>＋左孩子</button>
          <button onClick={() => add("right")}>＋右孩子</button>
          <button disabled={!id} onClick={() => edit("cut", id)}>
            移除子树
          </button>
        </>
      )}
    </div>
  );
}
export function TreeMemory({ frame, row }) {
  const t = frame.tree,
    vars = frame.stack[0]?.vars || {};
  const aux = vars.Q?.array ? vars.Q : vars.S?.array ? vars.S : null;
  return (
    <>
      <small>
        {t.A
          ? "连续存储 · int 4 B"
          : "模拟堆 · Node 32 B" + (t.kind === "thread" ? " · * 表示线索" : "")}
      </small>
      <table>
        <thead>
          <tr>
            <th>地址</th>
            {t.A ? (
              <>
                <th>下标</th>
                <th>值</th>
              </>
            ) : (
              <>
                <th>data</th>
                <th>left</th>
                <th>right</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {t.A
            ? t.A.slice(0, t.limit).map((v, i) =>
                row(t.address + i * 4, i, [
                  addr(t.address + i * 4),
                  i,
                  v ?? "?",
                ])
              )
            : frame.nodes.map((n) =>
                row(n.id, n.id, [
                  addr(n.id),
                  n.dead ? "释放" : n.data ?? "?",
                  n.dead ? "—" : addr(n.left) + (n.ltag ? "*" : ""),
                  n.dead ? "—" : addr(n.right) + (n.rtag ? "*" : ""),
                ])
              )}
        </tbody>
      </table>
      {aux && (
        <>
          <small>{vars.Q ? "Q" : "S"} · 指针数组</small>
          <table>
            <tbody>
              {aux.val.map(
                (v, i) =>
                  v != null &&
                  row(v, i, [addr(aux.address + 8 * i), "[" + i + "]", addr(v)])
              )}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}
export function TreeInputs({ s, params, change, prepare }) {
  const kind = treeType(s.op),
    lock = kind === "avl",
    heap = kind === "heap",
    union = kind === "union",
    both = union && ["按大小合并", "判断连通"].includes(s.op);
  const key =
    (kind === "bst" && s.op.endsWith("键值")) || s.op === "堆插入" || union;
  return (
    <>
      <label>
        {lock
          ? "样例"
          : kind === "huffman"
          ? "权值"
          : heap
          ? "数组"
          : union
          ? "双亲"
          : "层序"}
        <input
          className="treeInput"
          aria-label="树数据"
          readOnly={lock}
          title={lock ? "固定旋转样例" : "逗号分隔，二叉树用 # 表示空孩子"}
          value={params.input}
          onChange={(e) => change("input", e)}
          onKeyDown={(e) => {
            if (e.key === "Enter") prepare();
          }}
          placeholder="空树"
        />
      </label>
      {key && (
        <label>
          {union ? "元素" : "键值"}
          <input
            type="number"
            aria-label="目标值"
            value={params.x}
            onChange={(e) => change("x", e)}
          />
        </label>
      )}
      {both && (
        <label>
          元素 B
          <input
            type="number"
            aria-label="第二个元素"
            value={params.pos}
            onChange={(e) => change("pos", e)}
          />
        </label>
      )}
      <button className="reuse" onClick={() => prepare(treeDefaults(s.op))}>
        恢复样例
      </button>
    </>
  );
}
