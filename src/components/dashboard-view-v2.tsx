"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  RefreshCcw,
  Sparkles,
  Users,
  Waves,
} from "lucide-react";
import { useRelMemory } from "@/components/providers/rel-memory-provider";
import { Card, EmptyState, Pill } from "@/components/ui";
import {
  getRecentInteractions,
  getRecentlyAdded,
  getStalePeople,
  getSuggestedReconnects,
  getUpcomingFollowUps,
} from "@/lib/dashboard";
import { formatDate, relativeRecencyLabel } from "@/lib/utils";

export function DashboardViewV2() {
  const { people, hydrated } = useRelMemory();

  if (!hydrated) {
    return (
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="h-60 animate-pulse">{null}</Card>
        <Card className="h-60 animate-pulse">{null}</Card>
      </div>
    );
  }

  const upcomingFollowUps = getUpcomingFollowUps(people).slice(0, 5);
  const recentlyAdded = getRecentlyAdded(people).slice(0, 4);
  const stalePeople = getStalePeople(people).slice(0, 4);
  const suggestedReconnects = getSuggestedReconnects(people).slice(0, 4);
  const recentInteractions = getRecentInteractions(people).slice(0, 4);

  return (
    <div className="space-y-4">
      <section className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <Card className="overflow-hidden p-0">
          <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="bg-[linear-gradient(135deg,#1f1711,#544436)] p-6 text-white md:p-8">
              <Pill className="bg-white/10 text-white">Daily brief ready</Pill>
              <h3 className="serif-display mt-5 max-w-xl text-4xl leading-tight md:text-5xl">
                Your relationship intelligence layer, built around people not pipeline.
              </h3>
              <p className="mt-4 max-w-lg text-sm leading-7 text-white/78">
                Capture context immediately after meetings, then surface the details that make the next conversation warmer and smarter.
              </p>
            </div>
            <div className="bg-[linear-gradient(180deg,rgba(241,235,228,0.9),rgba(255,255,255,0.96))] p-6 md:p-8">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <MetricCard
                  label="People remembered"
                  value={people.length.toString()}
                  caption="Seeded profiles plus anything you add."
                />
                <MetricCard
                  label="Follow-ups this week"
                  value={upcomingFollowUps.length.toString()}
                  caption="High-signal check-ins due soon."
                />
                <MetricCard
                  label="Reconnect opportunities"
                  value={suggestedReconnects.length.toString()}
                  caption="Good relationships that need a touch."
                />
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Sparkles size={16} />
            Today&apos;s suggested reconnects
          </div>
          <div className="mt-5 space-y-3">
            {suggestedReconnects.length ? (
              suggestedReconnects.map((person) => (
                <ListLink
                  key={person.id}
                  href={`/people/${person.id}/brief`}
                  title={person.fullName}
                  subtitle={`Last touched ${relativeRecencyLabel(person.lastInteractionDate).toLowerCase()} / ${person.memories.followUpTopics[0] ?? "Catch up personally"}`}
                />
              ))
            ) : (
              <EmptyState
                title="All relationships feel fresh"
                description="Once people start going quiet for a few weeks, RelMemory will nudge you here."
              />
            )}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card>
          <SectionHeader
            icon={<Clock3 size={16} />}
            title="Upcoming follow-ups"
            description="People you should probably reach out to next."
          />
          <div className="mt-5 space-y-3">
            {upcomingFollowUps.map((person) => (
              <ListLink
                key={person.id}
                href={`/people/${person.id}/brief`}
                title={person.fullName}
                subtitle={`${person.role} at ${person.company} / ${formatDate(person.nextFollowUpDate)}`}
              />
            ))}
          </div>
        </Card>

        <Card>
          <SectionHeader
            icon={<Users size={16} />}
            title="Recently added people"
            description="New relationships worth reinforcing early."
          />
          <div className="mt-5 space-y-3">
            {recentlyAdded.map((person) => (
              <ListLink
                key={person.id}
                href={`/people/${person.id}`}
                title={person.fullName}
                subtitle={`${person.whereWeMet} / added ${formatDate(person.createdAt)}`}
              />
            ))}
          </div>
        </Card>

        <Card>
          <SectionHeader
            icon={<RefreshCcw size={16} />}
            title="People not contacted in a while"
            description="Warm relationships going a little cold."
          />
          <div className="mt-5 space-y-3">
            {stalePeople.map((person) => (
              <ListLink
                key={person.id}
                href={`/people/${person.id}`}
                title={person.fullName}
                subtitle={`${relativeRecencyLabel(person.lastInteractionDate)} / ${person.memories.suggestedQuestions[0] ?? "Ask what changed lately."}`}
              />
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.95fr]">
        <Card>
          <SectionHeader
            icon={<Waves size={16} />}
            title="Recent memory feed"
            description="The latest context captured across your network."
          />
          <div className="mt-5 space-y-3">
            {recentInteractions.map(({ person, interaction }) => (
              <article key={interaction.id} className="rounded-[24px] bg-white/72 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold">{person.fullName}</p>
                  <Pill>{interaction.type}</Pill>
                <span className="text-sm text-muted">
                    {formatDate(interaction.date)}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-7 text-muted">
                  {interaction.rawNote}
                </p>
              </article>
            ))}
          </div>
        </Card>

        <Card>
          <SectionHeader
            icon={<Users size={16} />}
            title="Relationship roster"
            description="A high-signal scan of active people and what matters right now."
          />
          <div className="mt-5 space-y-3">
            {people.slice(0, 6).map((person) => (
              <Link
                key={person.id}
                href={`/people/${person.id}`}
                className="grid gap-3 rounded-[24px] bg-white/72 p-4 transition hover:bg-white md:grid-cols-[1fr_auto]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">{person.fullName}</p>
                    <Pill>{person.relationshipType}</Pill>
                  </div>
            <p className="mt-2 text-sm text-muted">
                    {person.role} at {person.company}
                  </p>
                  <p className="mt-2 text-sm leading-6">
                    {person.memories.activeProjects[0] ??
                      person.memories.lifeUpdates[0] ??
                      person.notes}
                  </p>
                </div>
            <div className="text-sm text-muted md:text-right">
                  {relativeRecencyLabel(person.lastInteractionDate)}
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
        {icon}
        {title}
      </div>
          <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
    </div>
  );
}

function MetricCard({
  label,
  value,
  caption,
}: {
  label: string;
  value: string;
  caption: string;
}) {
  return (
    <div className="rounded-[24px] border border-white/60 bg-white/80 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="mt-2 text-sm leading-6 text-muted">{caption}</p>
    </div>
  );
}

function ListLink({
  href,
  title,
  subtitle,
}: {
  href: string;
  title: string;
  subtitle: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-3 rounded-[24px] bg-white/70 px-4 py-4 transition hover:bg-white"
    >
      <div>
        <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 text-sm leading-6 text-muted">{subtitle}</p>
      </div>
      <ArrowRight
        size={16}
        className="shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-foreground"
      />
    </Link>
  );
}
