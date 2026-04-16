"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck2,
  CircleDashed,
  LayoutDashboard,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { useRelMemory } from "@/components/providers/rel-memory-provider";
import { PersonForm } from "@/components/person-form";
import { Button, Input, Modal, Pill } from "@/components/ui";
import { cn, relativeRecencyLabel } from "@/lib/utils";

export function AppShellV2({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { people } = useRelMemory();
  const [showCreate, setShowCreate] = useState(false);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const nextWeek = useMemo(() => {
    const upcoming = new Date();
    upcoming.setDate(upcoming.getDate() + 7);
    return upcoming;
  }, []);

  const quickMatches = useMemo(() => {
    if (!deferredQuery.trim()) return [];
    return people
      .filter((person) =>
        [person.fullName, person.company, ...person.tags].some((value) =>
          value.toLowerCase().includes(deferredQuery.toLowerCase()),
        ),
      )
      .slice(0, 4);
  }, [deferredQuery, people]);

  const nav = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/search", label: "Search", icon: Search },
  ];

  return (
    <div className="min-h-screen px-3 py-3 md:px-5 md:py-5">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1600px] grid-cols-1 gap-3 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="glass-panel-strong rounded-[32px] border p-4 md:p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              <Sparkles size={14} />
              Relationship Memory
            </div>
            <h1 className="serif-display mt-4 text-4xl leading-none">RelMemory</h1>
            <p className="mt-3 text-sm leading-6 text-muted">
              Capture what matters after every meeting and walk into the next one fully prepared.
            </p>
          </div>

          <Button className="mt-6 w-full justify-center gap-2" onClick={() => setShowCreate(true)}>
            <Plus size={16} />
            Add person
          </Button>

          <nav className="mt-8 space-y-2">
            {nav.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                    active
                      ? "bg-[#1f1711] text-white shadow-[0_18px_35px_rgba(31,23,17,0.16)]"
                      : "text-muted hover:bg-white/70 hover:text-[#1f1711]",
                  )}
                >
                  <Icon size={17} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              People
            </p>
            <div className="space-y-2">
              {people.slice(0, 8).map((person) => (
                <Link
                  key={person.id}
                  href={`/people/${person.id}`}
                  className={cn(
                    "block rounded-2xl px-4 py-3 transition hover:bg-white/75",
                    pathname.includes(person.id) ? "bg-white/85" : "bg-transparent",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">{person.fullName}</p>
                        <p className="text-xs text-muted">
                        {person.role} at {person.company}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <CircleDashed size={12} className="text-accent" />
                      <ArrowRight size={14} className="text-muted" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-8 rounded-[28px] bg-[linear-gradient(180deg,rgba(47,108,93,0.96),rgba(31,68,59,0.96))] p-5 text-white">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CalendarCheck2 size={16} />
              Daily reconnects
            </div>
            <p className="mt-3 text-3xl font-semibold">
              {
                people.filter((person) => {
                  const next = person.nextFollowUpDate;
                  return next && new Date(next) <= nextWeek;
                }).length
              }
            </p>
            <p className="mt-2 text-sm leading-6 text-white/80">
              Follow-ups due soon across warm relationships and active threads.
            </p>
          </div>
        </aside>

        <main className="glass-panel-strong rounded-[32px] border px-4 py-4 md:px-7 md:py-6">
          <header className="mb-6 flex flex-col gap-4 border-b border-soft pb-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Quietly intelligent CRM
              </p>
              <h2 className="serif-display mt-2 max-w-4xl text-3xl md:text-4xl">
                Remember the human details that keep relationships alive.
              </h2>
            </div>
            <div className="w-full max-w-xl">
              <div className="relative">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      router.push(`/search?q=${encodeURIComponent(query)}`);
                    }
                  }}
                  placeholder="Search who is raising capital, moving cities, or loves matcha."
                  className="pl-11"
                />
              </div>
              {deferredQuery.trim() ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {quickMatches.length ? (
                    quickMatches.map((person) => (
                      <Link key={person.id} href={`/people/${person.id}`}>
                        <Pill className="cursor-pointer hover:bg-[#dfe9e5] hover:text-[#2f6c5d]">
                          {person.fullName} / {relativeRecencyLabel(person.lastInteractionDate)}
                        </Pill>
                      </Link>
                    ))
                  ) : (
                    <Pill>No quick matches yet</Pill>
                  )}
                </div>
              ) : null}
            </div>
          </header>

          {children}
        </main>
      </div>

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Add a new relationship"
        description="Capture enough context now so your future self walks in prepared."
      >
        <PersonForm onComplete={() => setShowCreate(false)} />
      </Modal>
    </div>
  );
}
