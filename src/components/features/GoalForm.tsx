"use client";

import { useActionState } from "react";
import { saveGoal } from "@/actions/study";

export function GoalForm({ goal }: { goal: number }) {
  const [message, action, pending] = useActionState(saveGoal, "");
  return <details className="mt-3">
    <summary className="cursor-pointer min-h-11 py-2 font-bold text-primary">Ubah target</summary>
    <form action={action} className="flex flex-wrap items-end gap-3">
      <label>Menit per hari
        <input className="block mt-1 border border-muted rounded-xl p-3 w-36"
          type="number" min={1} max={1440} required name="minutes" defaultValue={goal} />
      </label>
      <button className="button primary" disabled={pending}>{pending ? "Menyimpan…" : "Simpan"}</button>
    </form>
    <p role="status">{message}</p>
  </details>;
}
