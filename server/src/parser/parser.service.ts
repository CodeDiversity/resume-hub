import { Injectable } from '@nestjs/common';
import { BulletsService } from '../bullets/bullets.service';
import {
  KeywordMatch,
  KeywordAnalysis,
  UserProfile,
  Provenance,
  BulletLibrary,
} from './types';
import { ParserEngineService } from './parser-engine.service';

@Injectable()
export class ParserService {
  constructor(
    private readonly bulletsService: BulletsService,
    private readonly parserEngineService: ParserEngineService,
  ) {}

  mapProfileToKeywords(profile: UserProfile): Map<string, { maxScore: number; provenance: Provenance[] }> {
    return this.parserEngineService.mapProfileToKeywords(profile);
  }

  extractKeywords(text: string): KeywordMatch[] {
    return this.parserEngineService.extractKeywords(text);
  }

  extractResponsibilities(text: string): string[] {
    return this.parserEngineService.extractResponsibilities(text);
  }

  async extractBulletKeywords(userId: string): Promise<string[]> {
    const bullets = await this.bulletsService.findAll(userId);
    const allCanonicalIds: Set<string> = new Set();

    for (const bullet of bullets) {
      const matches = this.parserEngineService.extractKeywords(bullet.text);
      for (const match of matches) {
        allCanonicalIds.add(match.canonicalId);
      }
    }

    return Array.from(allCanonicalIds);
  }

  async analyzeSavedJobDescription(_jobId: string, _userId: string): Promise<KeywordAnalysis | null> {
    return null;
  }

  analyzeJobDescription(jobDescription: string, profile: UserProfile, library?: BulletLibrary): KeywordAnalysis {
    return this.parserEngineService.analyzeJobDescription(jobDescription, profile, library);
  }
}
