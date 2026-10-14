#!/usr/bin/env npx tsx
/**
 * Load blog articles from content/blog/*.md into the BlogPost table.
 *
 *   npx tsx scripts/sync-blog-posts.ts            # dry run: what would change
 *   npx tsx scripts/sync-blog-posts.ts --apply    # create posts that don't exist yet
 *   npx tsx scripts/sync-blog-posts.ts --apply --update   # also overwrite existing slugs
 *
 * Pass DATABASE_URL=... for production. Posts edited in the admin are left
 * alone unless --update is given. A future `publishedAt` schedules the post:
 * it stays hidden until that date (server/queries/blog.ts).
 *
 * File format: YAML-style frontmatter with one `key: "value"` per line
 * (title, slug, excerpt, seoTitle, seoDescription, author, publishedAt,
 * optional coverImage), then the Markdown body.
 */
import { readdirSync, readFileSync } from "fs";
import path from "path";
import { prisma } from "../lib/prisma";

const APPLY = process.argv.includes("--apply");
const UPDATE = process.argv.includes("--update");
const DIR = path.join(process.cwd(), "content", "blog");

type Article = {
  slug: string;
  title: string;
  excerpt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  author: string | null;
  coverImage: string | null;
  publishedAt: Date | null;
  contentMd: string;
};

function parseFile(file: string): Article {
  const raw = readFileSync(path.join(DIR, file), "utf8").replace(/\r\n/g, "\n");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing frontmatter`);

  const meta: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const m = line.match(/^(\w+):\s*(.*?)\s*(#.*)?$/);
    if (!m) continue;
    let value = m[2];
    if (value.startsWith('"') && value.endsWith('"')) value = JSON.parse(value);
    meta[m[1]] = value;
  }
  if (!meta.title || !meta.slug) throw new Error(`${file}: title and slug are required`);
  if (`${meta.slug}.md` !== file) throw new Error(`${file}: slug "${meta.slug}" must match the file name`);

  return {
    slug: meta.slug,
    title: meta.title,
    excerpt: meta.excerpt || null,
    seoTitle: meta.seoTitle || null,
    seoDescription: meta.seoDescription || null,
    author: meta.author || null,
    coverImage: meta.coverImage || null,
    publishedAt: meta.publishedAt ? new Date(`${meta.publishedAt}T06:00:00+05:00`) : null,
    contentMd: match[2].trim() + "\n",
  };
}

async function main() {
  const articles = readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map(parseFile);

  for (const a of articles) {
    const existing = await prisma.blogPost.findUnique({ where: { slug: a.slug }, select: { id: true } });
    const when = a.publishedAt && a.publishedAt > new Date() ? `scheduled ${a.publishedAt.toISOString().slice(0, 10)}` : "live";
    if (existing && !UPDATE) {
      console.log(`skip    ${a.slug} (exists — pass --update to overwrite)`);
      continue;
    }
    console.log(`${existing ? "update" : "create"}  ${a.slug} (${when})`);
    if (!APPLY) continue;
    const data = { ...a, isPublished: true };
    await prisma.blogPost.upsert({ where: { slug: a.slug }, create: data, update: data });
  }

  console.log(APPLY ? "\nDone." : "\nDry run — pass --apply to write.");
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
