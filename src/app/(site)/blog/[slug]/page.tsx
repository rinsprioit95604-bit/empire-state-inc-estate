import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPost, getPublishedPosts } from "@/lib/public-data";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { publicEnv } from "@/lib/env";
import { company } from "@/content/company";

const PLACEHOLDER = "__none__";

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { robots: { index: false } };
  return pageMetadata({
    title: post.seo_title ?? post.title,
    description: post.seo_description ?? post.excerpt ?? post.title,
    path: `/blog/${post.slug}`,
    image: post.cover_image_url ?? undefined,
  });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();
  const post = await getPost(slug);
  if (!post) notFound();
  const paragraphs = post.body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Article", headline: post.title, datePublished: post.published_at,
        description: post.seo_description ?? post.excerpt ?? undefined, image: post.cover_image_url ?? undefined,
        mainEntityOfPage: `${publicEnv.siteUrl}/blog/${post.slug}`, publisher: { "@type": "Organization", name: company.name },
      }} />
      <PageHeader title={post.title} lead={post.excerpt ?? undefined} crumbs={[{ name: "Blog", path: "/blog" }, { name: post.title, path: `/blog/${post.slug}` }]} />
      <article className="bg-canvas py-16 md:py-24">
        <div className="container-x">
          <div className="mx-auto max-w-[68ch] space-y-6 text-lg leading-relaxed">
            {/* Plain-text paragraphs (rendered as text, never as HTML). Rich text editor arrives with the CMS in Phase 4. */}
            {paragraphs.map((p, i) => (p.startsWith("## ") ? <h2 key={i} className="t-h3 pt-4">{p.slice(3)}</h2> : <p key={i}>{p}</p>))}
            <p className="border-t border-line pt-8"><Link href="/blog" className="link-draft font-semibold">All articles</Link></p>
          </div>
        </div>
      </article>
    </>
  );
}
