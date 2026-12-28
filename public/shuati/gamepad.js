"use strict";

// Standard Gamepad layout. Keep the controller optional for touch-only browsers.
(() => {
  const settingsKey = "changfeng.shuati.rumble";
  const padIcon = $("#pad"), tips = $("#pad-tips");
  let pad = null, cursor = null, enabled = true, blocked = false;
  let frame = 0, idle = 0, previous = null, direction = 0, repeatAt = 0;
  let generation = 0, phone = false, onlyRight = false;
  try {
    enabled = localStorage.getItem(settingsKey) !== "off";
    onlyRight = localStorage.getItem(settingsKey + ".onlyRight") === "on";
  } catch { /* Session only */ }

  function actuator() {
    return pad?.vibrationActuator || pad?.hapticActuators?.[0];
  }
  function patternText() {
    return onlyRight ? "答对强震两次，答错不震动。" : "答对强震两次，答错轻震一次。";
  }
  function settings() {
    modal("手柄设置", `
      <p id="pad-status" role="status"></p>
      <dl class="pad-guide">
        <dt><kbd>↑ ↓</kbd></dt><dd>左摇杆或十字键移动光标</dd>
        <dt><kbd>A</kbd></dt><dd>选中选项，多选时再次按下可取消</dd>
        <dt><kbd>X</kbd></dt><dd>提交多选，也可选中确认按钮后按 A</dd>
        <dt><kbd>LT</kbd> <kbd>RT</kbd></dt><dd>上一题 / 下一题</dd>
        <dt><kbd>B</kbd> <kbd>Y</kbd></dt><dd>返回 / 收藏</dd>
        <dt><kbd>菜单</kbd></dt><dd>打开答题卡</dd>
      </dl>
      <button class="pad-switch" data-pad="toggle" role="switch"><span>答题震动</span><strong></strong></button>
      <button class="pad-switch" data-pad="onlyRight" role="switch"><span>仅答对时震动</span><strong></strong></button>
      <div class="pad-tools">
        <button data-pad="right">测试答对</button><button data-pad="wrong">测试答错</button>
      </div>
      <p id="pad-report" role="status">${patternText()}模拟考试交卷前不提示对错。</p>`);
    updateSettings();
  }
  function updateSettings() {
    const status = $("#pad-status");
    if (!status) return;
    const motor = actuator();
    const canRumble = !!(motor?.playEffect || motor?.pulse);
    status.textContent = blocked || !navigator.getGamepads
      ? "当前浏览器无法读取手柄，请检查浏览器权限或换用支持手柄的浏览器。"
      : !pad ? "连接手柄后，在当前页面按任意键唤醒。按键说明按 Xbox 标准布局标注。"
      : "手柄已连接" + (pad.mapping === "standard" ? "" : " · 非标准布局，按键可能不同") +
        (canRumble ? " · 可测试震动" : navigator.vibrate ? " · 将尝试用手机震动" : " · 当前设备未提供震动接口");
    const toggle = dialog.querySelector(".pad-switch");
    toggle.setAttribute("aria-checked",String(enabled));
    toggle.querySelector("strong").textContent = enabled ? "开" : "关";
    const reward = dialog.querySelector('[data-pad="onlyRight"]');
    reward.disabled = !enabled;
    reward.setAttribute("aria-checked",String(onlyRight));
    reward.querySelector("strong").textContent = onlyRight ? "开" : "关";
    for (const b of dialog.querySelectorAll(".pad-tools button")) {
      b.disabled = !pad || !enabled || (onlyRight && b.dataset.pad === "wrong");
    }
  }
  function stopEffects() {
    generation++;
    try {
      if (phone) navigator.vibrate(0);
      phone = false;
      actuator()?.reset?.()?.catch?.(() => {});
    } catch { /* Some drivers don't support reset. */ }
  }
  async function feedback(correct, test = false) {
    if (!pad || !enabled || document.hidden || !document.hasFocus()) return;
    if (!correct && onlyRight) {
      stopEffects();
      return;
    }
    const token = ++generation, motor = actuator();
    const report = message => {
      if (test && token === generation && $("#pad-report")) $("#pad-report").textContent = message;
    };
    const duration = correct ? 240 : 85;
    const strong = correct ? 1 : 0.18, weak = correct ? 1 : 0.35;
    async function pulse() {
      if (motor?.playEffect) {
        const result = await motor.playEffect("dual-rumble", {
          startDelay: 0, duration, weakMagnitude: weak, strongMagnitude: strong
        });
        if (result === "preempted" || result === false) throw Error("Interrupted");
      } else if (motor?.pulse) {
        if (await motor.pulse(correct ? 1 : 0.3, duration) === false) throw Error("Unavailable");
      } else throw Error("No gamepad motor");
    }
    try {
      const start = performance.now();
      await pulse();
      if (correct && token === generation) {
        // Some implementations resolve immediately, others when the motor stops.
        await new Promise(resolve => setTimeout(resolve,Math.max(0, duration+110-(performance.now()-start))));
        if (token !== generation) return;
        await pulse();
      }
      report(correct ? "已发送两次强震。" : "已发送一次轻震。");
    } catch {
      if (token !== generation) return;
      try { phone = !!navigator.vibrate?.(correct ? [duration,110,duration] : duration); } catch { phone = false; }
      report(phone ? "手柄震动不可用，已请求手机震动。" : "未能触发震动。请检查手柄、连接方式和浏览器支持。");
    }
  }
  dialog.addEventListener("click", event => {
    const action = event.target.closest("[data-pad]")?.dataset.pad;
    if (!action) return;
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
    if (dialog.open) return Array.from(dialog.querySelectorAll("button:enabled"));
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
  function render(reset) {
    if (!pad) return;
    const multiSubmit = !!main.querySelector(".commit");
    tips.innerHTML = session
      ? `<kbd>↑↓</kbd> 选择　<kbd>A</kbd> 选中　${multiSubmit ? "<kbd>X</kbd> 提交　" : ""}<kbd>LT</kbd> / <kbd>RT</kbd> 翻题`
      : "<kbd>↑↓</kbd> 选择　<kbd>A</kbd> 确认　<kbd>B</kbd> 返回";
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
  function press(button) {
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
  function sample(p) {
    const held = i => {
      const b = p.buttons[i];
      return !!b && (b.pressed || b.value >= (previous?.[i] ? 0.25 : 0.55));
    };
    const keys = [0,1,2,3,6,7,9,12,13,14,15];
    const data = {};
    for (const i of keys) data[i] = held(i);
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
    if (pad?.index === next?.index && pad?.id === next?.id) { pad = next; return; }
    if (pad) stopEffects();
    pad = next;
    previous = null;
    direction = 0;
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
    if (pad) stopEffects();
  }
  function wake() {
    clearTimeout(idle);
    if (navigator.getGamepads && !frame && !document.hidden) frame = requestAnimationFrame(poll);
  }
  window.quizPad = {render, feedback, settings};
  window.addEventListener("gamepadconnected",wake);
  window.addEventListener("gamepaddisconnected",wake);
  window.addEventListener("blur",pause);
  window.addEventListener("focus",wake);
  window.addEventListener("pageshow",wake);
  window.addEventListener("pagehide",pause);
  document.addEventListener("visibilitychange",() => document.hidden ? pause() : wake());
  wake();
})();
