export type PosterPattern = 'bars' | 'dots' | 'rings' | 'curtain' | 'confetti' | 'diagonal' | 'smile' | 'waves';

export interface CategoryTheme {
  from: string;
  to: string;
  pattern: PosterPattern;
}

/** Each category gets its own gradient and artwork so the catalogue is easy to scan by colour. */
const THEMES: Record<string, CategoryTheme> = {
  concert: { from: '#6d28d9', to: '#c026d3', pattern: 'bars' },
  comedy: { from: '#ea580c', to: '#e11d48', pattern: 'smile' },
  sports: { from: '#047857', to: '#65a30d', pattern: 'rings' },
  conference: { from: '#1d4ed8', to: '#0891b2', pattern: 'dots' },
  theatre: { from: '#9f1239', to: '#581c87', pattern: 'curtain' },
  festival: { from: '#d97706', to: '#db2777', pattern: 'confetti' },
  workshop: { from: '#0f766e', to: '#0284c7', pattern: 'diagonal' },
};

const FALLBACK: CategoryTheme = { from: '#334155', to: '#64748b', pattern: 'waves' };

export const getCategoryTheme = (category: string): CategoryTheme =>
  THEMES[category.trim().toLowerCase()] ?? FALLBACK;

/** "stand up comedy" -> "Stand Up Comedy" */
export const titleCase = (text: string): string =>
  text.replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
