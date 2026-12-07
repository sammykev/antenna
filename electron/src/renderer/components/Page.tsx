import { motion } from "motion/react";

export function PageHeader({
  title,
  kicker,
  action,
}: {
  title: string;
  kicker?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex items-end justify-between gap-4 px-10 pt-8 pb-6">
      <div>
        {kicker && (
          <p className="mb-1 text-[11px] font-semibold tracking-[0.18em] text-signal uppercase">
            {kicker}
          </p>
        )}
        <h1 className="font-display text-[34px] leading-tight font-semibold tracking-tight">
          {title}
        </h1>
      </div>
      {action}
    </header>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.2, 0, 0, 1], delay: 0.08 }}
      className="mx-10 flex flex-col items-start rounded-2xl border border-hairline bg-surface p-10"
    >
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-muted">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}

export function SignalButton({
  children,
  onClick,
  variant = "solid",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "solid" | "ghost";
}) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      onClick={onClick}
      className={
        variant === "solid"
          ? "rounded-full bg-signal px-5 py-2.5 text-sm font-semibold text-stage transition-colors hover:bg-signal-deep"
          : "rounded-full border border-hairline px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-hover"
      }
    >
      {children}
    </motion.button>
  );
}