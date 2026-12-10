"use client";

import { useEffect, useRef } from "react";

type SuccessCodeProps = {
  isOpen: boolean;
  onClose: () => void;
};

const EXIT_ANIMATION_MS = 180;

export default function SuccessCode({ isOpen, onClose }: SuccessCodeProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (isOpen) {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      dialog.classList.remove("is-exiting");

      if (!dialog.open) {
        dialog.showModal();
      }

      return;
    }

    if (!dialog.open) {
      return;
    }

    dialog.classList.add("is-exiting");
    const closeTimer = setTimeout(() => {
      if (dialog.open) {
        dialog.close();
      }
      dialog.classList.remove("is-exiting");
      closeTimerRef.current = null;
    }, EXIT_ANIMATION_MS);
    closeTimerRef.current = closeTimer;

    return () => {
      clearTimeout(closeTimer);
      closeTimerRef.current = null;
    };
  }, [isOpen]);

  function requestClose() {
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="success-code-title"
      aria-describedby="success-code-message"
      className="success-code-dialog m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-transparent p-0 text-slate-900 shadow-2xl"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          requestClose();
        }
      }}
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-100 text-emerald-700">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-6"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m5 12 4 4L19 6"
            />
          </svg>
        </div>
        <h2
          id="success-code-title"
          className="mt-4 text-center text-xl font-bold text-slate-950"
        >
          Berhasil
        </h2>
        <p
          id="success-code-message"
          className="mt-2 text-center text-sm leading-6 text-slate-600"
        >
          Tindakan berhasil dilakukan.
        </p>
        <button
          type="button"
          autoFocus
          onClick={requestClose}
          className="mt-6 w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200"
        >
          OK
        </button>
      </div>
    </dialog>
  );
}
