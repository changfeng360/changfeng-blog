import { useState, useEffect } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
export const catalog = [
  [
    "单链表",
    "指针、结点与链式存储",
    "线性表",
    "#226bf5",
    "#dbeafe",
    ["单链表", "顺序表", "双链表", "循环链表"],
    "数据元素的顺序由 next 决定。移动一个结点的位置，并不会改变它的直接后继。",
  ],
  [
    "栈与队列",
    "后进先出与先进先出",
    "线性表",
    "#8652e8",
    "#ebdfff",
    ["顺序栈与链栈", "队列", "循环队列", "递归与调用栈"],
    "栈只在栈顶增删。队列从队尾加入，从队头取出。观察同一串数据经过两种结构后的离开顺序。",
  ],
  [
    "树与二叉树",
    "层次关系与树的遍历",
    "非线性结构",
    "#089578",
    "#ccf5e8",
    ["二叉树遍历", "线索二叉树", "哈夫曼树", "堆与并查集"],
    "从根结点向下，每个子树又是一棵树。先序遍历的规则是先访问根，再访问左子树、右子树。",
  ],
  [
    "图",
    "顶点、边与路径搜索",
    "非线性结构",
    "#e58120",
    "#ffe8c7",
    ["DFS 与 BFS", "最短路径", "最小生成树", "拓扑排序与关键路径"],
    "边表示顶点间的联系。广度优先搜索借助队列，从起点逐层访问尚未到达的邻居。",
  ],
  [
    "串与模式匹配",
    "字符序列与 KMP 算法",
    "线性表",
    "#d55887",
    "#ffe0ea",
    ["串的存储", "朴素模式匹配", "KMP 与 next 数组"],
    "在主串中寻找连续匹配的子串。KMP 利用已匹配部分的前后缀信息，避免主串指针回退。",
  ],
  [
    "数组与广义表",
    "多维索引与压缩存储",
    "线性表",
    "#008cb8",
    "#d4f3fc",
    ["多维数组", "特殊矩阵", "稀疏矩阵", "广义表"],
    "按行存储时，二维下标 (i,j) 对应的零基偏移量为 i × 列数 + j。",
  ],
  [
    "查找与哈希",
    "索引、平衡树与散列",
    "算法",
    "#5854ca",
    "#e2e3ff",
    [
      "顺序与折半查找",
      "二叉搜索树与 AVL 树",
      "红黑树、B 树与 B+ 树",
      "哈希表与冲突处理",
    ],
    "有序数组可通过折半查找排除一半区间。哈希查找会先计算桶号，冲突时再检查候选项。",
  ],
  [
    "排序",
    "比较、交换与分治",
    "算法",
    "#dd6654",
    "#ffdfd8",
    [
      "插入与希尔排序",
      "冒泡与快速排序",
      "选择与堆排序",
      "归并、基数与外部排序",
    ],
    "插入排序逐次扩大有序前缀。把当前元素放进正确的位置时，需要将比它大的前驱依次右移。",
  ],
];
export function Logo() {
  return (
    <svg
      viewBox="0 0 36 36"
      width="35"
      height="35"
      fill="none"
      stroke="white"
      strokeWidth="2.2"
    >
      <rect width="36" height="36" rx="10" stroke="none" fill="#1969f6" />
      <path d="M18 10v6m-9 8v-6q0-1 1-1h16q1 0 1 1v6M18 17v7" />
      {[
        [18, 10],
        [9, 25],
        [18, 25],
        [27, 25],
      ].map(([x, y]) => (
        <rect
          key={x + y}
          x={x - 3.2}
          y={y - 3.2}
          width="6.4"
          height="6.4"
          rx="1.9"
          fill="white"
          stroke="none"
        />
      ))}
    </svg>
  );
}
const pen = { strokeLinecap: "round", strokeLinejoin: "round", fill: "none" };
function SketchCircle({ x, y, r, fill, stroke, number, active = false }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <g className="sketchNode">
        <circle cx="2" cy="3" r={r} fill={stroke} opacity=".09" stroke="none" />
        <ellipse
          cx="-1"
          cy="1"
          rx={r - 1}
          ry={r}
          fill={active ? stroke : fill}
          stroke="none"
        />
        <path
          d={
            "M 1 " +
            -r +
            " C " +
            [
              r * 1.4,
              -r * 1.04,
              r * 1.28,
              r * 0.96,
              1,
              r,
              r * -1.34,
              r * 1.08,
              -r * 1.36,
              -r * 0.95,
              2,
              -r,
            ].join(" ")
          }
          stroke={stroke}
          fill="none"
          strokeWidth="2.7"
        />
        <ellipse
          rx={r + 1}
          ry={r - 1.5}
          transform="rotate(-28)"
          fill="none"
          stroke={stroke}
          strokeWidth="1.2"
          opacity=".66"
        />
        <text
          y="1"
          textAnchor="middle"
          dominantBaseline="central"
          stroke="none"
          fill={active ? "white" : stroke}
          fontWeight="bold"
          fontSize={r * 1.05}
        >
          {number}
        </text>
      </g>
    </g>
  );
}
const points = [
  [285, 52, 8],
  [167, 142, 3],
  [407, 142, 10],
  [92, 236, 1],
  [232, 236, 6],
  [482, 236, 14],
];
const edges = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
];
const order = [0, 1, 3, 4, 2, 5];
export function HeroTree() {
  const [idx, select] = useState(-1),
    [auto, set] = useState(true);
  useEffect(() => {
    if (auto) {
      const id = setInterval(() => select((i) => (i + 1) % 6), 2100);
      return () => clearInterval(id);
    }
  }, [auto]);
  return (
    <div className="heroTree">
      <svg
        className="hand"
        viewBox="0 0 580 304"
        aria-label="二叉搜索树，点击结点可暂停先序演示"
      >
        <g {...pen} strokeWidth="2.7" stroke="var(--edge)">
          {edges.map(([a, b]) => {
            let [x, y] = points[a],
              [u, v] = points[b];
            return (
              <path
                key={b}
                d={
                  "M" +
                  x +
                  " " +
                  y +
                  " Q" +
                  ((u + x) / 2 + (a ? 2 : -3)) +
                  " " +
                  ((v + y) / 2 - 3) +
                  " " +
                  u +
                  " " +
                  v
                }
              />
            );
          })}
        </g>
        {points.map(([x, y, v], i) => (
          <g
            key={i}
            tabIndex="0"
            role="button"
            aria-label={"结点 " + v}
            className="clickNode"
            onClick={() => {
              select(order.indexOf(i));
              set(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                select(order.indexOf(i));
                set(false);
              }
            }}
          >
            <SketchCircle
              x={x}
              y={y}
              r={i === 0 ? 32 : 28}
              number={v}
              fill={
                i === 0
                  ? "#cfe2ff"
                  : i < 3
                  ? "#e0eaff"
                  : i === 4
                  ? "#ffe8b4"
                  : "#d8f6ec"
              }
              stroke={i === 4 ? "#ce7219" : i >= 3 ? "#008769" : "#145cda"}
              active={order[idx] === i}
            />
          </g>
        ))}
        <g {...pen} stroke="#4376db" strokeWidth="2.2">
          <path d="M362 31 Q342 24 324 42 l3 -11 M324 42 l12 -1" />
          <path d="M241 15l-8 -10m2 21l-14 -4M58 217l-14 -8m18 21l-19 1" />
          <path
            d="M131 126 Q112 98 85 126 T39 124"
            strokeDasharray="4 6"
            opacity=".55"
          />
        </g>
        <g fontSize="22" fill="#3064c7">
          <text x="370" y="38" transform="rotate(-6 370 38)">
            root
          </text>
          <text x="148" y="69" transform="rotate(-9 148 69)">
            left
          </text>
          <text x="401" y="84" transform="rotate(7 401 84)">
            right
          </text>
        </g>
        <g {...pen} stroke="#e59926" strokeWidth="2.4">
          <path d="M96 38 q0 13 12 15q-12 1 -14 14q0 -14 -12 -15q13 0 14 -14 M508 98q2 13 14 14q-13 2 -15 15q-1 -13 -13 -14q13 -2 14 -15" />
          <path d="M318 240 Q298 256 268 245 l9 -5 M268 245l6 10" />
        </g>
        <text
          x="325"
          y="243"
          fill="var(--amber)"
          fontSize="21"
          transform="rotate(-5 325 243)"
        >
          leaf
        </text>
        <g {...pen} stroke="#7596d8" strokeWidth="2" strokeDasharray="5 7">
          <path d="M104 280c-94 2 -116 -121 5 -100M502 159q57 8 27 56" />
        </g>
      </svg>
      <button
        className="treePause"
        onClick={() => set(!auto)}
        title={auto ? "暂停先序遍历" : "继续先序遍历"}
      >
        {auto ? <Pause size={14} /> : <Play size={14} />}
      </button>
    </div>
  );
}
export function Doodle({ i, step = -1 }) {
  const [, , , c, b] = catalog[i];
  const box = (x, y, w, h, k, s) => (
    <g key={k} transform={"translate(" + x + " " + y + ")"}>
      <path
        fill={step === k ? c : b}
        stroke={c}
        d={
          "M 3 0 Q " +
          w / 2 +
          " -1 " +
          (w - 3) +
          " 0 q4 0 3 4 l0 " +
          (h - 7) +
          " q0 4 -4 3 l-" +
          (w - 7) +
          " 1 q-4 0 -3 -5 L0 3 Q0 0 3 0Z"
        }
      />
      <text
        x={i === 0 ? w * 0.345 : w / 2}
        y={h / 2}
        stroke="none"
        dominantBaseline="central"
        textAnchor="middle"
        fill={step === k ? "white" : c}
        fontWeight="bold"
        fontSize={i === 0 ? 14 : 16}
      >
        {s}
      </text>
    </g>
  );
  const arrow = (x, y, k) => (
    <path key={k} d={"M" + x + " " + y + "q9 -1 20 0l-6 -5m6 5l-6 5"} />
  );
  const graph = i === 3,
    pts = graph
      ? [
          [56, 31],
          [124, 20],
          [191, 36],
          [76, 89],
          [164, 87],
        ]
      : [
          [117, 19],
          [70, 59],
          [164, 59],
          [36, 98],
          [100, 98],
          [184, 98],
        ];
  return (
    <svg
      className="doodle hand"
      viewBox="0 0 236 120"
      {...pen}
      stroke={c}
      strokeWidth="2.2"
      aria-hidden="true"
    >
      {i === 0 && (
        <g transform="rotate(-4 118 60)">
          {[0, 1, 2].map((n) => (
            <g key={n}>
              {box(12 + n * 77, 40, 57, 40, n, (n + 1) * 10)}
              <path d={"M" + (51 + n * 77) + " 41v38"} />
              <circle fill={c} cx={60 + n * 77} cy="60" r="2" />
              {arrow(60 + n * 77, 60, n)}
            </g>
          ))}
          <path d="M11 35l-6 -7m16 3l-1 -9M235 50l-4 20" />
        </g>
      )}
      {i === 1 && (
        <g transform="rotate(-4 90 60)">
          <path d="M66 24l1 73q0 4 5 4l73 -1q5 0 5 -5V22" />
          {[0, 1, 2].map((k) =>
            box(73, 74 - k * 25, 71, 21, k, [10, 20, 30][k])
          )}
          <path d="M29 16q23 -14 48 2l-10 -1m10 1l-4 -9M136 16Q167 -4 192 23l-11 -3m11 3l-3 -10" />
          <text x="164" y="57" fontSize="16" fill={c} stroke="none">
            top
          </text>
          <path d="M164 62l-10 3" />
        </g>
      )}
      {(i === 2 || graph) && (
        <g>
          {(graph
            ? [
                [0, 1],
                [1, 2],
                [0, 3],
                [3, 4],
                [2, 4],
                [1, 4],
                [1, 3],
              ]
            : edges
          ).map(([a, d]) => (
            <path key={a + "-" + d} d={"M" + pts[a] + " L" + pts[d]} />
          ))}
          {pts.map(([x, y], n) => (
            <SketchCircle
              key={n}
              x={x}
              y={y}
              r={graph ? 17 : 15}
              fill={b}
              stroke={c}
              number={graph ? "ABCDE"[n] : [8, 3, 10, 1, 6, 14][n]}
              active={step === n}
            />
          ))}
        </g>
      )}
      {i === 4 && (
        <g transform="rotate(-4 115 60)">
          {[..."ABABAC"].map((s, k) => box(15 + k * 35, 21, 32, 33, k, s))}
          {[..."ABA"].map((s, k) => box(84 + k * 35, 63, 32, 32, k + 6, s))}
          {arrow(51, 80, 10)}
        </g>
      )}
      {i === 5 && (
        <g transform="rotate(-5 115 60)">
          {Array.from({ length: 12 }, (_, k) =>
            box(
              53 + (k % 4) * 33,
              12 + Math.floor(k / 4) * 33,
              30,
              30,
              k,
              k + 1
            )
          )}
        </g>
      )}
      {i === 6 &&
        [0, 1, 2].map((k) => (
          <g key={k}>
            {box(45, 10 + k * 35, 42, 30, k, k)}
            {arrow(93, 25 + k * 35, 12)}
            {box(121, 10 + k * 35, 55, 30, k + 3, [12, 7, 20][k])}
          </g>
        ))}
      {i === 7 &&
        [40, 62, 31, 78, 55, 90].map((h, k) =>
          box(22 + k * 33, 105 - h, 26, h, k, "")
        )}
    </svg>
  );
}
export function Preview({ i }) {
  const [step, set] = useState(0),
    paths = [
      [],
      [2, 1, 0],
      [0, 1, 3, 4, 2, 5],
      [0, 1, 3, 2, 4],
      [0, 1, 2, 3, 4, 5],
      Array.from({ length: 12 }, (_, k) => k),
      [0, 3, 1, 4, 2, 5],
      [0, 1, 2, 3, 4, 5],
    ];
  const seq = paths[i],
    info = [
      "",
      "弹栈顺序  30 → 20 → 10",
      "先序遍历  8 → 3 → 1 → 6 → 10 → 14",
      "广度优先  A → B → D → C → E",
      "从左到右扫描主串",
      "按行访问 3 × 4 数组",
      "依次查看 0、1、2 号桶",
      "从左到右检查柱高",
    ][i];
  return (
    <div className="preview">
      <Doodle i={i} step={seq[step]} />
      <b>{info}</b>
      <div className="row">
        <button className="icon" title="重新开始" onClick={() => set(0)}>
          <RotateCcw />
        </button>
        <button
          className="secondary"
          onClick={() => set((step + 1) % seq.length)}
        >
          下一步　{step + 1} / {seq.length}
        </button>
      </div>
      <p>{catalog[i][6]}</p>
      <p>后续课程将涵盖 {catalog[i][5].join("、")}。</p>
    </div>
  );
}
