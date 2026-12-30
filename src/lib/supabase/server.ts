import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getConfig } from "./config";

export async function createClient() {
  const store = await cookies();
  const config = getConfig();
  if (!config) throw new Error("Layanan akun belum dikonfigurasi.");

  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(values) {
        try {
          values.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot write cookies. Proxy handles refresh.
        }
      },
    },
  });
}

export const requireUser = cache(async () => {
  if (!getConfig()) redirect("/login");
  const client = await createClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) redirect("/login");
  return { client, user: data.user };
});
