import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";
import { homeFor, isPublicPath } from "@/lib/auth-routes";

// Keeps the Supabase session cookie fresh on every page request, and sends people
// to log in or finish onboarding before they reach signed-in pages.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const path = request.nextUrl.pathname;

  const go = (to: string, keepNext = false) => {
    const url = new URL(to, request.url);
    if (keepNext) url.searchParams.set("next", path + request.nextUrl.search);
    const res = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => res.cookies.set(c)); // keep refreshed session cookies
    return res;
  };

  if (!claims) {
    return isPublicPath(path) ? response : go("/login", true);
  }
  const home = homeFor({ user_metadata: (claims.user_metadata ?? {}) as Record<string, unknown> });
  if (path === "/login" || path === "/signup") return go(home);
  if (home === "/onboarding" && !isPublicPath(path) && !path.startsWith("/onboarding")) return go("/onboarding");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
