import AsyncStorage from '@react-native-async-storage/async-storage';
import { DaySchedule, Lesson } from '@/models/schedule';
import { sortLessons } from '@/utils/schedule';

const KEY_PREFIX = 'school-schedule:day:';
export const WIDGET_SNAPSHOT_KEY = 'school-schedule:widget-snapshot';

export type WidgetSnapshot = {
  date: string;
  lessons: Lesson[];
  nextLessonId?: string;
  updatedAt: string;
};

export const getDayKey = (date: string) => `${KEY_PREFIX}${date}`;

export async function loadDaySchedule(date: string): Promise<DaySchedule> {
  const raw = await AsyncStorage.getItem(getDayKey(date));
  if (!raw) return { date, lessons: [] };
  try {
    const parsed = JSON.parse(raw) as DaySchedule;
    return { date, lessons: Array.isArray(parsed.lessons) ? sortLessons(parsed.lessons) : [] };
  } catch {
    return { date, lessons: [] };
  }
}

export async function saveDaySchedule(schedule: DaySchedule): Promise<void> {
  const normalized: DaySchedule = { date: schedule.date, lessons: sortLessons(schedule.lessons) };
  await AsyncStorage.setItem(getDayKey(schedule.date), JSON.stringify(normalized));
  await saveWidgetSnapshot(normalized);
}

export async function saveWidgetSnapshot(schedule: DaySchedule): Promise<void> {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const sorted = sortLessons(schedule.lessons);
  const next = sorted.find((l) => l.endMinutes > nowMinutes) ?? sorted[0];
  const snapshot: WidgetSnapshot = {
    date: schedule.date,
    lessons: sorted,
    nextLessonId: next?.id,
    updatedAt: now.toISOString(),
  };
  await AsyncStorage.setItem(WIDGET_SNAPSHOT_KEY, JSON.stringify(snapshot));
}

export async function loadWidgetSnapshot(): Promise<WidgetSnapshot | null> {
  const raw = await AsyncStorage.getItem(WIDGET_SNAPSHOT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WidgetSnapshot;
  } catch {
    return null;
  }
}
