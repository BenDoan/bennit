(() => {
  const clock = document.createElement("span");
  clock.id = "bennit-clock";
  clock.title = "Focused Reddit time · Local time · Week starts Monday";
  const header = document.getElementById("header-bottom-right");
  if (header) header.prepend(clock);
  else document.body.append(clock);

  let usage;
  let start = null;
  let interval;

  function draw() {
    const now = Date.now();
    const current = totals(usage, start ?? now, now);
    clock.textContent = "Today " + duration(current.today) + " · Week " + duration(current.weekly);
  }

  function flush() {
    const end = Date.now();
    if (start !== null && end > start) {
      // Bound time attributed to a suspended browser or sleeping computer.
      const since = Math.max(start, end - 6000);
      usage = totals(usage, since, end);
      chrome.runtime.sendMessage({ start: since, end }).catch(console.error);
    }
    start = end;
  }

  function sync() {
    const active = !document.hidden && document.hasFocus();
    if (active && start === null) {
      start = Date.now();
      interval = setInterval(() => {
        if (document.hidden || !document.hasFocus()) return stop();
        if (Date.now() - start >= 5000) flush();
        draw();
      }, 1000);
    } else if (!active) {
      stop();
    }
    draw();
  }

  function stop() {
    clearInterval(interval);
    if (start !== null) flush();
    start = null;
    draw();
  }

  function receive(value) {
    if (!usage || value?.end >= usage.end) usage = value;
    draw();
  }
  chrome.storage.local.onChanged.addListener(changes => {
    if (changes.usage) receive(changes.usage.newValue);
  });
  chrome.storage.local.get("usage").then(data => receive(data.usage));
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("focus", sync);
  window.addEventListener("blur", stop);
  window.addEventListener("pagehide", stop);
  window.addEventListener("pageshow", sync);
  sync();
})();
