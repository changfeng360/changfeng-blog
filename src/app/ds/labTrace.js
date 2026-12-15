import { labData } from "./labData.js";
import { addr } from "./machine.js";
export const glyph = (v) =>
  Number.isInteger(v) && v >= 0 && v <= 1114111 ? String.fromCodePoint(v) : "?";
export const pretty = (v) => (v === 100000 ? "∞" : v ?? "·");
export function generalText(a) {
  let s = "",
    last = "";
  for (const x of a) {
    const v = glyph(x);
    if (last && last !== "(" && v !== ")") s += ",";
    s += v;
    last = v;
  }
  return s;
}
const yesNo = [
  ["4:1", "图连通", "图不连通"],
  ["9:1", "存在有向环", "没有有向环"],
  ["16:0", "是回文串", "不是回文串"],
  ["28:1", "矩阵对称", "矩阵不对称"],
  ["30:1", "带外元素均为零", "发现带外非零元素"],
  ["43:0", "根为黑色且无连续红结点", "根色或红红约束不满足"],
  ["43:1", "所有路径黑高相同", "路径黑高不同"],
];
function conclusion(d, f, v) {
  const { k, j, op, n } = d;
  const s = f.output.join("").trim(),
    items = s ? s.split(/\s+/) : [],
    a = items.map(Number);
  const bool = yesNo.find((r) => r[0] === k + ":" + j);
  if (bool) return bool[s === "1" ? 1 : 2];
  if ((k === 5 || k === 6) && items.at(-1) === "-1")
    return "图不连通，无法生成覆盖所有顶点的树。";
  if ((k === 9 || k === 10) && items.at(-1) === "-1")
    return "存在有向环，请先解除循环依赖。";
  if (k === 10 && j) return "关键活动　" + (s || "无");
  if (k === 1 && j === 2 && v.offset)
    return (
      "邻接点　" +
      (s || "无边") +
      "　·　各行起点 " +
      v.offset.slice(0, n).join(" ")
    );
  if (k === 13 && !j)
    return "主串" + { "-1": "小于", 0: "等于", 1: "大于" }[s] + "模式串";
  if (k === 14 || k === 15 || (k === 16 && j))
    return "结果串　" + (a.map(glyph).join("") || "空串");
  if (k === 34) return "结果　" + generalText(a);
  if (k === 28 && !j && s === "-1")
    return "矩阵不对称，请先调整镜像位置的数值。";
  if ((k === 31 && !j) || k === 32)
    return (
      "三元组　" +
      (items
        .filter((_, i) => i % 3 === 0)
        .map((_, i) => "(" + a.slice(i * 3, i * 3 + 3).join(",") + ")")
        .join(" ") || "全零矩阵")
    );
  if (k === 59) return "键比较 " + a[0] + " 次，写入原数组 " + a[1] + " 次。";
  if (
    k === 17 ||
    k === 21 ||
    [36, 37, 38, 40, 44, 46].includes(k) ||
    (k === 41 && j) ||
    (k === 47 && !j)
  )
    return s === "-1"
      ? "没有找到匹配项。"
      : (k === 46 ? "命中槽号　" : "命中下标　") + items.join("、");
  if (k === 24 && j) return "相对首地址偏移 " + s + " 字节";
  if ((k === 8 || k === 11) && !j)
    return (
      "矩阵已更新。" +
      (k === 8
        ? "∞ 表示不可达，程序输出时记为 −1。"
        : "1 表示可达，0 表示不可达。")
    );
  if (k === 7)
    return (
      (j ? "前驱　" : "从 " + d.x + " 出发的距离　") +
      s +
      "　·　−1 表示" +
      (j ? "没有前驱" : "不可达")
    );
  if (
    k === 2 ||
    (k === 3 && !j) ||
    k === 9 ||
    (k === 42 && !j) ||
    (k === 5 && !j) ||
    (k === 6 && !j)
  )
    return op + "　" + items.join(" → ");
  if (k >= 48) return "结果　" + s;
  return op + "　" + (s || "空");
}
export function labFrames(frames, s) {
  const d = labData(s.op, s.input, +s.pos, +s.x),
    { k, group, n } = d;
  let alignment = 0;
  const lines = s.code.split("\n");
  for (const [i, f] of frames.entries()) {
    const cells = f.stack[0]?.vars || {},
      v = {},
      addresses = {};
    let bytes = 0;
    for (const [name, o] of Object.entries(cells)) {
      v[name] = o.val;
      if (o.array) {
        addresses[name] = o.address;
        bytes += o.val.length * 4;
      }
    }
    for (const name of [
      "B",
      "C",
      "D",
      "S",
      "Q",
      "pi",
      "head",
      "next",
      "offset",
      "seen",
      "parent",
      "chosen",
      "early",
      "late",
      "R",
    ])
      if (!Array.isArray(v[name])) delete v[name];
    if (!Array.isArray(v.A)) v.A = d.A;
    if (!Array.isArray(v.P)) v.P = d.P || [];
    const prev = frames[i - 1],
      before = prev?.lab?.v || {};
    const last = i === frames.length - 1,
      output = f.output.length > (prev?.output.length || 0);
    const line = lines[f.line - 1] || "",
      access = f.access,
      cmp = f.comparison;
    const id = f.focus;
    let event = null;
    const mark = (label, text) => {
      event = { label, text, id };
    };
    if (output)
      mark(
        "输出",
        "输出 " +
          f.output.at(-1).trim() +
          "，这是第 " +
          f.output.length +
          " 项。"
      );
    else if (
      (k === 21 || k === 20 || k === 22) &&
      v.j < before.j &&
      line.includes("pi[")
    )
      mark("回退", "保留 " + v.j + " 个已匹配字符，模式从这里继续。");
    else if (access?.write) {
      const { name, key } = access,
        num = v[name]?.[key];
      let label = "写入",
        text = name + "[" + key + "] ← " + pretty(num);
      if (name === "D" && [5, 7].includes(k) && num > 0 && num < 100000) {
        label = "松弛";
        text =
          (k === 5 ? "更新接入边" : "缩短路径") +
          "，顶点 " +
          key +
          " 的候选值变为 " +
          num;
      } else if (name === "D" && (k === 8 || k === 11)) {
        label = "更新";
        text =
          Math.floor(key / n) +
          " → " +
          (key % n) +
          "　" +
          (k === 8 ? "距离" : "可达性") +
          "改为 " +
          pretty(num);
      } else if (name === "seen") {
        label = "标记";
        text = "确定顶点 " + key + "，后续跳过重复访问";
      } else if (name === "chosen" && num === 2) {
        label = "选边";
        text =
          "接纳 " + Math.floor(key / n) + " — " + (key % n) + "，合并两个分量";
      } else if (name === "pi") {
        label = "前缀";
        text = "截至下标 " + key + "，最长相等真前后缀长度是 " + num;
      } else if (name === "Q") {
        label = "入队";
        text = "顶点 " + num + " 进入队尾，等待处理";
      } else if (name === "S") {
        label = "入栈";
        text = "将 " + num + " 压入辅助栈";
      } else if (group === 4 && name === "A") {
        label = "写回";
        text =
          "下标 " +
          key +
          " 写入 " +
          num +
          (v.key != null ? "，待插入的键为 " + v.key : "");
      } else if (group === 3 && name === "B" && k === 46) {
        label = "入槽";
        text = "将键 " + v.A[num] + " 的下标 " + num + " 放入槽 " + key;
      } else if (group === 2 && name === "B" && k >= 25 && k <= 30) {
        label = "映射";
        text =
          "第 " +
          v.i +
          " 行第 " +
          v.j +
          " 列的 " +
          num +
          " 写到 B[" +
          key +
          "]";
      } else if (group === 4 && name === "B") {
        label = "暂存";
        text = "把 " + num + " 放入缓冲区第 " + key + " 格";
      } else if (name === "count") label = "计数";
      mark(label, text + "。");
    } else if (k < 12 && line.includes("Q[front++") && v.front > before.front)
      mark("出队", "取出队首顶点 " + v.u + "，接下来检查它的出边。");
    else if (group === 3 && v.mid != null && v.mid !== before.mid)
      mark(
        "定位",
        "检查中间位置 " + v.mid + "，对应的键为 " + v.A[v.mid] + "。"
      );
    else if (group === 4 && v.pivot != null && v.pivot !== before.pivot)
      mark("枢轴", "选取 " + v.pivot + " 作为当前区间的枢轴。");
    else if (
      cmp &&
      access &&
      group !== 0 &&
      !line.trim().startsWith("for(") &&
      !line.trim().startsWith("for (")
    ) {
      const char =
        group === 1 &&
        ["P", "A"].includes(access.name) &&
        cmp.a >= 32 &&
        cmp.b >= 32;
      mark(
        "比较",
        (char ? glyph(cmp.a) : cmp.a) +
          " " +
          cmp.op +
          " " +
          (char ? glyph(cmp.b) : cmp.b) +
          "　·　" +
          f.msg
      );
    } else if (group === 2 && access?.name === "A")
      mark(
        "读取",
        "查看 A[" +
          access.key +
          "]，地址为 " +
          addr(addresses.A + 4 * access.key) +
          "。"
      );
    if (f.error || last || !i) event = null;
    if (k === 21 && cells.ans && v.i != null && Number.isFinite(v.j)) {
      if (v.i !== before.i) alignment = v.i - v.j;
      if (v.j < before.j && line.includes("pi["))
        alignment = v.i - v.j + (before.j === d.m ? 1 : 0);
      if (last && v.ans >= 0) alignment = v.ans;
    }
    f.lab = {
      ...d,
      v,
      addresses,
      bytes,
      last,
      event,
      output,
      custom: s.custom,
      phase: k === 21 && !!cells.ans,
      alignment,
    };
    if (last && !f.error)
      f.msg = s.custom
        ? "执行结束　" + (f.output.join("").trim() || "没有输出")
        : conclusion(d, f, v);
  }
  return frames;
}
