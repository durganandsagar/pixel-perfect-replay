import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/settings")({
  head: () => createPageHead("Account Settings", "Manage your local demo session and data."),
  component: () => <RatnaPage page="settings" />,
});
