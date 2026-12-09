"use client";
import { createBrowserClient } from "@supabase/ssr";
import { publicEnv, isSupabaseConfigured } from "@/lib/env";

export function createClient() {
  if (!isSupabaseConfigured) return null;
  return createBrowserClient(publicEnv.supabaseUrl, publicEnv.supabaseKey);
}
