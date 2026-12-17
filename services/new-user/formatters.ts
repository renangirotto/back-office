import type { SplitFullNameResult } from "./types"

export function splitFullName(name: string): SplitFullNameResult {
  const parts = name.trim().split(/\s+/)
  const [first_name = "", ...rest] = parts
  return { first_name, last_name: rest.join(" ") }
}
