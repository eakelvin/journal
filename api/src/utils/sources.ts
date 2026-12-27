import type { CategorySlug } from "./categorize.js";

export type Source = {
  name: string;
  slug: string;
  feedUrl: string;
  official: boolean;
  defaultCategories?: CategorySlug[];
};

export const SOURCES: Source[] = [
  // AI labs and big tech (official)
  {
    name: "OpenAI",
    slug: "openai",
    feedUrl: "https://openai.com/news/rss.xml",
    official: true,
    defaultCategories: ["models"],
  },
  {
    name: "Google DeepMind",
    slug: "google-deepmind",
    feedUrl: "https://deepmind.google/blog/rss.xml",
    official: true,
    defaultCategories: ["models", "research"],
  },
  {
    name: "Google AI",
    slug: "google-ai",
    feedUrl: "https://blog.google/technology/ai/rss/",
    official: true,
    defaultCategories: ["models"],
  },
  {
    name: "Microsoft AI",
    slug: "microsoft-ai",
    feedUrl: "https://news.microsoft.com/source/topics/ai/feed/",
    official: true,
    defaultCategories: ["products"],
  },
  {
    name: "NVIDIA Blog",
    slug: "nvidia",
    feedUrl: "https://blogs.nvidia.com/feed/",
    official: true,
    defaultCategories: ["chips"],
  },
  {
    name: "Mistral",
    slug: "mistral",
    feedUrl: "https://mistral.ai/news/rss",
    official: true,
    defaultCategories: ["models"],
  },

  // Tech press (not official)
  {
    name: "The Verge",
    slug: "the-verge",
    feedUrl: "https://www.theverge.com/rss/index.xml",
    official: false,
    defaultCategories: ["tech"],
  },
  {
    name: "Ars Technica",
    slug: "ars-technica",
    feedUrl: "https://feeds.arstechnica.com/arstechnica/index",
    official: false,
    defaultCategories: ["tech"],
  },
  {
    name: "TechCrunch",
    slug: "techcrunch",
    feedUrl: "https://techcrunch.com/feed/",
    official: false,
    defaultCategories: ["tech"],
  },
  {
    name: "WIRED",
    slug: "wired",
    feedUrl: "https://www.wired.com/feed/rss",
    official: false,
    defaultCategories: ["tech"],
  },

  // Security (not official)
  {
    name: "BleepingComputer",
    slug: "bleepingcomputer",
    feedUrl: "https://www.bleepingcomputer.com/feed/",
    official: false,
    defaultCategories: ["security"],
  },
  {
    name: "Krebs on Security",
    slug: "krebs-on-security",
    feedUrl: "https://krebsonsecurity.com/feed/",
    official: false,
    defaultCategories: ["security"],
  },
  {
    name: "The Hacker News",
    slug: "the-hacker-news",
    feedUrl: "https://feeds.feedburner.com/TheHackersNews",
    official: false,
    defaultCategories: ["security"],
  },

  // Community (not official)
  {
    name: "Hacker News",
    slug: "hacker-news",
    feedUrl: "https://news.ycombinator.com/rss",
    official: false,
    defaultCategories: ["tech"],
  },
];
