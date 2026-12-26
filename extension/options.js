const form = document.querySelector("form");
const input = document.querySelector("#rule");
const enabled = document.querySelector("#enabled");
const error = document.querySelector('[role="alert"]');
const tabs = document.querySelectorAll("nav button");
const list = document.querySelector("ul");
const empty = document.querySelector("#empty");
let rules = [];
let type = "all";

async function save(operation) {
  error.textContent = "";
  try {
    await operation;
    return true;
  } catch {
    error.textContent = "Couldn’t save this change. Please try again.";
    return false;
  }
}

function render() {
  const groups = {
    all: rules,
    exact: rules.filter(rule => !isPattern(rule)),
    glob: rules.filter(isPattern)
  };
  for (const tab of tabs) {
    const key = tab.dataset.type;
    tab.setAttribute("aria-pressed", key === type);
    tab.dataset.count = groups[key].length;
  }
  list.replaceChildren();
  for (const rule of groups[type]) {
    const item = document.createElement("li");
    const name = document.createElement("strong");
    name.textContent = isPattern(rule) ? rule : "r/" + rule;
    const badge = document.createElement("span");
    badge.textContent = isPattern(rule) ? "Pattern" : "Subreddit";
    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove " + rule);
    remove.onclick = () => save(storage.remove("ignore:" + rule));
    item.append(name, badge, remove);
    list.append(item);
  }
  empty.hidden = list.childElementCount > 0;
  empty.querySelector("strong").textContent = {
    all: "No filters yet", exact: "No subreddits yet", glob: "No patterns yet"
  }[type];
  empty.querySelector("p").textContent = type === "glob"
    ? "Try news* to hide subreddits beginning with news."
    : "Add a filter above or click “ignore” beside a subreddit on Old Reddit.";
}

for (const tab of tabs) {
  tab.onclick = () => {
    type = tab.dataset.type;
    render();
  };
}
enabled.onchange = async () => {
  if (!await save(storage.set({ enabled: enabled.checked }))) enabled.checked = !enabled.checked;
};
input.oninput = () => error.textContent = "";
form.onsubmit = async event => {
  event.preventDefault();
  const rule = normalize(input.value);
  if (!/^[a-z0-9_*?]+$/.test(rule)) {
    error.textContent = "Use letters, numbers, underscores, * or ? with an optional r/ prefix.";
  } else if (rules.includes(rule)) {
    error.textContent = "This filter is already on your list.";
  } else if (await save(storage.set({ ["ignore:" + rule]: true }))) {
    input.value = "";
    type = "all";
    render();
  }
  input.focus();
};
watchSettings((saved, active) => {
  rules = saved;
  enabled.disabled = false;
  enabled.checked = active;
  render();
});
