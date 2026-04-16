(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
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
"[project]/src/lib/ai/extract-memory.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "memoryExtractor",
    ()=>memoryExtractor
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$extractor$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ai/mock-extractor.ts [app-client] (ecmascript)");
;
const mockMemoryExtractor = {
    async extract (rawNote) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$extractor$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mockExtractMemory"])(rawNote);
    }
};
const memoryExtractor = mockMemoryExtractor;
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$memory$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/memory.ts [app-client] (ecmascript)");
;
;
const interaction = (id, date, type, rawNote, voiceNoteRequested = false)=>({
        id,
        date,
        type,
        rawNote,
        voiceNoteRequested,
        extractedMemory: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$mock$2d$extractor$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mockExtractMemory"])(rawNote)
    });
const buildPerson = (base, interactionList)=>({
        ...base,
        interactions: interactionList.sort((a, b)=>a.date < b.date ? 1 : -1),
        memories: interactionList.reduce((acc, item)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$memory$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mergeMemory"])(acc, item.extractedMemory), (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$memory$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["emptyMemory"])())
    });
const seededPeople = [
    buildPerson({
        id: "person-amina-rahal",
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$extract$2d$memory$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/ai/extract-memory.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$memory$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/memory.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/seed-data.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const STORAGE_KEY = "relmemory.people.v1";
const RelMemoryContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
const createId = (prefix)=>`${prefix}-${Math.random().toString(36).slice(2, 10)}`;
const reducer = (state, action)=>{
    switch(action.type){
        case "hydrate":
            return {
                people: action.payload
            };
        case "person/create":
            return {
                people: [
                    action.payload,
                    ...state.people
                ]
            };
        case "person/update":
            return {
                people: state.people.map((person)=>person.id === action.payload.id ? {
                        ...person,
                        ...action.payload.updates
                    } : person)
            };
        case "person/delete":
            return {
                people: state.people.filter((person)=>person.id !== action.payload.id)
            };
        case "interaction/add":
            return {
                people: state.people.map((person)=>{
                    if (person.id !== action.payload.personId) return person;
                    return {
                        ...person,
                        lastInteractionDate: action.payload.interaction.date,
                        interactions: [
                            action.payload.interaction,
                            ...person.interactions
                        ].sort((a, b)=>a.date < b.date ? 1 : -1),
                        memories: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$memory$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mergeMemory"])(person.memories, action.payload.interaction.extractedMemory)
                    };
                })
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
                createPerson: ({
                    "RelMemoryProvider.useMemo[value]": async (input)=>{
                        const extracted = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$extract$2d$memory$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["memoryExtractor"].extract(input.initialNote || input.notes);
                        const interaction = input.initialNote ? [
                            {
                                id: createId("interaction"),
                                date: new Date().toISOString().slice(0, 10),
                                type: "meeting",
                                rawNote: input.initialNote,
                                extractedMemory: extracted
                            }
                        ] : [];
                        const person = {
                            id: createId("person"),
                            createdAt: new Date().toISOString().slice(0, 10),
                            fullName: input.fullName,
                            company: input.company,
                            role: input.role,
                            whereWeMet: input.whereWeMet,
                            relationshipType: input.relationshipType,
                            tags: input.tags,
                            notes: input.notes,
                            lastInteractionDate: interaction[0]?.date ?? new Date().toISOString().slice(0, 10),
                            nextFollowUpDate: input.nextFollowUpDate,
                            interactions: interaction,
                            memories: extracted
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
                        const extracted = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$ai$2f$extract$2d$memory$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["memoryExtractor"].extract(input.rawNote);
                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["startTransition"])({
                            "RelMemoryProvider.useMemo[value]": ()=>{
                                dispatch({
                                    type: "interaction/add",
                                    payload: {
                                        personId: input.personId,
                                        interaction: {
                                            id: createId("interaction"),
                                            date: input.date,
                                            type: input.type,
                                            rawNote: input.rawNote,
                                            voiceNoteRequested: input.voiceNoteRequested,
                                            extractedMemory: extracted
                                        }
                                    }
                                });
                            }
                        }["RelMemoryProvider.useMemo[value]"]);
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
        state.people
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(RelMemoryContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/src/components/providers/rel-memory-provider.tsx",
        lineNumber: 177,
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

//# sourceMappingURL=src_125n0ua._.js.map