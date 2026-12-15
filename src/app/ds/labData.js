import { labIndex } from "./labLessons.js";
export const sourceOps = [2, 3, 5, 7, 8, 11];
export function field(k) {
  if (sourceOps.includes(k)) return "起点";
  if (k === 14 || k === 15 || k === 24) return "下标";
  if (k === 26) return "平面";
  if (k >= 36 && k <= 47 && ![43, 45].includes(k)) return "目标";
  if (k === 58) return "段长";
}
export function labDefaults(op) {
  const [k] = labIndex.get(op);
  let input = "7, 3, 8, 2, 6, 1, 5, 4",
    x = 0,
    pos = 6;
  if (k < 12)
    input =
      k === 4
        ? "0-1 0-2 3-4 4-5"
        : k === 9 || k === 10
        ? "0-1:3 0-2:2 1-3:4 2-3:1 2-4:5 3-5:2 4-5:1"
        : "0-1:4 0-2:1 2-1:2 1-3:1 2-4:3 4-3:2 3-5:3 4-5:6";
  else if (k < 24) {
    input =
      {
        12: "banana|a",
        13: "apple|apply",
        14: "algorithm|abc",
        15: "data|ABC",
        16: "上海自来水来自海上|",
        18: "aaaaa|aaa",
        19: "|ababa",
        20: "|ababaca",
        22: "|ababab",
        23: "abcde|ace",
      }[k] ?? "abababaca|ababaca";
    if (k === 14 || k === 15) x = 2;
  } else if (k < 36) {
    input =
      {
        24: "9, 4, 6, 8, 2, 5",
        26: "1,2,3,4,5,6,7,8,9,10,11,12",
        28: "1,2,3,2,4,5,3,5,6",
        30: "1,2,0,0,3,4,5,0,0,6,7,8,0,0,9,1",
        31: "0,0,5,0,2,0,0,0,0,3,0,0,1,0,0,4",
        32: "0,0,5,0,2,0,0,0,0,3,0,0,1,0,0,4",
        33: "(a,(b,c),())",
        34: "((a,b),c,d)",
        35: "(a,(b,(c)),())",
      }[k] ?? "1,2,3,4,5,6,7,8,9";
    x = k === 24 ? 2 : 0;
  } else if (k < 48) {
    input =
      k < 38
        ? "7, 4, 2, 6, 4, 9, 3"
        : k === 39
        ? "1, 3, 6, 6, 6, 8, 10, 12"
        : k === 41
        ? "3,1,2,7,4,6,9,12,10"
        : k === 43
        ? "0,1,1,0,0,0,0"
        : k === 44
        ? "2,4,6,8,10,12,14"
        : k >= 45
        ? k === 47
          ? "3, 8, 11, 13, 23, 5"
          : "1, 12, 23, 5, 16, 2"
        : "1, 3, 5, 7, 9, 11, 13, 15, 17";
    x = k < 38 ? 4 : k === 39 ? 6 : k === 44 ? 8 : k >= 45 ? 23 : 7;
  } else if (k === 57) input = "21, 13, 42, 11, 36, 25, 7";
  else if (k === 56 || k === 49) input = "4,2,2,8,3,3,1";
  if (k === 58) x = 3;
  return { input, x, pos };
}
function requireThat(ok, msg) {
  if (!ok) throw Error(msg);
}
export function labData(op, input, pos, x) {
  const [k, j] = labIndex.get(op),
    group = Math.floor(k / 12),
    d = { k, j, x, group, op };
  const limit = (n, lo, hi, name) =>
    requireThat(
      Number.isInteger(n) && n >= lo && n <= hi,
      name + "应为 " + lo + " 到 " + hi + " 之间的整数"
    );
  requireThat(
    typeof input === "string" && input.length <= 300,
    "输入过长，请缩小示例"
  );
  if (k < 12) {
    const n = pos,
      directed = k === 1 || k >= 7;
    limit(n, 2, 7, "顶点数");
    if (field(k)) limit(x, 0, n - 1, "起点");
    const A = Array(n * n).fill(0);
    for (const part of input
      .trim()
      .split(/[\s,，;；]+/)
      .filter(Boolean)) {
      const m = part.match(/^(\d+)[->→](\d+)(?:[:：](\d+))?$/);
      requireThat(m, "边写成 0-1:4，表示从 0 到 1，权值为 4。多条边用空格隔开");
      const a = +m[1],
        b = +m[2],
        w = +(m[3] ?? 1);
      limit(a, 0, n - 1, "顶点");
      limit(b, 0, n - 1, "顶点");
      limit(w, 1, 99, "权值");
      requireThat(a !== b && !A[a * n + b], "请移除自环或重复边");
      A[a * n + b] = w;
      if (!directed) A[b * n + a] = w;
    }
    return { ...d, A, n, directed };
  }
  if (k < 24) {
    const parts = input.split("|");
    requireThat(parts.length === 2, "请分别输入主串与模式串");
    const [A, P] = parts.map((s) => Array.from(s, (c) => c.codePointAt(0)));
    limit(A.length, 0, 16, "主串长度");
    limit(P.length, [13, 14, 15, 16, 23].includes(k) ? 0 : 1, 10, "模式长度");
    if (field(k)) limit(x, 0, A.length, "下标");
    return { ...d, A, P, n: A.length, m: P.length };
  }
  if (k >= 33 && k <= 35) {
    const s = input.replace(/\s/g, "").replaceAll("，", ",");
    requireThat(
      s.length <= 32 && s[0] === "(",
      "请输入带括号的广义表，原子为单个字母、汉字或数字"
    );
    let i = 0;
    function list() {
      if (s[i++] !== "(") return false;
      if (s[i] === ")") {
        i++;
        return true;
      }
      while (true) {
        if (s[i] === "(") {
          if (!list()) return false;
        } else if (i >= s.length || !/^[\p{L}\p{N}]$/u.test(s[i++]))
          return false;
        if (s[i] === ")") {
          i++;
          return true;
        }
        if (s[i++] !== ",") return false;
      }
    }
    requireThat(
      list() && i === s.length,
      "请检查括号和逗号，示例 (a,(b,c),())"
    );
    const A = Array.from(s.replaceAll(",", ""), (c) => c.charCodeAt(0));
    limit(A.length, 2, 20, "不含逗号的标记数");
    requireThat(k !== 34 || A.length > 2, "空表没有表头和表尾");
    return { ...d, A, n: A.length };
  }
  const A = input
    .trim()
    .split(/[,，\s]+/)
    .map((s) => (/^-?\d+$/.test(s) ? +s : NaN));
  const n = A.length;
  limit(n, 1, k > 24 && k < 33 ? 16 : k >= 45 && k <= 47 ? 10 : 12, "元素个数");
  for (const v of A)
    limit(
      v,
      k === 43 || k === 56 || k === 57 ? 0 : -999,
      k === 43 ? 1 : k === 56 ? 9 : 999,
      "每项"
    );
  if (k === 24) limit(x, 0, n - 1, "下标");
  if (k === 26) {
    limit(n, 12, 12, "2×2×3 数据长度");
    limit(x, 0, 1, "平面");
  } else if (k >= 25 && k <= 32)
    requireThat(
      [4, 9, 16].includes(n),
      "请按行输入 2、3 或 4 阶方阵，共 4、9 或 16 项"
    );
  if (k >= 36 && k < 48 && field(k)) limit(x, -999, 999, "目标");
  if ([38, 39, 40, 42, 44].includes(k))
    requireThat(
      A.every(
        (a, i) => !i || ([42, 44].includes(k) ? a > A[i - 1] : a >= A[i - 1])
      ),
      "请输入从小到大排列的数组，树索引要求键互不重复"
    );
  if (k === 41)
    requireThat(
      A.every((a, i) => i < 3 || a > Math.max(...A.slice(0, i - (i % 3)))),
      "每三项一块，前块所有值必须小于后块的值"
    );
  if (k === 43 || k === 44)
    requireThat(n === 7, "该结构需要 7 项，请参考默认输入");
  if (k === 58) limit(x, 1, 6, "段长");
  return { ...d, A, n, side: Math.sqrt(n) };
}
