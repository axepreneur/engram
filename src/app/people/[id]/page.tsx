import { AppShellV3 } from "@/components/app-shell-v3";
import { PersonProfileV3 } from "@/components/person-profile-v3";

export default async function PersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <AppShellV3>
      <PersonProfileV3 personId={id} />
    </AppShellV3>
  );
}
