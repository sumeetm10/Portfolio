import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import PostLayout from "@/components/blog/PostLayout";
import { getAllPosts, getPost } from "@/lib/blog";

// =============================================================
// Auto-generated daily tech digest posts.
// Metadata: content/daily/index.json   Body: content/daily/<slug>.json
// Both are written by scripts/generate-daily-post.mjs.
// Hand-written posts keep their own app/blog/<slug>/page.tsx folders,
// which take precedence over this dynamic route.
// =============================================================

interface DigestItem {
  headline: string;
  summary: string;
  why: string;
  sourceTitle: string;
  sourceUrl: string;
  sourceHost: string;
  discussionUrl: string;
}
interface DigestBody {
  intro: string;
  items: DigestItem[];
  takeaway: string;
}

// Only daily slugs are valid here; anything else 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts()
    .filter((p) => p.daily)
    .map((p) => ({ slug: p.slug }));
}

async function loadBody(slug: string): Promise<DigestBody | null> {
  // Slugs come from our own index, but never let one escape the folder.
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  try {
    const file = path.join(process.cwd(), "content", "daily", `${slug}.json`);
    return JSON.parse(await readFile(file, "utf8")) as DigestBody;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = getPost(slug);
  if (!meta) return {};
  return {
    title: meta.title,
    description: meta.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: meta.title,
      description: meta.excerpt,
      type: "article",
      publishedTime: meta.date,
    },
  };
}

export default async function DailyPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = getPost(slug);
  const body = meta?.daily ? await loadBody(slug) : null;
  if (!meta || !body) notFound();

  return (
    <PostLayout meta={meta}>
      <p>{body.intro}</p>

      {body.items.map((it, i) => (
        <section key={i}>
          <h2>{it.headline}</h2>
          <p>{it.summary}</p>
          <p>
            <strong>Why it matters:</strong> {it.why}
          </p>
          <p className="not-prose flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs">
            <a
              href={it.sourceUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1 text-accent hover:underline"
            >
              Read at {it.sourceHost} <ArrowUpRight size={12} />
            </a>
            <a
              href={it.discussionUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1 text-ink-subtle hover:text-accent"
            >
              Discussion <ArrowUpRight size={12} />
            </a>
          </p>
        </section>
      ))}

      <blockquote>{body.takeaway}</blockquote>

      <p className="not-prose mt-10 font-mono text-[11px] leading-relaxed text-ink-subtle">
        This daily digest is put together automatically: the stories are the
        day&apos;s most-discussed links on Hacker News, and the summaries are
        AI-written from each linked article. Follow the source links for the
        full story.
      </p>
    </PostLayout>
  );
}
