---
title: "Scale Reader"
summary: "A cheap Bluetooth body-fat scale, read on my own Mac: weight and foot-to-foot impedance as trends, no account, no cloud."
demo: "https://demo.zhaoqingtan.de/scale-reader/"
order: 4
codeSoon: true
---

My scale only works through a vendor app that wants an account and shows twenty body numbers. Listening to its Bluetooth traffic showed that it measures just two things, weight and the impedance between the feet, and sends both in plain bytes. So the Mac now reads it directly, keeps every weighing on disk, and draws those two signals as trends.

- **Plaintext Bluetooth, decoded byte by byte.** Each result is an 11-byte frame with a checksum; the page shows how every field becomes kilograms and ohms.
- **Background capture on macOS.** A Swift listener and a small Python service run as login agents and store each weighing in SQLite behind a Unix socket. A panel slides into the top-right corner while you weigh.
- **Every derived number shows its formula.** The vendor's body-fat formula is reimplemented next to published equations, so you can see how little the impedance actually moves it.
- **Training next to the body.** Classes go on the same timeline, and the trend leaves out readings taken within 36 hours of training.

The demo runs the real page in your browser with made-up readings. If you own the same scale, Chrome or Edge can connect to it from the page.
