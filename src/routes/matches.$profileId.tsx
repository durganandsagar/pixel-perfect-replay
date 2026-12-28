import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/matches/$profileId")({
  head: () => createPageHead("Match Profile", "View a fictional profile in the Ratna Matrimony demo."),
  component: MatchProfileRoute,
});

function MatchProfileRoute() {
  const { profileId } = Route.useParams();
  return <RatnaPage page="profile-detail" profileId={profileId} />;
}
