import { AppShellV3 } from "@/components/app-shell-v3";
import { BriefViewV3 } from "@/components/brief-view-v3";

export default async function BriefPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <AppShellV3>
      <BriefViewV3 personId={id} />
    </AppShellV3>
  );
}
