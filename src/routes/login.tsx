import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/login")({
  head: () => createPageHead("Sign In", "Sign in to your local Ratna Matrimony demo account."),
  component: () => <RatnaPage page="login" />,
});
