import "dotenv/config";
import Parser from "rss-parser";
import { categorize } from "./categorize.js";
import { pool } from "../db/client.js";
import { SOURCES, type Source } from "./sources.js";

const FEED_TIMEOUT_MS = 10_000;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const SNIPPET_LENGTH = 300;
const TRACKING_PARAMS = new Set([
  "fbclid",
  "gclid",
  "dclid",
  "gbraid",
  "wbraid",
  "msclkid",
  "mc_cid",
  "mc_eid",
  "igshid",
  "yclid",
  "_hsenc",
  "_hsmi",
  "mkt_tok",
  "vero_id",
  "oly_anon_id",
  "oly_enc_id",
  "wickedid",
  "ncid",
  "spm",
  "sr_share",
]);

const parser = new Parser();

type FeedItem = Parser.Item & {
  contentSnippet?: string;
  summary?: string;
};

type SourceResult = {
  name: string;
  fetched: number;
  fresh: number;
  inserted: number;
  error?: string;
};

function isDatabaseError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const code = "code" in error ? String(error.code) : "";
  return (
    code.startsWith("08") ||
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "ETIMEDOUT" ||
    code === "ECONNRESET" ||
    code === "57P01" ||
    code === "53300"
  );
}

function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, value: string) => String.fromCodePoint(Number(value)))
    .replace(/&#x([0-9a-f]+);/gi, (_, value: string) => String.fromCodePoint(parseInt(value, 16)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

function stripHtml(input: string): string {
  return decodeEntities(
    input
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function cutSnippet(text: string): string {
  if (text.length <= SNIPPET_LENGTH) {
    return text;
  }
  const sliced = text.slice(0, SNIPPET_LENGTH);
  const lastSpace = sliced.lastIndexOf(" ");
  const trimmed = (lastSpace > 200 ? sliced.slice(0, lastSpace) : sliced).trim();
  return `${trimmed}…`;
}

function cleanUrl(raw: string, baseUrl: string): string | null {
  try {
    const url = new URL(raw, baseUrl);
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) {
      const lower = key.toLowerCase();
      if (lower.startsWith("utm_") || TRACKING_PARAMS.has(lower)) {
        url.searchParams.delete(key);
      }
    }
    if (url.pathname.length > 1) {
      url.pathname = url.pathname.replace(/\/+$/, "");
    }
    let href = url.toString();
    if (href.endsWith("?")) {
      href = href.slice(0, -1);
    }
    if (href.endsWith("/")) {
      href = href.slice(0, -1);
    }
    return href;
  } catch {
    return null;
  }
}

function publishedAt(item: FeedItem): Date {
  const raw = item.isoDate ?? item.pubDate;
  if (!raw) {
    return new Date();
  }
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function snippetFrom(item: FeedItem): string {
  const raw = item.contentSnippet ?? item.summary ?? item.content ?? "";
  return cutSnippet(stripHtml(raw));
}

async function downloadFeed(source: Source): Promise<string> {
  const response = await fetch(source.feedUrl, {
    signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
    headers: {
      Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      "User-Agent": "journal-fetch/1.0",
    },
    redirect: "follow",
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.text();
}

async function insertStory(row: {
  url: string;
  title: string;
  snippet: string;
  source: string;
  sourceSlug: string;
  publishedAt: Date;
  categories: string[];
  verified: boolean;
}): Promise<boolean> {
  const result = await pool.query<{ id: number }>(
    `INSERT INTO stories (url, title, snippet, source, source_slug, published_at, categories, verified)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (url) DO NOTHING
     RETURNING id`,
    [
      row.url,
      row.title,
      row.snippet,
      row.source,
      row.sourceSlug,
      row.publishedAt.toISOString(),
      row.categories,
      row.verified,
    ],
  );
  return (result.rowCount ?? 0) > 0;
}

async function processSource(source: Source): Promise<SourceResult> {
  const xml = await downloadFeed(source);
  const feed = await parser.parseString(xml);
  const items = feed.items ?? [];
  const cutoff = Date.now() - MAX_AGE_MS;
  let fresh = 0;
  let inserted = 0;

  for (const item of items as FeedItem[]) {
    const title = stripHtml(item.title ?? "");
    const link = item.link ? cleanUrl(item.link, source.feedUrl) : null;
    if (!title || !link) {
      continue;
    }

    const published = publishedAt(item);
    if (published.getTime() < cutoff) {
      continue;
    }
    fresh += 1;

    const extracted = snippetFrom(item);
    const snippet = !extracted || extracted.toLowerCase() === "comments" ? title : extracted;
    const categories = categorize(title, snippet, source.defaultCategories ?? []);
    const wasInserted = await insertStory({
      url: link,
      title,
      snippet,
      source: source.name,
      sourceSlug: source.slug,
      publishedAt: published,
      categories,
      verified: source.official,
    });
    if (wasInserted) {
      inserted += 1;
    }
  }

  return { name: source.name, fetched: items.length, fresh, inserted };
}

async function assertDatabase(): Promise<void> {
  await pool.query("SELECT 1");
}

async function main(): Promise<void> {
  try {
    await assertDatabase();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Database unreachable: ${message}`);
    process.exitCode = 1;
    return;
  }

  const results: SourceResult[] = [];

  for (const source of SOURCES) {
    try {
      results.push(await processSource(source));
    } catch (error) {
      if (isDatabaseError(error)) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`Database unreachable: ${message}`);
        process.exitCode = 1;
        await pool.end();
        return;
      }
      const message = error instanceof Error ? error.message : String(error);
      results.push({
        name: source.name,
        fetched: 0,
        fresh: 0,
        inserted: 0,
        error: message,
      });
    }
  }

  console.log("Fetch summary");
  for (const result of results) {
    if (result.error) {
      console.log(`${result.name}: fetched ${result.fetched}, new ${result.inserted}, error: ${result.error}`);
    } else {
      console.log(
        `${result.name}: fetched ${result.fetched}, recent ${result.fresh}, new ${result.inserted}`,
      );
    }
  }

  const failed = results.filter((result) => result.error).length;
  const inserted = results.reduce((sum, result) => sum + result.inserted, 0);
  console.log(`Done. ${inserted} new stories. ${failed} source error(s).`);
  await pool.end();
}

await main();
