const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const SkillCategory = {
  TECHNICAL: 'TECHNICAL',
  SOFT: 'SOFT',
  LANGUAGE: 'LANGUAGE',
  TOOL: 'TOOL'
} as const;
export type SkillCategory = typeof SkillCategory[keyof typeof SkillCategory];

export const Proficiency = {
  BEGINNER: 'BEGINNER',
  INTERMEDIATE: 'INTERMEDIATE',
  ADVANCED: 'ADVANCED',
  EXPERT: 'EXPERT'
} as const;
export type Proficiency = typeof Proficiency[keyof typeof Proficiency];

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: Proficiency;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSkillDto {
  name: string;
  category: SkillCategory;
  proficiency?: Proficiency;
}

export interface UpdateSkillDto {
  name?: string;
  category?: SkillCategory;
  proficiency?: Proficiency;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getSkills(): Promise<Skill[]> {
  const response = await fetch(`${API_BASE}/skills`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch skills' }));
    throw new Error(error.message || 'Failed to fetch skills');
  }

  return response.json();
}

export async function getSkillsByCategory(category: SkillCategory): Promise<Skill[]> {
  const response = await fetch(`${API_BASE}/skills/category/${category}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch skills by category' }));
    throw new Error(error.message || 'Failed to fetch skills by category');
  }

  return response.json();
}

export async function getSkill(id: string): Promise<Skill> {
  const response = await fetch(`${API_BASE}/skills/${id}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch skill' }));
    throw new Error(error.message || 'Failed to fetch skill');
  }

  return response.json();
}

export async function createSkill(data: CreateSkillDto): Promise<Skill> {
  const response = await fetch(`${API_BASE}/skills`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to create skill' }));
    throw new Error(error.message || 'Failed to create skill');
  }

  return response.json();
}

export async function updateSkill(id: string, data: UpdateSkillDto): Promise<Skill> {
  const response = await fetch(`${API_BASE}/skills/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update skill' }));
    throw new Error(error.message || 'Failed to update skill');
  }

  return response.json();
}

export async function deleteSkill(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/skills/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to delete skill' }));
    throw new Error(error.message || 'Failed to delete skill');
  }
}
