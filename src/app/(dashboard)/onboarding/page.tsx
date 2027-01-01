import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/features/OnboardingFlow";
import { StudyHeader } from "@/components/features/StudyHeader";
import { requireUser } from "@/lib/supabase/server";

export const metadata = { title: "Atur langkah pertama" };

export default async function Onboarding() {
  const { client, user } = await requireUser();
  const { data, error } = await client.from("profiles")
    .select("full_name,daily_goal_minutes,onboarding_completed_at").eq("id", user.id).single();
  if (error) throw new Error("Profil belum dapat dimuat.");
  if (data.onboarding_completed_at) redirect("/dashboard");

  return (
    <>
      <StudyHeader accountPage />
      <main id="konten" tabIndex={-1} className="study onboarding">
        <OnboardingFlow initialGoal={data.daily_goal_minutes} initialName={data.full_name ?? ""} />
      </main>
    </>
  );
}
