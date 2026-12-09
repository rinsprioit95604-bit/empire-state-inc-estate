import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { blogCategories } from "@/content/site";
import { getPublishedPosts } from "@/lib/public-data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Blog — Home Construction & Remodeling Advice",
  description: "Planning guides and practical advice on home construction, kitchen and bathroom remodeling, and home maintenance in Indiana.",
  path: "/blog",
});

export default async function BlogPage() {
  const posts = await getPublishedPosts();
  const catName = (slug: string) => blogCategories.find((c) => c.slug === slug)?.name ?? slug;
  return (
    <>
      <PageHeader title="Blog" crumbs={[{ name: "Blog", path: "/blog" }]}
        lead="Practical guidance for planning a build or remodel in central Indiana." />
      <section className="bg-warm py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {posts.length === 0 ? (
              <div className="rounded-sm border border-dashed border-line p-10">
                <h2 className="font-display text-2xl">No articles yet.</h2>
                <p className="mt-3 text-stone-dark">Our first planning guides are being written. In the meantime, browse our services or ask us a question.</p>
                <div className="mt-6 flex gap-5 font-semibold"><Link href="/services" className="link-draft">Services</Link><Link href="/faq" className="link-draft">FAQ</Link></div>
              </div>
            ) : (
              <ul className="divide-y divide-line border-y border-line">
                {posts.map((p) => (
                  <li key={p.slug} className="py-8">
                    <article>
                      <p className="text-sm font-semibold text-gold-deep">{catName(p.category)}</p>
                      <h2 className="mt-2 font-display text-2xl"><Link href={`/blog/${p.slug}`} className="hover:text-gold-deep">{p.title}</Link></h2>
                      {p.excerpt && <p className="mt-3 text-stone-dark">{p.excerpt}</p>}
                      <time dateTime={p.published_at} className="mt-3 block text-sm text-stone-dark">
                        {new Date(p.published_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                      </time>
                    </article>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <aside className="lg:col-span-3 lg:col-start-10">
            <h2 className="font-sans text-sm font-semibold">Topics</h2>
            <ul className="mt-4 space-y-2 text-stone-dark">{blogCategories.map((c) => <li key={c.slug}>{c.name}</li>)}</ul>
          </aside>
        </div>
      </section>
    </>
  );
}
