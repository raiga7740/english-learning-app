"use client";

import { useActionState, useRef, useState } from "react";
import { completeOnboarding } from "@/actions/study";
import { Icon } from "@/components/ui/Icon";
import { dailyGoals, optionalName } from "@/lib/profile";

export function OnboardingFlow({ initialName, initialGoal }: { initialName: string; initialGoal: number }) {
  const [step, setStep] = useState(1);
  const [minutes, setMinutes] = useState(dailyGoals.some(g => g.minutes === initialGoal) ? initialGoal : 15);
  const [name, setName] = useState(initialName);
  const [invalid, setInvalid] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [error, action, pending] = useActionState(
    (_previous: string, form: FormData) => completeOnboarding(form), "",
  );

  function changeStep(next: number) {
    setStep(next);
    heading.current?.focus();
  }

  return (
    <>
      <div className="study-progress flex items-center gap-4">
        <progress aria-label="Langkah persiapan" value={step} max={2} />
        <span role="status" className="shrink-0 font-bold text-primary tabular-nums">
          <span className="sr-only">Langkah </span>{step} / 2
        </span>
      </div>
      <h1 ref={heading} tabIndex={-1}>{step === 1 ? "Berapa menit setiap hari?" : "Mau mulai dari mana?"}</h1>
      {step === 1 && (
        <form onSubmit={event => {
          event.preventDefault();
          if (optionalName(name) === null) {
            setInvalid(true);
            event.currentTarget.querySelector("input")?.focus();
          } else changeStep(2);
        }}>
          <p>Pilih target harian. Kamu bisa mengubahnya nanti di dasbor.</p>
          <div className="my-5 grid grid-cols-2 gap-3" role="group" aria-label="Target harian">
            {dailyGoals.map(goal => (
              <button type="button" key={goal.minutes} aria-pressed={minutes === goal.minutes}
                className="button secondary goal-choice" onClick={() => setMinutes(goal.minutes)}>
                <span>
                  <strong className="block text-lg">{goal.minutes} menit</strong>
                  <span className="font-medium">{goal.label}</span>
                </span>
                {minutes === goal.minutes && <Icon name="check" />}
              </button>
            ))}
          </div>
          <label className="block font-bold" htmlFor="nickname">Nama panggilan <span className="text-muted font-medium">(opsional)</span></label>
          <input id="nickname" autoComplete="nickname" maxLength={100} aria-invalid={invalid}
            aria-describedby={invalid ? "name-error" : undefined} value={name}
            onChange={event => { setName(event.target.value); setInvalid(false); }} />
          {invalid && <div id="name-error" role="alert" className="text-danger">Gunakan huruf atau angka, maksimal 100 karakter.</div>}
          <button className="button primary mt-5 w-full" disabled={pending}>Lanjut <Icon name="arrow" /></button>
        </form>
      )}
      <form action={action} aria-busy={pending}>
        <input type="hidden" name="minutes" value={minutes} />
        {step === 2 && (
          <>
            <input type="hidden" name="name" value={name} />
            <p>Targetmu {minutes} menit per hari. Pilih langkah pertamamu.</p>
            <div className="grid gap-3 my-5">
              <button className="lesson-row text-left" name="destination" value="placement" disabled={pending}>
                <span className="lesson-index"><Icon name="level" /></span>
                <span className="lesson-description">
                  <strong>Ikuti Tes Penempatan</strong>
                  <small>Jawab 10 soal untuk menemukan tingkat yang sesuai.</small>
                </span>
                <Icon name="next" />
              </button>
              <button className="lesson-row text-left" name="destination" value="start_a1" disabled={pending}>
                <span className="lesson-index"><Icon name="book" /></span>
                <span className="lesson-description">
                  <strong>Mulai dari Awal</strong>
                  <small>A1 · Menyapa teman</small>
                </span>
                <Icon name="next" />
              </button>
            </div>
          </>
        )}
        {error && !pending && <div role="alert" className="text-danger my-3">{error}</div>}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
          {step === 2 && (
            <button type="button" className="button secondary" disabled={pending} onClick={() => changeStep(1)}>
              <Icon name="previous" /> Kembali
            </button>
          )}
          <button className="button text-action" name="destination" value="dashboard" disabled={pending}>
            Lewati dulu
          </button>
        </div>
        <span role="status">{pending && "Menyimpan pilihan…"}</span>
      </form>
    </>
  );
}
