(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/lib/engram.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "applyInteractionToPerson",
    ()=>applyInteractionToPerson,
    "createConfidenceField",
    ()=>createConfidenceField,
    "createId",
    ()=>createId,
    "createMemoryRecord",
    ()=>createMemoryRecord,
    "createPersonFromInteraction",
    ()=>createPersonFromInteraction,
    "defaultMemoryExtraction",
    ()=>defaultMemoryExtraction,
    "deriveMemoriesFromStructured",
    ()=>deriveMemoriesFromStructured,
    "emptyStructuredCapture",
    ()=>emptyStructuredCapture,
    "inferRelationshipType",
    ()=>inferRelationshipType,
    "toMemoryRecords",
    ()=>toMemoryRecords,
    "uniqueStrings",
    ()=>uniqueStrings
]);
const createId = (prefix)=>`${prefix}-${Math.random().toString(36).slice(2, 10)}`;
const createConfidenceField = (value, updatedAt, confidence = 0.74, sourceInteractionId)=>({
        value,
        confidence,
        updatedAt,
        sourceInteractionId
    });
const createMemoryRecord = (value, at, confidence = 0.74, sourceInteractionId)=>({
        id: createId("memory"),
        value,
        confidence,
        firstSeenAt: at,
        lastSeenAt: at,
        sourceInteractionId
    });
const toMemoryRecords = (values, at, confidence = 0.74, sourceInteractionId)=>values.map((value)=>createMemoryRecord(value, at, confidence, sourceInteractionId));
const emptyStructuredCapture = ()=>({
        importantDates: [],
        activeProjects: [],
        goals: [],
        concerns: [],
        personalDetails: [],
        preferences: [],
        followUpTopics: [],
        suggestedQuestions: []
    });
const defaultMemoryExtraction = ()=>({
        activeProjects: [],
        goals: [],
        personalDetails: [],
        preferences: [],
        lifeUpdates: [],
        challenges: [],
        followUpTopics: [],
        suggestedQuestions: []
    });
const uniqueStrings = (values)=>Array.from(new Set(values.map((value)=>value.trim()).filter(Boolean)));
const mergeRecords = (current, incoming)=>{
    const merged = new Map();
    for (const item of [
        ...current,
        ...incoming
    ]){
        const key = item.value.toLowerCase();
        const existing = merged.get(key);
        if (!existing) {
            merged.set(key, item);
            continue;
        }
        merged.set(key, {
            ...existing,
            confidence: Math.max(existing.confidence, item.confidence),
            lastSeenAt: item.lastSeenAt > existing.lastSeenAt ? item.lastSeenAt : existing.lastSeenAt,
            sourceInteractionId: item.sourceInteractionId ?? existing.sourceInteractionId
        });
    }
    return Array.from(merged.values());
};
const deriveMemoriesFromStructured = (structured)=>({
        activeProjects: structured.activeProjects.map((item)=>item.value),
        goals: structured.goals.map((item)=>item.value),
        personalDetails: structured.personalDetails.map((item)=>item.value),
        preferences: structured.preferences.map((item)=>item.value),
        lifeUpdates: structured.importantDates.map((item)=>item.value),
        challenges: structured.concerns.map((item)=>item.value),
        followUpTopics: structured.followUpTopics.map((item)=>item.value),
        suggestedQuestions: structured.suggestedQuestions.map((item)=>item.value)
    });
