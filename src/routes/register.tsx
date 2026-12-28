import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/register")({
  head: () => createPageHead("Register", "Create a local Ratna Matrimony demo profile."),
  component: () => <RatnaPage page="register" />,
});
