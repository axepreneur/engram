"use client";

import Link from "next/link";
import { ArrowLeft, RefreshCcw, Sparkles, Target } from "lucide-react";
import { useRelMemory } from "@/components/providers/rel-memory-provider";
import { Card, EmptyState, Pill } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export function BriefViewV3({ personId }: { personId: string }) {
  const { getPersonById } = useRelMemory();
  const person = getPersonById(personId);

  if (!person) {
    return (
      <EmptyState
        title="Brief unavailable"
        description="This relationship is no longer available in Engram."
      />
    );
  }

  const latestInteraction = person.interactions[0];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/people/${person.id}`}
          className="inline-flex items-center gap-2 rounded-full border border-soft bg-white/70 px-4 py-2 text-sm"
        >
          <ArrowLeft size={16} />
          Back to profile
        </Link>
        <Pill className="bg-accent-soft text-accent">
          Pre-meeting brief
        </Pill>
      </div>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="bg-[linear-gradient(135deg,#1f1711,#4f4439)] text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
            Who this person is
          </p>
          <h1 className="serif-display mt-4 text-5xl">{person.fullName}</h1>
          <p className="mt-3 text-lg text-white/82">
            {person.role} at {person.company}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/78">
            Met at {person.whereWeMet}. The relationship matters because {person.notes.toLowerCase()}.
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Sparkles size={16} />
            What matters right now
          </div>
          <div className="mt-5 space-y-3">
            <BriefRow label="Last interaction" value={formatDate(person.lastInteractionDate)} />
            <BriefRow label="Next follow-up" value={formatDate(person.nextFollowUpDate)} />
            <BriefRow
              label="Current focus"
              value={person.activeProjectsDetailed[0]?.value ?? person.evolvingContext[0]?.value ?? "No active context captured yet."}
            />
          </div>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={<RefreshCcw size={16} />} title="What changed recently" />
          <div className="mt-4 space-y-3">
            {person.changeHistory.length ? (
              person.changeHistory.slice(0, 5).map((change) => (
                <div key={change.id} className="rounded-[20px] bg-white/75 p-3 text-sm leading-6">
                  {change.summary}
                </div>
              ))
            ) : (
              <p className="text-sm leading-7 text-muted">No recent changes captured yet.</p>
            )}
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<Sparkles size={16} />} title="Open loops from prior conversations" />
          <div className="mt-4 space-y-3">
            {person.followUpSuggestions.length ? (
              person.followUpSuggestions.slice(0, 5).map((item) => (
                <div key={item.id} className="rounded-[20px] bg-white/75 p-3 text-sm leading-6">
                  {item.value}
                </div>
              ))
            ) : (
              <p className="text-sm leading-7 text-muted">No open loops captured yet.</p>
            )}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card>
          <SectionTitle title="What to mention" />
          <div className="mt-4 flex flex-wrap gap-2">
            {person.importantPersonalDetails.slice(0, 6).map((item) => (
              <Pill key={item.id}>{item.value}</Pill>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<Target size={16} />} title="What to ask" />
          <div className="mt-4 space-y-3">
            {person.suggestedQuestionsDetailed.slice(0, 5).map((item) => (
              <div key={item.id} className="rounded-[20px] bg-white/75 p-3 text-sm leading-6">
                {item.value}
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle title="Last meeting summary" />
          <p className="mt-4 text-sm leading-7">
            {latestInteraction?.summary ?? latestInteraction?.transcript ?? "No meeting history yet."}
          </p>
        </Card>
      </section>
    </div>
  );
}

function SectionTitle({
  title,
  icon,
}: {
  title: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 text-sm font-medium text-accent">
      {icon}
      {title}
    </div>
  );
}

function BriefRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[20px] bg-white/75 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-2 text-sm">{value}</p>
    </div>
  );
}
