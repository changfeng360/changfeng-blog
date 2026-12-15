import { treeType, treeArray } from "./treeLessons.js";
import { treeSeed, setThreads, checkTree } from "./treeModel.js";
const alloc = "(Node*)calloc(1, sizeof(Node))";
const show = (x) => 'printf("%d ", ' + x + ");";
const visit = show("p->data");
const indent = (s) =>
  s
    .split("\n")
    .map((l) => "  " + l)
    .join("\n");
const func = (sig, s) => sig + " {\n" + indent(s) + "\n}\n\n";
function prelude(base) {
  const idx = new Map(base.nodes.map((o, i) => [o.id, "n" + i]));
  const name = (k) => idx.get(k) || "NULL",
    code = [];
  for (const n of base.nodes)
    code.push(
      "Node *" + name(n.id) + " = " + alloc + ";",
      name(n.id) + "->data = " + n.data + ";"
    );
  for (const n of base.nodes)
    for (const k of ["left", "right", "ltag", "rtag"])
      if (n[k])
        code.push(
          name(n.id) +
            "->" +
            k +
            " = " +
            (k.endsWith("tag") ? 1 : name(n[k])) +
            ";"
        );
  code.push("Node *T = " + name(base.root) + ";");
  return code.join("\n");
}
function orderCode(op) {
  const order = {
    先序遍历: "VLR",
    中序遍历: "LVR",
    有序输出: "LVR",
    后序遍历: "LRV",
    逆中序遍历: "RVL",
    访问叶子: "VLR",
  }[op];
  const steps = {
    V: op === "访问叶子" ? "if (!p->left && !p->right) " + visit : visit,
    L: "walk(p->left); // 进入左子树",
    R: "walk(p->right); // 进入右子树",
  };
  return func(
    "void walk(Node *p)",
    "if (!p) return;\n" + [...order].map((c) => steps[c]).join("\n")
  );
}
function heapBody(op, v, x) {
  const n = v.length;
  const sift =
    "int i = start;\nwhile (2*i+1 < n) {\n  int j = 2*i+1;\n  if (j+1 < n && A[j+1] > A[j]) j++;\n  if (A[i] >= A[j]) break;\n  int tmp = A[i];\n  A[i] = A[j];\n  A[j] = tmp; // 较大孩子上移\n  i = j;\n}";
  const build =
    "for (int start=n/2-1; start>=0; start--) {\n" + indent(sift) + "\n}";
  const take =
    "int maximum = A[0];\nn--;\nA[0] = A[n]; // 末项补位\nA[n] = maximum;\n" +
    (op === "移除堆顶" ? show("maximum") + "\n" : "") +
    "int start = 0;\n" +
    sift;
  const push =
    "int i = n;\nA[i] = " +
    x +
    ";\nn++;\nwhile (i > 0) {\n  int j = (i - 1) / 2;\n  if (A[j] >= A[i]) break;\n  int t = A[j];\n  A[j] = A[i];\n  A[i] = t;\n  i = j; // 向上检查父结点\n}";
  return (
    "int A[15] = {" +
    (v.join(", ") || "0") +
    "};\nint n = " +
    n +
    ";\n" +
    (op === "堆插入"
      ? push
      : op === "移除堆顶"
      ? "if (n > 0) {\n" + indent(take) + "\n}"
      : op === "堆排序"
      ? build +
        "\nwhile (n > 1) {\n" +
        indent(take) +
        "\n}\nfor (int k=0; k<" +
        n +
        "; k++) " +
        show("A[k]")
      : build)
  );
}
function unionBody(op, v, x, y) {
  const find = (p, z) =>
    "int " +
    p +
    " = " +
    z +
    ";\nwhile (A[" +
    p +
    "] >= 0) " +
    p +
    " = A[" +
    p +
    "]; // 追踪父下标\n";
  let body =
    "int A[" + v.length + "] = {" + v.join(", ") + "};\n" + find("i", x);
  if (op === "路径压缩")
    body +=
      "int p = " +
      x +
      ";\nwhile (p != i) {\n  int next = A[p];\n  A[p] = i; // 改为直连根\n  p = next;\n}\n";
  if (op === "查找代表" || op === "路径压缩") return body + show("i");
  body += find("j", y);
  if (op === "判断连通")
    return body + 'if (i == j) printf("YES");\nelse printf("NO");';
  return (
    body +
    "if (i != j) {\n  if (A[i] > A[j]) {\n    int t = i;\n    i = j;\n    j = t;\n  }\n  A[i] += A[j]; // 负数规模相加\n  A[j] = i; // 小集合挂到大集合\n}"
  );
}
function huffmanBody(v, op) {
  let code = "Node *Q[8];\nint n = " + v.length + ";\nint wpl = 0;\n";
  v.forEach((w, i) => {
    code += "Q[" + i + "] = " + alloc + ";\nQ[" + i + "]->data = " + w + ";\n";
  });
  code +=
    "while (n > 1) {\n  for (int k=0; k<2; k++) {\n    int m = k;\n    for (int j=k+1; j<n; j++) {\n      if (Q[j]->data < Q[m]->data) m = j;\n    }\n    Node *tmp = Q[k];\n    Q[k] = Q[m];\n    Q[m] = tmp;\n  }\n  Node *s = " +
    alloc +
    ";\n  s->left = Q[0]; // 最小权值\n  s->right = Q[1]; // 次小权值\n  s->data = s->left->data + s->right->data;\n  wpl += s->data;\n  Q[0] = s;\n  Q[1] = Q[n-1];\n  n--;\n}\nT = Q[0];";
  if (op === "计算 WPL") code += "\n" + show("wpl");
  if (op === "前缀编码") code += "\ncodes(T, 0, 0);";
  return code;
}
const threadedWalk =
  "Node *p = T;\nwhile (p && !p->ltag) p = p->left;\nwhile (p) {\n  " +
  visit +
  "\n  if (p->rtag) p = p->right; // 沿线索直达后继\n  else {\n    p = p->right;\n    while (!p->ltag) p = p->left;\n  }\n}";
