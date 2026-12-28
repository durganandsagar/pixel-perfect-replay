import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/partner-preferences")({
  head: () => createPageHead("Partner Preferences", "Save the qualities you are looking for in your demo profile."),
  component: () => <RatnaPage page="preferences" />,
});
