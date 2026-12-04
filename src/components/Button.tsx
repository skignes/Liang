import type { ReactNode } from 'react'

type ColorKey =
  | 'brand'
  | 'duo'
  | 'green'
  | 'red'
  | 'amber'
  | 'blue'
  | 'slate'
  | 'white'
  | 'ghost'

const COLORS: Record<ColorKey, { bg: string; shadow: string; text: string }> = {
  brand: { bg: 'bg-brand-600', shadow: '#4c1d95', text: 'text-white' },
  duo: { bg: 'bg-duo', shadow: '#46a302', text: 'text-white' },
  green: { bg: 'bg-emerald-500', shadow: '#047857', text: 'text-white' },
  red: { bg: 'bg-rose-500', shadow: '#9f1239', text: 'text-white' },
  amber: { bg: 'bg-amber-400', shadow: '#b45309', text: 'text-amber-950' },
  blue: { bg: 'bg-sky-500', shadow: '#075985', text: 'text-white' },
  slate: { bg: 'bg-slate-200 dark:bg-slate-700', shadow: '#94a3b8', text: 'text-slate-700 dark:text-slate-100' },
  white: { bg: 'bg-white', shadow: '#cbd5e1', text: 'text-slate-700' },
  ghost: { bg: 'bg-transparent', shadow: 'transparent', text: 'text-slate-500 dark:text-slate-400' },
}

interface ButtonProps {
  color?: ColorKey
  onClick?: () => void
  children: ReactNode
  disabled?: boolean
  fullWidth?: boolean
  className?: string
  shadowClass?: string
}

export function Button({
  color = 'brand',
  onClick,
  children,
  disabled,
  fullWidth,
  className = '',
}: ButtonProps) {
  const c = COLORS[color]
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`no-select rounded-2xl px-6 py-3 text-base font-extrabold tracking-wide transition-transform duration-75 active:translate-y-[3px] disabled:pointer-events-none disabled:opacity-40 ${c.bg} ${c.text} ${fullWidth ? 'w-full' : ''} ${className}`}
      style={c.shadow !== 'transparent' ? { boxShadow: `0 4px 0 ${c.shadow}` } : undefined}
    >
      {children}
    </button>
  )
}
