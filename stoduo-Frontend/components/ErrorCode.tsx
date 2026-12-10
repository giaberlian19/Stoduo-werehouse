"use client";

import { useEffect, useRef } from "react";

type ErrorCodeProps = {
  isOpen: boolean;
  onClose: () => void;
};

const EXIT_ANIMATION_MS = 180;

// Dialog native menjaga fokus dan memblokir interaksi halaman di belakangnya.
export default function ErrorCode({ isOpen, onClose }: ErrorCodeProps) {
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
      aria-labelledby="error-code-title"
      aria-describedby="error-code-message"
      className="error-code-dialog m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-transparent p-0 text-slate-900 shadow-2xl"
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
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-amber-100 text-amber-700">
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
              d="M12 8v4m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z"
            />
          </svg>
        </div>
        <h2
          id="error-code-title"
          className="mt-4 text-center text-xl font-bold text-slate-950"
        >
          Login diperlukan
        </h2>
        <p
          id="error-code-message"
          className="mt-2 text-center text-sm leading-6 text-slate-600"
        >
          Anda perlu login terlebih dahulu.
        </p>
        <button
          type="button"
          autoFocus
          onClick={requestClose}
          className="mt-6 w-full rounded-xl bg-blue-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-950 focus:outline-none focus:ring-4 focus:ring-blue-200"
        >
          Mengerti
        </button>
      </div>
    </dialog>
  );
}