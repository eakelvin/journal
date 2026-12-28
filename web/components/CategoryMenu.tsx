"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Category } from "@/lib/types";

export default function CategoryMenu({
  active,
  categories,
}: {
  active?: string;
  categories: Category[];
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const tabs = [{ slug: "", name: "All" }, ...categories];
  const current = tabs.find((t) => t.slug === (active ?? "")) ?? tabs[0];

  useEffect(() => {
    function close(event: MouseEvent) {
      if (menu.current && !menu.current.contains(event.target as Node)) {
        menu.current.open = false;
      }
    }
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <details ref={menu} className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-semibold text-soft [&::-webkit-details-marker]:hidden">
        Categories
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className="h-3 w-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </summary>
      <nav
        aria-label="Categories"
        className="absolute right-0 z-10 mt-2 max-h-[70vh] w-56 overflow-y-auto rounded-[10px] border border-line bg-white py-2"
      >
        {tabs.map((t) => {
          const on = t.slug === current.slug;
          return (
            <Link
              key={t.slug}
              href={t.slug ? `/?c=${t.slug}` : "/"}
              aria-current={on ? "page" : undefined}
              onClick={() => {
                if (menu.current) menu.current.open = false;
              }}
              className={`block px-4 py-2 text-sm font-semibold no-underline ${
                on ? "bg-ink !text-white" : "!text-soft hover:bg-line"
              }`}
            >
              {t.name}
            </Link>
          );
        })}
      </nav>
    </details>
  );
}