function bst(op, x) {
  const search =
    "int key = " +
    x +
    ";\nNode *p = T;\nNode *parent = NULL;\nwhile (p && p->data != key) {\n  parent = p;\n  if (key < p->data) p = p->left;\n  else p = p->right;\n}\n";
  if (op === "搜索键值")
    return search + "if (p) " + visit + '\nelse printf("MISS");';
  if (op === "插入键值")
    return (
      search +
      "if (!p) {\n  Node *s = " +
      alloc +
      ';\n  s->data = key;\n  if (!parent) T = s;\n  else if (key < parent->data) parent->left = s;\n  else parent->right = s;\n} else printf("DUP");'
    );
  return (
    search +
    'if (p) {\n  if (p->left && p->right) {\n    Node *q = p->right;\n    parent = p;\n    while (q->left) {\n      parent = q;\n      q = q->left;\n    }\n    p->data = q->data; // 复制后继的键\n    p = q; // 转为删除后继\n  }\n  Node *child = p->left;\n  if (!child) child = p->right;\n  if (!parent) T = child;\n  else if (parent->left == p) parent->left = child;\n  else parent->right = child;\n  free(p);\n  p = NULL;\n} else printf("MISS");'
  );
}
export function treeExample(op, v, pos, x, cpp = false, program = false) {
  const kind = treeType(op);
  checkTree(op, v, x, pos);
  const create = op === "逐步建树",
    array = treeArray(kind);
  const original = treeSeed(array || kind === "huffman" ? [] : v);
  let base = create ? treeSeed([]) : original;
  if (kind === "thread" && op !== "中序线索化") setThreads(base);
  let helpers = "",
    body = "";
  switch (op) {
    case "访问叶子":
    case "先序遍历":
    case "中序遍历":
    case "后序遍历":
    case "逆中序遍历":
    case "有序输出":
      helpers = orderCode(op);
      body = "walk(T);";
      break;
    case "结点总数":
    case "叶子总数":
    case "统计双孩子":
    case "求树高": {
      const last =
        op === "求树高"
          ? "if (a > b) return a + 1;\nreturn b + 1;"
          : op === "结点总数"
          ? "return a + b + 1;"
          : "if (" +
            (op === "叶子总数"
              ? "!p->left && !p->right"
              : "p->left && p->right") +
            ") return a+b+1;\nreturn a+b;";
      helpers = func(
        "int count(Node *p)",
        "if (!p) return 0;\nint a = count(p->left);\nint b = count(p->right);\n" +
          last
      );
      body = "int result = count(T);\n" + show("result");
      break;
    }
    case "栈模拟中序":
    case "栈模拟先序":
    case "栈模拟后序": {
      body = "Node *S[32];\nint top = 0;\nNode *p = T;\n";
      if (op === "栈模拟先序")
        body +=
          "if (p) S[top++] = p;\nwhile (top > 0) {\n  p = S[--top];\n  " +
          visit +
          "\n  if (p->right) S[top++] = p->right;\n  if (p->left) S[top++] = p->left;\n}";
      else {
        const post = op === "栈模拟后序";
        body +=
          (post ? "Node *last = NULL;\n" : "") +
          "while (p || top > 0) {\n  while (p) {\n    S[top++] = p;\n    p = p->left;\n  }\n  " +
          (post
            ? "p = S[top-1];\n  if (p->right && p->right != last) p = p->right;\n  else {\n    top--;\n    " +
              visit +
              "\n    last = p;\n    p = NULL;\n  }"
            : "p = S[--top];\n  " + visit + "\n  p = p->right;") +
          "\n}";
      }
      break;
    }
    case "层序遍历":
    case "最大宽度":
    case "判断完全树":
    case "逐层从右到左": {
      const complete = op === "判断完全树",
        width = op === "最大宽度";
      const keys =
        op === "逐层从右到左" ? ["right", "left"] : ["left", "right"];
      const pop =
        "Node *p = Q[front++];\n" +
        (width || complete ? "" : visit + "\n") +
        keys
          .map((k) =>
            complete
              ? "if (!p->" +
                k +
                ") gap = 1;\nelse {\n  if (gap) ok = 0;\n  Q[rear++] = p->" +
                k +
                ";\n}"
              : "if (p->" + k + ") Q[rear++] = p->" + k + ";"
          )
          .join("\n");
      body =
        "Node *Q[32];\nint front = 0;\nint rear = 0;\nif (T) Q[rear++] = T;\n" +
        (width
          ? "int width = 0;\n"
          : complete
          ? "int gap = 0;\nint ok = 1;\n"
          : "") +
        "while (front < rear) {\n" +
        (width
          ? "  int end = rear;\n  if (end-front > width) width = end-front;\n  while (front < end) {\n" +
            indent(indent(pop)) +
            "\n  }"
          : indent(pop)) +
        "\n}" +
        (width
          ? "\n" + show("width")
          : complete
          ? '\nif (ok) printf("YES");\nelse printf("NO");'
          : "");
      break;
    }
    case "逐步建树":
      body = prelude(original).replace("Node *T = ", "T = ");
      break;
    case "镜像二叉树":
      helpers = func(
        "void mirror(Node *p)",
        "if (!p) return;\nNode *tmp = p->left;\np->left = p->right;\np->right = tmp;\nmirror(p->left);\nmirror(p->right);"
      );
      body = "mirror(T);";
      break;
    case "删除左子树":
    case "后序销毁":
      helpers = func(
        "void clear(Node *p)",
        "if (!p) return;\nclear(p->left);\nclear(p->right);\nfree(p);"
      );
      body =
        op === "后序销毁"
          ? "clear(T);\nT = NULL;"
          : "if (T) {\n  clear(T->left);\n  T->left = NULL;\n}";
      break;
    case "森林先根":
    case "森林后根":
      helpers = func(
        "void forest(Node *p)",
        "while (p) {\n  " +
          (op === "森林先根"
            ? visit + "\n  forest(p->left);"
            : "forest(p->left);\n  " + visit) +
          "\n  p = p->right; // 访问兄弟\n}"
      );
      body = "forest(T);";
      break;
    case "根的孩子数":
      body =
        "int degree = 0;\nif (T) {\n  Node *p = T->left;\n  while (p) {\n    degree++;\n    p = p->right;\n  }\n}\n" +
        show("degree");
      break;
    case "中序线索化":
      helpers = func(
        "Node *thread(Node *p, Node *pre)",
        "if (!p) return pre;\npre = thread(p->left, pre);\nif (!p->left) {\n  p->ltag = 1;\n  p->left = pre; // 指向中序前驱\n}\nif (pre && !pre->right) {\n  pre->rtag = 1;\n  pre->right = p; // 指向中序后继\n}\nreturn thread(p->right, p);"
      );
      body = "Node *last = thread(T, NULL);\nif (last) last->rtag = 1;";
      break;
    case "沿线索遍历":
      body = threadedWalk;
      break;
    case "清除线索":
      helpers = func(
        "void strip(Node *p)",
        "if (!p) return;\nif (p->ltag) {\n  p->left = NULL;\n  p->ltag = 0;\n} else strip(p->left);\nif (p->rtag) {\n  p->right = NULL;\n  p->rtag = 0;\n} else strip(p->right);"
      );
      body = "strip(T);";
      break;
    case "搜索键值":
    case "插入键值":
    case "删除键值":
      body = bst(op, x);
      break;
    case "最小键":
      body = "Node *p = T;\nwhile (p && p->left) p = p->left;\nif (p) " + visit;
      break;
    default:
      if (kind === "avl") {
        const rotate = (right) => {
          const a = right ? "left" : "right",
            b = right ? "right" : "left";
          return func(
            "Node *" + (right ? "rotateR" : "rotateL") + "(Node *p)",
            "Node *q = p->" +
              a +
              ";\np->" +
              a +
              " = q->" +
              b +
              "; // 转移中间子树\nq->" +
              b +
              " = p;\nreturn q;"
          );
        };
        const first = op[0],
          second = op[1];
        helpers = rotate(true) + rotate(false) + orderCode("中序遍历");
        body =
          (first === second
            ? ""
            : first === "L"
            ? "T->left = rotateL(T->left);\n"
            : "T->right = rotateR(T->right);\n") +
          "T = rotate" +
          (first === "L" ? "R" : "L") +
          "(T);\nwalk(T);";
      } else if (kind === "huffman") {
        if (op === "前缀编码")
          helpers =
            func(
              "void emitBits(int bits, int len)",
              'if (!len) return;\nemitBits(bits / 2, len - 1);\nprintf("%d", bits % 2);'
            ) +
            func(
              "void codes(Node *p, int bits, int len)",
              'if (!p->left && !p->right) {\n  printf("%d=", p->data);\n  emitBits(bits, len);\n  printf("  ");\n  return;\n}\ncodes(p->left, bits*2, len+1);\ncodes(p->right, bits*2+1, len+1);'
            );
        body = huffmanBody(v, op);
      } else if (kind === "heap") body = heapBody(op, v, x);
      else if (kind === "union") body = unionBody(op, v, x, pos);
      else throw Error("找不到树形操作");
  }
  const nodeDef =
    "typedef struct Node {\n  int data;\n  struct Node *left, *right;\n  int ltag, rtag;\n} Node;\n\n";
  let code = program
    ? "#include <stdio.h>\n#include <stdlib.h>\n\n" +
      (array ? "" : nodeDef) +
      helpers +
      func(
        "int main()",
        (!array ? prelude(base) + "\n" : "") + body + "\nreturn 0;"
      )
    : helpers + func(array ? "void demo()" : "void demo(Node *T)", body);
  if (cpp)
    code = code
      .replaceAll(alloc, "new Node{}")
      .replaceAll("NULL", "nullptr")
      .replace(/free\((\w+)\)/g, "delete $1")
      .replace("#include <stdio.h>\n#include <stdlib.h>", "#include <iostream>")
      .replace('printf("%d=", p->data);', 'std::cout << p->data << "=";')
      .replace('printf("%d", bits % 2);', "std::cout << bits % 2;")
      .replace(/printf\("%d ", ([^;]+)\);/g, 'std::cout << $1 << " ";')
      .replace(/printf\(("[^"]*")\);/g, "std::cout << $1;");
  return { code: code.trimEnd(), base };
}
