---
title: "Anki Everything"
summary: "Photograph anything and get one Anki card that teaches it: a vision model drafts the card, you check it, it lands in AnkiDroid."
kind: "Language"
demo: "https://demo.zhaoqingtan.de/anki-everything/"
code: "https://github.com/T-64/anki-everything"
order: 2
---

A German medicine box, a sign in the courtyard, a lecture slide: the things worth remembering are the ones you actually ran into. You take a photo, pick how it should become a card, and optionally ask one question. A vision model explains it following a prompt you write; for language learning it transcribes the text, picks the key sentences and breaks the words into their parts. You check the draft, then the card goes straight into AnkiDroid.

- **Android app** in React 19 and Capacitor. It writes through AnkiDroid's official ContentProvider API, so there is no add-on or fork.
- **Cloudflare Worker** (Hono) with D1, R2 and a Queue. Reading runs in the background, so you can close the app right after the shot.
- **Your prompt, a fixed contract.** The prompt decides how things are explained; the JSON output format is fixed in code, so the review screen always works.
- **Offline queue and idempotent writes.** Photos taken without a connection upload later, and retries never create duplicate cards.

The demo runs the real interface in your browser with made-up photos; the server, the model and AnkiDroid are replaced by a stand-in.
