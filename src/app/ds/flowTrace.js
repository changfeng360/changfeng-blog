import { labFrames } from "./labTrace.js";
import { treeFrames } from "./treeTrace.js";
import { simulate, chain } from "./machine.js";
import { kindOf } from "./flows.js";

export const isStack = (flow) => ["stack", "convert"].includes(flow.kind);
export function indices(f) {
  if (f.kind === "compare")
    return f.cells
      .map((_, i) => i)
      .filter((i) => i < f.top || (i >= f.front && i < f.rear));
  if (isStack(f)) return f.cells.map((_, i) => i).filter((i) => i < f.top);
  if (f.kind === "ring")
    return Array.from(
      { length: f.cap },
      (_, j) => (f.front + j) % f.cap
    ).filter((_, j) => j < (f.rear - f.front + f.cap) % f.cap);
  return f.cells.map((_, i) => i).filter((i) => i >= f.front && i < f.rear);
}
export function ordered(frame) {
  if (frame.flow) return indices(frame.flow).map((i) => frame.flow.cells[i]);
  const vals = chain(frame)
    .filter((o) => !o.head)
    .map((o) => o.data ?? 0);
  return frame.kind === "linkedStack" ? vals.reverse() : vals;
}
export function runLesson(s) {
  const frames = simulate(s.code, s.base, s.program);
  if (s.base.lab) return labFrames(frames, s);
  if (s.base.tree) return treeFrames(frames, s);
  const kind = kindOf(s.op);
  if (!kind) return frames;
  if (!s.base.flow) {
    frames.forEach((f) => {
      f.kind = kind;
    });
    return frames;
  }
  const def = s.base.flow;
  const first = frames.find((f) => f.stack[0]?.vars?.A?.array)?.stack[0].vars.A;
  const framesWithArrays = frames.map((frame, j) => {
    const vars = frame.stack[0]?.vars || {};
    const arr = vars.A?.array ? vars.A : first;
    const cells = arr?.val || def.cells;
    const cap = cells.length;
    const scalar = (k, d) => (Number.isInteger(vars[k]?.val) ? vars[k].val : d);
    const f = {
      ...def,
      kind,
      cap,
      cells,
      top: scalar("top", def.top),
      front: scalar("front", def.front),
      rear: scalar("rear", def.rear),
      address: arr?.address ?? 49152,
    };
    f.ready = !!(
      vars.A?.array && (isStack(f) ? vars.top : vars.front && vars.rear)
    );
    const invalid = isStack(f)
      ? f.top < 0 || f.top > cap
      : f.front < 0 ||
        f.rear < 0 ||
        f.front > cap ||
        f.rear > cap ||
        (kind === "ring" && (f.front === cap || f.rear === cap)) ||
        (kind !== "ring" && f.front > f.rear);
    f.invalid = invalid;
    frame.flow = f;
    if (j === frames.length - 1 && !frame.error) {
      const out = frame.output.join("").trim();
      if (!f.ready)
        frame.msg =
          "自定义程序已执行。请声明 A 及 top 或 front、rear，以便画布跟随。";
      else if (invalid)
        frame.msg = "执行结束，游标超出结构允许的范围，请检查边界条件。";
      else if (out === "FULL")
        frame.msg =
          kind === "queue" && f.front > 0
            ? "假溢出：队尾到达数组末端，前方还有 " + f.front + " 个位置。"
            : "容量已满，未写入新元素。";
      else if (out === "EMPTY")
        frame.msg = isStack(f)
          ? "栈为空，没有元素可以取出。"
          : "队列为空，两个游标在同一位置。";
      else if (kind === "compare" && !s.custom)
        frame.msg =
          "出栈顺序 " +
          frame.output
            .filter((_, i) => i % 2 === 0)
            .join("")
            .trim() +
          "　·　出队顺序 " +
          frame.output
            .filter((_, i) => i % 2 === 1)
            .join("")
            .trim();
      else if (kind === "convert")
        frame.msg = "转换结果为 " + out + "。余数按出栈顺序组成结果。";
      else if (s.op === "计算队长" && !s.custom)
        frame.msg = "队长为 " + out + "，跨过数组末端也能正确计数。";
      else
        frame.msg =
          (out ? "输出 " + out + "。" : "执行完成。") +
          (isStack(f) ? "栈内" : "队列中") +
          "现有 " +
          indices(f).length +
          " 个元素。";
    }
    return frame;
  });
  return framesWithArrays;
}
export function flowEvent(prev, frame) {
  const f = frame.flow,
    p = prev.flow;
  if (!f || !p) return null;
  const a = frame.access;
  if (f.kind === "compare" && frame.output.length > prev.output.length) {
    const name = frame.output.length % 2 ? "出栈" : "出队";
    return {
      label: name,
      text:
        name +
        "取出 " +
        frame.output.at(-1).trim() +
        "，对应 A[" +
        a?.key +
        "]。",
    };
  }
  if (a?.name === "A") {
    const val = f.cells[a.key],
      src = "A[" + a.key + "]";
    return {
      id: f.address + 4 * a.key,
      label: a.write ? "写入" : "读取",
      text: a.write
        ? "将 " +
          val +
          " 写入 " +
          src +
          "。" +
          (indices(f).includes(a.key) ? "" : "游标移动后才计入有效区间。")
        : "从 " +
          src +
          " 读取 " +
          val +
          "。" +
          (!indices(f).includes(a.key)
            ? "数据仍在内存中，但已离开有效区间。"
            : ""),
    };
  }
  if (!p.ready || !f.ready) return null;
  for (const k of ["top", "front", "rear"]) {
    if (f[k] === p[k]) continue;
    const wrap = f.kind === "ring" && Math.abs(p[k] - f[k]) === f.cap - 1;
    const delta = indices(f).length - indices(p).length;
    return {
      label: wrap
        ? "绕回"
        : k === "top"
        ? "栈顶"
        : k === "front"
        ? "队首"
        : "队尾",
      text:
        k +
        " 从 " +
        p[k] +
        " 移到 " +
        f[k] +
        "。" +
        (wrap
          ? "取模让下标绕过数组边界。"
          : f.invalid
          ? "游标已超出合法范围。"
          : delta < 0
          ? "有效区间缩小，原位置的数据不必擦除。"
          : delta > 0
          ? "有效区间扩大。"
          : ""),
    };
  }
  if (frame.output.length > prev.output.length)
    return { label: "输出", text: frame.msg };
  return null;
}
