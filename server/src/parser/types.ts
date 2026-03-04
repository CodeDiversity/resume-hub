export interface KeywordMatch {
  text: string;
  category: string;
  startIndex: number;
  length: number;
  canonicalId: string;
}

export interface TaxonomyItem {
  canonical: string;
  aliases: string[];
}

export interface Taxonomy {
  TECHNICAL: TaxonomyItem[];
  SOFT: TaxonomyItem[];
  TOOL: TaxonomyItem[];
}
