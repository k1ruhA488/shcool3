export const BASE_COLORS = [
  { name: 'Красный', value: '#EF4444' },
  { name: 'Оранжевый', value: '#F97316' },
  { name: 'Синий', value: '#3B82F6' },
  { name: 'Белый', value: '#FFFFFF' },
  { name: 'Чёрный', value: '#111827' },
  { name: 'Зелёный', value: '#22C55E' },
  { name: 'Фиолетовый', value: '#8B5CF6' },
] as const;

export type Lesson = {
  id: string;
  title: string;
  startMinutes: number; // minutes from 00:00
  endMinutes: number;
  backgroundColor: string;
  textColor: string;
};

export type DaySchedule = {
  date: string; // YYYY-MM-DD
  lessons: Lesson[];
};

export type LessonDraft = {
  title: string;
  startMinutes: number;
  endMinutes: number;
  backgroundColor: string;
  textColor: string;
};

export const MAX_LESSONS_PER_DAY = 10;
export const MIN_LESSONS_PER_DAY = 1;
export const DEFAULT_LESSON_DURATION_MIN = 45;

export const makeDefaultLesson = (existing: Lesson[]): LessonDraft => {
  const sorted = [...existing].sort((a, b) => a.startMinutes - b.startMinutes);
  const last = sorted[sorted.length - 1];
  const start = last ? Math.min(last.endMinutes + 10, 23 * 60 - DEFAULT_LESSON_DURATION_MIN) : 8 * 60;
  const end = Math.min(start + DEFAULT_LESSON_DURATION_MIN, 23 * 60 + 59);
  return {
    title: '',
    startMinutes: start,
    endMinutes: end,
    backgroundColor: '#3B82F6',
    textColor: '#FFFFFF',
  };
};
