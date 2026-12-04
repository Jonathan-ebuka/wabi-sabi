"use client";

import { useEffect, useState } from "react";
import { getOpenStatus, type OpenStatus as Status } from "@/lib/hours";

const dotColor: Record<Status["state"], string> = {
  open: "bg-emerald-400",
  later: "bg-kin",
  closed: "bg-clay",
};

/**
 * Computed in the browser (in Lagos time) so the status reflects the moment the
 * visitor is looking, not when the page was built.
 */
export function OpenStatus() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const update = () => setStatus(getOpenStatus());
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <p
      className="inline-flex min-h-8 items-center gap-2.5 rounded-full border border-washi/15 px-4 py-1.5 text-sm text-washi-dim"
      aria-live="polite"
    >
      <span
        className={`size-2 rounded-full ${status ? dotColor[status.state] : "bg-washi/30"}`}
        aria-hidden="true"
      />
      {status ? status.detail : "Open every day"}
    </p>
  );
}
