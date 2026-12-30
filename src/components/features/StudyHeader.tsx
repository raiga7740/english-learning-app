import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/ButtonLink";

export function StudyHeader({ signedIn, dashboard = false }: { signedIn: boolean; dashboard?: boolean }) {
  return (
    <header className="topbar shell">
      <Link className="brand" lang="en" href="/"><Icon name="book" />English Learning App</Link>
      <ButtonLink href={dashboard ? "/courses" : signedIn ? "/dashboard" : "/login"} variant="secondary">
        {dashboard ? "Kursus" : signedIn ? "Dasbor" : "Masuk"}
      </ButtonLink>
    </header>
  );
}
