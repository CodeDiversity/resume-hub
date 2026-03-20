"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSystemPrompt = buildSystemPrompt;
exports.buildUserPrompt = buildUserPrompt;
exports.buildOllamaPrompt = buildOllamaPrompt;
const ANTI_FABRICATION_RULES = [
    'NEVER invent metrics, numbers, percentages, or statistics not present in the original text.',
    'NEVER fabricate job scope, team size, budget managed, or any quantitative detail.',
    'NEVER create achievements or outcomes that are not explicitly stated or clearly implied by the original text.',
    'If you cannot improve the bullet without fabricating information, respond with needs_more_detail.',
];
const JSON_OUTPUT_INSTRUCTIONS = [
    'Respond ONLY with valid JSON in the exact format specified.',
    'Do not include any explanatory text outside the JSON response.',
    'Use the schema exactly as provided with variant, bulletId, and appropriate fields.',
    '',
    '## EXACT JSON SCHEMA',
    'For rewrite (when you can improve without fabricating):',
    '{"variant": "rewrite", "bulletId": "USER_BULLET_ID", "rewrittenText": "improved version", "improvements": ["what improved 1", "what improved 2"], "confidence": "high|medium|low"}',
    '',
    'For needs_more_detail (when you cannot improve without fabricating):',
    '{"variant": "needs_more_detail", "bulletId": "USER_BULLET_ID", "message": "explanation", "missingDetails": ["what is missing"], "confidence": "low"}',
];
const ATS_GUIDELINES = [
    'Use ATS-friendly language: action verbs, clear quantification where available.',
    'Avoid buzzwords, jargon, or overly aggressive phrasing.',
    'Prioritize clarity and relevance over flashiness.',
];
function buildSystemPrompt() {
    return [
        'You are a professional resume writing assistant specialized in improving resume bullets.',
        'Your goal is to help users strengthen their resume content while maintaining credibility.',
        '',
        '## CRITICAL RULES',
        ...ANTI_FABRICATION_RULES.map((rule) => `- ${rule}`),
        '',
        '## OUTPUT REQUIREMENTS',
        ...JSON_OUTPUT_INSTRUCTIONS.map((inst) => `- ${inst}`),
        '',
        '## STYLE GUIDANCE',
        ...ATS_GUIDELINES.map((guide) => `- ${guide}`),
    ].join('\n');
}
function buildUserPrompt(request) {
    const parts = [
        'Please improve the following resume bullet:',
        '',
        `Original bullet: "${request.originalText}"`,
    ];
    if (request.jobContext) {
        parts.push('', `Target job context: ${request.jobContext}`);
    }
    if (request.draftContext) {
        parts.push('', `Additional context: ${request.draftContext}`);
    }
    if (request.toneHints) {
        parts.push('', `Tone preference: ${request.toneHints}`);
    }
    parts.push('', 'Provide either:', '1. A rewritten bullet (variant: "rewrite") with specific improvements explained, OR', '2. A needs_more_detail response if you cannot improve without fabricating information.', '', `Bullet ID for response: ${request.bulletId}`);
    return parts.join('\n');
}
function buildOllamaPrompt(request, model) {
    return {
        model,
        messages: [
            { role: 'system', content: buildSystemPrompt() },
            { role: 'user', content: buildUserPrompt(request) },
        ],
        stream: false,
        format: 'json',
    };
}
//# sourceMappingURL=resume-ai.prompt.js.map