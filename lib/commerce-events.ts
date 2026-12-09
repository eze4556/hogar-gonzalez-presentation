"use client"

import { track } from "@vercel/analytics"

export function commerceEvent(name: string, data: Record<string, string | number | boolean> = {}) {
  // Never include customer details, receipt tokens or addresses in analytics.
  try { track(name, data) } catch { /* Analytics must never interrupt shopping. */ }
}
