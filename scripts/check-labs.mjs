import assert from "node:assert/strict";
import { example, lessons, chapters } from "../src/app/ds/lessons.js";
import { labIndex, labLessons } from "../src/app/ds/labLessons.js";
import { labDefaults } from "../src/app/ds/labData.js";
import { runLesson } from "../src/app/ds/flowTrace.js";

assert.equal(chapters.length, 8);
assert.equal(lessons.length, 96);
assert.equal(labLessons.length, 60);
assert.equal(labIndex.size, 123);
function run(k, j = 0, options = {}) {
  const op = labLessons[k][8][j];
  const {
    input,
    pos,
    x,
    cpp = false,
    program = false,
  } = { ...labDefaults(op), ...options };
  const frames = runLesson({
    op,
    input,
    pos,
    x,
    program,
    cpp,
    ...example(op, input, pos, x, cpp, program),
  });
  const f = frames.at(-1);
  assert(!f.error, op + " " + f.msg);
  assert(
    f.lab.last && frames.every((t) => t.lab.op === op && t.lab.bytes >= 0)
  );
  return f.output.join("").trim();
}
const expected = [
  ["2 3 3 3 3 2", "8"],
  ["2 1 2 1 2 0", "0 2 1 2 1 2", "1 2 3 1 4 5 3 5"],
  ["0 1 2 4 3 5", "0 2 4 5 3 1"],
  ["0 1 2 3 4 5", "0 1 1 2 2 3"],
  ["0 0 0 1 1 1", "0"],
  ["0 2 1 3 4 5", "9"],
  ["0-2 1-3 1-2 3-4 3-5", "9"],
  ["0 3 1 4 4 7", "-1 2 0 1 2 3"],
  [
    "0 3 1 4 4 7 -1 0 -1 1 -1 4 -1 2 0 3 3 6 -1 -1 -1 0 -1 3 -1 -1 -1 2 0 5 -1 -1 -1 -1 -1 0",
    "0 3 1 4 4 7",
  ],
  ["0 1 2 3 4 5", "0"],
  ["9", "0-1 1-3 3-5"],
  [
    "1 1 1 1 1 1 0 1 0 1 0 1 0 1 1 1 1 1 0 0 0 1 0 1 0 0 0 1 1 1 0 0 0 0 0 1",
    "0",
  ],
  ["6", "3"],
  ["-1", "4"],
  ["103 111 114", "97 108 103 111 114 105 116 104 109 97 98 99"],
  ["100 97 65 66 67 116 97", "100 97"],
  ["1", "19978 28023 33258 26469 27700 26469 33258 28023 19978"],
  ["2", "2"],
  ["3", "1"],
  ["3", "1 3"],
  ["0 0 1 2 3 0 1", "-1 0 0 1 2 3 0"],
  ["2", "2"],
  ["2", "3"],
  ["1", "3"],
  ["6", "8"],
  ["1 2 3 4 5 6 7 8 9", "1 4 7 2 5 8 3 6 9"],
  ["1 2 3 4 5 6", "21"],
  ["1 4 7 2 5 8 3 6 9", "1 4 7 2 5 8 3 6 9"],
  ["1 2 4 3 5 6", "1"],
  ["1 4 5 7 8 9", "1 2 3 5 6 9"],
  ["1 2 3 4 5 6 7 8 9 1", "1"],
  ["0 2 5 1 0 2 2 1 3 3 0 1 3 3 4", "5"],
  ["0 1 2 0 3 1 1 2 3 2 0 5 3 3 4", "0 1 2 0 3 1 1 2 3 2 0 5 3 3 4"],
  ["3", "3"],
  ["40 97 98 41", "40 99 100 41"],
  ["3", "1 2 3"],
  ["1", "4"],
  ["1", "1"],
  ["3", "3"],
  ["2", "5", "3"],
  ["3", "3"],
  ["3 7 12", "3"],
  ["9 3 5 7", "4"],
  ["1", "1"],
  ["3", "3"],
  ["0 3 1 0 0 2 0 0 0 0 0", "3"],
  ["3", "5"],
  ["4", "4"],
];
const asc = "1 2 3 4 5 6 7 8",
  rev = "8 7 6 5 4 3 2 1",
  rep = "1 2 2 3 3 4 8";
expected.push(
  [asc, rev],
  [rep, rep],
  [asc, asc],
  [asc, asc],
  ["3 2 1 4 6 8 5 7", asc],
  [asc, asc],
  [asc, rev],
  [asc, rev],
  ["0 1 2 2 1 0 0 0 1 0", rep],
  ["21 11 42 13 25 36 7", "7 11 13 21 25 36 42"],
  ["3 7 8 1 2 6 4 5", asc],
  ["22 25", "27 36", "28 12"]
);
let count = 0;
for (const [op, [k, j]] of labIndex)
  for (const program of [false, true])
    for (const cpp of [false, true]) {
      assert.equal(run(k, j, { program, cpp }), expected[k][j], op);
      count++;
    }
for (const k of [5, 6]) assert.equal(run(k, 1, { input: "0-1 2-3" }), "-1");
for (const k of [9, 10])
  assert.equal(run(k, 0, { input: "0-1 1-0", pos: 2 }), "-1");
for (const input of ["0-1:99 1-2:4 2-0:6", "0-1:2 0-2:5 2-1:1 1-3:6", ""]) {
  for (let x = 0; x < 4; x++)
    assert.equal(
      run(8, 1, { input, x, pos: 4 }),
      run(7, 0, { input, x, pos: 4 })
    );
}
for (const input of [
  "aaaaa|aaa",
  "aa|aaaa",
  "|abc",
  "你和我你和我|你和我",
  "🌲🍀🌲|🌲",
  "xyz|q",
]) {
  assert.equal(run(17, 0, { input }), run(21, 0, { input }));
}
assert.equal(run(21, 1, { input: "aaaaa|aaa" }), "0 1 2");
assert.equal(run(33, 0, { input: "()" }), "0");
assert.equal(run(35, 0, { input: "((()))" }), "3");
assert.equal(run(34, 1, { input: "(a)" }), "40 41");
assert.equal(run(28, 0, { input: "1,2,3,4" }), "-1");
assert.equal(run(38, 1, { input: "1", x: 2 }), "-1");
assert.equal(run(43, 0, { input: "0,1,1,1,0,0,0" }), "0");
assert.equal(run(43, 1, { input: "0,0,1,0,0,0,0" }), "0");
assert.equal(run(47, 0, { input: "-1,4,9", x: -1 }), "0");
for (const [k, input] of [
  [0, "1-1"],
  [1, "9-4"],
  [34, "(a,,b)"],
  [38, "1,0"],
  [56, "10"],
  [57, "-3"],
])
  assert.throws(() => run(k, 0, { input }));
for (const a of [
  [1],
  [0, 0, 0],
  [3, 1, 3, 2, 0, 9],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0, 0],
  [-2, 0, -5, 6, 1],
]) {
  for (let k = 48; k <= 58; k++)
    for (const j of [0, 1]) {
      if (
        (!j && [52, 56, 57, 58].includes(k)) ||
        (a.includes(-2) && [56, 57].includes(k))
      )
        continue;
      const sign = j && [48, 54, 55].includes(k) ? -1 : 1;
      assert.equal(
        run(k, j, { input: a.join(",") }),
        a
          .slice()
          .sort((a, b) => (a - b) * sign)
          .join(" "),
        labLessons[k][8][j]
      );
    }
}
console.log(
  labLessons.length +
    " lessons, " +
    labIndex.size +
    " operations, " +
    count +
    " variants and edge cases passed."
);
