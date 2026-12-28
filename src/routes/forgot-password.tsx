import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/forgot-password")({
  head: () => createPageHead("Forgot Password", "Reset the password for your local demo account."),
  component: () => <RatnaPage page="forgot" />,
});
