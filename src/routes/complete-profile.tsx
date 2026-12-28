import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/complete-profile")({
  head: () => createPageHead("Complete Your Profile", "Add personal and partner preference details to your demo profile."),
  component: () => <RatnaPage page="complete" />,
});
