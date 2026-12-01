import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { RouteProp, useFocusEffect, useRoute } from '@react-navigation/native';
import { GlassCard } from '@/components/GlassCard';
import { GlassButton } from '@/components/GlassButton';
import { Lesson } from '@/models/schedule';
import { loadDaySchedule, loadWidgetSnapshot } from '@/storage/scheduleStorage';
import { getNextLesson, minutesToTime } from '@/utils/schedule';
import { palette } from '@/theme/theme';
import { RootStackParamList } from './navigation';

type Route = RouteProp<RootStackParamList, 'WidgetSettings'>;

function WidgetPreview({ lesson, compact, dark }: { lesson?: Lesson; compact: boolean; dark: boolean }) {
  const bg = lesson?.backgroundColor ?? (dark ? 'rgba(30,41,59,0.7)' : 'rgba(255,255,255,0.7)');
  const fg = lesson?.textColor ?? (dark ? '#F8FAFC' : '#0F172A');
  return (
    <View style={[styles.widget, compact ? styles.compact : styles.large, { backgroundColor: bg, borderColor: 'rgba(255,255,255,0.35)' }]}> 
      <Text style={{ color: fg, opacity: 0.8, fontSize: 12, fontWeight: '700' }}>{compact ? 'Ближайший урок' : 'Расписание на день'}</Text>
      {lesson ? (
        <>
          <Text style={{ color: fg, fontSize: compact ? 18 : 22, fontWeight: '800', marginTop: 6 }} numberOfLines={2}>{lesson.title}</Text>
          <Text style={{ color: fg, marginTop: 4, fontWeight: '600' }}>{minutesToTime(lesson.startMinutes)} – {minutesToTime(lesson.endMinutes)}</Text>
          {!compact && <Text style={{ color: fg, opacity: 0.85, marginTop: 10, fontSize: 12 }}>Виджет использует индивидуальные цвета урока и обновляется после сохранения расписания.</Text>}
        </>
      ) : (
        <Text style={{ color: fg, marginTop: 8 }}>Нет уроков на сегодня</Text>
      )}
    </View>
  );
}

export function WidgetSettingsScreen() {
  const dark = useColorScheme() === 'dark';
  const p = dark ? palette.dark : palette.light;
  const route = useRoute<Route>();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [snapshotTime, setSnapshotTime] = useState<string | null>(null);

  const load = useCallback(async () => {
    const data = await loadDaySchedule(route.params.date);
    setLessons(data.lessons);
    const snap = await loadWidgetSnapshot();
    setSnapshotTime(snap?.updatedAt ?? null);
  }, [route.params.date]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();
  const next = useMemo(() => getNextLesson(lessons, nowMinutes), [lessons, nowMinutes]);

  return (
    <LinearGradient colors={p.background} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content}>
        <GlassCard tint={dark ? 'dark' : 'light'}>
          <Text style={[styles.title, { color: p.text }]}>Виджеты</Text>
          <Text style={[styles.text, { color: p.subtext }]}>Виджеты показывают название урока, время начала и окончания, а также индивидуальные цвета фона и текста. После изменения расписания снимок данных для виджета обновляется автоматически.</Text>

          <Text style={[styles.section, { color: p.text }]}>Компактный виджет</Text>
          <WidgetPreview lesson={next} compact dark={dark} />

          <Text style={[styles.section, { color: p.text }]}>Расширенный виджет</Text>
          <WidgetPreview lesson={next} compact={false} dark={dark} />

          <GlassCard tint={dark ? 'dark' : 'light'} style={{ marginTop: 16, padding: 0 }}>
            <Text style={[styles.section, { color: p.text, marginTop: 0 }]}>Как добавить</Text>
            <Text style={[styles.text, { color: p.subtext }]}>iOS: удерживайте домашний экран → «+» → найдите School Schedule → выберите Small/Medium.{"\n"}Android: удерживайте домашний экран → Виджеты → School Schedule → добавьте компактный или расширенный виджет.</Text>
            <Text style={[styles.text, { color: p.subtext, marginTop: 10 }]}>Последнее обновление данных: {snapshotTime ? new Date(snapshotTime).toLocaleString('ru-RU') : 'ещё нет'}</Text>
          </GlassCard>

          <GlassButton label="Обновить предпросмотр" onPress={load} style={{ marginTop: 16 }} />
        </GlassCard>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  text: { fontSize: 15, lineHeight: 22 },
  section: { fontSize: 18, fontWeight: '800', marginTop: 18, marginBottom: 10 },
  widget: { borderRadius: 24, padding: 16, borderWidth: 1, justifyContent: 'center' },
  compact: { minHeight: 120 },
  large: { minHeight: 170 },
});
