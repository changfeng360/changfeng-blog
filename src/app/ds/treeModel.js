import { treeType, treeArray, treeDefaults, parseTree } from "./treeLessons.js";

export const nodeId = (i) => 8192 + 32 * ((i * 13) % 67);
export function treeSeed(values) {
  const nodes = [],
    make = (data) => {
      if (data == null) return 0;
      const id = nodeId(nodes.length);
      nodes.push({ id, data, left: 0, right: 0, ltag: 0, rtag: 0 });
      return id;
    };
  const root = make(values[0]);
  let j = 1;
  for (let i = 0; i < nodes.length && j < values.length; i++) {
    nodes[i].left = make(values[j++]);
    nodes[i].right = make(values[j++]);
  }
  if (values.slice(j).some((v) => v != null))
    throw Error("有结点找不到父结点。请按层序输入，用 # 标出空孩子。");
  return { tree: true, root, nodes };
}
export const edge = (o, k) =>
  o && !o[k === "left" ? "ltag" : "rtag"] ? o[k] || 0 : 0;
export function treeValues(state) {
  const by = new Map(state.nodes.filter((n) => !n.dead).map((n) => [n.id, n]));
  const q = [state.root],
    seen = new Set(),
    out = [];
  for (let i = 0; i < q.length; i++) {
    const n = by.get(q[i]);
    if (!n) {
      out.push(null);
      continue;
    }
    if (seen.has(n.id)) throw Error("存在环或共享孩子，请在结构稳定后重试。");
    seen.add(n.id);
    out.push(n.data);
    q.push(edge(n, "left"), edge(n, "right"));
  }
  while (out.length && out.at(-1) == null) out.pop();
  return out;
}
export const asInput = (values) => values.map((n) => n ?? "#").join(", ");
export function checkTree(op, values, x, y) {
  const kind = treeType(op),
    plain = treeArray(kind) || kind === "huffman";
  const count = values.filter((n) => n != null).length;
  const max = kind === "huffman" ? 6 : kind === "union" ? 12 : 15;
  if (count > max || values.length > 31)
    throw Error("当前示例最多支持 " + max + " 个结点");
  if (
    values.some((n) =>
      n == null ? plain : !Number.isSafeInteger(n) || Math.abs(n) > 9999
    )
  )
    throw Error(
      plain
        ? "请输入以逗号分隔的整数（−9999 到 9999）"
        : "请输入整数（−9999 到 9999），用 # 表示空孩子"
    );
  if (kind === "huffman" && (count < 2 || values.some((v) => v <= 0)))
    throw Error("请输入 2 至 6 个正整数权值");
  if (kind === "heap") {
    if (op === "堆插入" && count >= 15)
      throw Error("请至少预留一个插入位置（最多 14 个初始值）");
    if (
      ["移除堆顶", "堆插入"].includes(op) &&
      values.some((v, i) => i && values[(i - 1) >> 1] < v)
    )
      throw Error("当前数组不是大根堆，请先建堆或输入父结点不小于孩子的数组");
  }
  if (kind === "union") {
    const sizes = Array(count).fill(0);
    for (let i = 0; i < count; i++) {
      let p = i,
        d = 0;
      while (values[p] >= 0) {
        p = values[p];
        if (p >= count || ++d > count)
          throw Error("父下标越界或存在环，请让每个分支最终到达负数根");
      }
      sizes[p]++;
    }
    if (values.some((v, i) => v < 0 && -v !== sizes[i]))
      throw Error("负数根的绝对值必须等于该集合的元素数");
    if (
      !Number.isInteger(x) ||
      x < 0 ||
      x >= count ||
      (["按大小合并", "判断连通"].includes(op) &&
        (!Number.isInteger(y) || y < 0 || y >= count))
    )
      throw Error("元素编号必须为 0 到 " + (count - 1) + " 之间的整数");
  }
  if (!plain) {
    const state = treeSeed(values),
      by = new Map(state.nodes.map((n) => [n.id, n]));
    if (
      kind === "avl" &&
      asInput(values) !== asInput(parseTree(treeDefaults(op).input))
    )
      throw Error("此旋转使用预设的局部失衡树");
    if (kind === "bst") {
      function check(id, low, high) {
        const o = by.get(id);
        if (!o) return;
        if (o.data <= low || o.data >= high)
          throw Error("搜索树要求所有左键更小、右键更大，且不能重复");
        check(o.left, low, o.data);
        check(o.right, o.data, high);
      }
      check(state.root, -Infinity, Infinity);
    }
  }
}
export function setThreads(base) {
  const seq = [],
    by = new Map(base.nodes.map((n) => [n.id, n]));
  function walk(n) {
    if (n) {
      walk(by.get(n.left));
      seq.push(n);
      walk(by.get(n.right));
    }
  }
  walk(by.get(base.root));
  seq.forEach((o, i) => {
    if (!o.left) {
      o.ltag = 1;
      o.left = seq[i - 1]?.id || 0;
    }
    if (!o.right) {
      o.rtag = 1;
      o.right = seq[i + 1]?.id || 0;
    }
  });
}
export function editTree(source, action, id, value, target) {
  if (action === "root") return [value];
  // Only child pointers belong to the editable tree. Threads are rebuilt from the new shape.
  const clone = {
    root: source.root,
    nodes: source.nodes
      .filter((n) => !n.dead)
      .map((n) => ({
        id: n.id,
        data: n.data,
        left: edge(n, "left"),
        right: edge(n, "right"),
      })),
  };
  treeValues(clone);
  const by = new Map(clone.nodes.map((n) => [n.id, n])),
    n = by.get(id);
  if (!n) throw Error("请先选择结点");
  if (action === "edit") n.data = value;
  else if (action === "cut" || action === "move") {
    if (action === "move") {
      const p = by.get(target);
      if (!p || id === clone.root) throw Error("根结点不能再挂到别的结点下");
      const below = new Set([id]);
      for (const q of below) {
        const o = by.get(q);
        if (o?.left) below.add(o.left);
        if (o?.right) below.add(o.right);
      }
      if (below.has(target)) throw Error("不能把子树接回自身或后代");
      if (p[value]) throw Error("这一侧已有孩子，换到空的一侧试试");
    }
    if (clone.root === id) clone.root = 0;
    for (const p of clone.nodes)
      for (const k of ["left", "right"]) if (p[k] === id) p[k] = 0;
    if (action === "move") by.get(target)[value] = id;
  } else {
    if (n[action]) throw Error("这个位置已经有孩子了");
    let childId = 8192;
    while (by.has(childId)) childId += 32;
    const child = { id: childId, data: value, left: 0, right: 0 };
    n[action] = child.id;
    clone.nodes.push(child);
  }
  return treeValues(clone);
}
