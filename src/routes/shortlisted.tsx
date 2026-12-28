import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/shortlisted")({
  head: () => createPageHead("Shortlisted Profiles", "View profiles you have shortlisted in the demo."),
  component: () => <RatnaPage page="shortlisted" />,
});
