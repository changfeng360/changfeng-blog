import { treeType, treeArray, parseTree } from "./treeLessons.js";
import { edge } from "./treeModel.js";
import { addr } from "./machine.js";
const traversal = new Set([
  "访问叶子",
  "先序遍历",
  "中序遍历",
  "后序遍历",
  "逆中序遍历",
  "有序输出",
  "栈模拟先序",
  "栈模拟中序",
  "栈模拟后序",
  "层序遍历",
  "逐层从右到左",
  "森林先根",
  "森林后根",
  "沿线索遍历",
]);
const rules = {
  先序遍历: "根 → 左 → 右",
  中序遍历: "左 → 根 → 右",
  后序遍历: "左 → 右 → 根",
  逆中序遍历: "右 → 根 → 左",
  访问叶子: "左右孩子都为空",
  层序遍历: "出队 → 左入队 → 右入队",
  栈模拟先序: "右先压栈，左先弹出",
  栈模拟中序: "压左链 → 弹栈 → 转右",
  栈模拟后序: "两侧结束后访问根",
  中序线索化: "虚线表示前驱或后继",
  沿线索遍历: "虚线表示前驱或后继",
  判断完全树: "出现空位后不能再有孩子",
  前缀编码: "左 0 · 右 1",
};
export function treeFrames(frames, s) {
  const op = s.op,
    kind = treeType(op),
    inputs = parseTree(s.input);
  const list = treeArray(kind),
    seen = new Set();
  const outputWalk = traversal.has(op) || kind === "avl";
  for (let j = 0; j < frames.length; j++) {
    const f = frames[j],
      v = f.stack[0]?.vars || {},
      local = f.stack.at(-1)?.vars || {};
    const path = f.stack
      .map((s) => s.vars.p?.val)
      .filter((id) => id && f.nodes.some((n) => n.id === id && !n.dead));
    const cell = v.A?.array ? v.A : null,
      A = cell?.val || inputs;
    const address = cell?.address ?? 131072;
    const n =
      kind === "heap"
        ? Math.max(0, Math.min(A.length, v.n?.val ?? inputs.length))
        : A.length;
    const limit = list
      ? kind === "heap"
        ? Math.min(A.length, Math.max(n, inputs.length))
        : A.length
      : 0;
    const prefix = v.front?.val ?? 0;
    let aux = v.S?.array
      ? v.S.val.slice(0, v.top?.val ?? 0)
      : v.Q?.array
      ? v.Q.val.slice(prefix, v.rear?.val ?? v.n?.val ?? 0)
      : path;
    const current = f.nodes.find((o) => o.id === local.p?.val);
    const outputChanged = f.output.length > (frames[j - 1]?.output.length ?? 0);
    if (outputChanged && outputWalk && current) {
      seen.add(current.id);
      f.focus = current.id;
    }
    const returning = f.msg.startsWith("返回");
    if (!f.focus && current && !current.dead) f.focus = current.id;
    if (!f.focus && f.stack.length === 1 && j === 0) f.focus = f.root;
    if (list && !f.focus && Number.isInteger(v.i?.val))
      f.focus = address + 4 * v.i.val;
    if (v.top?.val === 0 && v.S) aux = [];
    const data = {
      op,
      kind,
      rule: rules[op],
      visited: [...seen],
      path,
      aux,
      walk: outputWalk,
      wpl: v.wpl?.val,
      outputChanged,
      returning,
      A: list ? A : null,
      address,
      n,
      limit,
      ready: !!cell,
      auxLabel: v.S
        ? "辅助栈 · 栈底到栈顶"
        : kind === "huffman"
        ? "候选权值"
        : v.Q
        ? "队列 · 队首到队尾"
        : "递归路径",
      isLast: j === frames.length - 1,
    };
    f.tree = data;
    const out = f.output.join("").trim();
    if (data.isLast && !f.error) {
      f.focus = 0;
      const result = {
        YES:
          kind === "union" ? "两个元素属于同一集合。" : "这是一棵完全二叉树。",
        NO: kind === "union" ? "两个元素属于不同集合。" : "这不是完全二叉树。",
        MISS: "没有找到这个键。",
        DUP: "键值重复，保留原树。",
      };
      let answer = Object.hasOwn(result, out)
        ? result[out]
        : out
        ? "输出 " + out
        : "执行结束，现有 " +
          f.nodes.filter((o) => !o.dead).length +
          " 个结点。";
      if (!s.custom) {
        if (outputWalk)
          answer = out
            ? "访问顺序　" + out.split(/\s+/).join(" → ")
            : "树为空，没有可访问的结点。";
        if (kind === "bst" && !out) {
          if (op === "最小键") answer = "空树没有最小键。";
          if (op === "插入键值" || op === "删除键值")
            answer =
              (op === "插入键值" ? "已插入 " : "已删除 ") +
              s.x +
              "。" +
              (f.root
                ? "当前根为 " +
                  f.nodes.find((o) => o.id === f.root)?.data +
                  "。"
                : "树已空。");
        }
        if (kind === "thread" && !outputWalk)
          answer =
            op === "中序线索化"
              ? "线索化完成。点击结点检查前驱和后继，切换到「沿线索遍历」验证顺序。"
              : "线索已清除，原有孩子指针保持不变。";
        if (kind === "huffman" && v.wpl)
          answer =
            "合并完成。带权路径长度 WPL = " +
            v.wpl.val +
            (op === "前缀编码" ? "，叶子旁显示对应的二进制码。" : "。");
        if (kind === "heap")
          answer =
            op === "堆排序"
              ? "升序结果　" + A.slice(0, limit).join(" · ")
              : (out ? "移除 " + out + "。" : "") +
                (n ? "堆顶为 " + A[0] + "，共 " + n + " 个元素。" : "堆为空。");
        if (kind === "union" && op === "按大小合并")
          answer =
            "当前有 " +
            A.filter((z) => z < 0).length +
            " 个集合。根处的负数记录集合大小。";
        const name =
          {
            求树高: "树高",
            统计双孩子: "度为 2 的结点数",
            查找代表: "集合代表",
            路径压缩: "集合代表",
          }[op] ?? op;
        if (
          [
            "求树高",
            "叶子总数",
            "结点总数",
            "统计双孩子",
            "根的孩子数",
            "最大宽度",
            "查找代表",
            "路径压缩",
          ].includes(op)
        )
          answer = name + " = " + out;
      }
      f.msg = answer;
    }
  }
  return frames;
}
export function treeEvent(prev, f) {
  const t = f.tree;
  if (t.isLast) return null;
  const v = f.stack.at(-1)?.vars || {},
    p = f.nodes.find((o) => o.id === v.p?.val);
  const item = (label, text, id = f.focus) => ({ id, label, text });
  if (t.outputChanged) {
    if (t.walk && p)
      return item(
        "访问",
        "访问结点 " +
          p.data +
          "，把它追加到序列的第 " +
          f.output.length +
          " 位。",
        p.id
      );
    return item("输出", f.msg);
  }
  if (t.A) {
    if (f.access?.write)
      return item(
        "写入",
        "A[" +
          f.access.key +
          "] ← " +
          t.A[f.access.key] +
          "。" +
          (t.kind === "union"
            ? "非负值指向父结点，负数表示集合规模。"
            : "同步更新树形表示。")
      );
    if (t.kind === "heap" && t.n !== prev.tree.n)
      return item("边界", "有效堆的大小变为 " + t.n + "。");
    return null;
  }
  for (const n of f.nodes) {
    const old = prev.nodes.find((o) => o.id === n.id);
    if (!old)
      return item(
        "创建",
        "申请树结点 " + addr(n.id) + "，再填写数据和孩子指针。",
        n.id
      );
    if (n.dead && !old.dead)
      return item(
        "释放",
        "释放结点 " + n.data + "，地址 " + addr(n.id) + " 不再有效。",
        n.id
      );
    for (const k of ["left", "right"]) {
      if (n[k] === old[k]) continue;
      const dest = f.nodes.find((o) => o.id === n[k]),
        side = k === "left" ? "左" : "右",
        tag = n[k === "left" ? "ltag" : "rtag"];
      const role = tag
        ? k === "left"
          ? "前驱"
          : "后继"
        : t.kind === "forest"
        ? k === "left"
          ? "第一个孩子"
          : "下一个兄弟"
        : side + "孩子";
      return item(
        tag ? "线索" : dest ? "连接" : "断开",
        "结点 " +
          n.data +
          " 的" +
          role +
          "指针" +
          (dest ? "指向 " + dest.data : "置空") +
          "。",
        n.id
      );
    }
    if (n.data !== old.data)
      return item(
        "赋值",
        addr(n.id) + " 的数据域更新为 " + n.data + "。",
        n.id
      );
  }
  if (t.kind === "huffman" && prev.tree.wpl != null && t.wpl !== prev.tree.wpl)
    return item(
      "合并",
      "本轮增加 " + (t.wpl - prev.tree.wpl) + "，累计 WPL = " + t.wpl + "。"
    );
  if (f.root !== prev.root)
    return item("更新根", "树根改为 " + addr(f.root) + "。", f.root);
  if (f.stack.length > prev.stack.length && p)
    return item(
      "深入",
      "进入以 " +
        p.data +
        " 为根的子树。当前调用深度为 " +
        (f.stack.length - 1) +
        "。",
      p.id
    );
  if (t.returning && p) {
    const parent = f.nodes.find((o) => o.id === f.stack.at(-2)?.vars.p?.val);
    return item(
      "返回",
      "结点 " +
        p.data +
        " 处理完毕。" +
        f.msg +
        (parent ? "，回到结点 " + parent.data : "") +
        "。",
      p.id
    );
  }
  if (t.kind === "stackTree" || t.kind === "queueTree") {
    const diff = t.aux.length - prev.tree.aux.length;
    if (diff)
      return item(
        t.kind === "stackTree"
          ? diff > 0
            ? "入栈"
            : "出栈"
          : diff > 0
          ? "入队"
          : "出队",
        f.msg
      );
  }
  return null;
}
export function treeLayout(f, b) {
  const t = f.tree,
    forest = t.kind === "forest" && !b.binary;
  const at = {},
    by = new Map(),
    links = [],
    threads = [],
    roots = [],
    children = new Map();
  let all = f.nodes.filter((o) => !o.dead);
  if (t.A)
    all = t.A.slice(0, t.n).map((v, i) => ({
      id: t.address + 4 * i,
      data: t.kind === "heap" ? v : i,
      index: i,
    }));
  for (const o of all) {
    by.set(o.id, o);
    children.set(o.id, []);
  }
  const childIds = new Set();
  const add = (a, z, label) => {
    if (!by.has(a) || !by.has(z)) return;
    links.push({ a, z, label });
    children.get(a).push(z);
    childIds.add(z);
  };
  for (const n of all) {
    if (t.kind === "heap") {
      add(n.id, t.address + (2 * n.index + 1) * 4, "L");
      add(n.id, t.address + (2 * n.index + 2) * 4, "R");
    } else if (t.kind === "union") {
      const p = t.A[n.index];
      if (p >= 0) add(t.address + p * 4, n.id, "");
    } else if (forest) {
      let id = n.left;
      const walked = new Set();
      while (by.has(id) && !walked.has(id)) {
        walked.add(id);
        add(n.id, id, "");
        id = by.get(id).right;
      }
    } else
      for (const k of ["left", "right"]) {
        if (edge(n, k)) add(n.id, n[k], k === "left" ? "L" : "R");
        else if (by.has(n[k]))
          threads.push({ a: n.id, z: n[k], left: k === "left" });
      }
  }
  for (const n of all) if (!childIds.has(n.id)) roots.push(n.id);
  const visited = new Set(),
    levels = {},
    balance = {},
    codes = {},
    depths = {};
  let index = 0,
    maxDepth = 0;
  function walk(id, d, code) {
    if (!by.has(id) || visited.has(id)) return 0;
    visited.add(id);
    maxDepth = Math.max(maxDepth, d);
    levels[id] = d;
    codes[id] = code;
    const kids = children.get(id),
      heights = [];
    if (forest || t.kind === "union") {
      if (!kids.length) at[id] = { x: index++ };
      else {
        for (const c of kids) heights.push(walk(c, d + 1, ""));
        const xs = kids.map((k) => at[k]?.x).filter(Number.isFinite);
        at[id] = {
          x: xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : index++,
        };
      }
    } else {
      const n = by.get(id),
        a =
          t.kind === "heap"
            ? t.address + (n.index * 2 + 1) * 4
            : edge(n, "left"),
        z = t.kind === "heap" ? a + 4 : edge(n, "right");
      const left = walk(a, d + 1, code + "0");
      at[id] = { x: index++ };
      const right = walk(z, d + 1, code + "1");
      heights.push(left, right);
      balance[id] = left - right;
    }
    return (depths[id] = 1 + Math.max(0, ...heights));
  }
  for (const id of [...roots, ...by.keys()])
    if (!visited.has(id)) {
      walk(id, 0, "");
      index += 0.42;
    }
  const start = t.A ? 83 : 91,
    end = t.A ? 230 : 271;
  const step = Math.min(115, 474 / Math.max(1, index - 1.42)),
    gap = Math.min(105, (end - start) / Math.max(1, maxDepth));
  const radius = Math.max(
    9,
    Math.min(
      24,
      gap * 0.36,
      step * (forest || t.kind === "union" || roots.length > 1 ? 0.4 : 0.78)
    )
  );
  for (const n of all) {
    const x = 271 + (at[n.id].x - (index - 1.42) / 2) * step;
    at[n.id] = b.positions[n.id] ?? {
      x,
      y: (start + end) / 2 + (levels[n.id] - maxDepth / 2) * gap,
    };
  }
  return {
    width: 900,
    height: 370,
    at,
    all,
    main: all,
    by,
    links,
    threads,
    levels,
    children,
    radius,
    balance,
    codes,
    depths,
    roots,
    forest,
    maxDepth,
  };
}
