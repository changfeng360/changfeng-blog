import { lessons, example } from "../src/app/ds/lessons.js";
import { simulate, chain, seed } from "../src/app/ds/machine.js";
import assert from "node:assert/strict";
const ops = new Set(lessons.slice(0, 12).flatMap((l) => l.at(-1)));
const values = (f) =>
  chain(f)
    .filter((o) => !o.head)
    .map((o) => o.data);
function run(op, cpp, program, data = [10, 20, 30, 40], pos = 3) {
  const { code, base } = example(op, data, pos, 25, cpp, program);
  return simulate(code, base, program).at(-1);
}
let count = 0;
for (const op of ops) {
  const reference = run(op, false, false);
  for (const cpp of [false, true])
    for (const program of [false, true]) {
      const frame = run(op, cpp, program);
      const label = op + " cpp=" + cpp + " program=" + program;
      assert.equal(
        frame.error,
        ["空指针", "野指针", "释放后访问"].includes(op),
        label + " " + frame.msg
      );
      assert.deepEqual(values(frame), values(reference), label);
      assert.deepEqual(frame.output, reference.output, label);
      count++;
    }
}
assert.deepEqual(values(run("头插法")), [40, 30, 20, 10]);
assert.deepEqual(values(run("按位插入")), [10, 20, 25, 30, 40]);
assert.deepEqual(values(run("按位插入", false, false, [], 1)), [25]);
assert.deepEqual(values(run("按位删除")), [10, 20, 40]);
assert.deepEqual(values(run("按位删除", true, true, [], 1)), []);
assert.deepEqual(
  values(run("有序归并", false, false, [9, 4, 1, 6, 3])),
  [1, 3, 4, 6, 9]
);
assert.deepEqual(
  values(run("有序去重", true, false, [0, 0, 1, 2, 2, 2])),
  [0, 1, 2]
);
assert.deepEqual(values(run("原地逆置")), [40, 30, 20, 10]);
assert.equal(run("逆序输出").output.join(""), "40 30 20 10 ");
assert.equal(run("环检测").output[0], "cycle");
assert.equal(run("倒数第 k 项").output[0], "20");
const custom = (src) => simulate(src, seed()).at(-1);
assert.deepEqual(
  values(
    custom(
      "void reverse(Node *L){Node *a=L->next, *b=NULL; L->next=NULL;while(a){b=a->next;a->next=L->next;L->next=a;a=b;}}"
    )
  ),
  [40, 30, 20, 10]
);
assert.deepEqual(
  values(
    custom(
      "void test(Node *L){Node *p = L->next; int *q=&p->data; *q=55; (*p).data=(*p).data+1;}"
    )
  ),
  [56, 20, 30, 40]
);
assert.equal(custom("void f(Node *L){while(1){}}").error, true);
assert.equal(custom("void f(Node *L){f(L);}").error, true);
assert.equal(custom("void f(Node *L){L->next = }").error, true);
console.log(count + " example runs, edge cases and custom programs passed.");
