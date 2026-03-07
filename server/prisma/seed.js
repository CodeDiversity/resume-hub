"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const templates = [
    {
        name: 'Quantified Impact',
        category: 'impact',
        actionPrompt: 'I [verb] [project/system] resulting in',
        resultPrompt: 'X% improvement in [metric]',
        metricsPrompt: 'percentage, time saved, revenue increase',
    },
    {
        name: 'Technical Achievement',
        category: 'technical',
        actionPrompt: 'I built/implemented [technology]',
        resultPrompt: 'which [benefit]',
        metricsPrompt: 'performance gain, latency reduction, cost savings',
    },
    {
        name: 'Leadership',
        category: 'leadership',
        actionPrompt: 'I led a team of [size]',
        resultPrompt: 'to achieve [goal]',
        metricsPrompt: 'delivery timeline, budget savings, team satisfaction',
    },
    {
        name: 'Problem Solver',
        category: 'problem-solving',
        actionPrompt: 'I identified [problem]',
        resultPrompt: 'and implemented [solution]',
        metricsPrompt: 'issues resolved, efficiency gain',
    },
    {
        name: 'Collaboration',
        category: 'collaboration',
        actionPrompt: 'I collaborated with [stakeholders]',
        resultPrompt: 'to deliver [outcome]',
        metricsPrompt: 'stakeholder satisfaction, delivery time',
    },
    {
        name: 'Innovation',
        category: 'innovation',
        actionPrompt: 'I introduced [new approach/technology]',
        resultPrompt: 'that [resulted in]',
        metricsPrompt: 'adoption rate, improvement percentage',
    },
    {
        name: 'Customer Impact',
        category: 'customer',
        actionPrompt: 'I supported [customer/stakeholder type]',
        resultPrompt: 'by [action] resulting in',
        metricsPrompt: 'satisfaction score, retention rate, NPS',
    },
    {
        name: 'Scale & Growth',
        category: 'scale',
        actionPrompt: 'I scaled [system/process]',
        resultPrompt: 'to handle [growth metric]',
        metricsPrompt: 'users supported, transactions processed, uptime',
    },
];
async function main() {
    console.log('Seeding BulletTemplates...');
    for (const template of templates) {
        await prisma.bulletTemplate.upsert({
            where: { id: template.name.toLowerCase().replace(/\s+/g, '-') },
            update: template,
            create: template,
        });
    }
    console.log('Seeded 8 bullet templates');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map