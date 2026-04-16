"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  CalendarClock,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useRelMemory } from "@/components/providers/rel-memory-provider";
import { InteractionForm } from "@/components/interaction-form";
import { PersonForm } from "@/components/person-form";
import { Button, Card, EmptyState, Modal, Pill } from "@/components/ui";
import { memoryLabels } from "@/lib/memory";
import { formatDate, toTitleCase } from "@/lib/utils";

export function PersonProfileV2({
  personId,
}: {
  personId: string;
}) {
  const router = useRouter();
  const { getPersonById, deletePerson } = useRelMemory();
  const person = getPersonById(personId);
  const [editing, setEditing] = useState(false);
  const [addingInteraction, setAddingInteraction] = useState(false);

  if (!person) {
    return (
      <EmptyState
        title="Person not found"
        description="This profile may have been deleted or the URL no longer matches a saved relationship."
        action={<Button onClick={() => router.push("/")}>Return home</Button>}
      />
    );
  }

  const keyFacts = [
    ...person.memories.personalDetails,
    ...person.memories.preferences,
    ...person.memories.lifeUpdates,
  ].slice(0, 6);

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
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/82">
                {person.notes}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {person.tags.map((tag) => (
                  <Pill key={tag} className="bg-white/10 text-white">
                    {tag}
                  </Pill>
                ))}
              </div>
            </div>
            <div className="space-y-4 bg-[linear-gradient(180deg,rgba(252,249,245,0.95),rgba(244,238,231,0.95))] p-6 md:p-8">
              <InfoRow label="Where we met" value={person.whereWeMet} />
              <InfoRow label="Last interaction" value={formatDate(person.lastInteractionDate)} />
              <InfoRow label="Next follow-up" value={formatDate(person.nextFollowUpDate)} />
              <div className="pt-2">
                <Link
                  href={`/people/${person.id}/brief`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1f1711] px-4 py-2.5 text-sm font-medium text-white"
                >
                  Open pre-meeting brief
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <CalendarClock size={16} />
            Relationship actions
          </div>
          <div className="mt-5 grid gap-3">
            <Button className="justify-center gap-2" onClick={() => setAddingInteraction(true)}>
              <Plus size={16} />
              Log interaction
            </Button>
            <Button variant="ghost" className="justify-center gap-2" onClick={() => setEditing(true)}>
              <Pencil size={16} />
              Edit profile
            </Button>
            <Button
              variant="danger"
              className="justify-center gap-2"
              onClick={() => {
                deletePerson(person.id);
                router.push("/");
              }}
            >
              <Trash2 size={16} />
              Delete person
            </Button>
          </div>

        <div className="mt-6 rounded-[24px] bg-muted p-5">
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
              <Sparkles size={16} />
              What to remember
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {keyFacts.length ? (
                keyFacts.map((fact) => <Pill key={fact}>{fact}</Pill>)
              ) : (
          <p className="text-sm text-muted">
                  Add a richer interaction note to generate memory cues.
                </p>
              )}
            </div>
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <h2 className="serif-display text-3xl">Structured memory</h2>
          <div className="mt-5 space-y-4">
            {Object.entries(person.memories).map(([key, values]) => (
              <div key={key} className="rounded-[24px] bg-white/72 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  {memoryLabels[key as keyof typeof person.memories]}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {values.length ? (
                    values.map((value) => <Pill key={value}>{value}</Pill>)
                  ) : (
          <p className="text-sm text-muted">Nothing captured yet.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="serif-display text-3xl">Interaction timeline</h2>
          <div className="mt-5 space-y-4">
            {person.interactions.length ? (
              person.interactions.map((interaction) => (
                <article key={interaction.id} className="rounded-[24px] bg-white/74 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill>{toTitleCase(interaction.type)}</Pill>
                  <span className="text-sm text-muted">
                      {formatDate(interaction.date)}
                    </span>
                    {interaction.voiceNoteRequested ? (
                  <Pill className="bg-accent-soft text-accent">
                        Voice note placeholder
                      </Pill>
                    ) : null}
                  </div>
                  <p className="mt-4 text-sm leading-7">{interaction.rawNote}</p>
                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                        Extracted memory
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {[
                          ...interaction.extractedMemory.activeProjects,
                          ...interaction.extractedMemory.lifeUpdates,
                          ...interaction.extractedMemory.preferences,
                        ]
                          .slice(0, 4)
                          .map((item) => (
                            <Pill key={item}>{item}</Pill>
                          ))}
                      </div>
                    </div>
                    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                        Next-time prompts
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {interaction.extractedMemory.followUpTopics.slice(0, 2).map((topic) => (
                          <Pill key={topic}>{topic}</Pill>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <EmptyState
                title="No interactions yet"
                description="The fastest way to make this profile useful is to log a short note after the next conversation."
                action={<Button onClick={() => setAddingInteraction(true)}>Log first interaction</Button>}
              />
            )}
          </div>
        </Card>
      </section>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title={`Edit ${person.fullName}`}
        description="Keep the profile current so the brief stays trustworthy."
      >
        <PersonForm person={person} onComplete={() => setEditing(false)} />
      </Modal>

      <Modal
        open={addingInteraction}
        onClose={() => setAddingInteraction(false)}
        title={`Log interaction with ${person.fullName}`}
        description="A quick raw note is enough. RelMemory will structure the rest."
      >
        <InteractionForm person={person} onComplete={() => setAddingInteraction(false)} />
      </Modal>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
        {label}
      </p>
      <p className="mt-2 text-sm leading-6">{value}</p>
    </div>
  );
}
