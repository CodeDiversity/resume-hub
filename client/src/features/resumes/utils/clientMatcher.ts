import taxonomyData from '@/features/resumes/utils/taxonomy.json';
import { type Job, type KeywordMatch } from '@/services/jobs';
import { type Skill, Proficiency } from '@/services/skills';
import { type Project } from '@/services/projects';
import { type Bullet } from '@/services/bullets';
import { type WorkHistory } from '@/services/workHistory';

export interface Provenance {
  source: 'WorkHistory' | 'Project' | 'Skill' | 'Education' | 'Training' | 'Bullet';
  detail: string;
}

export interface MatchedKeyword {
  canonicalId: string;
  score: number;
  isPriority: boolean;
  provenance: Provenance[];
  category: string;
}

export interface MissingKeyword {
  canonicalId: string;
  isPriority: boolean;
  category: string;
}

export interface MatchAnalysis {
  score: number;
  matched: MatchedKeyword[];
  missing: MissingKeyword[];
}

const SOURCE_WEIGHTS = {
  WorkHistory: 1.0,
  Project: 0.8,
  Skill: 0.5,
  Education: 0.3,
  Training: 0.3,
  Bullet: 1.0,
};

const PROFICIENCY_FACTORS = {
  [Proficiency.EXPERT]: 1.0,
  [Proficiency.ADVANCED]: 0.8,
  [Proficiency.INTERMEDIATE]: 0.6,
  [Proficiency.BEGINNER]: 0.4,
};

interface TaxonomyItem {
  canonical: string;
  aliases: string[];
}

interface Taxonomy {
  TECHNICAL: TaxonomyItem[];
  SOFT: TaxonomyItem[];
  TOOL: TaxonomyItem[];
}

class ClientMatcher {
  private taxonomyMap: Map<string, { canonical: string; category: string }> = new Map();
  private keywordRegex: RegExp;

  constructor() {
    this.initializeTaxonomy();
  }

  private initializeTaxonomy() {
    const categories = ['TECHNICAL', 'SOFT', 'TOOL'] as const;
    const allTerms: string[] = [];
    const taxonomy = taxonomyData as unknown as Taxonomy;

    for (const category of categories) {
      const items = taxonomy[category];
      for (const item of items) {
        this.taxonomyMap.set(item.canonical.toLowerCase(), {
          canonical: item.canonical,
          category,
        });
        allTerms.push(item.canonical);

        for (const alias of item.aliases) {
          this.taxonomyMap.set(alias.toLowerCase(), {
            canonical: item.canonical,
            category,
          });
          allTerms.push(alias);
        }
      }
    }

    allTerms.sort((a, b) => b.length - a.length);

    const escapedTerms = allTerms.map((term) =>
      term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    );

    const regexParts = escapedTerms.map((term) => {
      const startBoundary = /^[a-zA-Z0-9]/.test(term) ? '\\b' : '';
      const endBoundary = /[a-zA-Z0-9]$/.test(term) ? '\\b' : '';
      return `${startBoundary}${term}${endBoundary}`;
    });

    this.keywordRegex = new RegExp(`(${regexParts.join('|')})`, 'gi');
  }

  extractKeywords(text: string): KeywordMatch[] {
    if (!text) return [];

    const matches: KeywordMatch[] = [];
    let match;

    this.keywordRegex.lastIndex = 0;

    while ((match = this.keywordRegex.exec(text)) !== null) {
      const matchedText = match[0];
      const startIndex = match.index;
      const taxonomyInfo = this.taxonomyMap.get(matchedText.toLowerCase());

      if (taxonomyInfo) {
        matches.push({
          text: matchedText,
          category: taxonomyInfo.category,
          startIndex,
          length: matchedText.length,
          canonicalId: taxonomyInfo.canonical,
        });
      }
    }

    return matches;
  }

