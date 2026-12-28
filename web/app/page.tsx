import Link from "next/link";
import BackToTop from "@/components/BackToTop";
import CategoryMenu from "@/components/CategoryMenu";
import CategoryTabs from "@/components/CategoryTabs";
import StoryCard from "@/components/StoryCard";
import { getCategories } from "@/lib/categories";
import { SITE_NAME } from "@/lib/site";
import { getStories, timeAgo } from "@/lib/stories";

export default async function Home({ searchParams }: { searchParams: { c?: string } }) {
  const category = searchParams.c;
  const [categories, all] = await Promise.all([getCategories(), getStories()]);
  const current = categories.find((c) => c.slug === category);
  const stories = current ? all.filter((s) => s.categories.includes(current.slug)) : all;
  const justIn = all.slice(0, 4);
  const today = all.filter((s) => s.minutesAgo < 1440);

  return (
    <div className="min-h-screen">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-5 lg:px-12">
          <Link href="/" className="font-head text-[26px] font-bold !text-ink no-underline">
            {SITE_NAME}
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-live" aria-hidden="true" />
            <CategoryMenu active={category} categories={categories} />
          </div>
        </div>
      </header>

      <CategoryTabs active={category} categories={categories} />

      <main className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-6 py-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-12">
        <section className="flex min-w-0 flex-col gap-4">
          {current && <h1 className="font-head text-2xl font-bold">{current.name}</h1>}
          {stories.length === 0 && <p className="text-soft">No stories in this category yet. Check back soon.</p>}
          {stories.map((s) => (
            <StoryCard key={s.id} story={s} categories={categories} />
          ))}
        </section>

        <aside className="flex flex-col gap-5">
          <div className="rounded-[10px] border border-line bg-white px-5 py-5">
            <h2 className="mb-1 font-head text-[17px] font-bold">Just in</h2>
            <ul>
              {justIn.map((s) => (
                <li key={s.id} className="border-t border-line py-3 text-sm leading-snug">
                  <div className="mb-0.5 text-xs text-soft">
                    {s.source} · {timeAgo(s.minutesAgo)}
                  </div>
                  <a href={s.url} className="!text-ink no-underline hover:!text-ink" rel="noopener noreferrer" target="_blank">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[10px] border border-line bg-white px-5 py-5">
            <h2 className="mb-1 font-head text-[17px] font-bold">Today by category</h2>
            <ul>
              {categories.map((c) => (
                <li key={c.slug} className="flex justify-between gap-4 border-t border-line py-2.5 text-sm text-soft">
                  <Link href={`/?c=${c.slug}`} className="!text-soft no-underline hover:!text-ink">
                    {c.name}
                  </Link>
                  <span className="font-semibold text-ink">
                    {today.filter((s) => s.categories.includes(c.slug)).length}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
      <BackToTop />
    </div>
  );
}
