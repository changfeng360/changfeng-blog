import { treeEvent } from "./treeTrace.js";
import { addr, chain } from "./machine";
import { flowEvent } from "./flowTrace.js";
// Derive narrative and keyframes from actual heap changes rather than line numbers.
export function eventAt(previous, frame) {
  if (!previous || frame.error) return null;
  if (frame.lab) return frame.lab.event;
  if (frame.tree) return treeEvent(previous, frame);
  if (frame.flow) return flowEvent(previous, frame);
  const allocated = frame.nodes.find(
    (n) => !previous.nodes.some((o) => o.id === n.id)
  );
  if (allocated)
    return {
      id: allocated.id,
      label: "分配",
      text: allocated.head
        ? "创建头结点 H，作为第一个数据结点的前驱。"
        : "新结点已分配。先给数据域和指针域赋值，再将它连入主链。",
    };
  for (const n of frame.nodes) {
    const old = previous.nodes.find((o) => o.id === n.id);
    if (n.dead && !old.dead)
      return {
        id: n.id,
        label: "释放",
        text:
          "结点 " + addr(n.id) + " 已释放。指向这块内存的旧指针不能再解引用。",
      };
    if (n.next !== old.next) {
      const to = frame.nodes.find((o) => o.id === n.next),
        from = frame.nodes.find((o) => o.id === old.next);
      const name = (o) =>
        o.head ? "头结点" : o.data == null ? addr(o.id) : "结点 " + o.data;
      const before = chain(previous),
        after = chain(frame);
      const added = after.filter((o) => !before.some((b) => b.id === o.id));
      const removed = before.filter((o) => !after.some((b) => b.id === o.id));
      let text =
        name(n) + " 的后继改为" + (to ? name(to) : addr(n.next)) + "。";
      let label = "改链";
      if (n.id === n.next) {
        text += "它指向了自己，形成自环。";
        label = "自环";
      } else if (removed.length) {
        text +=
          "有 " +
          removed.length +
          " 个结点离开主链，检查是否保留了它们的入口。";
        label = "断开";
      } else if (added.length) {
        text += "主链现在可以访问新接入的部分。";
        label = "接入";
      } else if (
        to &&
        before.some((o) => o.id === to.id) &&
        !before.some((o) => o.id === n.id)
      ) {
        text += "这一步保留了原后继，接下来可以安全地修改前驱。";
        label = "接后继";
      } else if (!to && from) text += "它现在是这段链的末结点。";
      return { id: n.id, from: old.next, to: n.next, text, label };
    }
    if (n.data !== old.data)
      return {
        id: n.id,
        label: "赋值",
        text:
          "数据域从 " +
          (old.data ?? "未初始化") +
          " 变为 " +
          n.data +
          "。指向该结点的所有指针都能读到新值。",
      };
  }
  if (frame.output.length > previous.output.length)
    return {
      label: "输出",
      id: frame.focus,
      text:
        "已输出 " + frame.output.join("").trim() + "。输出不会改变结点本身。",
    };
  return null;
}
export function teachingText(event, frame, s, last, depth) {
  if (frame.error || !depth) return frame.msg;
  if (frame.tree || frame.lab)
    return last ? frame.msg : event?.text || frame.msg;
  if (frame.flow) return last ? frame.msg : event?.text || frame.msg;
  if (last && frame.kind && !s.custom) {
    const out = frame.output.join("").trim();
    if (frame.kind === "recursive")
      return "调用已逐层返回，输出 " + (out || "为空") + "。";
    const count = chain(frame).filter((o) => !o.head).length;
    return (
      (out ? "读取 " + out + "。" : "") +
      (frame.kind === "linkedStack" ? "链栈" : "链队列") +
      "现有 " +
      count +
      " 个元素。"
    );
  }
  if (last && !s.custom) {
    const vars = frame.stack.at(-1)?.vars || {};
    if (s.op === "中点拆分")
      return "拆分完成。主表由 L 引用，第二条链的入口保存在 q 中。";
    if (s.op === "环检测" && frame.output.join("") === "cycle")
      return "快慢指针在环内相遇，说明链表存在环。";
    if (s.op === "错误顺序" && frame.nodes.some((n) => n.id === n.next))
      return "先改前驱丢失了原来的后继。新结点形成自环，请交换最后两条赋值语句。";
    if (s.op === "内存泄漏" && frame.nodes.length > 1)
      return "L 的后继已置空。原来的数据结点仍占用堆内存，释放前要保留它们的地址。";
    if (["按位查找", "按值查找"].includes(s.op))
      return frame.output.length
        ? "查找成功，找到数值 " + frame.output.join("") + "。"
        : "已到达表尾，没有找到对应结点。";
    if (s.op === "无头结点") return "无头结点的空表只需要一个空指针 L。";
    if (vars.s?.val && s.op.includes("插入"))
      return (
        "插入完成。沿 next 访问的顺序为 " +
        chain(frame)
          .filter((o) => !o.head)
          .map((o) => o.data)
          .join(" → ") +
        "。"
      );
  }
  return event?.text || frame.msg;
}
