import { pool } from "./client.js";

export type Story = {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  minutesAgo: number;
  categories: string[];
  verified: boolean;
};

export type Category = {
  slug: string;
  name: string;
};

const CATEGORIES: Category[] = [
  { slug: "models", name: "Models & releases" },
  { slug: "robotics", name: "Robotics & hardware" },
  { slug: "chips", name: "Chips & infrastructure" },
  { slug: "research", name: "Research" },
  { slug: "products", name: "Products & tools" },
  { slug: "business", name: "Business" },
  { slug: "policy", name: "Policy & safety" },
  { slug: "security", name: "Security & Hacking" },
  { slug: "software", name: "Software & Dev" },
  { slug: "tech", name: "Wider tech" },
];

type StoryRow = {
  id: number;
  title: string;
  snippet: string | null;
  source: string;
  url: string;
  minutesAgo: number;
  categories: string[];
  verified: boolean;
};

export async function listCategories(): Promise<Category[]> {
  return CATEGORIES;
}

export async function listStories(category?: string): Promise<Story[]> {
  const { rows } = await pool.query<StoryRow>(
    `SELECT
       id,
       title,
       snippet,
       source,
       url,
       GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (now() - published_at)) / 60))::int AS "minutesAgo",
       categories,
       verified
     FROM stories
     WHERE $1::text IS NULL OR $1 = ANY(categories)
     ORDER BY published_at DESC`,
    [category ?? null],
  );

  return rows.map((row) => ({
    id: String(row.id),
    title: row.title,
    summary: row.snippet ?? "",
    source: row.source,
    url: row.url,
    minutesAgo: row.minutesAgo,
    categories: row.categories,
    verified: row.verified,
  }));
}
