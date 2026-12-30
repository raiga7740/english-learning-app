import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token_hash");
  let confirmed = false;
  if (token) {
    const client = await createClient();
    const { error } = await client.auth.verifyOtp({ type: "email", token_hash: token });
    confirmed = !error;
  }
  const path = confirmed ? "/dashboard" : "/login?notice=expired";
  const response = NextResponse.redirect(new URL(path, request.url));
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
