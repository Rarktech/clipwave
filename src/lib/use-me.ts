"use client";

import { useEffect, useSyncExternalStore } from "react";
import { browserClient } from "@/lib/supabase/client";
import { PROFILE_COLS, type Me, type MyProfile } from "@/lib/me-types";

// One shared copy of the signed-in user for every client component, refreshed on sign-in and sign-out.
let current: Me | null | undefined;
let pending: Promise<Me | null> | null = null;
let watching = false;
const listeners = new Set<() => void>();

async function fetchMe(): Promise<Me | null> {
  const sb = browserClient();
  const { data } = await sb.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const [profile, brand] = await Promise.all([
    sb.from("profiles").select(PROFILE_COLS).eq("id", user.id).maybeSingle<MyProfile>(),
    sb.from("org_members").select("organizations(slug, name)").eq("profile_id", user.id).eq("role", "owner").limit(1)
      .maybeSingle<{ organizations: { slug: string; name: string } | null }>(),
  ]);
  return { id: user.id, email: user.email ?? "", profile: profile.data, brand: brand.data?.organizations ?? null };
}

/** Reload the signed-in user (after saving settings, for example) and tell every component. */
export function refreshMe() {
  pending = fetchMe().then((m) => {
    current = m;
    pending = null;
    listeners.forEach((l) => l());
    return m;
  });
  return pending;
}

function watch() {
  if (watching) return;
  watching = true;
  browserClient().auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") void refreshMe();
  });
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

/** undefined while loading (and always on the server, so hydration matches), null when signed out. */
export function useMe() {
  const me = useSyncExternalStore(subscribe, () => current, () => undefined);
  useEffect(() => {
    watch();
    if (current === undefined) void (pending ?? refreshMe());
  }, []);
  return me;
}
