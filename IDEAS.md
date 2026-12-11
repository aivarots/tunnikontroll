# Ideas

## Anonymous usage counter (GoatCounter)

There is no way to know whether teachers use Tunnikontroll: the quiz rides in the link's `#q=` hash
(never sent to a server), games go phone → teacher's tab over WebRTC, and GitHub Pages has no visitor
stats. Repo clones are the only signal, and they mix plugin installs with bots.

Plan (built and tested once on 2026-12-11, then set aside):

- Register a GoatCounter site (e.g. `tunnikontroll.goatcounter.com`), turn on Events in its settings.
- `site/js/config.js`: `window.TK_COUNT = "https://<code>.goatcounter.com/count";` — `""` turns it off.
- `site/opetaja.html` only, never `m.html` (students are children):

  ```js
  function count(event) {
    if (!window.TK_COUNT) return;
    const q = new URLSearchParams({p: event, t: event, e: "true", rnd: Math.random().toString(36).slice(2)});
    try { new Image().src = window.TK_COUNT + "?" + q; } catch (e) {}
  }
  ```

  Called at three points: `tunnikontroll-avatud` (end of a successful `loadText`), `tuba-loodud`
  (`$("create").onclick`, not when an old room is restored after a reload), `voor-alustatud`
  (`$("open").onclick`).
- Only the event name is sent: no quiz content, names or answers, no cookies. Say so in
  "Andmed ja privaatsus" on `site/index.html`.
- To test without polluting the counter, set `window.TK_COUNT` to a local URL in the console and watch
  the `/count?p=…` requests.
