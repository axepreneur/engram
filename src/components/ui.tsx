"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const variants = {
    primary:
      "bg-[#1f1711] text-white hover:opacity-92 shadow-[0_12px_32px_rgba(31,23,17,0.18)]",
    secondary:
      "bg-accent text-accent-foreground hover:bg-[#245447]",
    ghost:
      "border border-soft bg-white/60 text-foreground hover:bg-white",
    danger: "bg-[#7d443d] text-white hover:bg-[#6c3832]",
  } satisfies Record<string, string>;

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "glass-panel rounded-[28px] border p-5 md:p-6 fade-up",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function Pill({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Label({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("mb-2 block text-sm font-medium", className)}>
      {children}
    </label>
  );
}

const fieldClassName =
  "w-full rounded-3xl border border-soft bg-white/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-strong focus:ring-4 focus:ring-[rgba(47,108,93,0.08)]";

export function Input(
  props: React.InputHTMLAttributes<HTMLInputElement> & { className?: string },
) {
  return <input className={cn(fieldClassName, props.className)} {...props} />;
}

export function Select(
  props: React.SelectHTMLAttributes<HTMLSelectElement> & { className?: string },
) {
  return <select className={cn(fieldClassName, props.className)} {...props} />;
}

export function Textarea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { className?: string },
) {
  return (
    <textarea
      className={cn(fieldClassName, "min-h-28 resize-y", props.className)}
      {...props}
    />
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="glass-panel rounded-[28px] border border-dashed p-8 text-center">
      <p className="serif-display text-2xl">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(26,18,12,0.32)] p-4 backdrop-blur-sm">
      <div className="glass-panel-strong relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[32px] p-6 md:p-7">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full border border-soft bg-white/70 p-2 text-muted transition hover:bg-white"
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>
        <div className="pr-10">
          <h2 className="serif-display text-3xl">{title}</h2>
          {description ? (
            <p className="mt-2 text-sm leading-6 text-muted">
              {description}
            </p>
          ) : null}
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
