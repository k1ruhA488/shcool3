import { Lesson, LessonDraft, MAX_LESSONS_PER_DAY } from '@/models/schedule';

export const minutesToTime = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const formatDuration = (start: number, end: number): string => {
  const total = Math.max(0, end - start);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} мин`;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
};

export const normalizeHex = (hex: string): string => {
  const value = hex.trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(value)) {
    return '#' + value.split('').map((c) => c + c).join('').toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(value)) return '#' + value.toUpperCase();
  return '#3B82F6';
};

const hexToRgb = (hex: string) => {
  const n = normalizeHex(hex).replace('#', '');
  const int = parseInt(n, 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
};

const srgbToLinear = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};

export const relativeLuminance = (hex: string): number => {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
};

export const contrastRatio = (a: string, b: string): number => {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
};

export const isReadableContrast = (text: string, bg: string): boolean => contrastRatio(text, bg) >= 4.5;

export const suggestTextColor = (bg: string): string => {
  const white = contrastRatio('#FFFFFF', bg);
  const dark = contrastRatio('#111827', bg);
  return white >= dark ? '#FFFFFF' : '#111827';
};

export type ValidationResult = {
  errors: string[];
  warnings: string[];
};

export const validateLessonDraft = (
  draft: LessonDraft,
  lessons: Lesson[],
  editingId?: string,
): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!draft.title.trim()) errors.push('Введите название урока.');
  if (draft.title.trim().length > 60) errors.push('Название урока должно быть не длиннее 60 символов.');
  if (draft.endMinutes <= draft.startMinutes) errors.push('Время окончания должно быть позже времени начала.');
  if (draft.startMinutes < 0 || draft.endMinutes > 24 * 60 - 1) errors.push('Время должно быть в пределах дня.');

  const others = lessons.filter((l) => l.id !== editingId);
  if (!editingId && others.length >= MAX_LESSONS_PER_DAY) {
    errors.push(`В день можно добавить не более ${MAX_LESSONS_PER_DAY} уроков.`);
  }

  const overlap = others.find((l) => draft.startMinutes < l.endMinutes && draft.endMinutes > l.startMinutes);
  if (overlap) {
    warnings.push(`Урок пересекается с «${overlap.title}» (${minutesToTime(overlap.startMinutes)}–${minutesToTime(overlap.endMinutes)}).`);
  }

  const ratio = contrastRatio(draft.textColor, draft.backgroundColor);
  if (ratio < 4.5) {
    warnings.push(`Низкий контраст текста и фона (${ratio.toFixed(2)}:1). Рекомендуется минимум 4.5:1.`);
  }

  return { errors, warnings };
};

export const sortLessons = (lessons: Lesson[]): Lesson[] =>
  [...lessons].sort((a, b) => a.startMinutes - b.startMinutes || a.title.localeCompare(b.title));

export const createId = (): string => `lesson_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

export const getNextLesson = (lessons: Lesson[], nowMinutes: number): Lesson | undefined => {
  const sorted = sortLessons(lessons);
  return sorted.find((l) => l.endMinutes > nowMinutes) ?? sorted[0];
};
