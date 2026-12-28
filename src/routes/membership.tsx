import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/membership")({
  head: () => createPageHead("Membership Plans", "Compare Ratna Matrimony demo membership plans. No payment is processed."),
  component: () => <RatnaPage page="membership" />,
});
