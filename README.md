# Bennit for Old Reddit

In Chrome, open `chrome://extensions`, enable **Developer mode**, and click **Load unpacked**. Select the `extension` directory containing manifest.json. Refresh any open Reddit tabs. No build or server is required.

Click **ignore** next to a subreddit in an Old Reddit listing to hide its posts. Direct comment pages remain accessible. Open Bennit from Chrome’s Extensions menu to remove entries, add rules, or pause filtering. Rules match whole names without regard to case. For example, `r/cats` matches cats, `cat*` matches names starting with cat, and `cat?` matches cat plus one character. A lone `*` hides all matching feed entries.

The clock shows hours, minutes and seconds for today and the current week. It runs while a Reddit tab is visible and focused, even when you’re reading without interacting. It uses local midnight and Monday as boundaries. It appears in the Old Reddit account bar or in the lower right on other supported pages (www, new, sh and the bare reddit.com domain). Filtering works on the classic layout at old.reddit.com, www.reddit.com and reddit.com.

Rules and aggregate time counters stay in Chrome local extension storage. The timer saves every five seconds and on loss of focus. Abrupt exits may lose the last few seconds. No browsing URLs are stored.

Run `node --test` from the repository root to test matching and time calculations.
