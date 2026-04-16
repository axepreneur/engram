"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useRelMemory } from "@/components/providers/rel-memory-provider";
import { Button, Input, Label, Select, Textarea } from "@/components/ui";
import { Person, RelationshipType } from "@/lib/types";

const relationshipOptions: RelationshipType[] = [
  "Founder",
  "Investor",
  "Candidate",
  "Peer",
  "Customer",
  "Advisor",
  "Friend",
];

type FormState = {
  fullName: string;
  company: string;
  role: string;
  whereWeMet: string;
  relationshipType: RelationshipType;
  tags: string;
  notes: string;
  nextFollowUpDate: string;
  initialNote: string;
};

const buildInitialState = (person?: Person): FormState => ({
  fullName: person?.fullName ?? "",
  company: person?.company ?? "",
  role: person?.role ?? "",
  whereWeMet: person?.whereWeMet ?? "",
  relationshipType: person?.relationshipType ?? "Founder",
  tags: person?.tags.join(", ") ?? "",
  notes: person?.notes ?? "",
  nextFollowUpDate: person?.nextFollowUpDate ?? "",
  initialNote: "",
});

export function PersonForm({
  person,
  onComplete,
}: {
  person?: Person;
  onComplete?: () => void;
}) {
  const router = useRouter();
  const { createPerson, updatePerson } = useRelMemory();
  const [form, setForm] = useState<FormState>(() => buildInitialState(person));
  const [isSaving, startTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (person) {
      updatePerson(person.id, {
        fullName: form.fullName,
        company: form.company,
        role: form.role,
        whereWeMet: form.whereWeMet,
        relationshipType: form.relationshipType,
        tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        notes: form.notes,
        nextFollowUpDate: form.nextFollowUpDate || undefined,
      });
      onComplete?.();
      return;
    }

    startTransition(async () => {
      const created = await createPerson({
        fullName: form.fullName,
        company: form.company,
        role: form.role,
        whereWeMet: form.whereWeMet,
        relationshipType: form.relationshipType,
        tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        notes: form.notes,
        nextFollowUpDate: form.nextFollowUpDate || undefined,
        initialNote: form.initialNote,
      });

      onComplete?.();
      router.push(`/people/${created.id}`);
    });
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Full name</Label>
          <Input
            required
            value={form.fullName}
            onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
            placeholder="Amina Rahal"
          />
        </div>
        <div>
          <Label>Relationship type</Label>
          <Select
            value={form.relationshipType}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                relationshipType: event.target.value as RelationshipType,
              }))
            }
          >
            {relationshipOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label>Company</Label>
          <Input
            value={form.company}
            onChange={(event) => setForm((current) => ({ ...current, company: event.target.value }))}
            placeholder="Lattice Bridge"
          />
        </div>
        <div>
          <Label>Role</Label>
          <Input
            value={form.role}
            onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
            placeholder="Founder & CEO"
          />
        </div>
        <div>
          <Label>Where you met</Label>
          <Input
            value={form.whereWeMet}
            onChange={(event) => setForm((current) => ({ ...current, whereWeMet: event.target.value }))}
            placeholder="SaaStr Annual founder dinner"
          />
        </div>
        <div>
          <Label>Next follow-up date</Label>
          <Input
            type="date"
            value={form.nextFollowUpDate}
            onChange={(event) =>
              setForm((current) => ({ ...current, nextFollowUpDate: event.target.value }))
            }
          />
        </div>
      </div>

      <div>
        <Label>Tags / interests</Label>
        <Input
          value={form.tags}
          onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))}
          placeholder="AI, Healthcare, Fundraising"
        />
      </div>

      <div>
        <Label>Relationship notes</Label>
        <Textarea
          value={form.notes}
          onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
          placeholder="How they communicate, why the relationship matters, and what kind of follow-up feels thoughtful."
        />
      </div>

      {!person ? (
        <div>
          <Label>Initial raw note for AI memory extraction</Label>
          <Textarea
            value={form.initialNote}
            onChange={(event) =>
              setForm((current) => ({ ...current, initialNote: event.target.value }))
            }
            placeholder="What did they mention that you want to remember next time?"
          />
        </div>
      ) : null}

      <div className="flex justify-end gap-3">
        {onComplete ? (
          <Button type="button" variant="ghost" onClick={onComplete} disabled={isSaving}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Building memory..." : person ? "Save changes" : "Create profile"}
        </Button>
      </div>
    </form>
  );
}
