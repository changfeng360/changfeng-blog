import assert from "node:assert/strict";
import { defaults, flowLessons } from "../src/app/ds/flows.js";
import { example } from "../src/app/ds/lessons.js";
import { runLesson, ordered } from "../src/app/ds/flowTrace.js";
const ops = flowLessons.flatMap((l) => l[8]);
function run(op, cpp = false, program = false, cfg = {}) {
  const a = { ...defaults(op), ...cfg };
  const values = a.input ? a.input.split(",").map(Number) : [];
  const state = example(op, values, a.pos, a.x, cpp, program);
  return runLesson({ ...state, op, program }).at(-1);
}
let count = 0;
for (const op of ops) {
  const ref = run(op);
  for (const cpp of [true, false])
    for (const program of [true, false]) {
      const f = run(op, cpp, program);
      assert.equal(f.error, op.includes("越界"), op + " " + f.msg);
      assert.deepEqual(ordered(f), ordered(ref), op);
      assert.deepEqual(f.output, ref.output, op);
      if (f.error) assert.match(f.msg, /越界/);
      count++;
    }
}
const expect = (op, values) => assert.deepEqual(ordered(run(op)), values, op);
const output = (op, text) =>
  assert.equal(run(op).output.join("").trim(), text, op);
expect("入栈", [10, 20, 30, 40]);
expect("出栈", [10, 20]);
expect("链栈压入", [10, 20, 30, 40]);
expect("链栈弹出", [10, 20]);
expect("链队入队", [10, 20, 30, 40]);
expect("链队出队", [20, 30]);
expect("循环入队", [10, 20, 40]);
assert.equal(run("循环入队").flow.rear, 0);
expect("跨界出队", [20, 30]);
assert.equal(run("跨界出队").flow.front, 0);
expect("队首加入", [40, 10, 20, 30]);
expect("队尾取出", [10, 20]);
expect("搬移后入队", [10, 20, 30, 40]);
expect("满队出入", [20, 30, 40, 50, 40]);
expect("末项出队", []);
assert.equal(run("末项出队").stack[0].vars.rear.val, run("末项出队").root);
output("转二进制", "1101");
output("转八进制", "15");
output("递归求和", "60");
output("同步对比", "40 10 30 20 20 30 10 40");
output("栈顺序", "40 30 20 10");
output("队列顺序", "10 20 30 40");
output("空队检查", "EMPTY");
output("满队检查", "FULL");
assert.equal(run("转二进制", false, false, { x: 0 }).output.join(""), "0");
assert.equal(
  run("循环入队", false, false, { input: "1,2,3,4,5" }).output.join(""),
  "FULL"
);
assert.equal(run("出队", false, false, { input: "" }).output.join(""), "EMPTY");
console.log(count + " new example runs and edge cases passed");
