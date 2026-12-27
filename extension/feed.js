// Reddit can serve the classic layout on the main domain by account preference.
const classicFeed = document.querySelector(".sitetable.linklisting, .thing.link[data-subreddit]");
if (classicFeed && !document.body.classList.contains("comments-page") && !location.pathname.includes("/comments/")) {
  const selector = ".thing.link[data-subreddit]";
  let ignored = () => false;
  let saved = new Set();

  function update(post) {
    const name = normalize(post.dataset.subreddit);
    if (!name) return;
    post.classList.toggle("bennit-hidden", ignored(name));
    const link = post.querySelector(".tagline a.subreddit");
    if (!link) return;
    if (link.nextElementSibling?.classList.contains("bennit-ignore")) {
      link.nextElementSibling.textContent = saved.has(name) ? "ignored" : "ignore";
      return;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "bennit-ignore";
    button.textContent = saved.has(name) ? "ignored" : "ignore";
    button.title = "Ignore r/" + name;
    button.setAttribute("aria-label", button.title);
    button.addEventListener("click", async event => {
      event.stopPropagation();
      try {
        await storage.set({ ["ignore:" + name]: true });
        button.textContent = "ignored";
      } catch {
        button.textContent = "retry";
      }
    });
    link.after(button);
  }

  watchSettings((rules, enabled) => {
    saved = new Set(rules);
    const patterns = rules.filter(isPattern);
    ignored = name => enabled && (saved.has(name) || patterns.some(p => matches(p, name)));
    document.querySelectorAll(selector).forEach(update);
  });

  // Infinite scrolling can insert a single post or a whole new listing.
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE || node.matches(".bennit-ignore")) continue;
        const post = node.closest(selector);
        if (post) update(post);
        node.querySelectorAll(selector).forEach(update);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}
