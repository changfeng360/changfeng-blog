import { seed, chain } from "./machine.js";
import { flowLessons, kindOf, arrayExample, isArrayOp } from "./flows.js";
import { treeLessons, treeType } from "./treeLessons.js";
import { treeExample } from "./treeCode.js";
import { labLessons, labIndex } from "./labLessons.js";
import { labExample } from "./labCode.js";
export const chapters = [
  "单链表",
  "栈与队列",
  "树与二叉树",
  "图",
  "串与模式匹配",
  "数组与广义表",
  "查找与哈希",
  "排序",
];
export const chapterOf = (id) => Math.floor(id / 12);
export const progress = (done, i) =>
  done.filter((id) => chapterOf(id) === i).length;
export const lessons = [
  [
    "认识单链表",
    "一个结点，两个域",
    "想象一场寻宝游戏。每张卡片上写着一件宝物和下一张卡片的位置。拿到第一张，就能找到后面所有的卡片。",
    "data 保存元素，next 保存后继的地址。逻辑相邻的元素可以分散在堆中。L 指向头结点 H，H 不计入表长，末结点的 next 为 NULL。",
    "从 L 出发，沿着箭头找到第一个数据结点。把画布上的结点拖远，看地址和访问顺序是否改变。",
    "访问首元 O(1) · 访问第 i 项 O(i)",
    "为什么不能直接写 L[3] 找第 3 项？",
    "各结点不必连续存放，地址之间没有固定步长。必须沿 next 前进。",
    ["读取首元", "遍历"],
  ],
  [
    "指针与地址",
    "复制地址，不复制结点",
    "指针就像写在纸上的门牌号。把这个号码抄给另一个人，两人仍会走到同一扇门前。",
    "Node *p 表示指向结点的指针。q = p 只复制地址。p->data 等价于 (*p).data。把地址存进 q 后，经 q 修改 data，p 也会读到新值。",
    "观察变量表中 p 和 q 的值，再执行 q->data 的赋值。切换到内存视图，找到被修改的唯一一行。",
    "赋值、解引用 O(1) · 额外空间 O(1)",
    "把 q 置空会删除 p 指向的结点吗？",
    "不会。指针变量和堆上的结点是不同对象，置空只改变 q 保存的地址。",
    ["指针别名", "取址解引用"],
  ],
  [
    "初始化",
    "头结点有什么用？",
    "头指针是变量，头结点是可选的哨兵，首元结点才保存第一个元素。三者要分开理解。",
    "带头结点时，空表满足 L->next == NULL，首元也有前驱。无头结点时，空表满足 L == NULL，表头插入可能需要返回新的 L。",
    "两种示例都从空堆开始。比较执行结束时堆中结点的数量，再观察如何判断表空。",
    "时间 O(1) · 额外空间 O(1)",
    "带头结点的空表，L 本身为空吗？",
    "初始化成功时 L 指向有效的头结点。它的 next 才是空指针。",
    ["带头结点", "无头结点"],
  ],
  [
    "创建链表",
    "同一组输入，两种顺序",
    "把书一本本压在最上面，最后放的最先拿到。把书依次靠右摆好，则顺序保持不变。",
    "头插法让新结点先指向旧首元，再更新 H.next。尾插法用 r 记住末结点，每次连接后把 r 移到新末尾。",
    "输入相同的序列，分别运行头插和尾插。注意新结点何时进入主链，以及尾指针如何避免重复遍历。",
    "两者均 O(n) · 除新链外 O(1)",
    "每次尾插都从 H 找到末尾会怎样？",
    "总访问量为 0 + 1 + … + (n−1)，因此建表时间增长到 O(n²)。",
    ["头插法", "尾插法"],
  ],
  [
    "查找",
    "沿 next 逐个检查",
    "按位查找关心走了几步，按值查找关心当前数据是否匹配。两者都必须留意链尾。",
    "第 1 个数据结点是 L->next。按位时每走一步计数加 1。按值时先检查 p 是否有效，再比较 p->data，利用短路求值保护解引用。",
    "分别查找首元、末元和一个不存在的值。比较统计面板中的比较次数和读取次数。",
    "最好 O(1) · 最坏 O(n) · 等概率成功平均 (n+1)/2 次访问",
    "重复值会返回哪一个？",
    "顺序扫描首次命中就退出，因此返回第一个匹配项的地址。",
    ["按位查找", "按值查找"],
  ],
  [
    "插入",
    "先接后继，再接前驱",
    "在 20 与 30 之间插入 25，必须先记住通往 30 的路。否则，原来的后半段就可能丢失。",
    "在第 i 位插入，先找到第 i−1 个结点 p。分配 s 后执行 s->next = p->next，再执行 p->next = s。头结点使 i = 1 也遵循同样的规则。",
    "停在两次连线之间，核对 p 和 s 的 next。尝试把两行对调，再看错误示例中的自环。",
    "定位 O(i) · 已知前驱时改链 O(1) · 最坏 O(n)",
    "长度为 n 时最大合法插入位是多少？",
    "n+1。此时前驱是末结点，新结点的 next 应为空。",
    ["按位插入", "头部插入", "尾部插入", "错误顺序"],
  ],
  [
    "删除",
    "先绕过，再释放",
    "删除第 i 项需要找到它的前驱 p，还要临时记下待删结点 q，方便最后释放。",
    "令 q = p->next，再让 p->next = q->next。此时 q 已脱离主链，但仍占有堆内存。最后执行 free(q) 或 delete q。",
    "观察断链和释放之间的那一步。切换内存视图，确认 q 的地址何时失效。",
    "定位 O(i) · 摘除与释放 O(1)",
    "先释放 q 再读取 q->next 可以吗？",
    "不可以。释放后访问旧地址属于未定义行为，教学模拟器会暂停并指出错误。",
    ["按位删除", "删除首元", "删除末元"],
  ],
  [
    "遍历与递归",
    "一步步走，或层层返回",
    "迭代把下一个地址放回 p。递归把余下的遍历交给下一层函数，每一层都保存自己的参数。",
    "递归以 p 为空作为出口。先输出再递归，结果与原表同序。把输出放在递归调用之后，就能按返回顺序输出。",
    "打开调用栈，观察同名变量 p 在各层的值。比较递归访问和逆序输出的结果。",
    "均为 O(n) 时间 · 迭代 O(1) 空间 · 递归 O(n) 栈空间",
    "逆序输出改变原链表吗？",
    "没有。输出顺序取决于何时访问，整个过程中没有写入 next。",
    ["遍历", "递归访问", "逆序输出"],
  ],
  [
    "进阶操作",
    "只移动指针，复用结点",
    "原地逆置维护两条链，一条已经逆序，一条尚未处理。每次从未处理部分移走一个结点。",
    "逆置时先保存后继，再改变方向。归并从两个有序段中取较小者。拆分在中点切断一条边。相邻去重只对有序表保证全局无重复。",
    "用 10,20,20,30 试去重。归并示例将输入分成两段并各自排序，随后把它们原地归并。拆分后 q 保留第二条链的入口。",
    "逆置、拆分、去重 O(n) · 归并 O(m+n) · 辅助空间 O(1)",
    "改变 p->next 前为什么要保存后继？",
    "没有其他入口时，一旦改写这条边，就无法找回未处理部分。",
    ["原地逆置", "有序归并", "中点拆分", "有序去重"],
  ],
  [
    "快慢指针",
    "让两个指针保持距离",
    "两名跑者从同一位置出发，一个每次走一步，另一个每次走两步。快者到达终点时，慢者大约走了一半。",
    "找倒数第 k 项时，让 fast 先走 k 步，再同速前进。检测环时改为一快一慢，进入环后相对距离每轮缩短一格。",
    "观察 fast 到达 NULL 时 slow 的位置。环检测示例会先将末结点接回首元，再验证是否相遇。",
    "时间 O(n) · 额外空间 O(1)",
    "为什么先检查 fast，再检查 fast->next？",
    "如果 fast 为空，短路求值会跳过右侧的解引用，从而避免非法访问。",
    ["找中点", "倒数第 k 项", "环检测"],
  ],
  [
    "常见错误",
    "让错误停在发生的那一行",
    "地址看起来像普通整数，是否可以使用却取决于指向的对象是否存在、是否仍处于生存期内。",
    "未初始化的指针没有可靠的目标。空指针没有目标。悬空指针的目标已经释放。断链后若失去所有入口，未释放的堆空间就会泄漏。",
    "先观察红色提示，再修正代码。空指针要先判断，释放前先断开引用，覆盖 next 前保留旧地址。",
    "检查单个指针 O(1) · 扫描整条链 O(n)",
    "发现不可达结点就一定发生泄漏了吗？",
    "不一定。若另一个变量仍保存入口，可能只是临时拆分。要检查所有仍然有效的引用。",
    ["空指针", "野指针", "释放后访问", "内存泄漏", "错误顺序", "安全删除"],
  ],
  [
    "比较与总结",
    "什么时候选择链表？",
    "播放列表中，已知当前曲目时插入下一首只需改几条边。若常常按编号随机跳转，顺序表通常更合适。",
    "顺序表依靠连续地址，可 O(1) 随机读取，插入可能移动 n 项。链表按位读取要 O(n)，已知前驱时插入只需 O(1)，还要为每个 next 留出空间。",
    "用同样的数据分别执行头部插入和尾部插入。对比花在定位与改链上的步骤。",
    "单链表 · 查找 O(n) · 已知前驱增删 O(1) · 总空间 O(n)",
    "链表插入总是比顺序表快吗？",
    "不一定。定位前驱也要耗时，顺序表在容量足够时尾插同样可以是 O(1)。",
    ["头部插入", "尾部插入", "遍历"],
  ],
  ...flowLessons,
  ...treeLessons,
  ...labLessons,
];
const alloc = "(Node*)malloc(sizeof(Node))";
export function example(
  op,
  values,
  pos,
  x,
  cpp = false,
  program = false,
  current = null
) {
  if (labIndex.has(op)) return labExample(op, values, pos, x, cpp, program);
  if (treeType(op)) return treeExample(op, values, pos, x, cpp, program);
  if (isArrayOp(op))
    return arrayExample(op, values, pos, x, cpp, program, current);
  if (kindOf(op) === "linkedStack") values = values.slice().reverse();
  let base = current ? structuredClone(current) : seed(values);
  let first = "Node *p = L->next;",
    body = "",
    helpers = "",
    ret = "void",
    name = "demo";
  const start = () => {
    base = seed([], false);
    ret = "Node *";
  };
  const n = chain(base).filter((o) => !o.head).length;
  const i =
    op.includes("头部") || op === "删除首元"
      ? 1
      : op === "尾部插入"
      ? n + 1
      : op === "删除末元"
      ? n
      : pos;
  const find =
    "Node *p = L;\nint j = 0;\nwhile (p && j < " +
    (i - 1) +
    ") {\n  p = p->next; // 沿链向后移动\n  j++;\n}\n";
  const init = "L = " + alloc + "; // 创建头结点\nL->next = NULL;\n";
  const visit = 'printf("%d ", p->data);';
  switch (op) {
    case "链栈压入":
      body =
        "Node *s = " +
        alloc +
        ";\ns->data = " +
        x +
        ";\ns->next = L->next; // 连接旧栈顶\nL->next = s; // 更新栈顶";
      break;
    case "链栈弹出":
      body =
        first +
        "\nif (!p) return;\n" +
        visit +
        "\nL->next = p->next; // 移走栈顶\nfree(p);\np = NULL;";
      break;
    case "链队入队":
    case "链队出队":
    case "末项出队":
      body =
        "Node *front = L;\nNode *rear = L;\nwhile (rear->next) rear = rear->next; // 建立队尾指针\n" +
        (op === "链队入队"
          ? "Node *s = " +
            alloc +
            ";\ns->data = " +
            x +
            ";\ns->next = NULL;\nrear->next = s; // 接在队尾之后\nrear = s; // 更新队尾"
          : "if (front == rear) return;\nNode *p = front->next;\n" +
            visit +
            "\nfront->next = p->next;\nif (rear == p) rear = front; // 空队时尾指针回到 H\nfree(p);\np = NULL;");
      break;
    case "递归求和":
      helpers =
        "int sum(Node *p) {\n  if (!p) return 0;\n  int rest = sum(p->next);\n  return p->data + rest;\n}\n\n";
      body = 'int total = sum(L->next);\nprintf("%d", total);';
      break;
    case "查看链栈顶":
    case "读取首元":
      body =
        first + " // 跳过头结点\nif (p) {\n  " + visit + " // 读取数据域\n}";
      break;
    case "指针别名":
      body =
        first +
        "\nif (!p) return;\nNode *q = p; // 复制同一个地址\nq->data = " +
        x +
        ";\n" +
        visit;
      break;
    case "取址解引用":
      body =
        first +
        '\nif (!p) return;\nint *a = &p->data;\nint v = *a;\nprintf("%d", v);';
      break;
    case "带头结点":
      start();
      body = init + "return L;";
      break;
    case "无头结点":
      start();
      body = "L = NULL; // 空表不分配哨兵\nreturn L;";
      break;
    case "头插法":
    case "尾插法": {
      start();
      const tail = op === "尾插法";
      body =
        init +
        (tail ? "Node *r = L;\n" : "") +
        "Node *s;\n" +
        values
          .map(
            (v) =>
              "s = " +
              alloc +
              ";\ns->data = " +
              v +
              ";\n" +
              (tail
                ? "s->next = NULL;\nr->next = s;\nr = s;"
                : "s->next = L->next;\nL->next = s;")
          )
          .join("\n") +
        "\nreturn L;";
      break;
    }
    case "按值查找":
      body =
        first +
        "\nwhile (p && p->data != " +
        x +
        ") {\n  p = p->next;\n}\nif (p) " +
        visit;
      break;
    case "按位查找":
      body = find + "if (!p) return;\np = p->next;\nif (p) " + visit;
      break;
    case "头部插入":
    case "按位插入":
    case "尾部插入":
    case "错误顺序":
      body =
        find +
        "if (!p) return;\nNode *s = " +
        alloc +
        ";\ns->data = " +
        x +
        ";\n" +
        (op === "错误顺序"
          ? "p->next = s; // 原后继丢失\ns->next = p->next; // s 指向了自己"
          : "s->next = p->next; // 先保存后继\np->next = s; // 再接上前驱");
      break;
    case "按位删除":
    case "删除首元":
    case "删除末元":
    case "安全删除":
      body =
        find +
        "if (!p || !p->next) return;\nNode *q = p->next;\np->next = q->next; // 绕过 q\nfree(q); // 归还内存\nq = NULL;";
      break;
    case "进入时输出":
    case "返回时输出":
    case "递归访问":
    case "逆序输出":
      helpers =
        "void walk(Node *p) {\n  if (!p) return;\n  " +
        (op === "递归访问" || op === "进入时输出"
          ? visit + "\n  walk(p->next);"
          : "walk(p->next);\n  " + visit) +
        "\n}\n\n";
      body = "walk(L->next);";
      break;
    case "原地逆置":
      body =
        first +
        "\nL->next = NULL;\nwhile (p) {\n  Node *q = p->next; // 记下未处理部分\n  p->next = L->next; // 翻转一条边\n  L->next = p;\n  p = q;\n}";
      break;
    case "有序归并": {
      const k = Math.ceil(values.length / 2),
        sort = (a) => a.sort((x, y) => x - y);
      base = seed([...sort(values.slice(0, k)), ...sort(values.slice(k))]);
      body =
        "Node *a = L->next;\nNode *b = L;\nfor (int i=0; i<" +
        k +
        "; i++) b=b->next;\nNode *q = b->next;\nb->next = NULL; // 切成两条有序链\nNode *r = L;\nwhile (a && q) {\n  if (a->data <= q->data) {\n    r->next = a;\n    a = a->next;\n  } else {\n    r->next = q;\n    q = q->next;\n  }\n  r = r->next;\n}\nif (a) r->next = a;\nelse r->next = q;";
      break;
    }
    case "有序去重":
      body =
        first +
        "\nwhile (p && p->next) {\n  Node *q = p->next;\n  if (p->data == q->data) {\n    p->next = q->next;\n    free(q);\n  } else p = p->next;\n}";
      break;
    case "找中点":
    case "中点拆分":
    case "环检测": {
      const loop = op === "环检测",
        split = op === "中点拆分";
      body =
        (loop
          ? "Node *r = L;\nwhile (r->next) r = r->next;\nr->next = L->next; // 构造一个环\n"
          : "") +
        "Node *slow = L->next;\nNode *fast = slow;\nif (!slow) return;\n" +
        (split ? "fast = fast->next;\n" : "") +
        "while (fast && fast->next) {\n  slow = slow->next;\n  fast = fast->next->next;\n" +
        (loop
          ? '  if (slow == fast) {\n    printf("cycle");\n    return;\n  }\n'
          : "") +
        "}\n" +
        (split
          ? "Node *q = slow->next;\nslow->next = NULL;"
          : loop
          ? 'printf("no cycle");'
          : 'printf("%d", slow->data);');
      break;
    }
    case "倒数第 k 项":
      body =
        "Node *fast = L->next;\nNode *slow = fast;\nfor (int j=0; j<" +
        i +
        '; j++) {\n  if (!fast) return;\n  fast = fast->next;\n}\nwhile (fast) {\n  fast = fast->next;\n  slow = slow->next;\n}\nprintf("%d", slow->data);';
      break;
    case "空指针":
      body = "Node *p = NULL;\n" + visit;
      break;
    case "野指针":
      body = "Node *p;\n" + visit;
      break;
    case "释放后访问":
      body = first + "\nif (!p) return;\nfree(p);\n" + visit;
      break;
    case "内存泄漏":
      body = "L->next = NULL; // 丢失整条数据链的入口";
      break;
    default:
      body =
        first +
        "\nwhile (p) {\n  " +
        visit +
        " // 访问当前结点\n  p = p->next; // 走向后继\n}";
  }
  let code =
    helpers +
    ret +
    " " +
    name +
    "(Node *L) {\n  " +
    body.replaceAll("\n", "\n  ").trimEnd() +
    "\n}";
  if (program) {
    const list = chain(base),
      pre = list
        .map(
          (o, i) =>
            "Node *n" +
            i +
            " = " +
            alloc +
            ";" +
            (o.head ? " // 创建头结点" : "") +
            "\n  n" +
            i +
            "->data = " +
            (o.data ?? 0) +
            ";\n  n" +
            i +
            "->next = NULL;" +
            (i ? "\n  n" + (i - 1) + "->next = n" + i + ";" : "")
        )
        .join("\n  ");
    code =
      "#include <stdio.h>\n#include <stdlib.h>\ntypedef struct Node {\n  int data;\n  struct Node *next;\n} Node;\n\n" +
      code +
      "\n\nint main() {\n  " +
      pre +
      "\n  Node *L = " +
      (list.length ? "n0" : "NULL") +
      ";\n  " +
      (ret === "void" ? "" : "L = ") +
      "demo(L);\n  return 0;\n}";
  }
  if (cpp)
    code = code
      .replaceAll(alloc, "new Node")
      .replaceAll("NULL", "nullptr")
      .replace(/free\((\w+)\)/g, "delete $1")
      .replace("#include <stdio.h>\n#include <stdlib.h>", "#include <iostream>")
      .replace(
        /printf\("%d( ?)", ([^;]+)\);/g,
        (_, space, a) => "std::cout << " + a + (space ? ' << " "' : "") + ";"
      )
      .replace(/printf\(("[^"]*")\);/g, "std::cout << $1;");
  return { code, base };
}
