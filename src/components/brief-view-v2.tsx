"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  MessageCircleMore,
  Sparkles,
  Target,
} from "lucide-react";
import { useRelMemory } from "@/components/providers/rel-memory-provider";
import { Card, EmptyState, Pill } from "@/components/ui";
import { buildBrief } from "@/lib/brief";
import { formatDate } from "@/lib/utils";

export function BriefViewV2({ personId }: { personId: string }) {
  const { getPersonById } = useRelMemory();
  const person = getPersonById(personId);

  if (!person) {
    return (
      <EmptyState
        title="Brief unavailable"
        description="This person is no longer in your relationship memory system."
      />
    );
  }

  const brief = buildBrief(person);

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
            Who they are
          </p>
          <h1 className="serif-display mt-4 text-5xl">{person.fullName}</h1>
          <p className="mt-3 text-lg text-white/82">
            {person.role} at {person.company}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/78">
            Met at {person.whereWeMet}. This relationship sits in your{" "}
            {person.relationshipType.toLowerCase()} circle and responds best to{" "}
            {person.notes.toLowerCase()}.
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <CalendarClock size={16} />
            Meeting prep at a glance
          </div>
          <div className="mt-5 space-y-4">
            <BriefStat label="Last interaction" value={formatDate(person.lastInteractionDate)} />
            <BriefStat label="Next follow-up" value={formatDate(person.nextFollowUpDate)} />
            <BriefStat label="Relationship type" value={person.relationshipType} />
          </div>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle
            icon={<MessageCircleMore size={16} />}
            title="What was discussed last time"
          />
          <p className="mt-4 text-sm leading-7">
            {brief.latestInteraction?.rawNote ?? "No interaction notes yet."}
          </p>
        </Card>

        <Card>
          <SectionTitle icon={<Sparkles size={16} />} title="What matters right now" />
          <div className="mt-4 space-y-3">
            {brief.priorities.map((item) => (
              <div key={item} className="rounded-[20px] bg-white/75 p-3 text-sm leading-6">
                {item}
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card>
          <SectionTitle title="Personal details to remember" />
          <div className="mt-4 flex flex-wrap gap-2">
            {brief.remember.map((item) => (
              <Pill key={item}>{item}</Pill>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<Target size={16} />} title="Suggested open loops to mention" />
          <div className="mt-4 space-y-3">
            {brief.openLoops.map((item) => (
              <div key={item} className="rounded-[20px] bg-white/75 p-3 text-sm leading-6">
                {item}
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle title="Recommended questions" />
          <div className="mt-4 space-y-3">
            {brief.questions.map((item) => (
              <div key={item} className="rounded-[20px] bg-white/75 p-3 text-sm leading-6">
                {item}
              </div>
            ))}
          </div>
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

function BriefStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[20px] bg-white/75 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <p className="mt-2 text-sm">{value}</p>
    </div>
  );
}
