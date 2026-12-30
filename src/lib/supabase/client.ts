import { createBrowserClient } from "@supabase/ssr";
import { getConfig } from "./config";

export function createClient() {
  const config = getConfig();
  if (!config) throw new Error("Layanan akun belum dikonfigurasi.");
  return createBrowserClient(config.url, config.key);
}
