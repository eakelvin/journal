import Link from "next/link";
import type { Category } from "@/lib/types";

export default function CategoryTabs({ active, categories }: { active?: string; categories: Category[] }) {
  const tabs = [{ slug: "", name: "All" }, ...categories];
  return (
    <nav aria-label="Categories" className="border-b border-line">
      <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-6 py-3 lg:px-12">
        {tabs.map((t) => {
          const on = (active ?? "") === t.slug;
          return (
            <Link
              key={t.slug}
              href={t.slug ? `/?c=${t.slug}` : "/"}
              aria-current={on ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold no-underline ${
                on ? "bg-ink !text-white" : "!text-soft hover:bg-line"
              }`}
            >
              {t.name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
