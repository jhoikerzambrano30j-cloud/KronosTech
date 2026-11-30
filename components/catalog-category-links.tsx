"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { navigatePreservingScroll } from "@/lib/preserve-scroll";

type Category = {
  id: string;
  name: string;
  slug: string;
};

export default function CatalogCategoryLinks({
  categories,
  search,
  activeSlug,
}: {
  categories: Category[];
  search: string;
  activeSlug: string | null;
}) {
  const router = useRouter();

  function handleClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    navigatePreservingScroll(router, href);
  }

  const allHref = search
    ? `/catalogo?q=${encodeURIComponent(search)}`
    : "/catalogo";

  return (
    <div className="mt-7 flex flex-wrap gap-2">
      <Link
        href={allHref}
        scroll={false}
        onClick={(event) => handleClick(event, allHref)}
        className={`rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition ${
          !activeSlug
            ? "border-[#5FE8FF]/50 bg-[#5FE8FF]/10 text-[#5FE8FF]"
            : "border-white/10 text-white/50 hover:border-white/25"
        }`}
      >
        Todos
      </Link>
      {categories.map((category) => {
        const href = `/catalogo?categoria=${category.slug}${
          search ? `&q=${encodeURIComponent(search)}` : ""
        }`;
        return (
          <Link
            key={category.id}
            href={href}
            scroll={false}
            onClick={(event) => handleClick(event, href)}
            className={`rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition ${
              activeSlug === category.slug
                ? "border-[#5FE8FF]/50 bg-[#5FE8FF]/10 text-[#5FE8FF]"
                : "border-white/10 text-white/50 hover:border-white/25"
            }`}
          >
            {category.name}
          </Link>
        );
      })}
    </div>
  );
}