const inferRelationshipType = (role)=>{
    const lowered = role.toLowerCase();
    if (lowered.includes("partner") || lowered.includes("investor")) return "Investor";
    if (lowered.includes("founder") || lowered.includes("ceo")) return "Founder";
    if (lowered.includes("coach") || lowered.includes("advisor")) return "Advisor";
    if (lowered.includes("recruit") || lowered.includes("people")) return "Candidate";
    if (lowered.includes("customer") || lowered.includes("revenue")) return "Customer";
    if (lowered.includes("engineer")) return "Friend";
    return "Peer";
};
const createPersonFromInteraction = (options)=>{
    const fullName = `${options.firstName} ${options.lastName}`.trim();
    const now = options.interaction.date;
    const memories = deriveMemoriesFromStructured(options.structured);
    return {
        id: createId("person"),
        firstName: options.firstName,
        lastName: options.lastName,
        fullName,
        company: options.company,
        role: options.role,
        whereWeMet: options.whereWeMet,
        relationshipType: inferRelationshipType(options.role),
        tags: uniqueStrings([
            options.company,
            options.role,
            ...memories.activeProjects,
            ...memories.preferences
        ]).slice(0, 6),
        notes: options.notes,
        lastInteractionDate: now,
        nextFollowUpDate: options.nextFollowUpDate,
        createdAt: now,
        updatedAt: now,
        memories,
        interactions: [
            options.interaction
        ],
        stableFacts: mergeRecords([], [
            ...options.structured.personalDetails,
            ...options.structured.preferences
        ]),
        evolvingContext: mergeRecords([], [
            ...options.structured.activeProjects,
            ...options.structured.goals,
            ...options.structured.concerns
        ]),
        latestConcerns: options.structured.concerns,
        activeProjectsDetailed: options.structured.activeProjects,
        importantPersonalDetails: options.structured.personalDetails,
        preferencesDetailed: options.structured.preferences,
        importantDates: options.structured.importantDates,
        followUpSuggestions: options.structured.followUpTopics,
        suggestedQuestionsDetailed: options.structured.suggestedQuestions,
        changeHistory: options.changes
    };
};
const applyInteractionToPerson = (person, interaction, structured, changes)=>{
    const memories = deriveMemoriesFromStructured(structured);
    return {
        ...person,
        company: structured.company?.value || person.company,
        role: structured.role?.value || person.role,
        whereWeMet: structured.whereWeMet?.value || person.whereWeMet,
        lastInteractionDate: interaction.date,
        updatedAt: interaction.date,
        tags: uniqueStrings([
            ...person.tags,
            structured.company?.value || "",
            structured.role?.value || "",
            ...memories.activeProjects,
            ...memories.preferences
        ]).slice(0, 8),
        memories: {
            activeProjects: uniqueStrings([
                ...person.memories.activeProjects,
                ...memories.activeProjects
            ]),
            goals: uniqueStrings([
                ...person.memories.goals,
                ...memories.goals
            ]),
            personalDetails: uniqueStrings([
                ...person.memories.personalDetails,
                ...memories.personalDetails
            ]),
            preferences: uniqueStrings([
                ...person.memories.preferences,
                ...memories.preferences
            ]),
            lifeUpdates: uniqueStrings([
                ...person.memories.lifeUpdates,
                ...memories.lifeUpdates
            ]),
            challenges: uniqueStrings([
                ...person.memories.challenges,
                ...memories.challenges
            ]),
            followUpTopics: uniqueStrings([
                ...person.memories.followUpTopics,
                ...memories.followUpTopics
            ]),
            suggestedQuestions: uniqueStrings([
                ...person.memories.suggestedQuestions,
                ...memories.suggestedQuestions
            ])
        },
        interactions: [
            interaction,
            ...person.interactions
        ].sort((a, b)=>a.date < b.date ? 1 : -1),
        stableFacts: mergeRecords(person.stableFacts, [
            ...structured.personalDetails,
            ...structured.preferences
        ]),
        evolvingContext: mergeRecords(person.evolvingContext, [
            ...structured.activeProjects,
            ...structured.goals,
            ...structured.concerns,
            ...structured.importantDates
        ]),
        latestConcerns: mergeRecords(person.latestConcerns, structured.concerns).slice(-6),
        activeProjectsDetailed: mergeRecords(person.activeProjectsDetailed, structured.activeProjects),
        importantPersonalDetails: mergeRecords(person.importantPersonalDetails, structured.personalDetails),
        preferencesDetailed: mergeRecords(person.preferencesDetailed, structured.preferences),
        importantDates: mergeRecords(person.importantDates, structured.importantDates),
        followUpSuggestions: mergeRecords(person.followUpSuggestions, structured.followUpTopics),
        suggestedQuestionsDetailed: mergeRecords(person.suggestedQuestionsDetailed, structured.suggestedQuestions),
        changeHistory: [
            ...changes,
            ...person.changeHistory
        ].slice(0, 24)
    };
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/ai/mock-engram-pipeline.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "draftToInteraction",
    ()=>draftToInteraction,
    "draftToNewPerson",
    ()=>draftToNewPerson,
    "processCaptureWithMockAI",
    ()=>processCaptureWithMockAI
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/engram.ts [app-client] (ecmascript)");
;
const sentenceSplit = (raw)=>raw.split(/[\n.!?]+/).map((item)=>item.trim()).filter(Boolean);
const summarize = (transcript)=>{
    const sentences = sentenceSplit(transcript);
    if (!sentences.length) {
        return "No meeting summary available yet.";
    }
    return sentences.slice(0, 2).join(". ") + (sentences.length > 1 ? "." : "");
};
const extractName = (raw)=>{
    const match = raw.match(/\b(?:with|met|saw|talked to|spoke with|caught up with)\s+([A-Z][a-z]+)\s+([A-Z][a-z]+)/i) ?? raw.match(/\b([A-Z][a-z]+)\s+([A-Z][a-z]+)\b/);
    if (!match) return {
        firstName: "",
        lastName: ""
    };
    return {
        firstName: match[1],
        lastName: match[2]
    };
};
const extractCompany = (raw)=>{
    const match = raw.match(/\b(?:at|from)\s+([A-Z][A-Za-z0-9&\-\s]+?)(?:,|\.|$)/);
    return match?.[1]?.trim() ?? "";
};
const extractRole = (raw)=>{
    const match = raw.match(/\b(?:is|as|who is a|who's a)\s+([A-Za-z&\s]+?)\s+(?:at|from)\s+/i) ?? raw.match(/\b([A-Z][A-Za-z\s&]+)\s+at\s+[A-Z]/);
    return match?.[1]?.trim() ?? "";
};
const pickSentences = (raw, keywords)=>sentenceSplit(raw).filter((sentence)=>keywords.some((keyword)=>sentence.toLowerCase().includes(keyword)));
const createChanges = (person, structured, detectedAt)=>{
    const changes = [];
    const compareField = (category, title, previousValue, nextValue, confidence = 0.74)=>{
        if (!nextValue || nextValue === previousValue) return;
        changes.push({
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createId"])("change"),
            category,
            title,
            previousValue,
            nextValue,
            summary: previousValue ? `${title} changed from ${previousValue} to ${nextValue}.` : `${title} added: ${nextValue}.`,
            detectedAt,
            confidence
        });
    };
    compareField("company", "Company", person?.company, structured.company?.value, structured.company?.confidence ?? 0.72);
    compareField("role", "Role", person?.role, structured.role?.value, structured.role?.confidence ?? 0.72);
    compareField("whereWeMet", "Where you met", person?.whereWeMet, structured.whereWeMet?.value, structured.whereWeMet?.confidence ?? 0.68);
    const compareList = (category, title, currentValues, nextValues)=>{
        for (const value of nextValues){
            if (currentValues.some((current)=>current.toLowerCase() === value.toLowerCase())) continue;
            changes.push({
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createId"])("change"),
                category,
                title,
                nextValue: value,
                summary: `${title}: ${value}.`,
                detectedAt,
                confidence: 0.73
            });
        }
    };
    compareList("activeProjects", "New active project", person?.activeProjectsDetailed.map((item)=>item.value) ?? [], structured.activeProjects.map((item)=>item.value));
    compareList("concerns", "New concern", person?.latestConcerns.map((item)=>item.value) ?? [], structured.concerns.map((item)=>item.value));
    compareList("personalDetails", "New personal detail", person?.importantPersonalDetails.map((item)=>item.value) ?? [], structured.personalDetails.map((item)=>item.value));
    return changes;
};
const matchPerson = (people, transcript)=>{
    const lowered = transcript.toLowerCase();
    const scored = people.map((person)=>{
        let score = 0;
        if (lowered.includes(person.fullName.toLowerCase())) score += 8;
        if (person.firstName && lowered.includes(person.firstName.toLowerCase())) score += 3;
        if (person.company && lowered.includes(person.company.toLowerCase())) score += 4;
        if (person.role && lowered.includes(person.role.toLowerCase())) score += 1;
        return {
            person,
            score
        };
    }).sort((a, b)=>b.score - a.score);
    const best = scored[0];
    if (!best || best.score < 4) return undefined;
    return {
        person: best.person,
        confidence: Math.min(0.98, 0.55 + best.score / 20)
    };
};
const buildStructured = (input, people, transcript, interactionId)=>{
    const matched = matchPerson(people, transcript);
    const name = matched?.person ? {
        firstName: matched.person.firstName,
        lastName: matched.person.lastName
    } : extractName(transcript);
    const company = matched?.person?.company || extractCompany(transcript);
    const role = matched?.person?.role || extractRole(transcript);
    const whereWeMet = matched?.person?.whereWeMet || pickSentences(transcript, [
        "met at",
        "met during",
        "saw at"
    ])[0] || "";
    const at = input.meetingDate;
    const structured = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["emptyStructuredCapture"])();
    if (name.firstName) structured.firstName = {
        value: name.firstName,
        confidence: 0.82,
        updatedAt: at,
        sourceInteractionId: interactionId
    };
    if (name.lastName) structured.lastName = {
        value: name.lastName,
        confidence: 0.82,
        updatedAt: at,
        sourceInteractionId: interactionId
    };
    if (company) structured.company = {
        value: company,
        confidence: 0.76,
        updatedAt: at,
        sourceInteractionId: interactionId
    };
    if (role) structured.role = {
        value: role,
        confidence: 0.7,
        updatedAt: at,
        sourceInteractionId: interactionId
    };
    if (whereWeMet) structured.whereWeMet = {
        value: whereWeMet,
        confidence: 0.64,
        updatedAt: at,
        sourceInteractionId: interactionId
    };
    const dates = Array.from(transcript.matchAll(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}\b/gi)).map((match)=>match[0]);
    structured.importantDates = dates.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, at, 0.7, interactionId));
    structured.activeProjects = pickSentences(transcript, [
        "building",
        "launch",
        "raising",
        "hiring",
        "pilot",
        "rollout",
        "designing",
        "prototyping"
    ]).map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, at, 0.8, interactionId));
    structured.goals = pickSentences(transcript, [
        "wants",
        "trying to",
        "hopes to",
        "goal",
        "target"
    ]).map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, at, 0.76, interactionId));
    structured.concerns = pickSentences(transcript, [
        "worried",
        "concerned",
        "challenge",
        "problem",
        "stuck",
        "hard"
    ]).map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, at, 0.8, interactionId));
    structured.personalDetails = pickSentences(transcript, [
        "partner",
        "husband",
        "wife",
        "daughter",
        "son",
        "moved",
        "baby",
        "family",
        "dog",
        "cat"
    ]).map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, at, 0.72, interactionId));
    structured.preferences = pickSentences(transcript, [
        "prefers",
        "likes",
        "loves",
        "enjoys",
        "hates"
    ]).map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, at, 0.75, interactionId));
    const followUpBase = [
        ...structured.activeProjects.map((item)=>item.value),
        ...structured.goals.map((item)=>item.value),
        ...structured.concerns.map((item)=>item.value)
    ].slice(0, 4);
    structured.followUpTopics = followUpBase.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(`Circle back on ${value.charAt(0).toLowerCase()}${value.slice(1)}.`, at, 0.78, interactionId));
    structured.suggestedQuestions = followUpBase.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(`What changed around ${value.charAt(0).toLowerCase()}${value.slice(1)} since you last spoke?`, at, 0.76, interactionId));
    return {
        structured,
        matched: matched?.person,
        matchConfidence: matched?.confidence ?? 0.26
    };
};
const processCaptureWithMockAI = async (input, people)=>{
    const createdAt = new Date().toISOString();
    const interactionId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createId"])("interaction");
    const transcript = input.rawInput.trim() || (input.mode === "voice" ? "Voice note captured. Mock transcription will be replaced once speech-to-text is connected." : "No transcript available.");
    const summary = summarize(transcript);
    const { structured, matched, matchConfidence } = buildStructured(input, people, transcript, interactionId);
    const changes = createChanges(matched, structured, input.meetingDate);
    return {
        id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createId"])("draft"),
        createdAt,
        mode: input.mode,
        rawInput: input.rawInput,
        transcript,
        summary,
        meetingDate: input.meetingDate,
        interactionType: input.interactionType,
        audioUrl: input.audioUrl,
        matchedPersonId: matched?.id,
        matchedPersonName: matched?.fullName || `${structured.firstName?.value ?? "New"} ${structured.lastName?.value ?? "Person"}`.trim(),
        personStatus: matched ? "existing" : "new",
        matchConfidence,
        structured,
        changes,
        followUpSuggestions: structured.followUpTopics.map((item)=>item.value),
        suggestedQuestions: structured.suggestedQuestions.map((item)=>item.value)
    };
};
const draftToInteraction = (draft)=>({
        id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createId"])("interaction"),
        date: draft.meetingDate,
        type: draft.interactionType,
        rawNote: draft.rawInput || draft.transcript,
        transcript: draft.transcript,
        summary: draft.summary,
        audioUrl: draft.audioUrl,
        sourceType: draft.mode,
        voiceNoteRequested: draft.mode === "voice",
        extractedMemory: draft.structured ? {
            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["defaultMemoryExtraction"])(),
            activeProjects: draft.structured.activeProjects.map((item)=>item.value),
            goals: draft.structured.goals.map((item)=>item.value),
            personalDetails: draft.structured.personalDetails.map((item)=>item.value),
            preferences: draft.structured.preferences.map((item)=>item.value),
            lifeUpdates: draft.structured.importantDates.map((item)=>item.value),
            challenges: draft.structured.concerns.map((item)=>item.value),
            followUpTopics: draft.structured.followUpTopics.map((item)=>item.value),
            suggestedQuestions: draft.structured.suggestedQuestions.map((item)=>item.value)
        } : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["defaultMemoryExtraction"])(),
        structured: draft.structured,
        whatChanged: draft.changes
    });
