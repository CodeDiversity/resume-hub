# Phase 78: AI-Powered Resume Writing Assistant - Research

**Researched:** 2026-03-13
**Domain:** AI/LLM Integration for Resume Enhancement
**Confidence:** HIGH

## Summary

This phase implements AI-powered suggestions for improving resume bullet points, quantifying achievements, and optimizing resume language. The research covers three implementation approaches: local models (Ollama, LM Studio), external APIs (Google Gemini 2.0 Flash, Groq, OpenAI), and integration patterns with the NestJS backend.

**Primary recommendation:** Use Google Gemini 2.0 Flash for production (lowest cost, excellent speed) with Ollama as a free development alternative. Gemini 2.0 Flash at $0.10/1M input tokens and $0.40/1M output tokens provides excellent cost efficiency for resume enhancement workloads.

## Standard Stack

### Core AI Services
| Service | Model | Pricing | Speed | Best For |
|---------|-------|---------|-------|----------|
| Google Gemini | 2.0 Flash | $0.10/1M input, $0.40/1M output | Fast | Production (recommended) |
| Groq | llama-3.3-70b | Free tier available | Very Fast | Free tier usage |
| OpenAI | gpt-4o-mini | $0.15/1M input, $0.60/1M output | Fast | Fallback option |
| Ollama | llama3.1-8b | Free (local) | Medium | Development only |

### Local Development
| Tool | Purpose | macOS M-Series Support |
|------|---------|----------------------|
| Ollama | CLI for running local LLMs | Native (via brew) |
| LM Studio | GUI for local models | Native (Apple Silicon) |

### NestJS Integration
| Library | Purpose | Version |
|---------|---------|---------|
| @google/generative-ai | Gemini SDK | ^0.8.0 |
| ollama | Ollama REST API | Native fetch |
| cache-manager | Caching layer | ^6.0.0 |

## Architecture Patterns

### Recommended Project Structure
```
server/src/
├── ai-assistant/
│   ├── ai-assistant.module.ts
│   ├── ai-assistant.service.ts      # Core AI logic
│   ├── dto/
│   │   ├── improve-bullet.dto.ts
│   │   ├── quantify-achievement.dto.ts
│   │   └── optimize-language.dto.ts
│   ├── prompts/
│   │   ├── bullet-improvement.prompt.ts
│   │   ├── quantification.prompt.ts
│   │   └── ats-optimization.prompt.ts
│   └── strategies/
│       ├── gemini.strategy.ts        # Production
│       └── ollama.strategy.ts        # Dev only
└── common/
    └── caching/
        └── redis-cache.service.ts   # Optional Redis caching
```

### Integration Pattern: Strategy Pattern

```typescript
// ai-assistant.service.ts
export class AiAssistantService {
  constructor(
    @Inject('AI_STRATEGY') private readonly strategy: AiStrategy,
  ) {}

  async improveBullet(text: string): Promise<ImprovementResult> {
    const prompt = buildBulletImprovementPrompt(text);
    return this.strategy.complete(prompt);
  }
}

// gemini.strategy.ts
@Injectable()
export class GeminiStrategy implements AiStrategy {
  private model: GenerativeModel;

  constructor(private configService: ConfigService) {
    const genAI = new GoogleGenerativeModel(this.configService.get('GEMINI_API_KEY'));
    this.model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  }

  async complete(prompt: string): Promise<string> {
    const result = await this.model.generateContent(prompt);
    return result.response.text();
  }
}
```

### Prompt Engineering for Resume Enhancement

**Bullet Point Improvement:**
```
You are a professional resume writer. Improve this bullet point to be more impactful:

Original: "{bullet_text}"

Requirements:
- Use action verbs
- Be specific and concise
- Highlight impact/results
- Keep under 100 characters

Improved bullet:
```

**Quantification Suggestion:**
```
Analyze this achievement and suggest ways to quantify it:

Achievement: "{achievement_text}"

Provide:
1. Potential metrics (%, $, #, time)
2. Suggested quantification
3. Original vs quantified comparison

Suggestions:
```

**ATS Optimization:**
```
Optimize this resume content for ATS (Applicant Tracking Systems):

Content: "{content}"

Focus on:
- Industry keywords
- Standard job titles
- Actionable language
- ATS-friendly formatting

Optimized version:
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| LLM API wrapper | Custom HTTP client | @google/generative-ai SDK | Battle-tested, handles retries, streaming |
| Prompt management | Hardcoded strings | Template files | Version control, A/B testing |
| Response parsing | Regex extraction | Structured output (JSON mode) | Reliability |
| Rate limiting | Custom implementation | @nestjs/throttler | Already in stack |

## Common Pitfalls

### Pitfall 1: API Cost Overruns
**What goes wrong:** Unbounded user requests cause unexpected API bills
**Why it happens:** No per-user limits, no caching of similar requests
**How to avoid:**
- Implement request caching (Redis)
- Add per-user rate limits
- Use smaller models for simple tasks
- Set budget alerts

### Pitfall 2: Poor Response Quality
**What goes wrong:** Generic, unhelpful suggestions
**Why it happens:** Vague prompts, no context about user's field/level
**How to avoid:**
- Include user context in prompts (industry, job title)
- Use few-shot examples in prompts
- Validate output quality

### Pitfall 3: Latency Issues
**What goes wrong:** Slow responses frustrate users
**Why it happens:** Large models, no streaming, synchronous calls
**How to avoid:**
- Use streaming responses
- Choose fast models (Gemini 2.0 Flash, Groq)
- Pre-warm models on startup

## Code Examples

### Gemini API Integration
```typescript
// Source: https://ai.google.dev/docs
import { GoogleGenerativeModel } from '@google/generative-ai';

