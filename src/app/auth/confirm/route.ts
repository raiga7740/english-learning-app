import { NextResponse, type NextRequest } from "next/server";
import { afterAuthentication, createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token_hash");
  let path = "/login?notice=expired";
  if (token) {
    const client = await createClient();
    const { data, error } = await client.auth.verifyOtp({ type: "email", token_hash: token });
    if (!error && data.user) path = await afterAuthentication(client, data.user.id);
  }
  const response = NextResponse.redirect(new URL(path, request.url));
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
