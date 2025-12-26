# SaaS Review Scraper

## Objective
This project scrapes SaaS product reviews from third-party review platforms.
The script accepts a company slug, date range, and review source, and outputs
structured review data in JSON format.

---

## Supported Sources
- **TrustRadius** (Fully implemented and working)
- **G2** (Architecture implemented; review content is gated by bot protection)

---

## Tech Stack
- Node.js
- Puppeteer
- JavaScript (ES Modules)
- Day.js

---

## How It Works
1. Uses Puppeteer to launch a headless Chrome browser
2. Navigates to the product review page
3. Dynamically scrolls to load all reviews
4. Extracts review title, content, rating, reviewer, and date
5. Filters reviews based on the given date range
6. Outputs data to `output.json`

---

## Usage

### Install dependencies
```bash
npm install