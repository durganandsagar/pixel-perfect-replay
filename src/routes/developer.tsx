import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/developer")({
  head: () => createPageHead("Developer Dashboard", "Review fictional demo registrations and simulate membership changes."),
  component: () => <RatnaPage page="developer" />,
});
