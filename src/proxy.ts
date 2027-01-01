import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isPrivatePath } from "@/lib/supabase/access";
import { getConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const privatePage = isPrivatePath(request.nextUrl.pathname);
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

  if (privatePage && (error || !data?.claims.sub)) {
    const target = NextResponse.redirect(login);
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
    "/placement/:path*", "/review/:path*", "/quizzes/:path*", "/courses/:path*", "/login", "/register",
  ],
};
