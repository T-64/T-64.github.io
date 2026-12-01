---
title: "Receipt Lens"
summary: "Paper receipts in; a ledger, price comparisons and German vocabulary out."
kind: "Finance"
demo: "https://demo.zhaoqingtan.de/receipt-lens/"
order: 3
---

I wanted to know what my first month in Germany actually cost. You photograph a receipt; a vision model reads every line; the app checks the numbers, books it to the right expense and turns the product names into German words to learn.

- **Read twice, cross-checked.** Each photo is read by two independent calls. Shop, total, card and time are compared, and the line sum is checked against the total and the tax table at the bottom of the receipt.
- **One precise question instead of a guess.** When something doesn't add up, the receipt waits with a question such as "which total is right?".
- **A ledger that doesn't double count.** Expenses typed in at the till are matched to receipts by amount and time; recurring costs like rent book themselves.
- **Price book.** Products are grouped across shops, so you see where eggs or milk are cheapest per piece, kg or litre.
- React PWA with an offline queue; Cloudflare Worker (Hono), D1, R2 and a nightly cron, all within the free tier.

In the demo the real server code runs in your browser on an in-browser SQLite database. Only the vision model is replaced by pre-written answers, and the shops, cards and receipts are made up.
