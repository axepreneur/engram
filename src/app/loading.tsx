import { AppShellV3 } from "@/components/app-shell-v3";
import { Card } from "@/components/ui";

export default function Loading() {
  return (
    <AppShellV3>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="h-72 animate-pulse bg-white/60">{null}</Card>
        <Card className="h-72 animate-pulse bg-white/60">{null}</Card>
      </div>
    </AppShellV3>
  );
}
