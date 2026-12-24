"use client";

import { useActionState, type ReactNode } from "react";

type FormActionResult = { ok: true; message?: string } | { ok: false; error: string };
type FormAction = (formData: FormData) => Promise<FormActionResult>;

export function ActionForm({
  action,
  children,
  className,
}: {
  action: FormAction;
  children: ReactNode;
  className?: string;
}) {
  const [result, formAction, pending] = useActionState(
    async (_previousResult: FormActionResult, formData: FormData) => action(formData),
    { ok: true },
  );

  return (
    <form action={formAction} className={className} aria-busy={pending}>
      {children}
      {result.ok ? (
        result.message ? (
          <p role="status" className="text-sm text-emerald-700 dark:text-emerald-300">
            {result.message}
          </p>
        ) : null
      ) : (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {result.error}
        </p>
      )}
    </form>
  );
}
