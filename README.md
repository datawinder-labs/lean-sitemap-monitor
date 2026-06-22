# Lean Sitemap Monitor 🚀

A highly optimized, single-worker local utility to monitor URL drift and status health directly via your sitemap parameters. It uses concurrent asynchronous worker arrays to check for dead ends before they compromise downstream pipelines.

## The Technical Problem
Websites suffer from continuous path drift. Over time, links get redirected, products get deleted, and old blog routes return `404 Not Found` responses. If an automated scraper or AI RAG processing queue tries to process these URLs, it throws execution errors, wasting computational processing time and network bandwidth on dead responses. 

This repository provides a lean, parameter-driven environment to scan links quickly using concurrent `HEAD` optimizations.

---

## 🚀 Usage Options

* **Option A: Run Locally (Free)** – Best for running fast debugging commands on sitemaps directly from your system console or staging environment.
* **Option B: Managed Cloud Production (Recommended)** – If you want to check long-running lists of thousands of URLs continuously, configure visual health tracking dashboards, and trigger automated Slack/Email webhooks when a path breaks without running loops on your own local system, run the **[Official Broken URL Monitor Actor on Apify](YOUR_APIFY_ACTOR_URL)**. It runs fully serverless for pennies.

---

## ⚙️ Core Configuration Parameters
This engine processes runs using five clean parameter inputs:
* `SITEMAP_URL`: The entry point XML sitemap target directory.
* `REQUEST_METHOD`: Defaults to `head` requests to inspect server status signatures rapidly without wasting bandwidth downloading whole page contents. Switches down to `get` if target hosts reject head protocols.
* `FOLLOW_REDIRECTS`: Set to `true` to track relocation jumps and identify if assets are alive at a new home or truly dead.
* `TIMEOUT_MS`: Hard limit cutoff duration to drop hanging socket allocations.
* `MAX_CONCURRENCY`: Hard cap processing threshold to protect engine resource allocation limits.

---

## Quick Start (Local Setup)

### 1. Clone & Install
```bash
git clone https://github.com/datawinder-labs/lean-sitemap-monitor.git
cd lean-sitemap-monitor
npm install
```

### 2. Configure Environment
Create a .env file in the root directory:
```
SITEMAP_URL=https://example.com/sitemap.xml
REQUEST_METHOD=head
FOLLOW_REDIRECTS=true
TIMEOUT_MS=10000
MAX_CONCURRENCY=10
```

### 3. Run the Check
```bash
npm start
```

---

## License
MIT