import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/developer-login")({
  head: () => createPageHead("Developer Demo Login", "Enter the local developer role for the Ratna Matrimony demo."),
  component: () => <RatnaPage page="developer-login" />,
});
