"use client";

import { useState, useTransition } from "react";
import { Mic, Sparkles } from "lucide-react";
import { useRelMemory } from "@/components/providers/rel-memory-provider";
import { Button, Input, Label, Select, Textarea } from "@/components/ui";
import { interactionTypes, Person } from "@/lib/types";
import { toTitleCase } from "@/lib/utils";

export function InteractionForm({
  person,
  onComplete,
}: {
  person: Person;
  onComplete?: () => void;
}) {
  const { addInteraction } = useRelMemory();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [type, setType] = useState<(typeof interactionTypes)[number]>("meeting");
  const [rawNote, setRawNote] = useState("");
  const [voiceNoteRequested, setVoiceNoteRequested] = useState(false);
  const [isSaving, startTransition] = useTransition();

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          await addInteraction({
            personId: person.id,
            date,
            type,
            rawNote,
            voiceNoteRequested,
          });
          onComplete?.();
        });
      }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Date</Label>
          <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </div>
        <div>
          <Label>Interaction type</Label>
          <Select value={type} onChange={(event) => setType(event.target.value as typeof type)}>
            {interactionTypes.map((option) => (
              <option key={option} value={option}>
                {toTitleCase(option)}
              </option>
            ))}
          </Select>
        </div>
      </div>

          <div className="rounded-[26px] border border-soft bg-[#ebe3d9]/70 p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Voice note input</p>
            <p className="mt-1 text-sm leading-6 text-muted">
              Future-ready placeholder for one-tap spoken capture and transcription.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setVoiceNoteRequested((current) => !current)}
              className="inline-flex items-center gap-2 rounded-full border border-soft bg-white/80 px-3 py-2 text-sm"
          >
            <Mic size={16} />
            {voiceNoteRequested ? "Enabled" : "Enable"}
          </button>
        </div>
        <div className="mt-4 h-16 rounded-[22px] bg-[linear-gradient(90deg,rgba(47,108,93,0.15),rgba(47,108,93,0.04))] px-4">
          <div className="flex h-full items-center gap-2">
            {Array.from({ length: 18 }).map((_, index) => (
              <span
                key={index}
                  className="block w-1.5 rounded-full bg-[#2f6c5d]/65"
                style={{ height: `${20 + ((index % 5) + 1) * 6}px` }}
              />
            ))}
          </div>
        </div>
      </div>

      <div>
        <Label>Raw note</Label>
        <Textarea
          required
          value={rawNote}
          onChange={(event) => setRawNote(event.target.value)}
          placeholder="A fast brain dump is enough. RelMemory will structure the important parts automatically."
        />
      </div>

        <div className="rounded-[24px] bg-accent-soft p-4 text-sm leading-6 text-accent">
        <div className="flex items-center gap-2 font-medium">
          <Sparkles size={16} />
          AI extraction on save
        </div>
        <p className="mt-2">
          This interaction will automatically update active projects, personal details, follow-up topics, and suggested questions.
        </p>
      </div>

      <div className="flex justify-end gap-3">
        {onComplete ? (
          <Button type="button" variant="ghost" onClick={onComplete} disabled={isSaving}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={isSaving || !rawNote.trim()}>
          {isSaving ? "Extracting memory..." : "Save interaction"}
        </Button>
      </div>
    </form>
  );
}
