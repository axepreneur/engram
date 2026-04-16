"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Pause, Square } from "lucide-react";
import { Button, Pill } from "@/components/ui";

export function VoiceRecorder({
  onAudioReady,
}: {
  onAudioReady: (audioUrl?: string) => void;
}) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<number | null>(null);
  const supported =
    typeof window !== "undefined" && "MediaRecorder" in window && !!navigator.mediaDevices;
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string>();

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const stopRecorder = () => {
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current = null;
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    intervalRef.current = null;
    setRecording(false);
  };

  const startRecorder = async () => {
    if (!supported) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);
    chunksRef.current = [];
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    });

    mediaRecorder.addEventListener("stop", () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      const nextUrl = URL.createObjectURL(blob);
      setAudioUrl(nextUrl);
      onAudioReady(nextUrl);
      stream.getTracks().forEach((track) => track.stop());
    });

    mediaRecorder.start();
    setSeconds(0);
    setRecording(true);
    intervalRef.current = window.setInterval(() => {
      setSeconds((current) => current + 1);
    }, 1000);
  };

  return (
    <div className="rounded-[26px] border border-soft bg-[#ebe3d9]/65 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Voice note</p>
          <p className="mt-1 text-sm leading-6 text-muted">
            Record the post-meeting brain dump now. Engram can swap in real transcription later.
          </p>
        </div>
        <Pill>{supported ? "Browser recording ready" : "UI ready / mocked processing"}</Pill>
      </div>

      <div className="mt-5 rounded-[24px] bg-white/75 p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Mic size={18} />
            </div>
            <div>
              <p className="text-sm font-medium">{recording ? "Recording in progress" : "Ready to record"}</p>
              <p className="text-sm text-muted">
                {recording ? `${seconds}s captured` : "Aim for a 20-30 second voice dump."}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {recording ? (
              <Button type="button" variant="danger" className="gap-2" onClick={stopRecorder}>
                <Square size={15} />
                Stop
              </Button>
            ) : (
              <Button type="button" className="gap-2" onClick={startRecorder} disabled={!supported}>
                <Pause size={15} />
                Record
              </Button>
            )}
          </div>
        </div>

        <div className="mt-4 flex h-16 items-center gap-2 rounded-[20px] bg-[linear-gradient(90deg,rgba(47,108,93,0.14),rgba(47,108,93,0.03))] px-4">
          {Array.from({ length: 22 }).map((_, index) => (
            <span
              key={index}
              className="block w-1.5 rounded-full bg-[#2f6c5d]/70"
              style={{
                height: `${recording ? 18 + ((seconds + index) % 6) * 7 : 18 + (index % 4) * 6}px`,
              }}
            />
          ))}
        </div>

        {audioUrl ? (
          <audio controls src={audioUrl} className="mt-4 w-full" />
        ) : null}
      </div>
    </div>
  );
}