async function improveBullet(apiKey: string, bullet: string): Promise<string> {
  const genAI = new GoogleGenerativeModel(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const prompt = `Improve this resume bullet: ${bullet}`;

  const result = await model.generateContent(prompt);
  return result.response.text();
}
```

### Ollama Local Development
```typescript
// Source: https://github.com/ollama/ollama/blob/main/docs/api.md
async function improveBulletOllama(bullet: string): Promise<string> {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama3.1:8b',
      prompt: `Improve this resume bullet: ${bullet}`,
      stream: false,
    }),
  });

  const data = await response.json();
  return data.response;
}
```

### Caching Strategy
```typescript
// Cache common improvements to reduce API calls
@Injectable()
export class AiCachingService {
  constructor(private redis: Redis) {}

  async getCachedImprovement(text: string, type: ImprovementType): Promise<string | null> {
    const hash = this.hashText(`${type}:${text}`);
    return this.redis.get(`ai:${hash}`);
  }

  async cacheImprovement(text: string, type: ImprovementType, result: string): Promise<void> {
    const hash = this.hashText(`${type}:${text}`);
    // Cache for 24 hours
    await this.redis.setex(`ai:${hash}`, 86400, result);
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Rule-based rewriting | LLM-powered improvement | 2023+ | Much more natural, context-aware |
| Fixed templates | Prompt engineering | 2024+ | Customizable per use case |
| Local models only | Cloud APIs viable | 2024+ | Cost-effective at scale |
| Single model | Multi-model routing | 2025+ | Optimized cost/quality |

**Deprecated/outdated:**
- davinci-003 (expensive, inferior to modern models)
- Local-only production (cost-prohibitive at scale)

## Open Questions

1. **Rate limiting strategy**
   - What we know: Need per-user limits
   - What's unclear: Specific thresholds
   - Recommendation: Start with 50 requests/hour, adjust based on usage

2. **Offline fallback**
   - What we know: Ollama works locally
   - What's unclear: Which local model provides acceptable quality
   - Recommendation: Test llama3.1:8b vs qwen2.5:7b for resume tasks

3. **Response validation**
   - What we know: Need to validate AI output
   - What's unclear: What validation rules to enforce
   - Recommendation: Start with length limits, expand as patterns emerge

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest (existing in server) |
| Config file | server/jest.config.js |
| Quick run command | `npm run test --workspace=server -- --testPathPattern=ai-assistant` |
| Full suite command | `npm run test --workspace=server` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| REQ-78-01 | Improve bullet point | unit | `npm run test -- --testPathPattern=ai-assistant --testNamePattern="improveBullet"` | ❌ Wave 0 |
| REQ-78-02 | Suggest quantification | unit | `npm run test -- --testPathPattern=ai-assistant --testNamePattern="quantify"` | ❌ Wave 0 |
| REQ-78-03 | Optimize language | unit | `npm run test -- --testPathPattern=ai-assistant --testNamePattern="optimize"` | ❌ Wave 0 |
| REQ-78-04 | API key configuration | smoke | Check GEMINI_API_KEY exists | ❌ Wave 0 |
| REQ-78-05 | Rate limiting | integration | 100 requests within limit | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `npm run test --workspace=server -- --testPathPattern=ai-assistant -x`
- **Per wave merge:** `npm run test:ci --workspace=server`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `server/src/ai-assistant/__tests__/ai-assistant.service.spec.ts` — covers REQ-78-01, REQ-78-02, REQ-78-03
- [ ] `server/src/ai-assistant/__tests__/gemini.strategy.spec.ts` — covers REQ-78-04
- [ ] `server/src/ai-assistant/__tests__/rate-limiting.spec.ts` — covers REQ-78-05
- [ ] Framework install: Already installed (Jest in server)

## Sources

### Primary (HIGH confidence)
- [Google AI Pricing](https://ai.google.dev/pricing) - Gemini 2.0 Flash pricing verified
- [Ollama Library](https://ollama.com/library) - Model list and parameters verified
- [LM Studio](https://lmstudio.ai/) - Features and pricing verified

### Secondary (MEDIUM confidence)
- [Ollama API Documentation](https://github.com/ollama/ollama/blob/main/docs/api.md) - API patterns
- [NestJS Throttler](https://docs.nestjs.com/security/throttling) - Rate limiting patterns

### Tertiary (LOW confidence)
- Groq pricing - Unable to verify current free tier details (API fetch failed)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Verified pricing and features from official sources
- Architecture: HIGH - Standard NestJS patterns with strategy pattern
- Pitfalls: MEDIUM - Based on general AI integration experience

**Research date:** 2026-03-13
**Valid until:** 2026-04-13 (30 days - AI pricing/model landscape changes frequently)
