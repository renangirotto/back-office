import { AccountSummary } from "@/components/account-summary"

// Keep the 4rem minimum paired with the dashboard header's h-16 height.
export default function HomePage() {
  return <AccountSummary className="min-h-[calc(100svh-4rem)] flex-1" />
}
