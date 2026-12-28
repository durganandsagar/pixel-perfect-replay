import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/subscription-confirmation")({
  head: () => createPageHead("Subscription Confirmation", "Learn about the simulated membership confirmation step."),
  component: () => <RatnaPage page="confirmation" />,
});
