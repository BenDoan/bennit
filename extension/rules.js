const storage = chrome.storage.local;

function normalize(input) {
  return input.trim().replace(/^\/?r\//i, "").replace(/\/$/, "").toLowerCase();
}

function isPattern(rule) {
  return /[*?]/.test(rule);
}

// Backtrack only to the most recent star to avoid exponential regex searches.
function matches(pattern, name) {
  let i = 0, j = 0, star = -1, retry = 0;
  while (j < name.length) {
    if (pattern[i] === "*") {
      star = i++;
      retry = j;
    } else if (pattern[i] === "?" || pattern[i] === name[j]) {
      i++;
      j++;
    } else if (star !== -1) {
      i = star + 1;
      j = ++retry;
    } else {
      return false;
    }
  }
  while (pattern[i] === "*") i++;
  return i === pattern.length;
}

function watchSettings(render) {
  async function refresh() {
    const data = await storage.get(null);
    const rules = Object.keys(data).filter(key => key.startsWith("ignore:"))
      .map(key => key.slice(7)).sort();
    render(rules, data.enabled !== false);
  }
  storage.onChanged.addListener(changes => {
    if (Object.keys(changes).some(key => key === "enabled" || key.startsWith("ignore:"))) refresh();
  });
  refresh();
}
