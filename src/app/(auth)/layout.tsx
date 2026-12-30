import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { getConfig } from "@/lib/supabase/config";

export const metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth">
      <Link className="brand" href="/" aria-label="Kembali ke beranda">
        <Icon name="book" /><span lang="en">English Learning App</span>
      </Link>
      {getConfig() ? children : (
        <p role="alert">Layanan akun belum dikonfigurasi. Hubungi pengelola untuk mengaktifkannya.</p>
      )}
    </main>
  );
}
