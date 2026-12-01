import {
  createElement,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import type { LucideIcon } from 'lucide-react';

export type ExtTone = 'neutral' | 'accent' | 'success' | 'warn' | 'danger';
export type ExtButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ExtButtonSize = 'sm' | 'md';

function joinClasses(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export interface ExtCardProps {
  title?: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Token-bound surface card matching Linear Pad's native panel and book chrome. */
export function ExtCard({
  title,
  eyebrow,
  subtitle,
  actions,
  children,
  className,
}: ExtCardProps) {
  const hasHeader = Boolean(title || eyebrow || subtitle || actions);
  return createElement(
    'section',
    {
      className: joinClasses(
        'rounded-2xl border border-edge/80 bg-panel p-4 text-ink shadow-sm',
        className,
      ),
    },
    hasHeader
      ? createElement(
          'header',
          { className: 'mb-3 flex items-start justify-between gap-3' },
          createElement(
            'div',
            { className: 'min-w-0 space-y-0.5' },
            eyebrow
              ? createElement(
                  'p',
                  {
                    className:
                      'text-[11px] font-semibold uppercase tracking-wider text-ink3',
                  },
                  eyebrow,
                )
              : null,
            title
              ? createElement('h3', { className: 'text-base font-semibold text-ink' }, title)
              : null,
            subtitle
              ? createElement('p', { className: 'text-xs leading-relaxed text-ink3' }, subtitle)
              : null,
          ),
          actions ? createElement('div', { className: 'flex shrink-0 items-center gap-2' }, actions) : null,
        )
      : null,
    children,
  );
}

export interface ExtButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'prefix'> {
  variant?: ExtButtonVariant;
  size?: ExtButtonSize;
  icon?: LucideIcon;
}

const BUTTON_VARIANTS: Record<ExtButtonVariant, string> = {
  primary:
    'border-transparent bg-[var(--accent)] text-white hover:opacity-95 focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
  secondary:
    'border-edge bg-panel text-ink hover:bg-bg/80 focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
  ghost:
    'border-transparent bg-transparent text-ink3 hover:bg-panel hover:text-ink focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
  danger:
    'border-red-500/40 bg-red-500/10 text-red-500 hover:bg-red-500/20 focus-visible:ring-2 focus-visible:ring-red-500',
};

const BUTTON_SIZES: Record<ExtButtonSize, string> = {
  sm: 'h-8 px-2.5 text-xs gap-1.5 rounded-lg',
  md: 'h-9 px-3.5 text-sm gap-2 rounded-xl',
};

/** Accessible button styled with Linear Pad theme tokens. */
export function ExtButton({
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  className,
  children,
  type = 'button',
  ...rest
}: ExtButtonProps) {
  return createElement(
    'button',
    {
      type,
      className: joinClasses(
        'inline-flex items-center justify-center border font-medium transition-colors outline-none disabled:pointer-events-none disabled:opacity-50',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      ),
      ...rest,
    },
    Icon ? createElement(Icon, { className: size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4', 'aria-hidden': true }) : null,
    children,
  );
}

const BADGE_TONES: Record<ExtTone, string> = {
  neutral: 'border-edge/80 bg-bg/60 text-ink3',
  accent: 'border-[var(--accent)]/40 bg-[var(--accent)]/12 text-[var(--accent)]',
  success: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-500',
  warn: 'border-amber-500/35 bg-amber-500/12 text-amber-500',
  danger: 'border-red-500/35 bg-red-500/12 text-red-500',
};

export interface ExtBadgeProps {
  tone?: ExtTone;
  children?: ReactNode;
  className?: string;
}

/** Compact pill badge aligned with Linear Pad status and metadata chips. */
export function ExtBadge({ tone = 'neutral', children, className }: ExtBadgeProps) {
  return createElement(
    'span',
    {
      className: joinClasses(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-tight',
        BADGE_TONES[tone],
        className,
      ),
    },
    children,
  );
}

export interface ExtCalloutProps {
  tone?: ExtTone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Semantic callout banner for extension tips, warnings, and errors. */
export function ExtCallout({ tone = 'neutral', title, children, className }: ExtCalloutProps) {
  return createElement(
    'div',
    {
      role: tone === 'danger' ? 'alert' : 'note',
      className: joinClasses(
        'rounded-xl border p-3 text-xs leading-relaxed',
        BADGE_TONES[tone],
        className,
      ),
    },
    title ? createElement('p', { className: 'mb-1 font-semibold text-ink' }, title) : null,
    createElement('div', { className: 'text-ink3' }, children),
  );
}

export interface ExtInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}

/** Labeled text input bound to Linear Pad form tokens. */
export function ExtInput({ label, hint, id, className, ...rest }: ExtInputProps) {
  const input = createElement('input', {
    id,
    className: joinClasses(
      'h-9 w-full rounded-xl border border-edge bg-bg px-3 text-sm text-ink placeholder:text-ink3/60 focus:border-[var(--accent)] focus:outline-none',
      className,
    ),
    ...rest,
  });
  if (!label && !hint) return input;
  return createElement(
    'label',
    { htmlFor: id, className: 'block space-y-1.5 text-xs font-medium text-ink' },
    label ? createElement('span', { className: 'block' }, label) : null,
    input,
    hint ? createElement('span', { className: 'block font-normal text-ink3' }, hint) : null,
  );
}

export interface ExtTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
}

/** Labeled multiline textarea bound to Linear Pad form tokens. */
export function ExtTextarea({ label, hint, id, className, rows = 4, ...rest }: ExtTextareaProps) {
  const area = createElement('textarea', {
    id,
    rows,
    className: joinClasses(
      'w-full rounded-xl border border-edge bg-bg p-3 text-sm leading-relaxed text-ink placeholder:text-ink3/60 focus:border-[var(--accent)] focus:outline-none',
      className,
    ),
    ...rest,
  });
  if (!label && !hint) return area;
  return createElement(
    'label',
    { htmlFor: id, className: 'block space-y-1.5 text-xs font-medium text-ink' },
    label ? createElement('span', { className: 'block' }, label) : null,
    area,
    hint ? createElement('span', { className: 'block font-normal text-ink3' }, hint) : null,
  );
}

export interface ExtSelectOption {
  value: string;
  label: string;
}

export interface ExtSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: string;
  options: readonly ExtSelectOption[];
}

/** Labeled select input bound to Linear Pad form tokens. */
export function ExtSelect({ label, id, options, className, ...rest }: ExtSelectProps) {
  const select = createElement(
    'select',
    {
      id,
      className: joinClasses(
        'h-9 w-full rounded-xl border border-edge bg-bg px-3 text-sm text-ink focus:border-[var(--accent)] focus:outline-none',
        className,
      ),
      ...rest,
    },
    options.map((opt) => createElement('option', { key: opt.value, value: opt.value }, opt.label)),
  );
  if (!label) return select;
  return createElement(
    'label',
    { htmlFor: id, className: 'block space-y-1.5 text-xs font-medium text-ink' },
    createElement('span', { className: 'block' }, label),
    select,
  );
}

export interface ExtTabItem {
  id: string;
  label: string;
  badge?: string | number;
}

export interface ExtTabsProps {
  tabs: readonly ExtTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

/** Accessible segmented tab strip for extension pages, drawers, and panels. */
export function ExtTabs({
  tabs,
  activeId,
  onChange,
  ariaLabel = 'Extension sections',
  className,
}: ExtTabsProps) {
  return createElement(
    'div',
    {
      role: 'tablist',
      'aria-label': ariaLabel,
      className: joinClasses(
        'inline-flex flex-wrap items-center gap-1 rounded-xl border border-edge/80 bg-bg/70 p-1',
        className,
      ),
    },
    tabs.map((tab) => {
      const active = tab.id === activeId;
      return createElement(
        'button',
        {
          key: tab.id,
          type: 'button',
          role: 'tab',
          'aria-selected': active,
          onClick: () => onChange(tab.id),
          className: joinClasses(
            'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
            active ? 'bg-panel text-ink shadow-sm' : 'text-ink3 hover:text-ink',
          ),
        },
        tab.label,
        tab.badge !== undefined
          ? createElement(
              'span',
              { className: 'rounded-full bg-bg px-1.5 py-0.2 text-[10px] text-ink3' },
              String(tab.badge),
            )
          : null,
      );
    }),
  );
}

export interface ExtEmptyStateProps {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/** Centered empty state for extension lists, panels, and drawers. */
export function ExtEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: ExtEmptyStateProps) {
  return createElement(
    'div',
    {
      className: joinClasses(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-edge p-6 text-center',
        className,
      ),
    },
    Icon
      ? createElement(
          'div',
          {
            className:
              'mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl border border-edge/70 bg-bg text-ink3',
          },
          createElement(Icon, { className: 'h-5 w-5', 'aria-hidden': true }),
        )
      : null,
    createElement('p', { className: 'text-sm font-semibold text-ink' }, title),
    description
      ? createElement('p', { className: 'mt-1 max-w-sm text-xs leading-relaxed text-ink3' }, description)
      : null,
    action ? createElement('div', { className: 'mt-3' }, action) : null,
  );
}

export interface ExtStatTileProps {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  className?: string;
}

/** Compact metric tile for extension dashboards and summary cards. */
export function ExtStatTile({ label, value, hint, className }: ExtStatTileProps) {
  return createElement(
    'div',
    {
      className: joinClasses('rounded-xl border border-edge/80 bg-bg/60 p-3', className),
    },
    createElement('p', { className: 'text-[11px] font-medium text-ink3' }, label),
    createElement('p', { className: 'mt-1 text-lg font-semibold tracking-tight text-ink' }, value),
    hint ? createElement('p', { className: 'mt-0.5 text-[11px] text-ink3' }, hint) : null,
  );
}
