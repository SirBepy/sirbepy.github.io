// Stands in for the Tauri runtime so the real Pomodoro Overlay UI runs inside a web page.
// Everything is invented and held in memory: stats live on the top window (shared by the overlay
// and the dashboard iframes) and vanish on reload. Injected before the app's own scripts.
(function () {
  var top = window.top;
  var shared;
  try { shared = top.__pomoDemo = top.__pomoDemo || { ev: seed(), bus: {} }; } catch (e) { shared = { ev: seed(), bus: {} }; }

  function seed() {
    var now = Date.now(), out = [], id = 0;
    function day(offset, plan) {
      var d = new Date(now); d.setDate(d.getDate() - offset); d.setHours(0, 0, 0, 0);
      plan.forEach(function (p) {
        var start = d.getTime() + (p[0] * 60 + p[1]) * 60000;
        out.push({ session_id: "s" + ++id, phase: p[2], start_ms: start, end_ms: start + p[3] * 60000, configured_seconds: p[3] * 60, ended_by: "natural" });
      });
    }
    var h = new Date(now).getHours();
    // Today: whatever fits before now, so the day never shows the future.
    var t = 8 * 60 + 30, today = [];
    for (var i = 0; i < 6 && t + 25 < new Date(now).getHours() * 60 + new Date(now).getMinutes() - 2; i++) {
      today.push([Math.floor(t / 60), t % 60, "work", 25]); t += 25;
      today.push([Math.floor(t / 60), t % 60, "short", 5]); t += 5;
    }
    day(0, today);
    [[1, 8], [2, 6], [3, 9], [4, 4], [5, 0], [6, 2]].forEach(function (c) {
      var plan = [], tt = 8 * 60 + 15 + c[0] * 7;
      for (var j = 0; j < c[1]; j++) {
        plan.push([Math.floor(tt / 60), tt % 60, "work", 25]); tt += 25;
        var long = j % 4 === 3;
        plan.push([Math.floor(tt / 60), tt % 60, long ? "long" : "short", long ? 15 : 5]); tt += long ? 15 : 5;
        if (j === 3) tt += 60;
      }
      day(c[0], plan);
    });
    return out;
  }

  var settings = { work_minutes: 25, short_break_minutes: 5, long_break_minutes: 15, sessions_before_long_break: 4, corner: "tl", width: 260, height: 180, idle_opacity: 0.3, sound_enabled: false, sound_path: null, volume: 0, autostart: false, always_on_top: true, auto_start_work: true, auto_start_break: true, return_to_corner_seconds: 3, fade_when: "running", reset_on_restart: false, editable_when_paused: false, ltr_time_entry: true, fullscreen_on_break: false, keep_awake_during_fullscreen: true, pause_music: "break", dnd_on_focus: true, click_through_modifier: "alt", keybind_pause: "Alt+Shift+2", keybind_skip: "Alt+Shift+1", keybind_show_hide: "Alt+Shift+4", keybind_snooze: "Alt+Shift+3", idle_gap_cap_minutes: 240, stats_retention_days: 30, meeting_detection_enabled: true, hide_from_capture: true, meeting_apps: "zoom, teams, slack", meeting_browsers: "chrome, edge", keybind_meeting_toggle: null, meeting_end_action: "break", meeting_break_fullscreen: false, overlay_form: "box", bar_monitor: "secondary", bar_edge: "top", bar_size: "medium", bar_thickness: 0, hide_when_widget_hosted: true, sleep_flags: "dnd", sleep_close_apps: "", sleep_dnd: true, sleep_schedule_enabled: true, sleep_start: "01:00", sleep_end: "09:00", gaming_flags: "dnd", gaming_close_apps: "", gaming_dnd: true, work_dnd: true, theme: "dark" };
  var mode = "work";
  // The real app asks the OS where the cursor is and whether Alt is down; a page only knows its own
  // pointer and the keys it sees, so both are tracked from events (Alt is also read from the top
  // page, because focus is usually outside the demo frame).
  var over = false, altHeld = false;
  var root = document.documentElement;
  root.addEventListener("mouseenter", function (e) { over = true; altHeld = e.altKey; });
  root.addEventListener("mouseleave", function () { over = false; });
  root.addEventListener("mousemove", function (e) { altHeld = e.altKey; });
  [window, top].forEach(function (w) {
    try {
      w.addEventListener("keydown", function (e) { if (e.key === "Alt") altHeld = true; });
      w.addEventListener("keyup", function (e) { if (e.key === "Alt") altHeld = false; });
      w.addEventListener("blur", function () { altHeld = false; });
    } catch (e) {}
  });

  // Dragging the page moves the demo window: the real app has an OS drag region, so every press that
  // is not on a control starts one, and the deltas go up to the landing page.
  if (top !== window) {
    root.addEventListener("mousedown", function (e) {
      var isOverlay = /index\.html$|\/$/.test(location.pathname);
      if (!isOverlay || e.button !== 0 || e.target.closest("button, input, select, textarea, a, .resize-handle, .timer-edit")) {
        top.postMessage({ lpDrag: "front" }, "*");
        return;
      }
      var x = e.screenX, y = e.screenY;
      top.postMessage({ lpDrag: "start" }, "*");
      function move(m) { top.postMessage({ lpDrag: "move", dx: m.screenX - x, dy: m.screenY - y }, "*"); }
      function up() { top.postMessage({ lpDrag: "end" }, "*"); document.removeEventListener("mousemove", move, true); document.removeEventListener("mouseup", up, true); }
      document.addEventListener("mousemove", move, true);
      document.addEventListener("mouseup", up, true);
    });
  }

  function emit(name, payload) {
    (shared.bus[name] || []).slice().forEach(function (fn) { try { fn({ event: name, payload: payload }); } catch (e) {} });
  }

  function invoke(cmd, args) {
    args = args || {};
    switch (cmd) {
      case "get_settings": case "kit_get_settings": return Promise.resolve(settings);
      case "get_stats_range":
        return Promise.resolve(shared.ev.filter(function (e) { return e.start_ms < args.endMs && (e.end_ms == null ? Date.now() : e.end_ms) > args.startMs; }));
      case "append_stats_event": shared.ev.push(args.event); emit("stats-updated"); return Promise.resolve(null);
      case "close_open_stats_event":
        for (var i = shared.ev.length - 1; i >= 0; i--) if (shared.ev[i].end_ms == null) { shared.ev[i].end_ms = args.endMs; shared.ev[i].ended_by = args.endedBy; break; }
        emit("stats-updated"); return Promise.resolve(null);
      case "get_modes_state": return Promise.resolve({ current: mode, conductor: "Conductor knows you are in " + mode[0].toUpperCase() + mode.slice(1) + " mode", state: "synced" });
      case "switch_mode": mode = args.mode; emit("modes-changed", { current: mode, conductor: "Conductor knows you are in " + mode[0].toUpperCase() + mode.slice(1) + " mode", state: "synced" }); return Promise.resolve(null);
      case "get_corner_position": return Promise.resolve([0, 0]);
      case "get_version_info": return Promise.resolve({ version: "0.3.36", name: "Pomodoro Overlay" });
      case "is_cursor_over_window": return Promise.resolve(over);
      case "is_modifier_held": return Promise.resolve(altHeld);
      case "media_pause_if_playing": return Promise.resolve(false);
      default: return Promise.resolve(null);
    }
  }

  function listen(name, fn) {
    (shared.bus[name] = shared.bus[name] || []).push(fn);
    return Promise.resolve(function () { shared.bus[name] = (shared.bus[name] || []).filter(function (f) { return f !== fn; }); });
  }

  var noop = function () { return Promise.resolve(); };
  var win = { listen: listen, setSize: noop, setPosition: noop, outerPosition: function () { return Promise.resolve({ x: 0, y: 0 }); }, outerSize: function () { return Promise.resolve({ width: 260, height: 180 }); }, scaleFactor: function () { return Promise.resolve(1); }, show: noop, hide: noop, close: noop, minimize: noop, startDragging: noop, isFullscreen: function () { return Promise.resolve(false); }, setFocus: noop, onMoved: function () { return Promise.resolve(function () {}); }, onResized: function () { return Promise.resolve(function () {}); }, label: "main" };
  window.__TAURI__ = { core: { invoke: invoke, convertFileSrc: function (p) { return p; } }, event: { listen: listen, emit: function (n, p) { emit(n, p); return Promise.resolve(); } }, window: { getCurrentWindow: function () { return win; } } };
  window.__TAURI_INTERNALS__ = { invoke: invoke, transformCallback: function () { return 1; }, metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main", windowLabel: "main" } }, convertFileSrc: function (p) { return p; } };
})();
