// Website Contact & Info Scraper
// -------------------------------
// Give it a list of website URLs. For each page it visits, it extracts:
//   - page title and meta description
//   - email addresses (from "mailto:" links and the page text)
//   - phone numbers (from "tel:" links)
//   - social media profile links (Facebook, Instagram, X/Twitter, LinkedIn, YouTube)
// Every result is saved as one row in the actor's dataset.

import { Actor } from 'apify';
import { CheerioCrawler } from 'crawlee';

// Apify entry point. Must be called before anything else.
await Actor.init();

// Read the input the user filled in on the Apify platform (or in INPUT.json locally).
const input = (await Actor.getInput()) ?? {};
const {
    startUrls = [{ url: 'https://apify.com' }],
    maxRequestsPerCrawl = 50,
} = input;

// Simple regex to find email addresses in raw page text.
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

// Which social networks we look for, and how to recognise their links.
const SOCIAL_NETWORKS = {
    facebook: /facebook\.com/i,
    instagram: /instagram\.com/i,
    twitter: /(twitter\.com|x\.com)/i,
    linkedin: /linkedin\.com/i,
    youtube: /youtube\.com|youtu\.be/i,
};

const crawler = new CheerioCrawler({
    // Hard cap on how many pages we fetch. Protects the user from runaway cost.
    maxRequestsPerCrawl,

    // Runs once for every page that loads successfully.
    // `$` is a jQuery-like helper for reading the HTML; `body` is the raw HTML.
    async requestHandler({ request, $, body, log }) {
        const url = request.loadedUrl ?? request.url;
        log.info(`Scraping ${url}`);

        const title = $('title').first().text().trim();
        const description = $('meta[name="description"]').attr('content')?.trim() ?? '';

        // --- Emails ---
        const emails = new Set();
        // 1) Clean source: explicit "mailto:" links.
        $('a[href^="mailto:"]').each((_, el) => {
            const addr = $(el).attr('href').replace(/^mailto:/i, '').split('?')[0].trim();
            if (addr) emails.add(addr.toLowerCase());
        });
        // 2) Anything that looks like an email in the page text.
        const textMatches = body.toString().match(EMAIL_REGEX) ?? [];
        for (const m of textMatches) {
            // Skip image/asset filenames that happen to match the pattern.
            if (!/\.(png|jpe?g|gif|svg|webp|css|js)$/i.test(m)) emails.add(m.toLowerCase());
        }

        // --- Phone numbers (from reliable "tel:" links) ---
        const phones = new Set();
        $('a[href^="tel:"]').each((_, el) => {
            const num = $(el).attr('href').replace(/^tel:/i, '').trim();
            if (num) phones.add(num);
        });

        // --- Social media links ---
        const socials = {};
        $('a[href]').each((_, el) => {
            const href = $(el).attr('href');
            if (!href || !href.startsWith('http')) return;
            for (const [name, pattern] of Object.entries(SOCIAL_NETWORKS)) {
                if (pattern.test(href)) {
                    socials[name] = socials[name] ?? new Set();
                    socials[name].add(href);
                }
            }
        });

        // Save one tidy row to the dataset.
        await Actor.pushData({
            url,
            title,
            description,
            emails: [...emails],
            phones: [...phones],
            facebook: [...(socials.facebook ?? [])],
            instagram: [...(socials.instagram ?? [])],
            twitter: [...(socials.twitter ?? [])],
            linkedin: [...(socials.linkedin ?? [])],
            youtube: [...(socials.youtube ?? [])],
            scrapedAt: new Date().toISOString(),
        });
    },

    // Runs if a page fails after all retries — we still record it so nothing is lost silently.
    async failedRequestHandler({ request, log }) {
        log.warning(`Failed to scrape ${request.url}`);
        await Actor.pushData({ url: request.url, error: 'Could not load this page' });
    },
});

// Start crawling from the user's URLs.
await crawler.run(startUrls);

// Tell Apify the run finished successfully.
await Actor.exit();
