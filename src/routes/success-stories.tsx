import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/success-stories")({
  head: () => createPageHead("Success Stories", "Read fictional demo stories celebrating thoughtful introductions."),
  component: () => <RatnaPage page="stories" />,
});
