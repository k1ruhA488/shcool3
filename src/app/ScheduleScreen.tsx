import React, { useCallback, useMemo, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { GlassCard } from '@/components/GlassCard';
import { GlassButton } from '@/components/GlassButton';
import { LessonCard } from '@/components/LessonCard';
import { Lesson, MAX_LESSONS_PER_DAY } from '@/models/schedule';
import { loadDaySchedule } from '@/storage/scheduleStorage';
import { getNextLesson, minutesToTime, sortLessons } from '@/utils/schedule';
import { palette } from '@/theme/theme';
import { RootStackParamList } from './navigation';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ScheduleScreen() {
  const dark = useColorScheme() === 'dark';
  const p = dark ? palette.dark : palette.light;
  const nav = useNavigation<Nav>();
  const [date] = useState(() => new Date().toISOString().slice(0, 10));
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await loadDaySchedule(date);
      setLessons(sortLessons(data.lessons));
    } catch {
      Alert.alert('Ошибка', 'Не удалось загрузить расписание.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [date]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();
  const next = useMemo(() => getNextLesson(lessons, nowMinutes), [lessons, nowMinutes]);
  const canAdd = lessons.length < MAX_LESSONS_PER_DAY;

  return (
    <LinearGradient colors={p.background} style={styles.flex}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={p.text} />}
      >
        <GlassCard tint={dark ? 'dark' : 'light'} style={styles.hero}>
          <Text style={[styles.date, { color: p.subtext }]}>{new Date(date).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
          <Text style={[styles.title, { color: p.text }]}>Расписание на день</Text>
          <Text style={[styles.subtitle, { color: p.subtext }]}>Лимит: {lessons.length}/{MAX_LESSONS_PER_DAY} уроков</Text>
          {next ? (
            <View style={[styles.nextPill, { borderColor: p.border }]}> 
              <Text style={{ color: p.text, fontWeight: '700' }}>Ближайший: {next.title} · {minutesToTime(next.startMinutes)}</Text>
            </View>
          ) : null}
          <View style={styles.actions}>
            <GlassButton label="Добавить урок" onPress={() => nav.navigate('LessonEditor', { date })} disabled={!canAdd} style={{ flex: 1 }} />
            <GlassButton label="Виджет" variant="ghost" onPress={() => nav.navigate('WidgetSettings', { date })} style={{ width: 120 }} />
          </View>
          {!canAdd && <Text style={{ color: p.danger, marginTop: 10 }}>Достигнут лимит: в день можно добавить не более 10 уроков.</Text>}
        </GlassCard>

        {loading ? (
          <GlassCard tint={dark ? 'dark' : 'light'}><Text style={{ color: p.subtext }}>Загрузка расписания...</Text></GlassCard>
        ) : lessons.length === 0 ? (
          <GlassCard tint={dark ? 'dark' : 'light'} style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: p.text }]}>Уроков пока нет</Text>
            <Text style={[styles.emptyText, { color: p.subtext }]}>Добавьте первый урок, выберите время и индивидуальные цвета. Расписание сохранится автоматически.</Text>
            <GlassButton label="Создать урок" onPress={() => nav.navigate('LessonEditor', { date })} style={{ marginTop: 14 }} />
          </GlassCard>
        ) : (
          <View style={{ marginTop: 8 }}>
            {lessons.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} onPress={() => nav.navigate('LessonEditor', { date, lessonId: lesson.id })} />
            ))}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  hero: { marginBottom: 16 },
  date: { fontSize: 14, textTransform: 'capitalize', marginBottom: 4 },
  title: { fontSize: 32, fontWeight: '800' },
  subtitle: { fontSize: 15, marginTop: 4 },
  nextPill: { marginTop: 12, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.08)' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  empty: { alignItems: 'flex-start' },
  emptyTitle: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  emptyText: { fontSize: 15, lineHeight: 22 },
});
