import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/dashboard")({
  head: () => createPageHead("Member Dashboard", "View your local Ratna Matrimony demo profile and activity."),
  component: () => <RatnaPage page="dashboard" />,
});
