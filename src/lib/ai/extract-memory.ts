import { mockExtractMemory } from "@/lib/ai/mock-extractor";
import { MemoryExtraction } from "@/lib/types";

export type MemoryExtractor = {
  extract: (rawNote: string) => Promise<MemoryExtraction>;
};

const mockMemoryExtractor: MemoryExtractor = {
  async extract(rawNote) {
    return mockExtractMemory(rawNote);
  },
};

export const memoryExtractor = mockMemoryExtractor;

