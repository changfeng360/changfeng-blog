import assert from "node:assert/strict";
import { example, lessons } from "../src/app/ds/lessons.js";
import {
  treeLessons,
  treeDefaults,
  parseTree,
} from "../src/app/ds/treeLessons.js";
import { editTree, treeValues, treeSeed } from "../src/app/ds/treeModel.js";
import { treeEvent, treeLayout } from "../src/app/ds/treeTrace.js";
import { runLesson } from "../src/app/ds/flowTrace.js";
const layout = (f) => treeLayout(f, { positions: {} });
const out = (f) => f.output.join("").trim().replace(/\s+/g, " ");
function run(op, args = {}) {
  const {
    x,
    pos,
    input,
    cpp = false,
    program = false,
  } = { ...treeDefaults(op), ...args };
  const s = {
    op,
    input,
    x,
    pos,
    program,
    cpp,
    ...example(op, parseTree(input), pos, x, cpp, program),
  };
  const frames = runLesson(s);
  for (const [i, f] of frames.entries()) {
    assert(!f.error, op + " line " + f.line + " " + f.msg);
    if (i) treeEvent(frames[i - 1], f);
    const l = layout(f);
    assert.equal(Object.keys(l.at).length, l.all.length);
    for (const p of Object.values(l.at)) assert(Number.isFinite(p.x + p.y));
  }
  return frames.at(-1);
}
assert.equal(treeLessons.length, 12);
const ops = treeLessons.flatMap((l) => l[8]);
assert.deepEqual(
  lessons.slice(24, 36).flatMap((l) => l[8]),
  ops
);
assert.equal(new Set(ops).size, ops.length);
let count = 0;
const results = {};
for (const op of ops) {
  for (const cpp of [false, true])
    for (const program of [false, true]) {
      const f = run(op, { cpp, program });
      const actual = {
        output: out(f),
        shape: treeValues(f),
        array: f.tree.A?.slice(0, f.tree.limit),
        n: f.tree.n,
        threads: layout(f).threads.length,
      };
      if (results[op]) assert.deepEqual(actual, results[op], op);
      else results[op] = actual;
      if (f.tree.kind === "avl")
        assert(Object.values(layout(f).balance).every((b) => Math.abs(b) <= 1));
      count++;
    }
}
const pre = "8 3 1 6 10 9 14",
  mid = "1 3 6 8 9 10 14",
  post = "1 6 3 9 14 10 8";
for (const [op, expected] of Object.entries({
  访问叶子: "1 6 9 14",
  结点总数: "7",
  叶子总数: "4",
  求树高: "3",
  统计双孩子: "3",
  先序遍历: pre,
  中序遍历: mid,
  后序遍历: post,
  逆中序遍历: "14 10 9 8 6 3 1",
  栈模拟先序: pre,
  栈模拟中序: mid,
  栈模拟后序: post,
  沿线索遍历: mid,
  有序输出: mid,
  层序遍历: "8 3 10 1 6 9 14",
  最大宽度: "4",
  判断完全树: "YES",
  逐层从右到左: "8 10 3 14 9 6 1",
  森林先根: "1 2 5 6 3 4 7",
  森林后根: "5 6 2 3 4 1 7",
  根的孩子数: "3",
  搜索键值: "6",
  最小键: "1",
  "LL 右旋": "1 2 4 6 8 10",
  "RR 左旋": "2 4 6 8 10 12",
  "LR 双旋": "3 6 8",
  "RL 双旋": "3 6 8",
  "计算 WPL": "38",
  前缀编码: "9=0 2=100 3=101 7=11",
  移除堆顶: "10",
  堆排序: "1 3 4 5 6 8 10",
  查找代表: "0",
  路径压缩: "0",
  判断连通: "NO",
}))
  assert.equal(results[op].output, expected, op);
for (const [op, expected] of Object.entries({
  逐步建树: [8, 3, 10, 1, 6, 9, 14],
  镜像二叉树: [8, 10, 3, 14, 9, 6, 1],
  删除左子树: [8, null, 10, 9, 14],
  后序销毁: [],
  插入键值: [8, 3, 10, 1, 6, 9, 14, null, null, 5],
  删除键值: [9, 3, 10, 1, 6, null, 14],
  合并最小权值: [21, 9, 12, null, null, 5, 7, 2, 3],
}))
  assert.deepEqual(results[op].shape, expected, op);
assert.equal(results.中序线索化.threads, 6);
assert.equal(results.清除线索.threads, 0);
assert.deepEqual(results.自底向上建堆.array, [10, 5, 8, 4, 1, 3, 6]);
assert.deepEqual(results.堆插入.array, [12, 10, 6, 8, 1, 3, 4, 5]);
assert.deepEqual(
  results.移除堆顶.array.slice(0, results.移除堆顶.n),
  [8, 5, 6, 4, 1, 3]
);
assert.deepEqual(results.路径压缩.array, [-4, 0, 0, 0, -2, 4, -1]);
assert.deepEqual(results.按大小合并.array, [-6, 0, 0, 1, 0, 4, -1]);
for (const input of [
  "",
  "0",
  "8,#,10,9",
  "3,3,3,#,2",
  "1" + ",#,2".repeat(14),
]) {
  for (const [a, b] of [
    ["先序遍历", "栈模拟先序"],
    ["中序遍历", "栈模拟中序"],
    ["后序遍历", "栈模拟后序"],
    ["中序遍历", "沿线索遍历"],
  ])
    assert.equal(out(run(a, { input })), out(run(b, { input })));
}
assert.equal(out(run("判断完全树", { input: "8,#,10,9" })), "NO");
assert.equal(out(run("求树高", { input: "" })), "0");
assert.equal(out(run("堆排序", { input: "3,0,-1,3,-4" })), "-4 -1 0 3 3");
assert.deepEqual(treeValues(run("删除键值", { input: "8,#,10,9" })), [10, 9]);
assert.deepEqual(
  treeValues(run("删除键值", { input: "8,3,10,#,#,#,11" })),
  [10, 3, 11]
);
assert.equal(out(run("插入键值", { x: 3 })), "DUP");
assert.throws(() => run("搜索键值", { input: "8,3,10,#,12" }), /搜索树/);
assert.throws(() => run("按大小合并", { input: "1,0" }), /存在环/);
assert.throws(() => treeSeed([8, null, null, 9]), /父结点/);
const t = run("中序线索化"),
  id = (x) => t.nodes.find((o) => o.data === x).id;
assert.deepEqual(editTree(t, "move", id(1), "right", id(6)), [
  8,
  3,
  10,
  null,
  6,
  9,
  14,
  null,
  1,
]);
assert.throws(() => editTree(t, "move", id(3), "left", id(1)), /后代/);
assert.deepEqual(editTree(t, "right", id(1), 2), [
  8,
  3,
  10,
  1,
  6,
  9,
  14,
  null,
  2,
]);
console.log(
  treeLessons.length +
    " lessons, " +
    ops.length +
    " operations, " +
    count +
    " program variants and edge cases passed."
);
