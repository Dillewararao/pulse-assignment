import puppeteer from "puppeteer";
import fs from "fs";
import dayjs from "dayjs";

async function scrapeTrustRadius(companySlug, startDate, endDate) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  const page = await browser.newPage();

  // Real browser identity
  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
    "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
  );
  await page.setExtraHTTPHeaders({
    "accept-language": "en-US,en;q=0.9"
  });

  const url = `https://www.trustradius.com/products/${companySlug}/reviews`;
  console.log("Opening:", url);

  await page.goto(url, { waitUntil: "networkidle2", timeout: 0 });

  // Scroll to load all reviews
  for (let i = 0; i < 8; i++) {
    await page.evaluate(() => window.scrollBy(0, window.innerHeight));
    await new Promise(r => setTimeout(r, 1500));
  }

  // Extract reviews
  const reviews = await page.evaluate(() => {
    const data = [];

    document.querySelectorAll("article").forEach(article => {
      const text = article.innerText || "";
      if (text.length < 40) return;

      const title =
        article.querySelector("h3")?.innerText ||
        article.querySelector("h4")?.innerText ||
        "";

      const date =
        article.querySelector("time")?.getAttribute("datetime") ||
        article.querySelector("time")?.innerText ||
        "";

      const rating =
        article.querySelector('[aria-label*="out of"]')?.getAttribute("aria-label") ||
        "";

      const reviewer =
        article.querySelector("a[href*='/users/']")?.innerText ||
        "";

      data.push({
        title,
        review: text,
        date,
        rating,
        reviewer,
        source: "trustradius"
      });
    });

    return data;
  });

  await browser.close();

  // Filter by date
  const filtered = reviews.filter(r => {
    if (!r.date) return true;
    const d = dayjs(r.date);
    return d.isValid() && d.isAfter(startDate) && d.isBefore(endDate);
  });

  return filtered;
}

// ---------------- MAIN ----------------

(async () => {
  const [, , company, start, end, source] = process.argv;

  if (!company || !start || !end || source !== "trustradius") {
    console.log(
      "Usage: node scraper.js <company-slug> <startDate> <endDate> trustradius"
    );
    process.exit(1);
  }

  const data = await scrapeTrustRadius(
    company,
    dayjs(start),
    dayjs(end)
  );

  fs.writeFileSync("output.json", JSON.stringify(data, null, 2));
  console.log(`✅ Scraped ${data.length} reviews successfully`);
})();