const draftToNewPerson = (draft)=>{
    const interaction = draftToInteraction(draft);
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createPersonFromInteraction"])({
        firstName: draft.structured.firstName?.value || "New",
        lastName: draft.structured.lastName?.value || "Contact",
        company: draft.structured.company?.value || "Independent",
        role: draft.structured.role?.value || "Relationship",
        whereWeMet: draft.structured.whereWeMet?.value || "Unknown",
        notes: draft.summary,
        interaction,
        changes: draft.changes,
        structured: draft.structured
    });
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/memory.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "emptyMemory",
    ()=>emptyMemory,
    "memoryLabels",
    ()=>memoryLabels,
    "mergeMemory",
    ()=>mergeMemory
]);
const emptyMemory = ()=>({
        activeProjects: [],
        goals: [],
        personalDetails: [],
        preferences: [],
        lifeUpdates: [],
        challenges: [],
        followUpTopics: [],
        suggestedQuestions: []
    });
const unique = (items)=>Array.from(new Set(items.map((item)=>item.trim()).filter(Boolean)));
const mergeMemory = (current, incoming)=>({
        activeProjects: unique([
            ...current.activeProjects,
            ...incoming.activeProjects
        ]),
        goals: unique([
            ...current.goals,
            ...incoming.goals
        ]),
        personalDetails: unique([
            ...current.personalDetails,
            ...incoming.personalDetails
        ]),
        preferences: unique([
            ...current.preferences,
            ...incoming.preferences
        ]),
        lifeUpdates: unique([
            ...current.lifeUpdates,
            ...incoming.lifeUpdates
        ]),
        challenges: unique([
            ...current.challenges,
            ...incoming.challenges
        ]),
        followUpTopics: unique([
            ...current.followUpTopics,
            ...incoming.followUpTopics
        ]),
        suggestedQuestions: unique([
            ...current.suggestedQuestions,
            ...incoming.suggestedQuestions
        ])
    });
