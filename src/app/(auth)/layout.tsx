import type { ReactNode } from "react";
import { StudyHeader } from "@/components/features/StudyHeader";
import { getConfig } from "@/lib/supabase/config";

export const metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <StudyHeader accountPage />
      <main className="shell auth-layout" id="konten" tabIndex={-1}>
        <div className="auth-visual">
          <p lang="en">Nice to meet you!</p>
        </div>
        <div className="auth auth-panel">
          {getConfig() ? children : (
            <>
              <h1>Layanan akun belum tersedia</h1>
              <p role="alert">Hubungi pengelola untuk mengaktifkan layanan akun.</p>
            </>
          )}
        </div>
      </main>
    </>
  );
}
