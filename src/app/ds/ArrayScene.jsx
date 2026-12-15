import { indices, isStack } from "./flowTrace";
import { addr } from "./machine";
const point = (i, n) => ({
  x: 225 + 137 * Math.sin((i * 2 * Math.PI) / n),
  y: 182 - 106 * Math.cos((i * 2 * Math.PI) / n),
});
export function flowLayout(flow) {
  const { cap, address, kind } = flow,
    at = {},
    stack = isStack(flow),
    h = Math.min(35, 198 / cap),
    w = Math.min(106, 685 / cap);
  for (let i = 0; i < cap; i++) {
    at[address + i * 4] =
      kind === "ring"
        ? point(i, cap)
        : stack
        ? { x: 230, y: 284 - h * (i + 0.5) }
        : { x: 430 + (i - (cap - 1) / 2) * w, y: 176 };
  }
  return { at, all: [], main: [], width: 880, height: 362, h, w };
}
function pointer(x, y, txt, color, right = false) {
  const d = right ? 1 : -1;
  return (
    <g
      style={{
        transform: "translate(" + x + "px," + y + "px)",
        transition: "transform .4s ease",
      }}
      fill={color}
    >
      <text
        x={d * 36}
        y="6"
        textAnchor={right ? "start" : "end"}
        fontSize="18"
        fontWeight="bold"
      >
        {txt}
      </text>
      <path
        d={"M " + d * 28 + " 0 L0 0 l" + d * 7 + " -5 M0 0 l" + d * 7 + " 5"}
        stroke={color}
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </g>
  );
}
export default function ArrayScene({
  frame,
  depth,
  dark,
  selected,
  down,
  tool,
}) {
  const f = frame.flow,
    { at, h, w } = flowLayout(f),
    { cap, cells, top, front, rear, kind, address } = f;
  const ring = kind === "ring",
    stack = isStack(f),
    order = indices(f),
    out = frame.output.join("").trim();
  const colors = dark
    ? [
        "#a391ff",
        "#312951",
        "#72c1ff",
        "#183861",
        "#66dfbf",
        "#a3b8d2",
        "#dae8ff",
        "#1a293c",
        "#fbb04c",
        "#593c22",
      ]
    : [
        "#7751da",
        "#ede6ff",
        "#2162d5",
        "#e4edff",
        "#078567",
        "#7385a3",
        "#233858",
        "#fff",
        "#c56b0b",
        "#fff0cf",
      ];
  const [purple, violet, blue, sky, teal, muted, ink, paper, orange, sand] =
    colors;
  if (kind === "compare")
    return (
      <g fontFamily="Consolas,Microsoft YaHei" textAnchor="middle">
        {[0, 1].map((r) => {
          const accent = r ? blue : purple,
            light = r ? sky : violet,
            lineOut = frame.output
              .filter((_, i) => i % 2 === r)
              .map((x) => x.trim())
              .join(" → ");
          const span = Math.min(75, 440 / cap);
          const pos = (i) => 455 + (i - (cap - 1) / 2) * span;
          return (
            <g key={r} transform={"translate(0 " + (r ? 244 : 117) + ")"}>
              <text
                x="113"
                y="-6"
                fill={accent}
                fontWeight="bold"
                fontSize="22"
              >
                {r ? "队列  FIFO" : "栈  LIFO"}
              </text>
              <text x="113" y="21" fontSize="16" fill={muted}>
                {r ? "从队首取出" : "从栈顶取出"}
              </text>
              {cells.map((val, i) => {
                const id = address + i * 4,
                  used = r ? i >= front && i < rear : i < top;
                const hit =
                  frame.access?.key === i && frame.output.length % 2 !== r;
                const c = hit
                  ? orange
                  : selected.includes(id)
                  ? teal
                  : used
                  ? accent
                  : muted;
                return (
                  <g
                    key={i}
                    className="slot"
                    onPointerDown={(e) => {
                      if (tool === "move" && down) down(e, id, "cell");
                    }}
                    transform={"translate(" + pos(i) + " 0)"}
                    style={{ cursor: "pointer" }}
                  >
                    <rect
                      x={-span * 0.45}
                      y="-26"
                      rx="8"
                      width={span * 0.9}
                      height="52"
                      stroke={c}
                      fill={hit ? sand : used ? light : paper}
                      strokeWidth="2.3"
                      strokeDasharray={used || hit ? "none" : "5 4"}
                    />
                    <text
                      fill={c}
                      fontWeight="bold"
                      y="7"
                      fontSize={String(val).length > 4 ? 15 : 21}
                    >
                      {used || hit || depth === 2 ? val : "·"}
                    </text>
                  </g>
                );
              })}
              <g
                style={{
                  transform:
                    "translate(" + pos(r ? front : top - 1) + "px,0px)",
                  transition: "transform .36s ease",
                }}
                fill={accent}
              >
                {(r ? front < rear : top > 0) && (
                  <path
                    d="M0 -50v16l-6 -7m6 7l6 -7"
                    stroke={accent}
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}
              </g>
              <text
                x="455"
                y="55"
                fill={accent}
                fontSize={Math.min(18, 680 / Math.max(1, lineOut.length))}
              >
                {lineOut || "等待取出"}
              </text>
              <text x="780" y="5" fill={ink} fontSize="17">
                {r ? "front = " + front : "top = " + top}
              </text>
            </g>
          );
        })}
      </g>
    );
  const tone = stack ? purple : blue;
  const active = order.map((i) => cells[i] ?? "?");
  const cellW = stack ? 142 : ring ? 72 : w - 10,
    cellH = stack ? h - 3 : ring ? 43 : 62;
  const limit = ring ? cap - 1 : cap;
  const filled = active.length === limit;
  const bad = f.invalid;
  const code = stack
    ? "top = " + top
    : ring
    ? "(rear − front + " + cap + ") % " + cap
    : "rear − front";
  const line = (x1, y1, x2, y2, c) => (
    <path
      d={"M" + x1 + " " + y1 + " L" + x2 + " " + y2}
      stroke={c}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
  );
  const message = bad
    ? "游标越界"
    : !active.length
    ? stack
      ? "空栈"
      : "空队列"
    : filled
    ? stack
      ? "栈满"
      : "队满"
    : !ring && !stack && rear === cap
    ? "假溢出"
    : stack
    ? "后进先出"
    : "先进先出";
  const ringTip = (idx, text, c, isRear) => {
    const p = point(idx, cap),
      right = p.x > 225 || (Math.abs(p.x - 225) < 1 && isRear);
    return pointer(
      p.x + (right ? 41 : -41),
      p.y + (front === rear ? (isRear ? 9 : -9) : 0),
      text,
      c,
      right
    );
  };
  function queueTip(i, label, color, below) {
    const x = 430 + (i - (cap - 1) / 2) * w;
    return (
      <g
        style={{
          transform: "translate(" + x + "px,176px)",
          transition: "transform .42s ease",
        }}
        fill={color}
      >
        <text y={below ? 101 : -73} fontSize="18" fontWeight="bold">
          {label}
        </text>
        <path
          d={below ? "M0 83v-19l-5 6m5 -6l5 6" : "M0 -63v24l-5 -6m5 6l5 -6"}
          stroke={color}
          strokeWidth="2.7"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  }
  return (
    <g
      fontFamily="Consolas,Microsoft YaHei,sans-serif"
      textAnchor="middle"
      fill={ink}
      fontSize="17"
    >
      {stack && (
        <path
          d={
            "M150 " +
            (281 - h * cap) +
            "L149 282q0 9 9 9h146q8 0 8 -8L311 " +
            (281 - h * cap)
          }
          stroke={purple}
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {ring && (
        <>
          <ellipse
            cx="225"
            cy="182"
            rx="137"
            ry="106"
            stroke={blue}
            strokeDasharray="6 6"
            fill="none"
            strokeWidth="2"
            opacity=".7"
          />
          {cells.map((_, i) => {
            const a = ((i + 0.5) * 360) / cap;
            return (
              <g
                key={i}
                transform={
                  "translate(225,182) scale(1 .774) rotate(" +
                  a +
                  ") translate(0,-137)"
                }
              >
                <path
                  d="M-7 -7 L2 0 -7 7"
                  stroke={blue}
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            );
          })}
          <text x="225" y="174" fontSize="16" fill={muted}>
            队列长度
          </text>
          <text x="225" y="207" fontSize="29" fontWeight="bold" fill={tone}>
            {active.length} / {limit}
          </text>
        </>
      )}
      {!stack && !ring && (
        <g>
          {queueTip(front, "front = " + front, teal, false)}
          {queueTip(rear, "rear = " + rear, blue, true)}
        </g>
      )}
      {cells.map((v, i) => {
        const id = address + i * 4,
          { x, y } = at[id];
        const inUse = order.includes(i),
          hit = frame.access?.name === "A" && frame.access.key === i,
          chosen = selected.includes(id),
          c = hit ? orange : chosen ? blue : inUse ? tone : muted;
        const visible = inUse || hit || chosen || depth === 2;
        return (
          <g
            key={i}
            transform={"translate(" + x + " " + y + ")"}
            style={{ cursor: tool === "move" ? "pointer" : "inherit" }}
            className="slot"
            data-index={i}
            onPointerDown={(e) => {
              if (tool === "move" && down) down(e, id, "cell");
            }}
          >
            <title>
              {"A[" +
                i +
                "] = " +
                (v ?? "?") +
                " · " +
                addr(id) +
                (inUse ? " · 有效" : " · 空闲")}
            </title>
            {(chosen || hit) && (
              <rect
                x={-cellW / 2 - 4}
                y={-cellH / 2 - 4}
                rx="10"
                width={cellW + 8}
                height={cellH + 8}
                fill="none"
                stroke={c}
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            )}
            <rect
              x={-cellW / 2}
              y={-cellH / 2}
              rx={stack ? 5 : 9}
              width={cellW}
              height={cellH}
              strokeWidth={inUse || hit ? 2.4 : 1.7}
              strokeDasharray={inUse || hit ? "none" : "5 4"}
              stroke={c}
              fill={hit ? sand : inUse ? (stack ? violet : sky) : paper}
            />
            <text
              x={stack ? -49 : ring ? -23 : 0}
              y={stack ? 1 : ring ? 1 : 50}
              dominantBaseline="central"
              fill={muted}
              fontSize={stack ? Math.min(14, h * 0.56) : 14}
            >
              {stack
                ? "[" + i + "]"
                : ring
                ? i
                : depth === 2
                ? addr(id)
                : "[" + i + "]"}
            </text>
            <text
              key={String(v) + "-" + hit}
              className={hit ? "slotChange" : ""}
              x={ring ? 8 : 0}
              y="1"
              dominantBaseline="central"
              fill={c}
              fontSize={Math.min(
                String(v).length > 4 ? 14 : 21,
                stack ? h * 0.65 : 25,
                ring ? 64 / (String(v).length || 1) : 25
              )}
              fontWeight="bold"
              opacity={inUse || hit ? 1 : 0.65}
            >
              {visible ? v ?? "?" : "·"}
            </text>
          </g>
        );
      })}
      {stack &&
        pointer(
          146,
          284 - h * (Math.max(-1, Math.min(cap, top)) + 0.5),
          "top = " + top,
          purple
        )}
      {ring && (
        <>
          {ringTip(front, "front", teal, false)}
          {ringTip(rear, "rear", blue, true)}
        </>
      )}
      {stack || ring ? (
        <g transform="translate(505 0)" textAnchor="start">
          {line(-26, 80, -26, 285, muted)}
          <text y="96" fill={tone} fontSize="22" fontWeight="bold">
            {kind === "convert" ? "余数栈" : ring ? "循环队列" : "顺序栈"}
          </text>
          <text
            x="296"
            y="95"
            textAnchor="end"
            fontSize="17"
            fill={bad || filled ? orange : teal}
          >
            {message}
          </text>
          <text y="137" fill={ink} fontSize="18">
            {ring
              ? "front = " + front + "    rear = " + rear
              : code + "    容量 " + cap}
          </text>
          <text y="169" fill={muted} fontSize="16">
            {ring
              ? code + " = " + active.length
              : top > 0
              ? "栈顶  A[" + (top - 1) + "] = " + (cells[top - 1] ?? "?")
              : "暂无栈顶元素"}
          </text>
          <text y="211" fontSize="15" fill={muted}>
            {stack ? "栈底 → 栈顶" : "队首 → 队尾"}
          </text>
          <text
            y="240"
            fontSize={Math.min(
              21,
              490 / Math.max(1, active.join(" → ").length)
            )}
            fontWeight="bold"
            fill={tone}
          >
            {active.join(" → ") || "∅"}
          </text>
          <text y="280" fill={ink} fontSize="16">
            {out
              ? "输出  " + out.slice(-29)
              : !f.ready
              ? "初始布局预览"
              : frame.access?.name === "A"
              ? "A[" +
                frame.access.key +
                "]  ·  " +
                addr(address + frame.access.key * 4)
              : depth === 2
              ? "浅色数字为未清除的旧值"
              : "选择格子查看内存地址"}
          </text>
        </g>
      ) : (
        <g>
          <text x="430" y="76" fill={tone} fontSize="20" fontWeight="bold">
            顺序队列　·　{message}
          </text>
          <text x="430" y="309" fontSize="17" fill={ink}>
            {out
              ? "输出　" + out.slice(-40)
              : "队长  =  " + code + "  =  " + active.length}
          </text>
        </g>
      )}
    </g>
  );
}
