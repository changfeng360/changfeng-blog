import { seed } from "./machine.js";

export const flowLessons = [
  [
    "顺序栈",
    "最后放入，最先取出",
    "把 10、20、30 依次压进栈。能直接拿到的是最上方的 30。栈把插入和删除都限制在同一端。",
    "本章约定 top 指向下一个可写位置。有效区间是 [0, top)，因此栈顶下标为 top−1。入栈先写 A[top] 再增加 top，出栈先减 top 再读取。",
    "入栈 40 时，在写入和移动 top 之间暂停。切换到出栈，观察 top 减小后原来的数字是否还留在内存中。",
    "入栈、出栈与读栈顶均为 O(1)",
    "为什么查看栈顶不用移动 top？",
    "查看只读 A[top−1]，有效区间没有改变。",
    ["入栈", "出栈", "读取栈顶", "连续出栈"],
    "编辑器把最近的操作压在撤销栈顶，按一次撤销就取出最近的一条。",
    "stack",
  ],
  [
    "栈的边界",
    "空栈和满栈都不能越界",
    "数组的容量是可用格子的数量，下标从 0 开始。容量为 6 时，最后一个可写位置是 5。",
    "top 为 0 表示空，top 等于容量表示满。把先检查、后操作的顺序颠倒，会读到 A[−1] 或写入 A[6]。",
    "先播放满栈保护，再切换到越界入栈。看两条轨迹在哪里分开。空栈示例会主动清空输入。",
    "判空与判满均为 O(1)",
    "top 等于容量时能读栈顶吗？",
    "能，实际栈顶为 A[top−1]。只是不能再压入新元素。",
    ["满栈保护", "越界入栈", "空栈保护", "越界出栈"],
    "固定容量的历史记录需要在写入前决定是拒绝操作、扩容，还是丢弃旧记录。",
    "stack",
  ],
  [
    "链栈",
    "让链表的第一项做栈顶",
    "把结点挂到链首，出栈时也从链首取走。每次只需改变少数几条指针。",
    "输入顺序为栈底到栈顶。这里保留头结点 H，H.next 指向栈顶。压入时先令 s 指向旧栈顶，再让 H 指向 s。出栈要在释放前保存后继。",
    "比较链栈和顺序栈的出栈。后者只缩小有效区间，前者还要释放一个结点。",
    "栈顶操作 O(1) · n 个结点占 O(n)",
    "为什么不用单链表的表尾做栈顶？",
    "即使记住尾指针，删除表尾仍需找到前驱，通常要从头遍历。",
    ["链栈压入", "链栈弹出", "查看链栈顶"],
    "无法预先确定嵌套深度时，可以用链式栈逐个申请保存上下文的空间。",
    "linkedStack",
  ],
  [
    "栈与进制转换",
    "为什么余数要倒着读？",
    "把十进制 13 除以 2，依次得到余数 1、0、1、1。第一次算出的是最低位，书写时却要先写最高位。",
    "每次把 n 除以基数，余数入栈，商作为新的 n。商为 0 后依次出栈，得到从高到低的各位数字。",
    "观察 13 的二进制结果 1101。改用八进制时，比较每次的商、余数和栈的最大深度。",
    "正整数 n 的时间和辅助空间均为 O(log n)",
    "输入 0 时应该输出什么？",
    "应直接输出一个 0，否则普通的 while(n > 0) 会跳过全部入栈过程。",
    ["转二进制", "转八进制"],
    "整数格式化时可以先得到低位数字，再利用栈倒置这些数字的顺序。",
    "convert",
  ],
  [
    "递归与调用栈",
    "函数暂停在哪里？",
    "递归调用会暂时保留当前函数的参数和返回位置。到达递归出口后，最后进入的调用先返回。",
    "沿链表逐层调用。若输出在递归之前，就从首项开始打印。若放在递归之后，就要等待子调用返回，输出顺序随之反转。",
    "打开调用栈。比较进入时输出和返回时输出，找出指针为 NULL 的那一帧。再试试递归求和，观察局部变量 rest。",
    "时间 O(n) · 调用栈 O(n)",
    "逆序输出会反转 next 吗？",
    "不会。只改变了打印发生的时刻，没有写入任何 next。",
    ["进入时输出", "返回时输出", "递归求和"],
    "遍历目录时，每一层调用都需要记住自己正在处理哪个目录。",
    "recursive",
  ],
  [
    "顺序队列",
    "队尾进，队首出",
    "按 10、20、30 的顺序排队。10 最早到，所以最先离开。队列将插入和删除安排在不同的端点。",
    "front 指向待取出的第一项，rear 指向下一次写入位置。有效区间为 [front, rear)。删除后把 front 增加 1，无需移动后面的元素。",
    "运行出队，切换到深入模式。注意 10 的内存没有清零，但已经离开了队列。",
    "不搬移元素时，入队与出队均为 O(1)",
    "front 与 rear 相等表示什么？",
    "表示没有有效元素。顺序队列的长度为 rear−front。",
    ["入队", "出队", "读取队首", "连续出队"],
    "打印机收到多个任务时，可以按照任务到达的顺序打印。",
    "queue",
  ],
  [
    "假溢出",
    "左边明明还有空位",
    "顺序队列已经向右走到数组末端。即使前面的元素出了队，rear 也不会自动向左移动。",
    "当 rear 等于容量而 front 大于 0 时，右端已无可写位置，左边却有闲置空间。可以把有效区间搬到开头，也可以改为循环使用下标。",
    "比较拒绝入队与搬移后入队。观察每一次复制的源下标和目标下标，检查元素先后次序。",
    "集中搬移最坏 O(n) · 额外空间 O(1)",
    "从高下标向低下标搬移时，复制从哪一头开始？",
    "这里目标区间位于源区间左侧，应从第一项开始向后复制，避免覆盖尚未读取的元素。",
    ["假溢出演示", "搬移后入队"],
    "固定长度的接收缓冲区如果每次都搬移数据，持续输入时会产生大量额外复制。",
    "queue",
  ],
  [
    "循环队列",
    "走过末尾，回到起点",
    "把数组的最后一格与第一格想象成相邻位置。实际内存仍然连续，环形来自下标的计算方式。",
    "使用 (rear+1) % M 推进队尾。front 指向队首，rear 指向下一个可写位置。这里保留一个空位，用来区分空队和满队。",
    "默认有 6 格，rear 在 5。入队后观察 5 如何变为 0。再试「跨界出队」，看队首绕回到哪里。",
    "单次操作 O(1) · 可用容量 M−1",
    "为什么不能直接用 rear−front 求长度？",
    "绕回后 rear 可能比 front 小。应使用 (rear−front+M) % M。",
    ["循环入队", "循环出队", "跨界出队", "计算队长"],
    "音频环形缓冲区可以重复使用同一段内存。读写位置沿环移动，不必整体搬移样本。",
    "ring",
  ],
  [
    "循环队列判满",
    "最后一格为什么留空？",
    "仅看两个下标，很难区分恰好绕了一整圈和完全没写过。预留一个位置可以消除歧义。",
    "当 front == rear 时队空。当 (rear+1) % M == front 时队满。保留的位置会移动，任何一格都可能在下次入队时被使用。",
    "切换满队检查与空队检查。再执行满队出入，看看出队一次后能否写进上一个保留位置。",
    "时间 O(1) · 用一个空位区分两种状态",
    "如果想用足所有位置呢？",
    "可增加计数器 count。count 为 0 表示空，等于 M 表示满，每次入队和出队同步更新。",
    ["满队检查", "空队检查", "满队出入"],
    "环形日志满时可以拒绝新记录，也可显式移走最旧的记录。两种策略需要由应用决定。",
    "ring",
  ],
  [
    "链队列",
    "最后一个元素离开时",
    "带头结点的链队列从表尾入队，从表头出队。把 front 和 rear 同时保留下来，就无需每次从头找尾。",
    "这里 front 指向头结点 H，rear 指向最后一个数据结点。删除唯一的元素后，必须令 rear 重新指向 H，再释放旧队尾。",
    "播放末项出队。在释放结点前暂停，观察 front 与 rear 是否已经汇合。示例开头的遍历用于从现有链表建立尾指针。",
    "维护好首尾指针后，入队和出队均为 O(1)",
    "忘记更新 rear 有什么后果？",
    "rear 会指向已释放的地址。后续写入 rear->next 将访问失效内存。",
    ["链队入队", "链队出队", "末项出队"],
    "任务调度器可以在尾部加入新任务，同时从首部取出等待时间最长的任务。",
    "linkedQueue",
  ],
  [
    "双端队列",
    "两端都可以操作",
    "双端队列允许两端进出。只使用一端时可以模拟栈，限制在一端插入而另一端删除时可以模拟队列。",
    "沿用保留空位的环形下标。头插要先向前移动 front，尾删也要先退回 rear。下标后退时用 (i−1+M) % M，避免负数。",
    "在 front 为 0 时执行队首加入。比较队尾取出，弄清为什么要先改变 rear 再读取数组。",
    "四种端点操作均为 O(1)",
    "直接计算 (0−1) % 6 会发生什么？",
    "在 C/C++ 中结果为 −1。先加一个容量，就能得到合法的下标 5。",
    ["队首加入", "队尾加入", "队首取出", "队尾取出"],
    "滑动窗口求最大值时，可从尾部淘汰较小的候选，再从头部移走过期的下标。",
    "ring",
  ],
  [
    "栈与队列对比",
    "同一批数据，两种顺序",
    "输入 10、20、30、40。如果把它们全部取出，栈会先给出 40，队列会先给出 10。",
    "两者都可以用数组实现。差异在于取出时选择哪一端，栈从最近一次写入的位置取，队列从最早仍有效的位置取。",
    "让两个游标读取同一数组。每一轮先显示出栈的值，再显示出队的值。试试回文输入，想想只看输出是否一定能区分结构。",
    "全部取出 O(n) · 每次取出 O(1)",
    "深度优先和广度优先各更适合哪一种？",
    "深度优先要先回到最近的分叉，常用栈。广度优先要先处理较早发现的顶点，常用队列。",
    ["同步对比", "栈顺序", "队列顺序"],
    "浏览器回退要先访问最近的页面。打印队列一般先处理等待时间最长的任务。",
    "compare",
  ],
];
export const flowInfo = (op) => flowLessons.find((l) => l[8].includes(op));
export const kindOf = (op) =>
  op === "栈顺序" ? "stack" : op === "队列顺序" ? "queue" : flowInfo(op)?.[10];
