"use strict";

// Standard Gamepad layout. Keep the controller optional for touch-only browsers.
(() => {
  const settingsKey = "changfeng.shuati.rumble";
  const layoutKey = "changfeng.shuati.controllerLayout";
  let layout = "auto", isPS = false, raw = "", model = "";
  const padIcon = $("#pad"), tips = $("#pad-tips");
  let connectedId = null, connectedIndex = null;
  let pad = null, cursor = null, enabled = true, blocked = false;
  let frame = 0, idle = 0, previous = null, direction = 0, repeatAt = 0;
  let generation = 0, phone = false, onlyRight = false;
  try {
    const preference = localStorage.getItem(layoutKey);
    if (preference === "ps" || preference === "xbox") layout = preference;
    enabled = localStorage.getItem(settingsKey) !== "off";
    onlyRight = localStorage.getItem(settingsKey + ".onlyRight") === "on";
  } catch { /* Session only */ }

  function sonyModel(id) {
    if (/dualsense[ -]?edge|0df2/i.test(id)) return "DualSense Edge";
    if (/dual[ -]?sense|0ce6|0e5f|ps5/i.test(id)) return "DualSense";
    if (/dual[ -]?shock[ -]?4|05c4|09cc|0ba0|ps4/i.test(id)) return "DualShock 4";
    if (/playstation|054c|sony|^wireless controller$/i.test(id)) return "PlayStation";
    return "";
  }
  function configure() {
    model = sonyModel(pad?.id || "");
    isPS = layout === "ps" || (layout === "auto" && !!model);
    raw = "";
    // A standardized pad already has × at button 0. Only translate raw reports.
    if (isPS && pad && pad.mapping !== "standard" &&
        (pad.axes.length >= 8 || pad.buttons.length < 16)) {
      const a = pad.axes;
      raw = a.length === 8 && ((a[2] < -0.6 && a[5] < -0.6) ||
        (pad.buttons.length === 13 && a[3] > -0.6 && a[4] > -0.6)) ? "linux" : "hid";
    }
    previous = null;
    direction = 0;
  }
  const faces = {
    confirm: ["A", "叉", "M5 5L19 19M19 5L5 19"],
    back: ["B", "圆圈", "M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0"],
    submit: ["X", "方块", "M4 4h16v16H4z"],
    star: ["Y", "三角", "M12 3L22 20H2z"]
  };
  function keycap(key) {
    const face = faces[key];
    if (face && isPS) {
      return `<kbd class="ps-key ps-${key}" aria-label="${face[1]}键"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${face[2]}"/></svg></kbd>`;
    }
    const names = isPS ? {prev:"L2",next:"R2",sheet:"OPTIONS"} : {prev:"LT",next:"RT",sheet:"菜单"};
    return `<kbd>${face ? face[0] : names[key]}</kbd>`;
  }
  function guide() {
    return `<dt><kbd>↑ ↓</kbd></dt><dd>左摇杆或十字键移动光标</dd>
      <dt>${keycap("confirm")}</dt><dd>选中选项，多选时再次按下可取消</dd>
      <dt>${keycap("submit")}</dt><dd>提交多选答案</dd>
      <dt>${keycap("prev")} ${keycap("next")}</dt><dd>上一题 / 下一题</dd>
      <dt>${keycap("back")} ${keycap("star")}</dt><dd>返回 / 收藏</dd>
      <dt>${keycap("sheet")}</dt><dd>打开答题卡${isPS && touchIndex() >= 0 ? "，也可按下触摸板" : ""}</dd>`;
  }
  function touchIndex() {
    if (!isPS || !pad) return -1;
    if (raw === "hid" && pad.buttons.length === 14) return 13;
    return !raw && pad.buttons.length > 17 ? 17 : -1;
  }
  // WebHID is optional. Only the controller picked by the user receives output.
  const senseFilters = [0x0ce6, 0x0df2].map(productId => ({ vendorId:0x054c, productId }));
  let direct = null, choosing = false;
  const canChoose = !!navigator.hid?.requestDevice;
  function outputId(device) {
    if (!senseFilters.some(f => f.vendorId === device.vendorId && f.productId === device.productId)) return 0;
    const ids = new Set();
    function collect(list) {
      for (const c of list || []) {
        for (const r of c.outputReports || []) ids.add(r.reportId);
        collect(c.children);
      }
    }
    collect(device.collections);
    return ids.has(0x31) ? 0x31 : ids.has(2) ? 2 : 0;
  }
  async function sendMotors(link, strong, weak) {
    const bt = link.id === 0x31;
    const packet = new Uint8Array(bt ? 77 : 47);
    const offset = bt ? 2 : 0;
    packet[offset] = 3; // Only classic compatible rumble and haptics select.
    packet[offset + 2] = Math.round(255 * weak);
    packet[offset + 3] = Math.round(255 * strong);
    if (bt) {
      packet[0] = (link.seq++ & 15) << 4;
      packet[1] = 0x10;
      // Bluetooth includes the HID output header and report ID in the CRC.
      let crc = 0xffffffff;
      for (const byte of [0xa2, link.id, ...packet.subarray(0,-4)]) {
        crc ^= byte;
        for (let i=0; i<8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
      }
      new DataView(packet.buffer).setUint32(packet.length - 4, ~crc, true);
    }
    return link.device.sendReport(link.id, packet);
  }
  function directPulse(link, strong, weak, duration) {
    link.cancel?.();
    return new Promise((resolve,reject) => {
      let timer;
      // Queue a zero report on every exit, including loss of focus and interruption.
      const finish = (error) => {
        if (link.cancel !== finish) return;
        link.cancel = null;
        clearTimeout(timer);
        return sendMotors(link,0,0).then(() => error ? reject(error) : resolve(), reject);
      };
      link.cancel = finish;
      timer = setTimeout(finish, duration);
      sendMotors(link,strong,weak).catch(finish);
    });
  }
  function note(text) {
    const report = $("#pad-report");
    if (report && dialog.open) report.textContent = text;
  }
  async function releaseDirect() {
    const link = direct;
    if (!link) return;
    direct = null;
    try {
      await link.cancel?.();
      if (link.device.opened) await link.device.close();
    } catch { /* The controller may already be unplugged. */ }
    updateSettings();
  }
  async function chooseDirect() {
    if (choosing) return;
    if (direct) {
      generation++;
      await releaseDirect();
      note("已切回浏览器默认震动。");
      return;
    }
    if (!canChoose) return;
    choosing = true;
    updateSettings();
    try {
      const devices = await navigator.hid.requestDevice({filters:senseFilters});
      if (!devices.length) return note("未选择手柄，仍使用浏览器默认震动。");
      const device = devices.find(d => outputId(d));
      if (!device) return note("无法识别震动接口，请用 USB 数据线连接 DualSense 后重试。");
      if (!device.opened) await device.open();
      stopEffects();
      direct = {device, id:outputId(device), seq:0, cancel:null};
      note("震动已直连。请点「测试答对」检查手感。");
    } catch (err) {
      note(err.name === "SecurityError" ? "请用鼠标或触屏点击连接，并允许浏览器访问手柄。" :
        "连接失败。请关闭可能占用手柄的软件，用 USB 数据线连接后重试。");
    } finally {
      choosing = false;
      updateSettings();
    }
  }
  navigator.hid?.addEventListener?.("disconnect", e => {
    if (direct?.device === e.device) {
      generation++;
      releaseDirect();
      note("DualSense 已断开，请重新连接。");
    }
  });
  window.addEventListener("pagehide", () => { generation++; releaseDirect(); });

  function motors() {
    return [...new Set([pad?.vibrationActuator, ...Array.from(pad?.hapticActuators || [])])]
      .filter(m => m && (m.playEffect || m.pulse));
  }
  function patternText() {
    return onlyRight ? "答对长震一次，答错不震动。" : "答对长震一次，答错短震两次，均为强震。";
  }
  function settings() {
    modal("手柄设置", `
      <div class="pad-layout" role="group" aria-label="手柄布局">
        <button data-pad="layout" data-layout="auto">自动</button>
        <button data-pad="layout" data-layout="ps">PlayStation</button>
        <button data-pad="layout" data-layout="xbox">Xbox</button>
      </div>
      <p id="pad-status" role="status"></p>
      <button class="pad-switch" data-pad="toggle" role="switch"><span>答题震动</span><strong></strong></button>
      <button class="pad-switch" data-pad="onlyRight" role="switch"><span>仅答对时震动</span><strong></strong></button>
      <div id="sense-box" hidden>
        <button class="pad-switch" data-pad="sense"></button>
        <p id="sense-info"></p>
      </div>
      <div class="pad-tools">
        <button data-pad="right">测试答对</button><button data-pad="wrong">测试答错</button>
      </div>
      <p id="pad-report" role="status">${patternText()}模拟考试交卷前不提示对错。</p>
      <dl class="pad-guide">${guide()}</dl>`);
    updateSettings();
  }
  function updateSettings() {
    const status = $("#pad-status");
    if (!status) return;
    dialog.querySelector(".pad-guide").innerHTML = guide();
    for (const b of dialog.querySelectorAll("[data-layout]")) {
      b.setAttribute("aria-pressed",String(b.dataset.layout === layout));
    }
    const sense = $("#sense-box");
    const choice = sense.querySelector("button");
    sense.hidden = !direct && !isPS && !model && layout === "xbox";
    choice.hidden = !canChoose;
    choice.disabled = sense.hidden || !canChoose || choosing || (!enabled && !direct);
    choice.textContent = choosing ? "正在连接…" : direct ? "断开直连" : "连接 DualSense 震动";
    $("#sense-info").textContent = direct
      ? "DualSense · " + (direct.id === 2 ? "USB" : "蓝牙") + " 震动直连 · 仅本次打开有效"
      : canChoose ? "PS5 手柄没震感？点击连接，在弹窗中选择手柄，再测试答对。"
      : "此浏览器不支持震动直连。可在电脑上用 Chrome 或 Edge 打开，推荐使用 USB 数据线。";
    const channel = direct ? "震动直连" : motors().length ? "浏览器震动可测试" : "未检测到手柄震动接口";
    status.textContent = blocked || !navigator.getGamepads
      ? "此浏览器无法读取按键，请检查手柄权限。"
      : !pad ? "连接手柄后，在本页按任意键唤醒。"
      : (isPS ? model || "PlayStation" : "Xbox 布局") + " · 已连接" + (raw ? " · 兼容模式" : "") + " · " + channel;
    const toggle = dialog.querySelector('[data-pad="toggle"]');
    toggle.setAttribute("aria-checked",String(enabled));
    toggle.querySelector("strong").textContent = enabled ? "开" : "关";
    const reward = dialog.querySelector('[data-pad="onlyRight"]');
    reward.disabled = !enabled;
    reward.setAttribute("aria-checked",String(onlyRight));
    reward.querySelector("strong").textContent = onlyRight ? "开" : "关";
    for (const b of dialog.querySelectorAll(".pad-tools button")) {
      b.disabled = (!pad && !direct) || !enabled || (onlyRight && b.dataset.pad === "wrong");
    }
  }
  function stopEffects() {
    generation++;
    try {
      if (phone) navigator.vibrate(0);
      phone = false;
      if (direct) direct.cancel?.();
      else for (const motor of motors()) motor.reset?.()?.catch?.(() => {});
    } catch { /* Some drivers don't support reset. */ }
  }
  let busyUntil = 0, muteReward = false;
  async function feedback(correct, test = false, celebration = false) {
    if ((!pad && !direct) || !enabled || document.hidden || !document.hasFocus()) return;
    if (!celebration) {
      muteReward = !correct && onlyRight;
      busyUntil = performance.now()+500;
    }
    if (!correct && onlyRight) {
      stopEffects();
      return;
    }
    const token = ++generation, link = direct;
    const report = message => {
      if (test && token === generation && $("#pad-report")) $("#pad-report").textContent = message;
    };
    // Leave a small timing margin below the two short pulses, excluding the pause.
    const shortMs = 150, gapMs = 120;
    const duration = celebration ? 105 : correct ? 280 : shortMs;
    const strong = celebration ? 0.38 : 1, weak = celebration ? 0.82 : 1;
    let secondPulse = false;
    async function pulse() {
      if (link) return directPulse(link,strong,weak,duration);
      for (const motor of motors()) {
        if (motor.playEffect) {
          try {
            const result = await motor.playEffect("dual-rumble", {
              startDelay: 0, duration, weakMagnitude: weak, strongMagnitude: strong
            });
            if (result === undefined || result === true || result === "complete") return;
          } catch { /* Try a legacy pulse interface next. */ }
        }
        if (token !== generation) return;
        if (motor.pulse) {
          try { if (await motor.pulse(weak, duration) !== false) return; }
          catch { /* Try another actuator. */ }
        }
        if (token !== generation) return;
      }
      throw Error("No gamepad motor");
    }
    try {
      const start = performance.now();
      await pulse();
      if (!correct && token === generation) {
        // Some implementations resolve immediately, others when the motor stops.
        await new Promise(resolve => setTimeout(resolve,Math.max(0, duration+gapMs-(performance.now()-start))));
        if (token !== generation) return;
        secondPulse = true;
        await pulse();
      }
      report((link ? "DualSense 直连" : "浏览器") + (correct ? `已发送一次强震指令（${duration} 毫秒）。` : `已发送两次强震指令（每次 ${duration} 毫秒）。`) +
        (!link && isPS && canChoose ? "没震感可试上方的直连。" : ""));
    } catch {
      if (token !== generation) return;
      if (link) {
        await releaseDirect();
        if (token !== generation) return;
        note("震动直连中断，请用 USB 数据线重新连接。");
        if (!test && !dialog.open) toast("DualSense 震动中断，请重新连接");
        return;
      }
      if (celebration) return;
      try { phone = !!navigator.vibrate?.(correct || secondPulse ? duration : [duration,gapMs,duration]); } catch { phone = false; }
      report(phone ? "手柄震动不可用，已请求手机震动。" : "未能触发震动。请检查手柄、连接方式和浏览器支持。");
    }
  }
  dialog.addEventListener("click", event => {
    const button = event.target.closest("[data-pad]");
    const action = button?.dataset.pad;
    if (!action) return;
    if (action === "sense") {
      chooseDirect();
      return;
    }
    if (action === "layout") {
      layout = button.dataset.layout;
      try { localStorage.setItem(layoutKey,layout); } catch { /* Session only */ }
      configure();
      updateSettings();
      if (pad) {
        renderTips();
        mark(button);
      }
      return;
    }
    if (action === "toggle") {
      enabled = !enabled;
      if (!enabled) stopEffects();
      try { localStorage.setItem(settingsKey,enabled ? "on" : "off"); } catch { /* Session only */ }
      $("#pad-report").textContent = enabled ? patternText() : "已关闭答题震动。";
      updateSettings();
    } else if (action === "onlyRight") {
      onlyRight = !onlyRight;
      stopEffects();
      try { localStorage.setItem(settingsKey + ".onlyRight",onlyRight ? "on" : "off"); } catch { /* Session only */ }
      $("#pad-report").textContent = patternText();
      updateSettings();
    } else feedback(action === "right",true);
  });

  function targets() {
    if (dialog.open) return Array.from(dialog.querySelectorAll("button:enabled, .award-rules summary, .award-row"));
    if (session) return Array.from(main.querySelectorAll(".option:enabled, .commit:enabled"));
    return Array.from(main.querySelectorAll("button:enabled"));
  }
  function mark(node, scroll = false) {
    cursor?.classList.remove("pad-cursor");
    cursor = node || null;
    if (!cursor) return;
    cursor.classList.add("pad-cursor");
    if (scroll) cursor.scrollIntoView({block:"nearest",inline:"nearest"});
  }
  function renderTips() {
    const submit = main.querySelector(".commit") ? keycap("submit") + " 提交　" : "";
    tips.innerHTML = session
      ? `<kbd>↑↓</kbd> 选择　${keycap("confirm")} 选中　${submit}${keycap("prev")} / ${keycap("next")} 翻题`
      : `<kbd>↑↓</kbd> 选择　${keycap("confirm")} 确认　${keycap("back")} 设置`;
  }
  function render(reset) {
    if (!pad) return;
    renderTips();
    const list = targets();
    let target;
    if (dialog.open) {
      target = dialog.querySelector('[aria-current="true"]') || list[0];
    } else if (session) {
      const old = cursor?.dataset.index;
      target = !reset && old !== undefined ? list.find(n => n.dataset.index === old) : null;
      target ||= list.find(n => n.getAttribute("aria-pressed") === "true") || list[0];
    } else {
      target = main.querySelector(".hero button") || list[0];
    }
    mark(target);
  }
  dialog.addEventListener("close", () => { if (!dialog.open) render(true); });

  function move(delta) {
    const list = targets();
    if (!list.length || (dialog.open && list.length === 1)) {
      (dialog.open ? dialog : window).scrollBy(0,delta*130);
      return;
    }
    const i = list.indexOf(cursor);
    const next = i < 0 ? 0 : (i + delta + list.length) % list.length;
    mark(list[next],true);
  }
  // Mark only actions triggered by a real controller press, never taps while paired.
  let inputDevice = "";
  function press(button) {
    inputDevice = model || direct ? "ps" : /xbox|xinput|045e/i.test(pad?.id||"") ? "xb" :
      layout==="ps" ? "ps" : layout==="xbox" ? "xb" : "";
    try { dispatch(button); } finally { inputDevice = ""; }
  }
  function dispatch(button) {
    if (dialog.open) {
      if (button === 1) dialog.close();
      else if (button === 0) cursor?.click();
      return;
    }
    if (button === 0) {
      cursor?.click();
    } else if (button === 1) {
      if (session) home();
      else settings();
    } else if (session) {
      if (button === 6) main.querySelector('[data-action="prev"]')?.click();
      if (button === 7) main.querySelector(".actions .primary")?.click();
      if (button === 2) main.querySelector(".commit")?.click();
      if (button === 3) main.querySelector(".favorite")?.click();
      if (button === 9) main.querySelector('[data-action="sheet"]')?.click();
    }
  }
  // Map the native face-button order to the same actions as a standard pad.
  const faceOrder = {hid:[1,2,0,3],linux:[0,1,3,2]};
  function sample(p) {
    const held = (i, action = i) => {
      const b = p.buttons[i];
      return !!b && (b.pressed || b.value >= (previous?.[action] ? 0.25 : 0.55));
    };
    const data = {};
    for (let i=0; i<4; i++) data[i] = held(raw ? faceOrder[raw][i] : i,i);
    const touch = touchIndex();
    data[9] = held(9) || (touch >= 0 && held(touch,9));
    for (const i of [6,7]) {
      const axis = raw === "linux" ? (i === 6 ? 2 : 5) : i - 3;
      const value = raw && p.axes.length >= 6 ? p.axes[axis] : -1;
      data[i] = held(i) || value > (previous?.[i] ? 0.12 : 0.45);
    }
    if (!raw) {
      for (const i of [12,13,14,15]) data[i] = held(i);
    } else if (p.axes.length >= 10) {
      // A single hat axis runs clockwise from north. Neutral can be 0 or >1.
      const hat = p.axes[9];
      const step = Math.round((hat + 1) * 3.5);
      const valid = hat !== 0 && Math.abs(hat) <= 1;
      data[12] = valid && [7,0,1].includes(step);
      data[13] = valid && [3,4,5].includes(step);
    } else if (p.axes.length >= 8) {
      data[12] = p.axes[7] < -0.5;
      data[13] = p.axes[7] > 0.5;
    }
    const y = p.axes[1] || 0;
    const up = data[12] || data[14] || y <= (direction === -1 ? -0.34 : -0.6);
    const down = data[13] || data[15] || y >= (direction === 1 ? 0.34 : 0.6);
    data.dir = Number(down) - Number(up);
    return data;
  }
  function process(p,now) {
    const last = previous;
    const current = previous = sample(p);
    // A button used to wake or reconnect a controller must not answer a question.
    if (!last) {
      direction = current.dir;
      repeatAt = Infinity;
      return;
    }
    const edge = [1,9,6,7,2,3,0].find(i => current[i] && !last[i]);
    if (edge !== undefined) {
      direction = current.dir;
      repeatAt = Infinity;
      press(edge);
    } else if (current.dir !== direction) {
      direction = current.dir;
      if (direction) move(direction);
      repeatAt = now + 430;
    } else if (direction && now >= repeatAt) {
      move(direction);
      repeatAt = now + 155;
    }
  }
  function connect(next) {
    if ((!pad && !next) || (next && next.index === connectedIndex && next.id === connectedId)) {
      pad = next;
      return;
    }
    connectedIndex = next?.index ?? null;
    connectedId = next?.id ?? null;
    if (pad) stopEffects();
    pad = next;
    configure();
    padIcon.classList.toggle("connected",!!pad);
    tips.hidden = !pad;
    if (pad) render(true);
    else mark(null);
    updateSettings();
  }
  function poll(now) {
    frame = 0;
    if (document.hidden || !document.hasFocus()) return;
    let pads = [];
    try { pads = Array.from(navigator.getGamepads()).filter(p => p && p.connected !== false); }
    catch { blocked = true; connect(null); updateSettings(); return; }
    blocked = false;
    connect(pads.find(p => p.index === pad?.index) || pads[0] || null);
    if (pad) {
      process(pad,now);
      frame = requestAnimationFrame(poll);
    } else idle = setTimeout(wake,1000);
  }
  function pause() {
    cancelAnimationFrame(frame);
    clearTimeout(idle);
    frame = 0;
    previous = null;
    direction = 0;
    if (pad || direct) stopEffects();
  }
  function wake() {
    clearTimeout(idle);
    if (navigator.getGamepads && !frame && !document.hidden) frame = requestAnimationFrame(poll);
  }
  configure();
  function celebrate() {
    if (performance.now() < busyUntil || (muteReward && onlyRight && performance.now()<busyUntil+500)) return;
    return feedback(true,false,true);
  }
  window.quizPad = {render, feedback, settings, input:()=>inputDevice, muteAchievement:()=>muteReward && onlyRight && performance.now()<busyUntil, celebrate, focus:mark};
  window.addEventListener("gamepadconnected",wake);
  window.addEventListener("gamepaddisconnected",wake);
  window.addEventListener("blur",pause);
  window.addEventListener("focus",wake);
  window.addEventListener("pageshow",wake);
  window.addEventListener("pagehide",pause);
  document.addEventListener("visibilitychange",() => document.hidden ? pause() : wake());
  wake();
})();
