"use client";

import { useActionState, useState } from "react";
import { saveProfile } from "@/actions/study";

export function ProfileForm({ name, goal }: { name: string; goal: number }) {
  const [message, action, pending] = useActionState(saveProfile, "");
  const [displayName, setDisplayName] = useState(name);
  const [minutes, setMinutes] = useState(String(goal));

  return (
    <form action={action} className="account-form content-start">
      <h2>Pengaturan profil</h2>
      <label>Nama tampilan
        <input name="name" autoComplete="nickname" required maxLength={100}
          value={displayName} onBlur={() => setDisplayName(displayName.trim())} onChange={event => setDisplayName(event.target.value)} />
      </label>
      <label>Target harian (menit)
        <input name="minutes" type="number" inputMode="numeric" min={1} max={1440} required
          value={minutes} onChange={event => setMinutes(event.target.value)} />
      </label>
      <button className="button primary" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan perubahan"}
      </button>
      <div role="status" className="text-sm font-bold">{pending ? "" : message}</div>
    </form>
  );
}
