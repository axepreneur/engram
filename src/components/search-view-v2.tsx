"use client";

import Link from "next/link";
import {
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { useSearchParams } from "next/navigation";
import { SearchIcon, Sparkles } from "lucide-react";
import { useRelMemory } from "@/components/providers/rel-memory-provider";
import { Card, EmptyState, Input, Pill } from "@/components/ui";
import { searchPeople } from "@/lib/search";

const examples = [
  "who is raising capital?",
  "who mentioned moving to Madrid?",
  "who works in AI?",
];

export function SearchViewV2() {
  const params = useSearchParams();
  const initialQuery = params.get("q") ?? "";
  const { people } = useRelMemory();
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const results = useMemo(
    () => searchPeople(people, deferredQuery),
    [deferredQuery, people],
  );

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center gap-2 text-sm font-medium text-accent">
          <Sparkles size={16} />
          Global relationship search
        </div>
        <h1 className="serif-display mt-4 text-4xl">Search memory, not just metadata.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
          RelMemory searches names, companies, tags, projects, life updates, preferences, and raw interaction notes.
        </p>

        <div className="relative mt-5">
          <SearchIcon
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <Input
            value={query}
            onChange={(event) => startTransition(() => setQuery(event.target.value))}
            className="pl-11"
            placeholder="Try: who is raising capital?"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {examples.map((example) => (
            <button
              key={example}
              onClick={() => setQuery(example)}
              className="rounded-full bg-muted px-3 py-1.5 text-sm text-muted transition hover:bg-[#dfe9e5] hover:text-[#2f6c5d]"
            >
              {example}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Search results</p>
            <p className="mt-1 text-sm text-muted">
              {deferredQuery.trim()
                ? `${results.length} matches across relationship memory`
                : "Start typing to search across the full memory graph"}
            </p>
          </div>
          {isPending ? <Pill>Searching...</Pill> : null}
        </div>

        <div className="mt-5 space-y-3">
          {deferredQuery.trim() ? (
            results.length ? (
              results.map((result) => (
                <Link
                  key={result.person.id}
                  href={`/people/${result.person.id}`}
                  className="block rounded-[24px] bg-white/75 p-5 transition hover:bg-white"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-semibold">{result.person.fullName}</p>
                    <Pill>{result.person.relationshipType}</Pill>
                    {result.person.tags.slice(0, 3).map((tag) => (
                      <Pill key={tag}>{tag}</Pill>
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted">
                    {result.person.role} at {result.person.company}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {result.matchedFields.map((field) => (
                      <div
                        key={`${field.label}-${field.value}`}
                        className="rounded-[18px] bg-muted px-3 py-2 text-sm text-muted"
                      >
                        <span className="font-medium text-foreground">{field.label}:</span>{" "}
                        {field.value}
                      </div>
                    ))}
                  </div>
                </Link>
              ))
            ) : (
              <EmptyState
                title="No memory hits yet"
                description="Try a company, city, project, preference, or a phrase someone mentioned."
              />
            )
          ) : (
            <EmptyState
              title="Search across people, projects, and personal details"
              description="Examples: who mentioned moving, who likes concise updates, who is hiring, who works in AI."
            />
          )}
        </div>
      </Card>
    </div>
  );
}
