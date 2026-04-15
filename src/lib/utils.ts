import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/

export function safeColor(color: string | null, fallback = '#94a3b8'): string {
  return color && HEX_COLOR_RE.test(color) ? color : fallback
}