export const isArrayOp = (op) =>
  ["stack", "queue", "ring", "convert", "compare"].includes(kindOf(op));
export const fixedInput = (op) =>
  ["空栈保护", "越界出栈", "空队检查"].includes(op)
    ? []
    : ["满栈保护", "越界入栈"].includes(op)
    ? [10, 20, 30, 40, 50, 60]
    : ["满队检查", "满队出入"].includes(op)
    ? [10, 20, 30, 40, 50]
    : op === "末项出队"
    ? [10]
    : op === "跨界出队"
    ? [10, 20, 30]
    : null;
export function defaults(op) {
  const values =
    fixedInput(op) ??
    (op === "循环入队"
      ? [10, 20]
      : op === "同步对比" || op === "栈顺序" || op === "队列顺序"
      ? [10, 20, 30, 40]
      : [10, 20, 30]);
  return {
    input: values.join(", "),
    pos:
      op === "跨界出队"
        ? 5
        : kindOf(op) === "ring" && op !== "队首加入"
        ? 3
        : 0,
    x: kindOf(op) === "convert" ? 13 : 40,
  };
}
export function arrayExample(op, values, pos, x, cpp, program, resume = null) {
  const kind = kindOf(op),
    isStack = kind === "stack" || kind === "convert",
    ring = kind === "ring",
    n = values.length;
  const cap =
    kind === "convert"
      ? Math.max(3, x.toString(op === "转二进制" ? 2 : 8).length)
      : 6;
  const front =
      resume?.front ??
      (flowInfo(op)[0] === "假溢出" ? cap - n : ring ? pos : 0),
    rear = ring ? (front + n) % cap : front + n;
  const cells = resume ? resume.cells.slice() : Array(cap).fill(0);
  if (kind !== "convert")
    values.forEach((v, i) => (cells[(front + i) % cap] = v));
  const top = kind === "convert" ? 0 : n;
  const def = { kind, cap, front, rear, top, cells };
  const init =
    "int A[" +
    cap +
    "] = {" +
    cells.join(", ") +
    "};\n" +
    (kind === "compare" ? "int top = " + top + ";\n" : "") +
    (isStack
      ? "int top = " + top + ";"
      : "int front = " + front + ";\nint rear = " + rear + ";");
  const print = (v) => 'printf("%d ", ' + v + ");";
  const push = "A[top] = " + x + "; // 写入第一个空位\ntop++; // 扩大有效区间";
  const pop = "top--; // 退回原栈顶\n" + print("A[top]");
  const take =
    print("A[front]") +
    "\n" +
    (ring ? "front = (front + 1) % 6;" : "front++;") +
    " // 移过队首";
  const put =
    "A[rear] = " +
    x +
    "; // 写入队尾\n" +
    (ring ? "rear = (rear + 1) % 6;" : "rear++;") +
    " // 推进队尾";
  const block = (condition, body, other = "") =>
    condition +
    " {\n  " +
    body.replaceAll("\n", "\n  ") +
    "\n}" +
    (other ? ' else {\n  printf("' + other + '");\n}' : "");
  let body;
  switch (op) {
    case "同步对比":
      body = block(
        "while (top > 0 && front < rear)",
        "top--; // 先从栈顶取出\n" +
          print("A[top]") +
          "\n" +
          print("A[front]") +
          " // 再读取队首\nfront++;"
      );
      break;
    case "入栈":
    case "满栈保护":
      body = block("if (top < 6)", push, "FULL");
      break;
    case "越界入栈":
      body = push;
      break;
    case "出栈":
    case "空栈保护":
      body = block("if (top > 0)", pop, "EMPTY");
      break;
    case "越界出栈":
      body = pop;
      break;
    case "读取栈顶":
      body = block("if (top > 0)", print("A[top - 1]"), "EMPTY");
      break;
    case "连续出栈":
    case "栈顺序":
      body = block("while (top > 0)", pop);
      break;
    case "转二进制":
    case "转八进制": {
      const b = op === "转二进制" ? 2 : 8;
      body =
        "int n = " +
        x +
        ';\nif (n == 0) printf("0");\n' +
        block(
          "while (n > 0)",
          "A[top] = n % " +
            b +
            "; // 余数压栈\ntop++;\nn = n / " +
            b +
            "; // 只保留商"
        ) +
        "\n" +
        block("while (top > 0)", 'top--;\nprintf("%d", A[top]);');
      break;
    }
    case "入队":
    case "假溢出演示":
      body = block("if (rear < 6)", put, "FULL");
      break;
    case "出队":
    case "循环出队":
    case "跨界出队":
    case "队首取出":
      body = block("if (front != rear)", take, "EMPTY");
      break;
    case "读取队首":
      body = block("if (front != rear)", print("A[front]"), "EMPTY");
      break;
    case "连续出队":
    case "队列顺序":
      body = block("while (front < rear)", take);
      break;
    case "搬移后入队":
      body =
        "int len = rear - front;\n" +
        block(
          "for (int i=0; i<len; i++)",
          "A[i] = A[front+i]; // 逐项向左复制"
        ) +
        "\nfront = 0;\nrear = len;\n" +
        block("if (rear < 6)", put, "FULL");
      break;
    case "循环入队":
    case "队尾加入":
      body = block("if ((rear + 1) % 6 != front)", put, "FULL");
      break;
    case "计算队长":
      body = "int size = (rear - front + 6) % 6;\n" + print("size");
      break;
    case "空队检查":
      body = block("if (front == rear)", 'printf("EMPTY");');
      break;
    case "满队检查":
      body = block("if ((rear + 1) % 6 == front)", 'printf("FULL");');
      break;
    case "满队出入":
      body =
        block("if (front != rear)", take) +
        "\n" +
        block("if ((rear + 1) % 6 != front)", put, "FULL");
      break;
    case "队首加入":
      body = block(
        "if ((rear + 1) % 6 != front)",
        "front = (front - 1 + 6) % 6;\nA[front] = " + x + ";",
        "FULL"
      );
      break;
    case "队尾取出":
      body = block(
        "if (front != rear)",
        "rear = (rear - 1 + 6) % 6;\n" + print("A[rear]"),
        "EMPTY"
      );
      break;
    default:
      throw Error("缺少示例：" + op);
  }
  let code =
    (program ? "#include <stdio.h>\nint main()" : "void demo()") +
    " {\n  " +
    (init + "\n" + body + (program ? "\nreturn 0;" : "")).replaceAll(
      "\n",
      "\n  "
    ) +
    "\n}";
  if (cpp)
    code = code
      .replace("#include <stdio.h>", "#include <iostream>")
      .replace(
        /printf\("%d( ?)", ([^;]+)\);/g,
        (_, space, a) => "std::cout << " + a + (space ? ' << " "' : "") + ";"
      )
      .replace(/printf\(("[^"]*")\);/g, "std::cout << $1;");
  return { code, base: { ...seed([], false), flow: def } };
}
