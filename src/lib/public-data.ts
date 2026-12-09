import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { publicEnv, isSupabaseConfigured } from "@/lib/env";

/** Anonymous, cookie-less client for cached public reads (RLS limits it to published content). */
function publicClient() {
  if (!isSupabaseConfigured) return null;
  return createClient(publicEnv.supabaseUrl, publicEnv.supabaseKey, { auth: { persistSession: false } });
}

export type Testimonial = { id: string; display_name: string; city: string | null; body: string; rating: number | null };

export async function getPublishedTestimonials(limit = 6): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("testimonials");
  const sb = publicClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from("testimonials")
    .select("id, display_name, city, body, rating")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return data ?? [];
}

export type BlogPost = {
  slug: string; title: string; excerpt: string | null; body: string; category: string;
  cover_image_url: string | null; cover_image_alt: string | null; published_at: string;
  seo_title: string | null; seo_description: string | null;
};

export async function getPublishedPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("blog");
  const sb = publicClient();
  if (!sb) return [];
  const { data } = await sb
    .from("blog_posts")
    .select("slug, title, excerpt, body, category, cover_image_url, cover_image_alt, published_at, seo_title, seo_description")
    .order("published_at", { ascending: false });
  return (data ?? []) as BlogPost[];
}

export async function getPost(slug: string): Promise<BlogPost | null> {
  const posts = await getPublishedPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}
