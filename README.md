# Website Contact & Info Scraper

Give it a list of website URLs and it extracts, for each page:

- **Page title** and **meta description**
- **Email addresses** (from `mailto:` links and page text)
- **Phone numbers** (from `tel:` links)
- **Social media links** — Facebook, Instagram, X/Twitter, LinkedIn, YouTube

Perfect for building lead lists, enriching company data, or auditing your own sites.

## Input

| Field | Description |
|-------|-------------|
| `startUrls` | The websites you want to scrape. |
| `maxRequestsPerCrawl` | Safety cap on how many pages to process (default: 50). |

### Example input

```json
{
    "startUrls": [
        { "url": "https://apify.com" },
        { "url": "https://example.com" }
    ],
    "maxRequestsPerCrawl": 50
}
```

## Output

Each result row looks like:

```json
{
    "url": "https://apify.com",
    "title": "Apify: Full-stack web scraping and data extraction platform",
    "description": "Cloud platform for web scraping...",
    "emails": ["hello@apify.com"],
    "phones": ["+420123456789"],
    "facebook": ["https://facebook.com/apify"],
    "instagram": [],
    "twitter": ["https://twitter.com/apify"],
    "linkedin": ["https://linkedin.com/company/apify"],
    "youtube": [],
    "scrapedAt": "2026-06-25T12:00:00.000Z"
}
```

You can export the dataset as JSON, CSV, Excel, or via the API.