const memoryLabels = {
    activeProjects: "Active Projects",
    goals: "Goals",
    personalDetails: "Personal Details",
    preferences: "Preferences",
    lifeUpdates: "Life Updates",
    challenges: "Challenges",
    followUpTopics: "Suggested Follow-Up Topics",
    suggestedQuestions: "Suggested Questions"
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/ai/mock-extractor.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "mockExtractMemory",
    ()=>mockExtractMemory
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$memory$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/memory.ts [app-client] (ecmascript)");
;
const keywordBuckets = [
    {
        bucket: "activeProjects",
        keywords: [
            "building",
            "launch",
            "product",
            "project",
            "raising",
            "fundraise",
            "pilot",
            "hiring",
            "rollout"
        ]
    },
    {
        bucket: "goals",
        keywords: [
            "goal",
            "wants",
            "hopes",
            "aims",
            "target",
            "trying to"
        ]
    },
    {
        bucket: "personalDetails",
        keywords: [
            "wife",
            "husband",
            "partner",
            "daughter",
            "son",
            "lives",
            "moved",
            "married",
            "dog",
            "cat"
        ]
    },
    {
        bucket: "preferences",
        keywords: [
            "prefers",
            "likes",
            "favorite",
            "enjoys",
            "loves",
            "hates"
        ]
    },
    {
        bucket: "lifeUpdates",
        keywords: [
            "moving",
            "moved",
            "promoted",
            "new role",
            "baby",
            "engaged"
        ]
    },
    {
        bucket: "challenges",
        keywords: [
            "struggling",
            "challenge",
            "problem",
            "stuck",
            "worried",
            "hard"
        ]
    }
];
const splitSentences = (rawNote)=>rawNote.split(/[\n.!?]+/).map((segment)=>segment.trim()).filter(Boolean);
const sentenceToQuestion = (sentence)=>{
    const trimmed = sentence.replace(/^(he|she|they)\s+/i, "").trim();
    return `Ask for an update on ${trimmed.charAt(0).toLowerCase()}${trimmed.slice(1)}.`;
};
const normalizeSentence = (sentence)=>sentence.replace(/\s+/g, " ").replace(/^\-\s*/, "").trim();
const matchFragments = (rawNote, patterns)=>patterns.flatMap((pattern)=>Array.from(rawNote.matchAll(pattern)).map((match)=>match[1]?.trim())).filter(Boolean);
const mockExtractMemory = (rawNote)=>{
    const memory = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$memory$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["emptyMemory"])();
    const sentences = splitSentences(rawNote).map(normalizeSentence);
    for (const sentence of sentences){
        const lowered = sentence.toLowerCase();
        for (const bucket of keywordBuckets){
            if (bucket.keywords.some((keyword)=>lowered.includes(keyword))) {
                memory[bucket.bucket].push(sentence);
            }
        }
    }
    memory.activeProjects.push(...matchFragments(rawNote, [
        /\b(?:raising|launching|building|hiring|rolling out|designing|prototyping)\s+([^.!?\n]+)/gi,
        /\bneeds?\s+([^.!?\n]+)/gi
    ]));
    memory.goals.push(...matchFragments(rawNote, [
        /\b(?:wants to|trying to|hopes to|aims to)\s+([^.!?\n]+)/gi
    ]));
    memory.personalDetails.push(...matchFragments(rawNote, [
        /\b(?:partner|husband|wife|daughter|son)\s+([^.!?\n]+)/gi,
        /\bnamed\s+([A-Z][a-z]+)\b/g
    ]));
    memory.preferences.push(...matchFragments(rawNote, [
        /\b(?:prefers|likes|loves|enjoys|hates)\s+([^.!?\n]+)/gi
    ]));
    memory.lifeUpdates.push(...matchFragments(rawNote, [
        /\b(?:moving to|moved to|relocate to|started a role in|expecting)\s+([^.!?\n]+)/gi
    ]));
    memory.challenges.push(...matchFragments(rawNote, [
        /\b(?:worried|concerned|struggling|stuck)\s+([^.!?\n]+)/gi
    ]));
    const inferredFollowUps = [
        ...memory.activeProjects.slice(0, 2),
        ...memory.goals.slice(0, 1),
        ...memory.challenges.slice(0, 1)
    ].map((item)=>`Circle back on ${item.charAt(0).toLowerCase()}${item.slice(1)}.`);
    memory.followUpTopics.push(...inferredFollowUps);
    memory.suggestedQuestions.push(...memory.activeProjects.slice(0, 2).map(sentenceToQuestion), ...memory.personalDetails.slice(0, 1).map((detail)=>`How is ${detail.charAt(0).toLowerCase()}${detail.slice(1)} going?`));
    if (!memory.followUpTopics.length && sentences[0]) {
        memory.followUpTopics.push(`Reconnect about ${sentences[0].toLowerCase()}.`);
    }
    if (!memory.suggestedQuestions.length && sentences[0]) {
        memory.suggestedQuestions.push(`What has changed since you last talked about ${sentences[0].toLowerCase()}?`);
    }
    return {
        activeProjects: Array.from(new Set(memory.activeProjects.map(normalizeSentence))),
        goals: Array.from(new Set(memory.goals.map(normalizeSentence))),
        personalDetails: Array.from(new Set(memory.personalDetails.map(normalizeSentence))),
        preferences: Array.from(new Set(memory.preferences.map(normalizeSentence))),
        lifeUpdates: Array.from(new Set(memory.lifeUpdates.map(normalizeSentence))),
        challenges: Array.from(new Set(memory.challenges.map(normalizeSentence))),
        followUpTopics: Array.from(new Set(memory.followUpTopics.map(normalizeSentence))),
        suggestedQuestions: Array.from(new Set(memory.suggestedQuestions.map(normalizeSentence)))
    };
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/seed-data.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "seededPeople",
    ()=>seededPeople
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$extractor$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ai/mock-extractor.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/engram.ts [app-client] (ecmascript)");
;
;
const interaction = (id, date, type, rawNote, voiceNoteRequested = false)=>({
        id,
        date,
        type,
        rawNote,
        voiceNoteRequested,
        sourceType: voiceNoteRequested ? "voice" : "written",
        transcript: rawNote,
        summary: rawNote.split(". ").slice(0, 2).join(". "),
        extractedMemory: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$extractor$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mockExtractMemory"])(rawNote)
    });
const buildPerson = (base, interactionList)=>({
        ...base,
        interactions: interactionList.sort((a, b)=>a.date < b.date ? 1 : -1),
        updatedAt: base.lastInteractionDate,
        memories: interactionList.reduce((acc, item)=>({
                activeProjects: Array.from(new Set([
                    ...acc.activeProjects,
                    ...item.extractedMemory.activeProjects
                ])),
                goals: Array.from(new Set([
                    ...acc.goals,
                    ...item.extractedMemory.goals
                ])),
                personalDetails: Array.from(new Set([
                    ...acc.personalDetails,
                    ...item.extractedMemory.personalDetails
                ])),
                preferences: Array.from(new Set([
                    ...acc.preferences,
                    ...item.extractedMemory.preferences
                ])),
                lifeUpdates: Array.from(new Set([
                    ...acc.lifeUpdates,
                    ...item.extractedMemory.lifeUpdates
                ])),
                challenges: Array.from(new Set([
                    ...acc.challenges,
                    ...item.extractedMemory.challenges
                ])),
                followUpTopics: Array.from(new Set([
                    ...acc.followUpTopics,
                    ...item.extractedMemory.followUpTopics
                ])),
                suggestedQuestions: Array.from(new Set([
                    ...acc.suggestedQuestions,
                    ...item.extractedMemory.suggestedQuestions
                ]))
            }), (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["defaultMemoryExtraction"])()),
        stableFacts: interactionList.flatMap((item)=>[
                ...item.extractedMemory.personalDetails.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.72, item.id)),
                ...item.extractedMemory.preferences.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.75, item.id))
            ]),
        evolvingContext: interactionList.flatMap((item)=>[
                ...item.extractedMemory.activeProjects.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.8, item.id)),
                ...item.extractedMemory.goals.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.76, item.id)),
                ...item.extractedMemory.challenges.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.78, item.id))
            ]),
        latestConcerns: interactionList.flatMap((item)=>item.extractedMemory.challenges.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.78, item.id))),
        activeProjectsDetailed: interactionList.flatMap((item)=>item.extractedMemory.activeProjects.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.8, item.id))),
        importantPersonalDetails: interactionList.flatMap((item)=>item.extractedMemory.personalDetails.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.72, item.id))),
        preferencesDetailed: interactionList.flatMap((item)=>item.extractedMemory.preferences.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.75, item.id))),
        importantDates: interactionList.flatMap((item)=>item.extractedMemory.lifeUpdates.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.7, item.id))),
        followUpSuggestions: interactionList.flatMap((item)=>item.extractedMemory.followUpTopics.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.76, item.id))),
        suggestedQuestionsDetailed: interactionList.flatMap((item)=>item.extractedMemory.suggestedQuestions.map((value)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMemoryRecord"])(value, item.date, 0.75, item.id))),
        changeHistory: interactionList.flatMap((item)=>item.extractedMemory.activeProjects.slice(0, 1).map((value)=>({
                    id: `change-${item.id}-${value.slice(0, 10)}`,
                    category: "activeProjects",
                    title: "New active project",
                    summary: `Captured new active context: ${value}.`,
                    nextValue: value,
                    detectedAt: item.date,
                    confidence: 0.72,
                    interactionId: item.id
                })))
    });
