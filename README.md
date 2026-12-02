# Tunnikontroll

Viieminutiline lõpuviktoriin matemaatikatunni lõpus, õpilaste telefonides — kasutamiseks igale
matemaatikaõpetajale Eestis.

- **Õpetaja ütleb AI-le teema** („Tee tunnikontroll: protsendi leidmine, 6. klass“). AI oskus
  (`plugin/skills/tunnikontroll/`) leiab riiklikust õppekavast õpitulemuse, kirjutab 6 küsimust kolmes versioonis
  (iga vale vastus on tüüpiline viga koos selgitusega), kontrollib arvutused koodiga ja annab lingi, milles küsimused on sees (`#q=…`, ei lähe serverisse).
- **Õpetaja klõpsab lingil** (või lohistab faili lehele opetaja.html), projektoril on QR-kood,
  kell ja edetabel.
- **Õpilased skaneerivad** ja mängivad; pärast tähtaega näeb igaüks oma vastuseid koos selgitustega.
- **Õpetaja salvestab Exceli**: tulemused, vastused küsimuste kaupa, vigade ülevaade.

Paigaldamine: Claude Code `/plugin install tunnikontroll --marketplace aivarots/tunnikontroll`; Codex
`codex plugin marketplace add aivarots/tunnikontroll`; ChatGPT (kooli konto) Admin → Plugins → Import marketplace
selle repo URL-iga; teised võimalused avalehel.

Serverit ei ole. Telefonid ühenduvad otse õpetaja brauseriaknaga (WebRTC, PeerJS); õpilaste nimed ja
vastused ei lähe kuhugi mujale. Avaleht: https://aivarots.github.io/tunnikontroll/

## Ehitus (for developers)

| Path | What |
|---|---|
| `site/` | The static site, published to GitHub Pages by `.github/workflows/pages.yml`. |
| `site/opetaja.html` | Teacher page = the host. Loads the quiz file, opens a PeerJS peer `tunnikontroll-<code>`, shows the QR, runs the shared clock, grades every answer, keeps the leaderboard, builds the Excel file (`TK.xlsx`, no library). Room state in `localStorage` for 12 h so a reload loses nothing. |
| `site/m.html` | Student game. Connects to the teacher's peer, gets its own questions (version, question and option order chosen by the host), sends each pick, receives the verdict. Never receives which option is right before answering. Reload resumes; the host's record wins. |
| `site/js/tk.js` | Shared helpers: room codes, PeerJS options, quiz-file check, xlsx writer. |
| `site/js/config.js` | Optional TURN servers for networks that block direct WebRTC. |
| `site/js/peerjs.min.js`, `qrcode.js` | Vendored: PeerJS 1.5.5 (MIT), qrcode-generator 1.4.4 (MIT). |
| `site/naidis/` | Sample quiz. |
| `plugin/` | The plugin: `plugin.json` (ChatGPT/Codex), `.claude-plugin/plugin.json` (Claude Code), `skills/tunnikontroll/`. The repo is its own marketplace: `.agents/plugins/marketplace.json` (ChatGPT workspace "Import marketplace", Codex) and `.claude-plugin/marketplace.json` (Claude Code). |
| `plugin/skills/tunnikontroll/` | The Agent Skill: `SKILL.md`, `references/` (question rules, file format, the national curricula verbatim), `scripts/kontrolli.py` (format + typography check). |
| `tools/paki_oskus.py` | Packs `site/tunnikontroll-oskus.zip` (the skill) and `site/tunnikontroll-plugin.zip` (the plugin); the Pages workflow runs it. Bump `version` in both plugin.json files when the skill changes. |

Message protocol (phone → host): `hello {cid}`, `join {cid, name, nick}`, `ans {cid, k, pick, ms}`,
`away {cid, away, awaySec}`, `done {cid, timeout}`. Host → phone: `state`, `game`, `res`, `open`,
`closed`, `review`, `error`; every message carries the host's `now` so phones follow the host clock.

Scoring: right answer 100 points + up to 50 for speed (−2 per second). One game per name per room.

Origin: built from the tunnikontroll used in a gymnasium maths course (G1D, Matemaatika 1–2, 2026),
which saved results to a Google Sheet; this version needs no account and no server.

Local test: `python -m http.server -d site 8765`, open `http://127.0.0.1:8765/opetaja.html`, and
`m.html#<code>` in another browser profile.
