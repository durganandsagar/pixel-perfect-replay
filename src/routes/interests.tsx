import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/interests")({
  head: () => createPageHead("Interests", "View interests sent and fictional suggestions in the demo."),
  component: () => <RatnaPage page="interests" />,
});