const seededPeople = [
    buildPerson({
        id: "person-amina-rahal",
        firstName: "Amina",
        lastName: "Rahal",
        fullName: "Amina Rahal",
        company: "Lattice Bridge",
        role: "Founder & CEO",
        whereWeMet: "SaaStr Annual founder dinner",
        relationshipType: "Founder",
        tags: [
            "AI",
            "B2B SaaS",
            "Hiring",
            "Fundraising"
        ],
        notes: "Warm, strategic, appreciates concise follow-up and thoughtful intros.",
        lastInteractionDate: "2026-04-02",
        nextFollowUpDate: "2026-04-16",
        createdAt: "2026-01-10"
    }, [
        interaction("i-amina-1", "2026-04-02", "coffee", "Amina is raising a seed extension and wants 3 customer design partners in healthcare. She moved to Madrid for six months and misses the SF founder community. Prefers short voice notes over long emails."),
        interaction("i-amina-2", "2026-02-18", "call", "She is hiring a founding product designer and worried the sales cycle is too long. Loves boutique hotels and wants an intro to someone selling into clinics.")
    ]),
    buildPerson({
        id: "person-daniel-kim",
        firstName: "Daniel",
        lastName: "Kim",
        fullName: "Daniel Kim",
        company: "Northstar Ventures",
        role: "Partner",
        whereWeMet: "Warm intro from Maya",
        relationshipType: "Investor",
        tags: [
            "Fintech",
            "AI",
            "Portfolio help"
        ],
        notes: "Sharp pattern matcher. Responds well to crisp updates and numbers.",
        lastInteractionDate: "2026-03-29",
        nextFollowUpDate: "2026-04-22",
        createdAt: "2025-11-03"
    }, [
        interaction("i-daniel-1", "2026-03-29", "meeting", "Daniel is curious about vertical AI and wants to see stronger retention. He mentioned one portfolio founder is moving to New York and needs a senior GTM lead. He likes practical founder updates every month."),
        interaction("i-daniel-2", "2026-01-11", "dinner", "He is training for a half marathon and loves Japanese listening bars. Asked thoughtful questions about moat and implementation risk.")
    ]),
    buildPerson({
        id: "person-sofia-martinez",
        firstName: "Sofia",
        lastName: "Martinez",
        fullName: "Sofia Martinez",
        company: "Helio Health",
        role: "VP People",
        whereWeMet: "Talent summit panel",
        relationshipType: "Candidate",
        tags: [
            "People Ops",
            "Leadership",
            "Recruiting"
        ],
        notes: "Excellent operator, values mission clarity and calm communication.",
        lastInteractionDate: "2026-04-08",
        nextFollowUpDate: "2026-04-14",
        createdAt: "2026-02-04"
    }, [
        interaction("i-sofia-1", "2026-04-08", "call", "Sofia is exploring VP talent roles but wants a team with high trust. Her husband just started a role in Austin so she is considering a move. She prefers honest conversations over polished recruiting pitches."),
        interaction("i-sofia-2", "2026-02-20", "event", "She cares deeply about manager coaching and is building a leadership offsite for 80 people. Loves long walks and quiet coffee shops for first meetings.")
    ]),
    buildPerson({
        id: "person-marcus-cole",
        firstName: "Marcus",
        lastName: "Cole",
        fullName: "Marcus Cole",
        company: "Arcwell",
        role: "Chief Revenue Officer",
        whereWeMet: "Customer advisory breakfast",
        relationshipType: "Customer",
        tags: [
            "Sales",
            "Enterprise",
            "Healthtech"
        ],
        notes: "Direct, busy, appreciates strong prep and concrete next steps.",
        lastInteractionDate: "2026-03-21",
        nextFollowUpDate: "2026-04-12",
        createdAt: "2025-10-15"
    }, [
        interaction("i-marcus-1", "2026-03-21", "meeting", "Marcus is rolling out the product to 120 reps and needs cleaner onboarding. He is worried adoption will slip if managers are not trained. He mentioned his daughter chose a university in Chicago."),
        interaction("i-marcus-2", "2025-12-09", "text", "He prefers afternoon calls and short recap docs. Open to speaking at a customer roundtable if the audience is senior enough.")
    ]),
    buildPerson({
        id: "person-priya-shah",
        firstName: "Priya",
        lastName: "Shah",
        fullName: "Priya Shah",
        company: "Independent",
        role: "Executive Coach",
        whereWeMet: "Friends of Figma dinner",
        relationshipType: "Advisor",
        tags: [
            "Coaching",
            "Leadership",
            "Wellbeing"
        ],
        notes: "Grounded and perceptive. Usually surfaces the emotional layer others skip.",
        lastInteractionDate: "2026-04-04",
        nextFollowUpDate: "2026-04-20",
        createdAt: "2026-01-22"
    }, [
        interaction("i-priya-1", "2026-04-04", "coffee", "Priya is designing a retreat for first-time founders. She moved back to Lisbon and misses in-person salons. Loves thoughtful book recommendations and jasmine tea."),
        interaction("i-priya-2", "2026-02-01", "call", "She is trying to build a lighter travel schedule because constant flights were exhausting. Suggested asking people what they are quietly carrying right now.")
    ]),
    buildPerson({
        id: "person-noah-bennett",
        firstName: "Noah",
        lastName: "Bennett",
        fullName: "Noah Bennett",
        company: "Terra Ledger",
        role: "Head of Partnerships",
        whereWeMet: "Climate tech mixer",
        relationshipType: "Peer",
        tags: [
            "Climate",
            "Partnerships",
            "Enterprise"
        ],
        notes: "Connector mindset. Great memory for people, values reciprocity.",
        lastInteractionDate: "2026-03-10",
        nextFollowUpDate: "2026-04-18",
        createdAt: "2025-09-29"
    }, [
        interaction("i-noah-1", "2026-03-10", "event", "Noah is building a channel strategy with two utilities and wants a sharper story for buyers. He and his partner are expecting a baby in July. Loves mountain towns and weekend trail runs."),
        interaction("i-noah-2", "2025-11-19", "call", "He is looking for intros to AI infrastructure founders because he thinks climate software will converge with automation. Prefers text for quick coordination.")
    ]),
    buildPerson({
        id: "person-elena-petrova",
        firstName: "Elena",
        lastName: "Petrova",
        fullName: "Elena Petrova",
        company: "Cinder Labs",
        role: "Staff Engineer",
        whereWeMet: "Developer tools meetup",
        relationshipType: "Friend",
        tags: [
            "Engineering",
            "DevTools",
            "AI"
        ],
        notes: "Curious, dry humor, loves technical depth without buzzwords.",
        lastInteractionDate: "2026-04-01",
        nextFollowUpDate: "2026-04-25",
        createdAt: "2025-12-18"
    }, [
        interaction("i-elena-1", "2026-04-01", "dinner", "Elena is prototyping an AI debugger for distributed systems. She recently adopted a rescue dog named Pixel and is figuring out a better remote work rhythm. Prefers dark chocolate and red-eye flights are a hard no."),
        interaction("i-elena-2", "2026-01-06", "meeting", "She wants to mentor more women in infrastructure and asked for a list of strong communities in London. Mentioned she might relocate there later this year.")
    ]),
    buildPerson({
        id: "person-julian-foster",
        firstName: "Julian",
        lastName: "Foster",
        fullName: "Julian Foster",
        company: "Riverbank Capital",
        role: "Angel Investor",
        whereWeMet: "Private breakfast roundtable",
        relationshipType: "Investor",
        tags: [
            "Consumer",
            "Brand",
            "Angels"
        ],
        notes: "Low-ego and relationship-driven. Cares about founder resilience.",
        lastInteractionDate: "2026-03-14",
        nextFollowUpDate: "2026-04-13",
        createdAt: "2025-08-06"
    }, [
        interaction("i-julian-1", "2026-03-14", "coffee", "Julian is excited about premium consumer AI but skeptical of shallow engagement. He mentioned moving his family to Miami next winter. Loves architecture, especially restored modernist homes."),
        interaction("i-julian-2", "2025-10-28", "call", "He is trying to spend more time with founders before investing and asked for a candid view on resilience. Prefers in-person over Zoom whenever possible.")
    ])
];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/providers/rel-memory-provider.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "RelMemoryProvider",
    ()=>RelMemoryProvider,
    "useRelMemory",
    ()=>useRelMemory
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$engram$2d$pipeline$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ai/mock-engram-pipeline.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/engram.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/seed-data.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const STORAGE_KEY = "engram.people.v2";
const RelMemoryContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
const createId = (prefix)=>`${prefix}-${Math.random().toString(36).slice(2, 10)}`;
const reducer = (state, action)=>{
    switch(action.type){
        case "hydrate":
            return {
                ...state,
                people: action.payload
            };
        case "person/create":
            return {
                ...state,
                people: [
                    action.payload,
                    ...state.people
                ]
            };
        case "person/update":
            return {
                ...state,
                people: state.people.map((person)=>person.id === action.payload.id ? {
                        ...person,
                        ...action.payload.updates
                    } : person)
            };
        case "person/delete":
            return {
                ...state,
                people: state.people.filter((person)=>person.id !== action.payload.id)
            };
        case "interaction/add":
            return {
                people: state.people.map((person)=>{
                    if (person.id !== action.payload.personId) return person;
                    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$engram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["applyInteractionToPerson"])(person, action.payload.interaction, action.payload.draft.structured, action.payload.draft.changes);
                }),
                captureDraft: undefined
            };
        case "capture/draft":
            return {
                ...state,
                captureDraft: action.payload
            };
        default:
            return state;
    }
};
function RelMemoryProvider({ children }) {
    _s();
    const [state, dispatch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducer"])(reducer, {
        people: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["seededPeople"]
    });
    const [hydrated, setHydrated] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "RelMemoryProvider.useEffect": ()=>{
            let frame = 0;
            const stored = window.localStorage.getItem(STORAGE_KEY);
            if (stored) {
                dispatch({
                    type: "hydrate",
                    payload: JSON.parse(stored)
                });
            }
            frame = window.requestAnimationFrame({
                "RelMemoryProvider.useEffect": ()=>setHydrated(true)
            }["RelMemoryProvider.useEffect"]);
            return ({
                "RelMemoryProvider.useEffect": ()=>window.cancelAnimationFrame(frame)
            })["RelMemoryProvider.useEffect"];
        }
    }["RelMemoryProvider.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "RelMemoryProvider.useEffect": ()=>{
            if (!hydrated) return;
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.people));
        }
    }["RelMemoryProvider.useEffect"], [
        hydrated,
        state.people
    ]);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "RelMemoryProvider.useMemo[value]": ()=>({
                people: state.people,
                hydrated,
                captureDraft: state.captureDraft,
                createPerson: ({
                    "RelMemoryProvider.useMemo[value]": async (input)=>{
                        const fullName = input.fullName.trim();
                        const [firstName, ...rest] = fullName.split(" ");
                        const lastName = rest.join(" ");
                        const person = {
                            id: createId("person"),
                            firstName: firstName || "New",
                            lastName,
                            fullName,
                            company: input.company,
                            role: input.role,
                            whereWeMet: input.whereWeMet,
                            relationshipType: input.relationshipType,
                            tags: input.tags,
                            notes: input.notes,
                            lastInteractionDate: new Date().toISOString().slice(0, 10),
                            nextFollowUpDate: input.nextFollowUpDate,
                            createdAt: new Date().toISOString().slice(0, 10),
                            updatedAt: new Date().toISOString().slice(0, 10),
                            memories: {
                                activeProjects: [],
                                goals: [],
                                personalDetails: [],
                                preferences: [],
                                lifeUpdates: [],
                                challenges: [],
                                followUpTopics: [],
                                suggestedQuestions: []
                            },
                            interactions: [],
                            stableFacts: [],
                            evolvingContext: [],
                            latestConcerns: [],
                            activeProjectsDetailed: [],
                            importantPersonalDetails: [],
                            preferencesDetailed: [],
                            importantDates: [],
                            followUpSuggestions: [],
                            suggestedQuestionsDetailed: [],
                            changeHistory: []
                        };
                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["startTransition"])({
                            "RelMemoryProvider.useMemo[value]": ()=>{
                                dispatch({
                                    type: "person/create",
                                    payload: person
                                });
                            }
                        }["RelMemoryProvider.useMemo[value]"]);
                        return person;
                    }
                })["RelMemoryProvider.useMemo[value]"],
                updatePerson: ({
                    "RelMemoryProvider.useMemo[value]": (id, updates)=>dispatch({
                            type: "person/update",
                            payload: {
                                id,
                                updates
                            }
                        })
                })["RelMemoryProvider.useMemo[value]"],
                deletePerson: ({
                    "RelMemoryProvider.useMemo[value]": (id)=>dispatch({
                            type: "person/delete",
                            payload: {
                                id
                            }
                        })
                })["RelMemoryProvider.useMemo[value]"],
                addInteraction: ({
                    "RelMemoryProvider.useMemo[value]": async (input)=>{
                        const draft = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$engram$2d$pipeline$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["processCaptureWithMockAI"])({
                            mode: input.voiceNoteRequested ? "voice" : "written",
                            rawInput: input.rawNote,
                            meetingDate: input.date,
                            interactionType: input.type
                        }, state.people);
                        draft.matchedPersonId = input.personId;
                        draft.matchedPersonName = state.people.find({
                            "RelMemoryProvider.useMemo[value]": (person)=>person.id === input.personId
                        }["RelMemoryProvider.useMemo[value]"])?.fullName ?? draft.matchedPersonName;
                        draft.personStatus = "existing";
                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["startTransition"])({
                            "RelMemoryProvider.useMemo[value]": ()=>{
                                dispatch({
                                    type: "interaction/add",
                                    payload: {
                                        personId: input.personId,
                                        interaction: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$engram$2d$pipeline$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["draftToInteraction"])(draft),
                                        draft
                                    }
                                });
                            }
                        }["RelMemoryProvider.useMemo[value]"]);
                    }
                })["RelMemoryProvider.useMemo[value]"],
                processCapture: ({
                    "RelMemoryProvider.useMemo[value]": async (input)=>{
                        const draft = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$engram$2d$pipeline$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["processCaptureWithMockAI"])(input, state.people);
                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["startTransition"])({
                            "RelMemoryProvider.useMemo[value]": ()=>{
                                dispatch({
                                    type: "capture/draft",
                                    payload: draft
                                });
                            }
                        }["RelMemoryProvider.useMemo[value]"]);
                        return draft;
                    }
                })["RelMemoryProvider.useMemo[value]"],
                clearCaptureDraft: ({
                    "RelMemoryProvider.useMemo[value]": ()=>{
                        dispatch({
                            type: "capture/draft",
                            payload: undefined
                        });
                    }
                })["RelMemoryProvider.useMemo[value]"],
                saveCaptureDraft: ({
                    "RelMemoryProvider.useMemo[value]": async ()=>{
                        const draft = state.captureDraft;
                        if (!draft) return undefined;
                        if (draft.matchedPersonId) {
                            const interaction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$engram$2d$pipeline$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["draftToInteraction"])(draft);
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["startTransition"])({
                                "RelMemoryProvider.useMemo[value]": ()=>{
                                    dispatch({
                                        type: "interaction/add",
                                        payload: {
                                            personId: draft.matchedPersonId,
                                            interaction,
                                            draft
                                        }
                                    });
                                }
                            }["RelMemoryProvider.useMemo[value]"]);
                            return state.people.find({
                                "RelMemoryProvider.useMemo[value]": (person)=>person.id === draft.matchedPersonId
                            }["RelMemoryProvider.useMemo[value]"]);
                        }
                        const person = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$engram$2d$pipeline$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["draftToNewPerson"])(draft);
                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["startTransition"])({
                            "RelMemoryProvider.useMemo[value]": ()=>{
                                dispatch({
                                    type: "person/create",
                                    payload: person
                                });
                                dispatch({
                                    type: "capture/draft",
                                    payload: undefined
                                });
                            }
                        }["RelMemoryProvider.useMemo[value]"]);
                        return person;
                    }
                })["RelMemoryProvider.useMemo[value]"],
                getPersonById: ({
                    "RelMemoryProvider.useMemo[value]": (id)=>state.people.find({
                            "RelMemoryProvider.useMemo[value]": (person)=>person.id === id
                        }["RelMemoryProvider.useMemo[value]"])
                })["RelMemoryProvider.useMemo[value]"]
            })
    }["RelMemoryProvider.useMemo[value]"], [
        hydrated,
        state.captureDraft,
        state.people
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(RelMemoryContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/src/components/providers/rel-memory-provider.tsx",
        lineNumber: 239,
        columnNumber: 5
    }, this);
}
_s(RelMemoryProvider, "Bu6lMvhVQuw4V5mm+VVrmweXa2E=");
_c = RelMemoryProvider;
const useRelMemory = ()=>{
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(RelMemoryContext);
    if (!context) {
        throw new Error("useRelMemory must be used within RelMemoryProvider");
    }
    return context;
};
_s1(useRelMemory, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "RelMemoryProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_0675z5f._.js.map