  analyze(
    job: Job,
    selectedBullets: Bullet[],
    selectedSkills: Skill[],
    selectedProjects: Project[],
    selectedWorkHistory: WorkHistory[]
  ): MatchAnalysis {
    const jdKeywords = job.keywords || [];
    if (jdKeywords.length === 0) {
      return { score: 0, matched: [], missing: [] };
    }

    const keywordFrequency = new Map<string, number>();
    const jdCanonicalMap = new Map<string, { canonicalId: string; category: string }>();

    for (const kw of jdKeywords) {
      const count = keywordFrequency.get(kw.canonicalId) || 0;
      keywordFrequency.set(kw.canonicalId, count + 1);
      jdCanonicalMap.set(kw.canonicalId, {
        canonicalId: kw.canonicalId,
        category: kw.category,
      });
    }

    const uniqueJdCanonicals = Array.from(jdCanonicalMap.keys());
    const profileKeywords = new Map<string, { maxScore: number; provenance: Provenance[] }>();

    const updateMaxScore = (canonicalId: string, score: number, provenance: Provenance) => {
      const existing = profileKeywords.get(canonicalId) || { maxScore: 0, provenance: [] };
      if (score > existing.maxScore) {
        existing.maxScore = score;
      }
      if (!existing.provenance.some(p => p.source === provenance.source && p.detail === provenance.detail)) {
        existing.provenance.push(provenance);
      }
      profileKeywords.set(canonicalId, existing);
    };

    // Process selected bullets
    for (const bullet of selectedBullets) {
      const keywords = this.extractKeywords(bullet.text);
      for (const kw of keywords) {
        updateMaxScore(kw.canonicalId, SOURCE_WEIGHTS.Bullet, {
          source: 'Bullet',
          detail: 'Resume Bullet',
        });
      }
    }

    // Process selected skills
    for (const skill of selectedSkills) {
      const taxonomyInfo = this.taxonomyMap.get(skill.name.toLowerCase());
      const canonicalId = taxonomyInfo ? taxonomyInfo.canonical : skill.name;
      const factor = PROFICIENCY_FACTORS[skill.proficiency] || 0.6;
      updateMaxScore(canonicalId, SOURCE_WEIGHTS.Skill * factor, {
        source: 'Skill',
        detail: `${skill.name} (${skill.proficiency.toLowerCase()})`,
      });
    }

    // Process selected projects
    for (const project of selectedProjects) {
      const text = `${project.description || ''} ${project.highlights.join(' ')}`;
      const keywords = this.extractKeywords(text);
      for (const kw of keywords) {
        updateMaxScore(kw.canonicalId, SOURCE_WEIGHTS.Project, {
          source: 'Project',
          detail: project.name,
        });
      }
    }

    // Process selected work history (their metadata, bullets are handled separately if they are global, 
    // but here we should probably check if we need to extract from WH description too)
    for (const wh of selectedWorkHistory) {
      const text = wh.description || '';
      const keywords = this.extractKeywords(text);
      for (const kw of keywords) {
        updateMaxScore(kw.canonicalId, SOURCE_WEIGHTS.WorkHistory, {
          source: 'WorkHistory',
          detail: `${wh.title} at ${wh.company}`,
        });
      }
      // If WH has internal bullets (not the global ones), we should extract from them too
      if (wh.bullets) {
        for (const bullet of wh.bullets) {
          const keywords = this.extractKeywords(bullet.text);
          for (const kw of keywords) {
            updateMaxScore(kw.canonicalId, SOURCE_WEIGHTS.WorkHistory, {
              source: 'WorkHistory',
              detail: `${wh.title} at ${wh.company} (bullet)`,
            });
          }
        }
      }
    }

    const matched: MatchedKeyword[] = [];
    const missing: MissingKeyword[] = [];
    let totalScore = 0;

    for (const canonicalId of uniqueJdCanonicals) {
      const jdInfo = jdCanonicalMap.get(canonicalId)!;
      const profileInfo = profileKeywords.get(canonicalId);
      const isPriority = (keywordFrequency.get(canonicalId) || 0) > 1;

      if (profileInfo) {
        matched.push({
          canonicalId,
          score: profileInfo.maxScore,
          isPriority,
          provenance: profileInfo.provenance,
          category: jdInfo.category,
        });
        totalScore += profileInfo.maxScore;
      } else {
        missing.push({
          canonicalId,
          isPriority,
          category: jdInfo.category,
        });
      }
    }

    const finalScore = uniqueJdCanonicals.length > 0
      ? Math.round((totalScore / uniqueJdCanonicals.length) * 100)
      : 0;

    return {
      score: finalScore,
      matched,
      missing,
    };
  }
}

import { type ResumeBuilderDraft } from '@/features/resumes/components/build-resume/types';

export interface UserProfileData {
  bullets: Bullet[];
  skills: Skill[];
  projects: Project[];
  workHistory: WorkHistory[];
}

const matcher = new ClientMatcher();

export const analyzeJobMatch = (
  job: Job,
  selectedBullets: Bullet[],
  selectedSkills: Skill[],
  selectedProjects: Project[],
  selectedWorkHistory: WorkHistory[]
): MatchAnalysis => {
  return matcher.analyze(job, selectedBullets, selectedSkills, selectedProjects, selectedWorkHistory);
};

export const analyzeResumeDraft = (
  job: Job,
  draft: ResumeBuilderDraft,
  profile: UserProfileData
): MatchAnalysis => {
  const selectedBullets = profile.bullets.filter(b => 
    draft.selections.bulletIds.includes(b.id) || 
    draft.selections.workHistoryBulletIds.includes(b.id)
  );
  
  const selectedSkills = profile.skills.filter(s => 
    draft.selections.skillIds.includes(s.id)
  );
  
  const selectedProjects = profile.projects.filter(p => 
    draft.selections.projectIds.includes(p.id)
  );
  
  const selectedWorkHistory = profile.workHistory.filter(wh => 
    draft.sections.some(s => s.type === 'work-history' && s.visible) &&
    wh.bullets?.some(b => draft.selections.workHistoryBulletIds.includes(b.id))
  );

  // For Work History, we need to be more precise.
  // In the current BuildResumeWorkflow, we have a 'work-history' section which contains bulletIds.
  const workHistorySection = draft.sections.find(s => s.type === 'work-history');
  const relevantWorkHistory = workHistorySection?.visible 
    ? profile.workHistory // If visible, we might consider all? No, probably only if they have selected bullets.
    : [];

  // Actually, let's keep it simple: if it's in the draft's sections and visible, it's part of the resume.
  // For now, let's just use the selected items from the IDs.
  
  return matcher.analyze(job, selectedBullets, selectedSkills, selectedProjects, selectedWorkHistory);
};
