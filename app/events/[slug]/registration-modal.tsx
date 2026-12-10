"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CheckCircle2, X } from "lucide-react";
import RegistrationForm from "./register/registration-form";

type RegistrationField = {
  id: string;
  label: string;
  fieldType: string;
  isRequired: boolean;
  options: string[];
};

type RegistrationTicket = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  capacity: number;
  soldCount: number;
};

type Props = {
  slug: string;
  eventTitle: string;
  fields: RegistrationField[];
  tickets: RegistrationTicket[];
  className: string;
  style?: CSSProperties;
  disabled?: boolean;
  children: ReactNode;
};

export default function RegistrationModal({
  slug,
  eventTitle,
  fields,
  tickets,
  className,
  style,
  disabled = false,
  children,
}: Props) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open && !dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, [open]);

  const closeModal = () => {
    dialogRef.current?.close();
    setOpen(false);
    setSubmitted(false);
  };

  return (
    <>
      <button
        type="button"
        className={className}
        style={style}
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        {children}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`registration-title-${slug}`}
        onClose={() => {
          setOpen(false);
          setSubmitted(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeModal();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-3xl border-0 bg-white p-0 text-[#171717] shadow-2xl backdrop:bg-black/60"
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/5 px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF5A36]">
              Event registration
            </p>
            <h2
              id={`registration-title-${slug}`}
              className="mt-1 text-xl font-bold"
            >
              {eventTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close registration"
            className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-[#171717]"
          >
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          <div className="px-6 py-12 text-center sm:px-10">
            <CheckCircle2
              size={44}
              className="mx-auto text-emerald-600"
              aria-hidden="true"
            />
            <h3 className="mt-4 text-2xl font-bold">You’re registered!</h3>
            <p className="mt-2 text-sm text-gray-600">
              Your registration for {eventTitle} has been received.
            </p>
            <button
              type="button"
              onClick={closeModal}
              className="mt-7 rounded-full bg-[#FF5A36] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#e94a28]"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="max-h-[calc(100dvh-8rem)] overflow-y-auto p-4 sm:p-6">
            <RegistrationForm
              slug={slug}
              fields={fields}
              tickets={tickets}
              onSuccess={() => setSubmitted(true)}
            />
          </div>
        )}
      </dialog>
    </>
  );
}
