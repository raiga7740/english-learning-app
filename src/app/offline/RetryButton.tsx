"use client";

import { Icon } from "@/components/ui/Icon";

export function RetryButton() {
  return (
    <button type="button" className="button primary" onClick={() => window.location.reload()}>
      <Icon name="refresh" /> Coba lagi
    </button>
  );
}
