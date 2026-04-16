"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  RefreshCcw,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useRelMemory } from "@/components/providers/rel-memory-provider";
import { Button, Card, EmptyState, Pill } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export function PersonProfileV3({ personId }: { personId: string }) {
  const router = useRouter();
  const { getPersonById } = useRelMemory();
  const person = getPersonById(personId);

  if (!person) {
    return (
      <EmptyState
        title="Person not found"
        description="This relationship may have been deleted or the URL no longer matches a saved memory."
        action={<Button onClick={() => router.push("/")}>Return to Engram</Button>}
      />
    );
  }

  return (
    <div className="space-y-4">
      <section className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <Card className="overflow-hidden p-0">
          <div className="grid gap-0 md:grid-cols-[1.15fr_0.85fr]">
            <div className="bg-[linear-gradient(135deg,rgba(47,108,93,0.96),rgba(26,58,51,0.98))] p-6 text-white md:p-8">
              <Pill className="bg-white/12 text-white">{person.relationshipType}</Pill>
              <h1 className="serif-display mt-5 text-4xl md:text-5xl">{person.fullName}</h1>
              <p className="mt-3 text-lg text-white/86">
                {person.role} at {person.company}
              </p>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/82">{person.notes}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {person.tags.map((tag) => (
                  <Pill key={tag} className="bg-white/10 text-white">
                    {tag}
                  </Pill>
                ))}
              </div>
            </div>

            <div className="space-y-4 bg-[linear-gradient(180deg,rgba(252,249,245,0.95),rgba(244,238,231,0.95))] p-6 md:p-8">
              <MetaRow label="Where you met" value={person.whereWeMet} />
              <MetaRow label="Last interaction" value={formatDate(person.lastInteractionDate)} />
              <MetaRow label="Next follow-up" value={formatDate(person.nextFollowUpDate)} />
                <Link
                  href={`/people/${person.id}/brief`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1f1711] px-4 py-2.5 text-sm font-medium text-white"
                >
                Open pre-meeting brief
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <RefreshCcw size={16} />
            What changed recently
          </div>
          <div className="mt-5 space-y-3">
            {person.changeHistory.length ? (
              person.changeHistory.slice(0, 5).map((change) => (
                <div key={change.id} className="rounded-[22px] bg-white/72 p-4">
                  <p className="text-sm font-medium">{change.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted">{change.summary}</p>
                </div>
              ))
            ) : (
              <p className="text-sm leading-7 text-muted">
                No recent changes captured yet.
              </p>
            )}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <InfoSection title="Stable facts" icon={<UserRound size={16} />} items={person.stableFacts.map((item) => item.value)} />
        <InfoSection title="Evolving context" icon={<Sparkles size={16} />} items={person.evolvingContext.map((item) => item.value)} />
        <InfoSection title="Latest concerns" items={person.latestConcerns.map((item) => item.value)} />
        <InfoSection title="Active projects" items={person.activeProjectsDetailed.map((item) => item.value)} />
        <InfoSection title="Important personal details" items={person.importantPersonalDetails.map((item) => item.value)} />
        <InfoSection title="Follow-up suggestions" items={person.followUpSuggestions.map((item) => item.value)} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Sparkles size={16} />
            Suggested questions for next meeting
          </div>
          <div className="mt-5 space-y-3">
            {person.suggestedQuestionsDetailed.map((item) => (
              <div key={item.id} className="rounded-[24px] bg-white/72 p-4 text-sm leading-7">
                {item.value}
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Sparkles size={16} />
            Meeting history
          </div>
          <div className="mt-5 space-y-3">
            {person.interactions.map((interaction) => (
              <div key={interaction.id} className="rounded-[24px] bg-white/72 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill>{interaction.type}</Pill>
                  <span className="text-sm text-muted">{formatDate(interaction.date)}</span>
                </div>
                <p className="mt-4 text-sm leading-7">
                  {interaction.summary ?? interaction.transcript ?? interaction.rawNote}
                </p>
                {interaction.whatChanged?.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {interaction.whatChanged.slice(0, 2).map((change) => (
                      <Pill key={change.id}>{change.title}</Pill>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{label}</p>
      <p className="mt-2 text-sm leading-6">{value}</p>
    </div>
  );
}

function InfoSection({
  title,
  items,
  icon,
}: {
  title: string;
  items: string[];
  icon?: React.ReactNode;
}) {
  return (
    <Card>
      <div className="flex items-center gap-2 text-sm font-medium text-accent">
        {icon}
        {title}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {items.length ? (
          items.slice(0, 8).map((item) => <Pill key={item}>{item}</Pill>)
        ) : (
          <p className="text-sm text-muted">Nothing captured yet.</p>
        )}
      </div>
    </Card>
  );
}
