import type { ReactNode } from "react";
import { requireUser } from "@/lib/supabase/server";

export const metadata = { robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  await requireUser();
  return children;
}
