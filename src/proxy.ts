import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isPrivatePath, onboardingRedirect } from "@/lib/supabase/access";
import { certificateLevel } from "@/lib/levels";
import { getConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const privatePage = isPrivatePath(path);
  const login = new URL("/login", request.url);
  const config = getConfig();
  if (!config) return privatePage ? NextResponse.redirect(login) : NextResponse.next();

  let response = NextResponse.next({ request });
  const client = createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values, headers) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });
  const { data, error } = await client.auth.getClaims();

  const id = !error && data?.claims.sub;
  let destination = privatePage && !id ? "/login" : null;
  // Leave POSTs to the authenticated actions. Never replay a form on another route.
  if (id && request.method === "GET" && path !== "/placement" &&
      (privatePage || path === "/login" || path === "/register")) {
    const { data: profile } = await client.from("profiles")
      .select("onboarding_completed_at").eq("id", id).single();
    if (profile) destination = onboardingRedirect(path, profile.onboarding_completed_at);
  }
  // A loading boundary can start streaming a 200 before the page calls notFound().
  const certificate = path.match(/^\/profile\/certificates\/([^/]+)\/?$/);
  if (destination || (certificate && !certificateLevel(certificate[1]))) {
    const target = destination
      ? NextResponse.redirect(new URL(destination, request.url), request.method === "POST" ? 303 : 307)
      : NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
    response.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
    for (const name of ["cache-control", "expires", "pragma"]) {
      const value = response.headers.get(name);
      if (value) target.headers.set(name, value);
    }
    return target;
  }
  return response;
}

export const config = {
  matcher: [
    "/vocabulary/:path*", "/dashboard/:path*", "/profile/:path*", "/flashcards/:path*",
    "/onboarding/:path*", "/placement/:path*", "/review/:path*", "/quizzes/:path*", "/courses/:path*", "/login", "/register",
  ],
};
