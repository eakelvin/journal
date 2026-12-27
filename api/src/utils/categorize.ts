export const CATEGORY_SLUGS = [
  "models",
  "robotics",
  "chips",
  "research",
  "products",
  "business",
  "policy",
  "security",
  "software",
  "tech",
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

// One config object so keyword lists are easy to tune.
export const CATEGORY_KEYWORDS: Record<CategorySlug, readonly string[]> = {
  models: [
    "LLM",
    "LLMs",
    "GPT",
    "Claude",
    "Gemini",
    "Llama",
    "Grok",
    "Mistral",
    "foundation model",
    "language model",
    "open weights",
    "open-weights",
    "checkpoint",
    "fine-tune",
    "fine-tuning",
    "multimodal",
  ],
  robotics: ["humanoid", "robot", "robots", "robotic", "robotics", "drone", "drones"],
  chips: [
    "GPU",
    "GPUs",
    "TPU",
    "TPUs",
    "semiconductor",
    "semiconductors",
    "Nvidia",
    "NVIDIA",
    "data center",
    "data centers",
    "datacenter",
    "datacenters",
    "chip",
    "chips",
    "CUDA",
  ],
  research: ["research", "paper", "papers", "arxiv", "benchmark", "benchmarks", "study", "preprint"],
  products: ["launch", "launched", "app", "feature", "ChatGPT", "Copilot", "release", "releases"],
  business: [
    "funding",
    "raises",
    "raised",
    "acquisition",
    "acquires",
    "acquired",
    "IPO",
    "revenue",
    "valuation",
    "partnership",
    "invest",
    "investment",
  ],
  policy: [
    "regulation",
    "regulations",
    "regulator",
    "lawmakers",
    "policy",
    "governance",
    "AI Act",
    "copyright",
    "lawsuit",
    "safety",
  ],
  security: [
    "ransomware",
    "breach",
    "breaches",
    "vulnerability",
    "vulnerabilities",
    "CVE",
    "zero-day",
    "0-day",
    "malware",
    "phishing",
    "exploit",
    "exploits",
  ],
  software: [
    "SDK",
    "API",
    "APIs",
    "developer",
    "developers",
    "open source",
    "open-source",
    "GitHub",
    "compiler",
    "framework",
    "library",
  ],
  tech: ["smartphone", "iPhone", "Android", "gadget", "gadgets", "laptop", "browser"],
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function keywordPattern(keyword: string): RegExp {
  const escaped = escapeRegExp(keyword).replace(/\\ /g, "\\s+");
  return new RegExp(`(^|[^A-Za-z0-9])${escaped}([^A-Za-z0-9]|$)`, "i");
}

const COMPILED_KEYWORDS: Record<CategorySlug, RegExp[]> = Object.fromEntries(
  CATEGORY_SLUGS.map((slug) => [slug, CATEGORY_KEYWORDS[slug].map(keywordPattern)]),
) as Record<CategorySlug, RegExp[]>;

export function categorize(
  title: string,
  snippet: string,
  defaultCategories: readonly CategorySlug[] = [],
): CategorySlug[] {
  const text = `${title} ${snippet}`;
  const matches = CATEGORY_SLUGS.filter((slug) =>
    COMPILED_KEYWORDS[slug].some((pattern) => pattern.test(text)),
  );

  if (matches.length > 0) {
    return matches;
  }
  if (defaultCategories.length > 0) {
    return [...defaultCategories];
  }
  return ["tech"];
}
