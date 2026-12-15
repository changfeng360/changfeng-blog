// A bounded, deterministic teaching machine. Input is parsed as data, never as JS.
export const addr = (n) =>
  n == null ? "?" : n ? "0x" + Number(n).toString(16).toUpperCase() : "NULL";
export function allocate(nodes, data = null, next = null, head = false) {
  if (nodes.length >= 64)
    throw Error("模拟堆最多分配 64 个结点，请重新生成链表。");
  const id = 4096 + ((nodes.length * 11) % 67) * 16;
  nodes.push({ id, data, next, head });
  return id;
}
export function seed(values = [10, 20, 30, 40], head = true) {
  const nodes = [];
  if (head) allocate(nodes, null, 0, true);
  for (const n of values) allocate(nodes, n, 0);
  nodes.forEach((o, i) => (o.next = nodes[i + 1]?.id || 0));
  return { nodes, root: nodes[0]?.id || 0 };
}
export function chain(state, start = state.root) {
  const list = [];
  let id = start;
  while (id) {
    const o = state.nodes.find((n) => n.id === id && !n.dead);
    if (!o || list.includes(o)) break;
    list.push(o);
    id = o.next;
  }
  return list;
}
const types = [
  "int",
  "bool",
  "void",
  "auto",
  "Node",
  "LNode",
  "BiTree",
  "BiTNode",
  "TreeNode",
  "LinkList",
  "ListNode",
  "struct",
  "size_t",
  "ElemType",
];
const ranks = {
  "=": 1,
  "+=": 1,
  "-=": 1,
  "||": 2,
  "&&": 3,
  "==": 4,
  "!=": 4,
  "<": 5,
  ">": 5,
  "<=": 5,
  ">=": 5,
  "+": 6,
  "-": 6,
  "*": 7,
  "/": 7,
  "%": 7,
};
const fail = (l, msg) => {
  throw Object.assign(Error(msg), { line: l });
};
function parse(source, tree = false) {
  if (source.length > 24000) fail(1, "请将程序缩短至 24000 字符以内");
  const clean = source.replace(
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|^\s*#.*$|(?:typedef\s+)?struct\s+\w+\s*\{[^{}]*\}[^;]*;|(?:typedef|using)\s+[^;]+;/gm,
    (m) => m.replace(/[^\n]/g, " ")
  );
  const tokens = [];
  clean.split("\n").forEach((s, i) => {
    for (const [v] of s.matchAll(
      /"(?:\\.|[^"\\])*"|\w+|->|\+\+|--|==|!=|<=|>=|\+=|-=|&&|\|\||::|<<|\S/g
    ))
      tokens.push({ v, l: i + 1 });
  });
  let pos = 0;
  const t = () => tokens[pos] || { v: "", l: tokens.at(-1)?.l || 1 },
    v = () => t().v;
  const eat = (x) => {
    if (x === v()) {
      pos++;
      return true;
    }
    return false;
  };
  const expect = (x) => {
    if (!eat(x))
      fail(t().l, "这里需要 " + x + "，实际读到 " + (v() || "文件结尾"));
  };
  const name = () => {
    if (!/^[A-Za-z_]\w*$/.test(v())) fail(t().l, "这里需要变量名或函数名");
    return tokens[pos++].v;
  };
  const type = () => {
    eat("const");
    eat("struct");
    if (!types.includes(v()))
      fail(t().l, "暂不支持类型 " + v() + "。请使用 int、Node * 或 LinkList。");
    const a = name(),
      ptr = eat("*") || a === "LinkList" || a === "BiTree";
    if (eat("&")) fail(t().l, "暂不支持引用形参，请返回新的表头。");
    return ptr;
  };
  function expr(min = 1) {
    const l = t().l,
      w = v();
    let a;
    if (eat("(")) {
      if (types.includes(v())) {
        type();
        expect(")");
        a = expr(8);
      } else {
        a = expr();
        expect(")");
      }
    } else if (eat("new")) {
      type();
      const args = [];
      if (eat("(")) {
        if (v() !== ")") args.push(expr());
        expect(")");
      } else if (eat("{")) {
        if (v() !== "}") {
          args.push(expr());
          if (eat(",")) args.push(expr());
          if (tree && eat(",")) args.push(expr());
        }
        expect("}");
      }
      a = { k: "call", n: "new", args, l };
    } else if (eat("sizeof")) {
      expect("(");
      while (v() && v() !== ")") pos++;
      expect(")");
      a = { k: "lit", val: tree ? 32 : 16, l };
    } else if (["!", "-", "+", "*", "++", "--", "&"].includes(w)) {
      pos++;
      a = { k: "unary", op: w, a: expr(8), l };
    } else if (
      /^\d+$/.test(w) ||
      ["true", "false", "NULL", "nullptr"].includes(w) ||
      w.startsWith('"')
    ) {
      pos++;
      a = {
        k: "lit",
        val: w.startsWith('"')
          ? w.slice(1, -1)
          : w === "true"
          ? 1
          : Number(w) || 0,
        l,
      };
    } else {
      if (eat("std")) expect("::");
      const n = name();
      if (eat("(")) {
        const args = [];
        if (v() !== ")")
          do {
            args.push(expr());
          } while (eat(","));
        expect(")");
        a = { k: "call", n, args, l };
      } else a = { k: "var", n, l };
    }
    while (true) {
      const op = v();
      if (eat("[")) {
        const index = expr();
        expect("]");
        a = { k: "index", a, index, l };
      } else if (eat("->") || eat(".")) a = { k: "field", a, n: name(), l };
      else if (eat("++") || eat("--")) a = { k: "unary", op, a, l, post: true };
      else if (Object.hasOwn(ranks, op) && ranks[op] >= min) {
        pos++;
        a = {
          k: "op",
          op,
          a,
          b: expr(ranks[op] + (ranks[op] === 1 ? 0 : 1)),
          l,
        };
      } else break;
    }
    return a;
  }
  function statement() {
    const l = t().l,
      k = v();
    if (eat("{")) {
      const body = [];
      while (!eat("}")) {
        if (!v()) fail(l, "代码块缺少 }");
        body.push(statement());
      }
      return { k, l, body, endLine: tokens[pos - 1].l };
    }
    if (eat(";")) return { k, l };
    if (eat("if") || eat("while")) {
      expect("(");
      const test = expr();
      expect(")");
      const body = statement(),
        other = k === "if" && eat("else") ? statement() : null;
      return { k, l, test, body, other };
    }
    if (eat("for")) {
      expect("(");
      const init = statement(),
        test = v() === ";" ? { k: "lit", val: 1 } : expr();
      expect(";");
      const inc = v() === ")" ? null : expr();
      expect(")");
      return { k, l, init, test, inc, body: statement() };
    }
    let s;
    if (eat("return") || eat("delete") || eat("break") || eat("continue"))
      s = { k, l, a: v() === ";" ? null : expr() };
    else if (types.includes(v()) || v() === "const") {
      const alias = v() === "BiTree" || v() === "LinkList",
        ptr = type(),
        n = name();
      if (eat("[")) {
        if (ptr && !tree) fail(l, "指针数组仅在树形实验中启用");
        const length = expr();
        expect("]");
        const items = [],
          init = eat("=");
        if (init) {
          expect("{");
          while (v() !== "}") {
            items.push(expr());
            if (!eat(",")) break;
          }
          expect("}");
        }
        expect(";");
        return { k: "array", n, l, length, items, init, ptr };
      }
      s = { k: "decl", ptr, n, l, a: eat("=") ? expr() : null };
      if (v() === ",") {
        const body = [s];
        while (eat(",")) {
          const ptr = eat("*") || alias,
            n = name();
          body.push({ k: "decl", ptr, n, l, a: eat("=") ? expr() : null });
        }
        s = { k: "{", l, body };
      }
    } else if (k === "cout" || (k === "std" && tokens[pos + 2]?.v === "cout")) {
      if (eat("std")) expect("::");
      expect("cout");
      const args = [];
      while (eat("<<")) args.push(expr());
      s = { k: "expr", a: { k: "call", n: "cout", args, l }, l };
    } else s = { k: "expr", a: expr(), l };
    expect(";");
    return s;
  }
  const f = new Map();
  while (v()) {
    const l = t().l,
      ptr = type(),
      n = name(),
      params = [];
    expect("(");
    if (v() === "void" && tokens[pos + 1]?.v === ")") pos++;
    if (v() !== ")")
      do {
        const ptr = type();
        params.push({ ptr, n: name() });
      } while (eat(","));
    expect(")");
    if (eat(";")) continue;
    if (v() !== "{") fail(l, "需要函数体 { … }");
    f.set(n, { l, n, ptr, params, body: statement() });
  }
  return f;
}
export function simulate(source, initial, program = false) {
  const tree = !!initial.tree;
  const state = program
      ? { ...seed([], false), ...(tree ? { tree: true } : {}) }
      : structuredClone(initial),
    frames = [],
    stack = [],
    output = [];
  const stats = { reads: 0, writes: 0, compares: 0, peak: 0 };
  let access = null,
    touches = [],
    comparison = null;
  let line = 1,
    focus = 0,
    details = [],
    steps = 0;
  const top = () => stack.at(-1);
  function snap(msg, error = false) {
    const vars = top()?.vars || {};
    if (
      tree &&
      stack.length === 1 &&
      vars.T?.ptr &&
      vars.T.val != null &&
      !top().returning
    )
      state.root = vars.T.val;
    if (
      stack.length === 1 &&
      vars.L?.ptr &&
      vars.L.val != null &&
      !top().returning
    )
      state.root = vars.L.val;
    stats.peak = Math.max(stack.length, stats.peak);
    frames.push(
      structuredClone({
        ...state,
        ...(initial.lab ? { touches, comparison } : {}),
        access,
        stack,
        output,
        stats,
        line,
        focus,
        msg,
        error,
      })
    );
    details = [];
    focus = 0;
    access = null;
    touches = [];
    comparison = null;
    const maximum = initial.lab ? 3000 : tree ? 1600 : 650;
    if (!error && frames.length >= maximum)
      fail(
        line,
        "已达到 " + maximum + " 步上限，请检查循环条件或缩小数据规模。"
      );
  }
  function node(id) {
    if (id == null) fail(line, "读取了未初始化的指针。请先为它赋值。");
    if (!id) fail(line, "空指针没有数据域。读取 p->data 前先判断 p 是否为空。");
    const o = state.nodes.find((x) => x.id === id);
    if (!o || o.dead)
      fail(line, "悬空或非法指针 " + addr(id) + "。释放后不能再访问该地址。");
    focus = id;
    return o;
  }
  function ref(e) {
    if (e.k === "index") {
      if (e.a.k !== "var") fail(line, "仅支持一维整数数组");
      const cell = top().vars[e.a.n];
      if (!cell?.array) fail(line, e.a.n + " 不是整数数组");
      const key = read(e.index);
      access = { name: e.a.n, key, write: false };
      if (!Number.isInteger(key) || key < 0 || key >= cell.val.length)
        fail(
          line,
          "数组越界：" +
            e.a.n +
            "[" +
            key +
            "] 超出有效下标 0…" +
            (cell.val.length - 1) +
            "。请先检查边界。"
        );
      if (initial.lab) touches.push(access);
      stats.reads++;
      focus = cell.address + (cell.pointerItems ? 8 : 4) * key;
      return {
        obj: cell.val,
        ptr: cell.pointerItems,
        key,
        label: e.a.n + "[" + key + "]",
        access,
        address: focus,
      };
    }
    if (e.k === "var") {
      const cell = top().vars[e.n];
      if (!Object.hasOwn(top().vars, e.n)) fail(line, "找不到变量 " + e.n);
      if (cell.array) fail(line, "请通过下标访问数组 " + e.n);
      return { obj: cell, key: "val", ptr: cell.ptr, label: e.n };
    }
    if (e.k === "field") {
      const id = e.a.k === "unary" && e.a.op === "*" ? read(e.a.a) : read(e.a),
        obj = node(id),
        key =
          e.n === "val"
            ? "data"
            : e.n === "lchild"
            ? "left"
            : e.n === "rchild"
            ? "right"
            : e.n;
      if (tree) {
        if (!["data", "left", "right", "ltag", "rtag"].includes(key))
          fail(line, "树结点支持 data、left、right、ltag 和 rtag");
        stats.reads++;
        return {
          obj,
          key,
          ptr: key === "left" || key === "right",
          label: addr(id) + "." + key,
        };
      }
      if (!["data", "next"].includes(key))
        fail(line, "结点只含 data 和 next 两个域");
      stats.reads++;
      return { obj, key, ptr: key === "next", label: addr(id) + "." + key };
    }
    if (e.k === "unary" && e.op === "*") {
      const id = read(e.a);
      return {
        obj: node(id),
        key: "data",
        ptr: false,
        label: addr(id) + ".data",
      };
    }
    fail(line, "赋值左侧需要可写的变量或结点字段");
  }
  function write(r, val) {
    if (typeof val !== "number" || !Number.isSafeInteger(val))
      fail(line, "需要有效的整数或指针值");
    r.obj[r.key] = val;
    if (r.access) {
      access = { ...r.access, write: true };
      focus = r.address;
    }
    stats.writes++;
    if (r.ptr) focus = r.obj.id || val || focus;
    details.push(r.label + " ← " + (r.ptr ? addr(val) : val));
    return val;
  }
  function release(id) {
    if (!id) return 0;
    node(id).dead = true;
    details.push("释放 " + addr(id) + "，其他指向它的指针已经失效");
    return 0;
  }
  function read(e) {
    if (++steps > 30000) fail(line, "表达式执行次数超限");
    if (!e) return 0;
    if (e.k === "lit") return e.val;
    if (e.k === "var" || e.k === "field" || e.k === "index") {
      if (e.n === "endl") return "\n";
      const r = ref(e),
        val = r.obj[r.key];
      if (val == null) fail(line, r.label + " 尚未初始化，不能读取");
      if (r.ptr && val) focus = val;
      return val;
    }
    if (e.k === "call") {
      const args = e.args.map(read);
      if (["malloc", "new", "calloc"].includes(e.n)) {
        if (tree) {
          if (state.nodes.length >= 64) fail(line, "已用满 64 个模拟结点");
          focus = 8192 + 32 * ((state.nodes.length * 13) % 67);
          const zero = e.n === "malloc" ? null : 0;
          state.nodes.push({
            id: focus,
            data: e.n === "new" ? args[0] ?? zero : zero,
            left: e.n === "new" ? args[1] ?? zero : zero,
            right: e.n === "new" ? args[2] ?? zero : zero,
            ltag: 0,
            rtag: 0,
          });
        } else
          focus = allocate(
            state.nodes,
            e.n === "new" ? args[0] ?? null : e.n === "calloc" ? 0 : null,
            e.n === "new" && args.length
              ? args[1] ?? 0
              : e.n === "calloc"
              ? 0
              : null,
            /创建头结点/.test(guide[line - 1])
          );
        details.push("在堆上分配 " + addr(focus));
        return focus;
      }
      if (e.n === "free") return release(args[0]);
      if (["printf", "cout", "visit"].includes(e.n)) {
        const str =
          e.n === "printf"
            ? String(args.shift())
                .replace(/%[dip]/g, () => String(args.shift()))
                .replace(/\\n/g, "\n")
            : args.join("");
        output.push(str);
        details.push("输出 " + str);
        return 0;
      }
      return call(e.n, args);
    }
    const op = e.op;
    if (["=", "+=", "-=", "++", "--"].includes(op)) {
      const r = ref(e.a),
        old = r.obj[r.key],
        b = e.b ? read(e.b) : 1;
      if (op !== "=" && old == null) fail(line, r.label + " 尚未初始化");
      const result = write(
        r,
        op === "=" ? b : op.startsWith("+") ? old + b : old - b
      );
      return e.post ? old : result;
    }
    if (e.k === "unary" && op === "&") {
      if (e.a.k === "field" && e.a.n === "data") return read(e.a.a);
      fail(line, "取址演示支持 &p->data");
    }
    const a = read(e.a);
    if (e.k === "unary" && op === "*") {
      const val = node(a).data;
      if (val == null) fail(line, "尚未初始化的数据域");
      return val;
    }
    if (e.k === "unary") return op === "!" ? +!a : op === "-" ? -a : +a;
    if (op === "&&") return +(!!a && !!read(e.b));
    if (op === "||") return +(!!a || !!read(e.b));
    const b = read(e.b);
    if (["==", "!=", "<", ">", "<=", ">="].includes(op)) {
      stats.compares++;
      if (initial.lab) comparison = { a, b, op };
    }
    if ((op === "/" || op === "%") && !b) fail(line, "除数不能为零");
    return {
      "+": () => a + b,
      "-": () => a - b,
      "*": () => a * b,
      "/": () => Math.trunc(a / b),
      "%": () => a % b,
      "==": () => +(a === b),
      "!=": () => +(a !== b),
      "<": () => +(a < b),
      ">": () => +(a > b),
      "<=": () => +(a <= b),
      ">=": () => +(a >= b),
    }[op]();
  }
  const guide = source.split("\n");
  const explain = () =>
    [guide[line - 1]?.split("//")[1]?.trim(), ...details]
      .filter(Boolean)
      .join(" · ") || "执行当前语句";
  function execute(s) {
    line = s.l;
    if (s.k === "{") {
      for (const child of s.body) {
        const r = execute(child);
        if (r) return r;
      }
      return;
    }
    if (s.k === ";") return;
    if (s.k === "if" || s.k === "while" || s.k === "for") {
      if (s.init) execute(s.init);
      do {
        line = s.l;
        const ok = read(s.test);
        snap(
          (ok ? "条件成立" : "条件不成立") +
            (s.k === "if"
              ? ok
                ? "，进入分支"
                : "，跳过分支"
              : ok
              ? "，继续循环"
              : "，结束循环")
        );
        if (!ok) return s.other ? execute(s.other) : undefined;
        const r = execute(s.body);
        if (s.k === "if" || r?.k === "return") return r;
        if (r?.k === "break") return;
        if (s.inc) {
          line = s.l;
          read(s.inc);
          snap(explain());
        }
      } while (true);
    }
    if (s.k === "return") {
      const val = read(s.a);
      line = s.l;
      if (stack.length === 1 && top().ptr) {
        state.root = val;
        top().returning = true;
      }
      snap(
        "返回" +
          (s.a ? " " + (top().ptr ? addr(val) : val) : "") +
          "，退出 " +
          top().n
      );
      return { k: s.k, val };
    }
    if (s.k === "break" || s.k === "continue") {
      snap(s.k);
      return { k: s.k };
    }
    if (s.k === "array") {
      if (["__proto__", "constructor", "prototype"].includes(s.n))
        fail(line, "保留名称不可用");
      const length = read(s.length);
      if (!Number.isInteger(length) || length < 1 || length > 64)
        fail(line, "教学数组长度应为 1 到 64");
      if (s.items.length > length) fail(line, "初始值超过数组容量");
      const val = Array(length).fill(s.init ? 0 : null);
      s.items.forEach((e, i) => {
        const x = read(e);
        if (!Number.isSafeInteger(x)) fail(line, "数组元素须为整数");
        val[i] = x;
      });
      const count = Object.values(top().vars).filter((o) => o.array).length;
      if (count >= (initial.lab ? 8 : 4))
        fail(line, "当前栈帧的教学数组数量超限");
      top().vars[s.n] = {
        val,
        array: true,
        pointerItems: s.ptr,
        address: initial.lab
          ? 131072 - (stack.length - 1) * 2048 + count * 256
          : tree
          ? 131072 - (stack.length - 1) * 2048 + count * 512
          : 49152 - (stack.length - 1) * 1024 + count * 256,
      };
      snap(
        "创建 " +
          s.n +
          "[" +
          length +
          (s.ptr
            ? "]，每个指针占 8 字节，用来保存结点地址。"
            : "]，每个整数占 4 字节，按下标连续存放。")
      );
      return;
    }
    if (s.k === "decl") {
      if (["__proto__", "constructor", "prototype"].includes(s.n))
        fail(line, "保留名称不可用");
      const val = s.a ? read(s.a) : null;
      top().vars[s.n] = { val, ptr: s.ptr };
      details.push(
        s.n + " = " + (val == null ? "未初始化" : s.ptr ? addr(val) : val)
      );
      if (s.ptr && val) focus = val;
    } else if (s.k === "delete") release(read(s.a));
    else read(s.a);
    line = s.l;
    snap(explain());
  }
  let functions;
  function call(n, args) {
    const fn = functions.get(n),
      prev = line;
    if (!fn) fail(line, "未找到函数 " + n);
    if (fn.params.length !== args.length) fail(line, n + " 的参数数量不匹配");
    if (stack.length >= 32) fail(line, "调用栈超过 32 层，请检查递归出口。");
    stack.push({
      n,
      ptr: fn.ptr,
      vars: Object.fromEntries(
        fn.params.map((p, i) => [p.n, { val: args[i], ptr: p.ptr }])
      ),
    });
    line = fn.l;
    snap("进入 " + n + "，建立第 " + stack.length + " 层调用帧");
    const result = execute(fn.body);
    if (tree && !result && stack.length > 1 && top().vars.p?.ptr) {
      line = fn.body.endLine;
      snap("返回，退出 " + n);
    }
    if (stack.length > 1) stack.pop();
    line = prev;
    return result?.val ?? 0;
  }
  try {
    functions = parse(source, tree);
    const entry = program
      ? functions.get("main")
      : [...functions.values()].at(-1);
    if (!entry)
      fail(1, program ? "完整程序需要 main() 入口" : "请编写一个函数");
    call(entry.n, program ? [] : entry.params.length ? [state.root] : []);
    if (entry.ptr && frames.length) state.root = frames.at(-1).root;
    line = frames.at(-1)?.line || 1;
    if (tree || initial.lab) {
      snap("执行完毕。");
      return frames;
    }
    const path = chain(state),
      lost = state.nodes.filter((o) => !o.dead && !path.includes(o)).length;
    const msg = lost
      ? lost + " 个活动结点无法从 L 到达，请检查断链、独立子表或内存泄漏。"
      : path.at(-1)?.next
      ? "尾指针非空，请检查环或无效地址。"
      : "执行完毕，当前链表含 " +
        path.filter((n) => !n.head).length +
        " 个数据结点。";
    snap(msg);
  } catch (err) {
    line = err.line || line;
    snap(err.message, true);
  }
  return frames;
}
