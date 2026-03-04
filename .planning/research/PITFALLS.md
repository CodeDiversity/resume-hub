# Domain Pitfalls: Job Analysis & Keyword Matching

**Domain:** Resume Keyword Matching / Job Description Analysis
**Researched:** 2026-03-03
**Focus:** Technical integration pitfalls for adding these features to an existing system.

## Critical Pitfalls

Mistakes that cause system-wide inaccuracies or performance bottlenecks.

### 1. Lexical Bias (The "Synonym" Gap)
**What goes wrong:** The system uses exact string matching (e.g., "JS" vs "JavaScript").
**Why it happens:** Relying on simple tokenization and `Array.includes()` or `String.indexOf()`.
**Consequences:** User gets a low "Match Score" despite being qualified. This leads to user frustration and "score-chasing" behavior where they manually add synonyms to every bullet.
**Prevention:**
- Implement a **Skill Normalization** layer. Map variations (e.g., "React.js", "ReactJS", "React") to a canonical ID ("react").
- Use a tech-specific ontology (e.g., [MIND Tech Ontology](https://github.com/MIND-TechAI/MIND-tech-ontology)) rather than generic dictionaries.
**Detection:** Low match scores reported by users on resumes that clearly have the relevant experience.

### 2. Context-Blind Keyword Extraction
**What goes wrong:** Extracting generic words as "skills" (e.g., "Management" instead of "Product Management" or "Go" the verb instead of "Go" the language).
**Why it happens:** Treating the entire Job Description as a "bag of words" without considering sentence structure or section headers.
**Consequences:** The analysis view is cluttered with noise (e.g., "Looking for a **strong** **team** player with **excellent** **communication**").
**Prevention:**
- Use **N-grams** (multi-word phrases) to detect compound skills (e.g., "Machine Learning").
- Implement **Section Detection**: Weight keywords found in "Requirements" or "Qualifications" higher than those in "Company Overview."
- Use a domain-specific NLP library like `Compromise` with a custom tech-lexicon to distinguish between parts of speech.
**Detection:** "Top Keywords" list in Job Analysis contains common verbs or generic nouns.

### 3. Performance Degradation (Re-parsing Overhead)
**What goes wrong:** The server re-parses every bullet in the user's library on every "Job Analysis" request.
**Why it happens:** Calculating keywords on-the-fly to ensure "freshness" instead of persisting them.
**Consequences:** As the user's bullet library grows (e.g., 100+ bullets across multiple years), the analysis latency increases significantly, blocking the UI.
**Prevention:**
- **Pre-calculate and persist keywords**: Add a `keywords` column (or a separate `BulletKeyword` table) to the `Bullet` and `Skill` models.
- Update keywords only when the entity is created or modified.
- Use PostgreSQL GIN indexes on the keyword arrays for fast intersection queries.
**Detection:** Time-to-first-byte (TTFB) for the Job Analysis endpoint increases linearly with the number of user bullets.

## Moderate Pitfalls

### 1. Implied Skill Blindness
**What goes wrong:** The system fails to match because the JD mentions "Next.js" and the resume only mentions "React" (or vice versa).
**Prevention:** Use a skill hierarchy or "related skills" mapping. If a user has "Next.js", the system should "know" they also have "React" and "JavaScript" for matching purposes.

### 2. Aggregation Blindness
**What goes wrong:** Matching keywords against only one source of truth (e.g., only checking Bullets but ignoring the Skills section).
**Prevention:** The `AnalysisService` must aggregate keywords from all resume-ready sources: `WorkHistory` bullets, standalone `Bullets`, `Skills`, and `Projects`.
**Existing Code Warning:** The current `ParserService` only fetches `Bullets`. It ignores `Skills` and `WorkHistory`.

## Minor Pitfalls

### 1. "Stopword" Collision
**What goes wrong:** Using a generic English stopword list that accidentally removes technical terms (e.g., "Go", "R", "D").
**Prevention:** Curate the `STOPWORDS` list specifically for tech. Do not filter out 1-2 letter words if they match known tech entities.

### 2. UI/UX Information Overload
**What goes wrong:** Highlighting 30+ "missing keywords" in the analysis view.
**Prevention:** Limit "Actionable Suggestions" to the top 5-7 most important keywords (based on frequency in JD or presence in "Requirements" section).

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| **Keyword Extraction** | Noise/Stopword issues | Use a custom tech-lexicon and N-gram detection early. |
| **Keyword Matching** | Performance bottleneck | Index keywords in the database; don't re-parse bullets on every request. |
| **Analysis View** | Information overload | Rank keywords by "Importance Score" (Frequency * Section Weight). |
| **Transition to Builder** | State synchronization | Ensure "Suggested Bullets" selected in Analysis view are correctly passed to the Resume Builder state. |

## Sources

- [MIND Tech Ontology (Synonyms & Hierarchies)](https://github.com/MIND-TechAI/MIND-tech-ontology)
- [Lightcast Open Skills Taxonomy](https://lightcast.io/open-skills)
- [Compromise NLP - Custom Lexicons](https://github.com/spencermountain/compromise)
- Internal Code Audit: `server/src/parser/parser.service.ts` (Current lexical-only implementation)
