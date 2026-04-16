"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AudioLines,
  CalendarClock,
  CheckCircle2,
  FileText,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { VoiceRecorder } from "@/components/voice-recorder";
import { useRelMemory } from "@/components/providers/rel-memory-provider";
import { Button, Card, Pill, Select, Textarea } from "@/components/ui";
import { interactionTypes, type CaptureMode } from "@/lib/types";
import { formatDate, toTitleCase } from "@/lib/utils";

export function CaptureFlow() {
  const router = useRouter();
  const { captureDraft, processCapture, clearCaptureDraft, saveCaptureDraft } = useRelMemory();
  const [mode, setMode] = useState<CaptureMode>("voice");
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().slice(0, 10));
  const [interactionType, setInteractionType] = useState<(typeof interactionTypes)[number]>("meeting");
  const [rawInput, setRawInput] = useState("");
  const [audioUrl, setAudioUrl] = useState<string>();
  const [isProcessing, startProcessing] = useTransition();
  const [isSaving, startSaving] = useTransition();

  const canProcess = useMemo(() => rawInput.trim().length > 10 || !!audioUrl, [audioUrl, rawInput]);

  const reset = () => {
    setRawInput("");
    setAudioUrl(undefined);
    clearCaptureDraft();
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]" id="quick-capture">
      <Card className="overflow-hidden p-0">
        <div className="border-b border-soft bg-[linear-gradient(135deg,rgba(47,108,93,0.08),rgba(31,23,17,0.03))] p-6 md:p-8">
          <Pill className="bg-accent-soft text-accent">Quick capture</Pill>
          <h1 className="serif-display mt-4 text-4xl md:text-5xl">Finish the meeting. Dump everything. Let Engram structure the rest.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
            Talk or type exactly like you would to a friend. Engram will turn the messy recap into a transcript, summary, profile updates, what changed, and the next things worth asking.
          </p>
        </div>

        <div className="space-y-5 p-6 md:p-8">
          <div className="flex flex-wrap gap-3">
            <CaptureModeButton
              active={mode === "voice"}
              icon={<AudioLines size={16} />}
              label="Voice note"
              onClick={() => setMode("voice")}
            />
            <CaptureModeButton
              active={mode === "written"}
              icon={<FileText size={16} />}
              label="Written note"
              onClick={() => setMode("written")}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] bg-white/72 p-4">
              <p className="mb-2 text-sm font-medium">Meeting date</p>
              <input
                type="date"
                value={meetingDate}
                onChange={(event) => setMeetingDate(event.target.value)}
                className="w-full rounded-2xl border border-soft bg-white px-4 py-3 text-sm"
              />
            </div>
            <div className="rounded-[24px] bg-white/72 p-4">
              <p className="mb-2 text-sm font-medium">Interaction type</p>
              <Select value={interactionType} onChange={(event) => setInteractionType(event.target.value as typeof interactionType)}>
                {interactionTypes.map((option) => (
                  <option key={option} value={option}>
                    {toTitleCase(option)}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {mode === "voice" ? (
            <VoiceRecorder onAudioReady={setAudioUrl} />
          ) : null}

          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              <Sparkles size={16} className="text-accent" />
              {mode === "voice" ? "Mock transcript input" : "Meeting dump"}
            </div>
            <Textarea
              value={rawInput}
              onChange={(event) => setRawInput(event.target.value)}
              className="min-h-48"
              placeholder={
                mode === "voice"
                  ? "While transcription is mocked, paste the gist of your voice note here. Example: Just finished with Amina Rahal at Lattice Bridge..."
                  : "Write exactly like you would text a friend after the meeting. Don't clean it up."
              }
            />
          </div>

          <div className="flex flex-wrap justify-between gap-3">
            <div className="rounded-[22px] bg-muted px-4 py-3 text-sm leading-6 text-muted">
              Engram will generate transcript, summary, person match, profile updates, change detection, and next-meeting prompts.
            </div>
            <Button
              className="gap-2"
              disabled={!canProcess || isProcessing}
              onClick={() =>
                startProcessing(async () => {
                  await processCapture({
                    mode,
                    rawInput,
                    meetingDate,
                    interactionType,
                    audioUrl,
                  });
                })
              }
            >
              <WandSparkles size={16} />
              {isProcessing ? "Processing capture..." : "Process with Engram"}
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center gap-2 text-sm font-medium text-accent">
          <CheckCircle2 size={16} />
          Review before saving
        </div>
        {captureDraft ? (
          <div className="mt-5 space-y-5">
            <ReviewBlock
              title="Detected person"
              body={`${captureDraft.personStatus === "existing" ? "Updating" : "Creating"} ${captureDraft.matchedPersonName} (${Math.round(captureDraft.matchConfidence * 100)}% confidence)`}
            />
            <ReviewBlock title="Raw transcript" body={captureDraft.transcript} />
            <ReviewBlock title="Meeting summary" body={captureDraft.summary} />
            <ReviewList
              title="Structured extraction"
              items={[
                captureDraft.structured.firstName?.value
                  ? `First name: ${captureDraft.structured.firstName.value}`
                  : undefined,
                captureDraft.structured.lastName?.value
                  ? `Last name: ${captureDraft.structured.lastName.value}`
                  : undefined,
                captureDraft.structured.company?.value,
                captureDraft.structured.role?.value,
                captureDraft.structured.whereWeMet?.value,
                ...captureDraft.structured.importantDates.map((item) => `Date: ${item.value}`),
                ...captureDraft.structured.activeProjects.map((item) => item.value),
                ...captureDraft.structured.goals.map((item) => item.value),
                ...captureDraft.structured.concerns.map((item) => item.value),
                ...captureDraft.structured.personalDetails.map((item) => item.value),
                ...captureDraft.structured.preferences.map((item) => item.value),
              ].filter(Boolean) as string[]}
            />
            <ReviewList
              title="What changed"
              items={captureDraft.changes.map((change) => change.summary)}
              empty="No major changes detected beyond confirming existing context."
            />
            <ReviewList
              title="Next meeting prompts"
              items={captureDraft.suggestedQuestions}
            />

            <div className="flex flex-wrap gap-3">
              <Button
                className="gap-2"
                disabled={isSaving}
                onClick={() =>
                  startSaving(async () => {
                    const person = await saveCaptureDraft();
                    reset();
                    if (person) router.push(`/people/${person.id}`);
                  })
                }
              >
                {isSaving ? "Saving..." : "Save to Engram"}
              </Button>
              <Button variant="ghost" onClick={reset} disabled={isSaving}>
                Discard draft
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-[24px] border border-dashed border-soft p-6">
            <div className="flex items-center gap-2 text-sm font-medium text-accent">
              <CalendarClock size={16} />
              Waiting for a capture
            </div>
            <p className="mt-3 text-sm leading-7 text-muted">
              Process a quick capture and Engram will show the transcript, summary, detected person, extracted fields, and profile changes here before anything is saved.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}

function CaptureModeButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm transition ${
        active
          ? "bg-[#1f1711] text-white shadow-[0_12px_32px_rgba(31,23,17,0.18)]"
          : "border border-soft bg-white/65 text-[#1f1711]"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ReviewBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-[24px] bg-white/72 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{title}</p>
      <p className="mt-3 text-sm leading-7">{body}</p>
    </div>
  );
}

function ReviewList({
  title,
  items,
  empty,
}: {
  title: string;
  items: string[];
  empty?: string;
}) {
  return (
    <div className="rounded-[24px] bg-white/72 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{title}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.length ? (
          items.map((item) => (
            <Pill key={item} className="bg-muted text-foreground">
              {item}
            </Pill>
          ))
        ) : (
          <p className="text-sm text-muted">{empty ?? "Nothing captured yet."}</p>
        )}
      </div>
    </div>
  );
}

export function HomeViewV3() {
  const { people } = useRelMemory();
  const recent = [...people]
    .flatMap((person) => person.interactions.slice(0, 1).map((interaction) => ({ person, interaction })))
    .sort((a, b) => (a.interaction.date < b.interaction.date ? 1 : -1))
    .slice(0, 4);

  return (
    <div className="space-y-4">
      <CaptureFlow />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Sparkles size={16} />
            Recently updated relationships
          </div>
          <div className="mt-5 space-y-3">
            {recent.map(({ person, interaction }) => (
              <div key={interaction.id} className="rounded-[24px] bg-white/72 p-4">
                <p className="text-sm font-semibold">{person.fullName}</p>
                <p className="mt-2 text-sm text-muted">
                  {person.role} at {person.company}
                </p>
                <p className="mt-3 text-sm leading-7">
                  {interaction.summary ?? interaction.rawNote}
                </p>
                <p className="mt-3 text-xs uppercase tracking-[0.14em] text-muted">
                  {formatDate(interaction.date)}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Sparkles size={16} />
            What Engram keeps current
          </div>
          <div className="mt-5 grid gap-3">
            {[
              "Transcripts and clean meeting summaries",
              "Stable facts versus evolving context",
              "What changed since the last meeting",
              "Follow-up topics and suggested questions",
            ].map((item) => (
              <div key={item} className="rounded-[24px] bg-white/72 p-4 text-sm leading-7">
                {item}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
