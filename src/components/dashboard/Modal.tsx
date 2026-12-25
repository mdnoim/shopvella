"use client";

import { useEffect, useId, useRef } from "react";
import { Close } from "@/components/ui/Icons";

/** Native dialog: the browser handles focus, Escape and the page behind it. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={id} className="workspace m-auto max-h-[calc(100dvh-2rem)] w-[min(560px,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-line p-6 sm:p-7">
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 id={id} className="text-2xl font-bold leading-tight tracking-tight">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-1.5 grid size-11 shrink-0 place-items-center rounded-xl hover:bg-raised"><Close /></button>
      </div>
      {children}
    </dialog>
  );
}
