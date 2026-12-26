chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

importScripts("time.js");

// Serialize tab handoffs so overlapping updates can't overwrite one another.
let writes = Promise.resolve();
chrome.runtime.onMessage.addListener(({ start, end }) => {
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return;
  writes = writes.then(async () => {
    const { usage } = await chrome.storage.local.get("usage");
    if (usage && usage.end >= end) return;
    await chrome.storage.local.set({ usage: totals(usage, start, end) });
  }).catch(console.error);
});
