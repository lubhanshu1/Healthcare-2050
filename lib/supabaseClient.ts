"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Public browser identifier, scoped to the original deployment. This is not a
// server credential. The database must always enforce access independently.
const production = {
  origin: "https://lubhanshu-2050.vercel.app",
  url: "https://hauvdxmefhrrmceqdaya.supabase.co",
  publishableKey: "sb_publishable_r6m_UuiTavNVxoS7EuC1eA_4Tv9C-bs",
};

function configuredClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim();
  const config = url && key ? {url, publishableKey:key} :
    window.location.origin === production.origin ? production : null;
  if (!config) return null;
  try {
    return createClient(config.url, config.publishableKey, {
      auth: {experimental: {passkey: true}},
    });
  } catch {
    return null;
  }
}

export const supabase = configuredClient();
