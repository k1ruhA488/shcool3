import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { GlassCard } from '@/components/GlassCard';
import { GlassButton } from '@/components/GlassButton';
import { ColorPickerField } from '@/components/ColorPickerField';
import { Lesson, LessonDraft, makeDefaultLesson, MAX_LESSONS_PER_DAY } from '@/models/schedule';
import { loadDaySchedule, saveDaySchedule } from '@/storage/scheduleStorage';
import { createId, formatDuration, minutesToTime, normalizeHex, sortLessons, suggestTextColor, validateLessonDraft } from '@/utils/schedule';
import { palette } from '@/theme/theme';
import { RootStackParamList } from './navigation';

type Nav = NativeStackNavigationProp<RootStackParamList, 'LessonEditor'>;
type Route = RouteProp<RootStackParamList, 'LessonEditor'>;

const minutesToDate = (minutes: number) => {
  const d = new Date();
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d;
};

export function LessonEditorScreen() {
  const dark = useColorScheme() === 'dark';
  const p = dark ? palette.dark : palette.light;
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { date, lessonId } = route.params;
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [draft, setDraft] = useState<LessonDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [showStart, setShowStart] = useState(false);
  const [showEnd, setShowEnd] = useState(false);

  useEffect(() => {
    (async () => {
      const data = await loadDaySchedule(date);
      setLessons(data.lessons);
      const existing = data.lessons.find((l) => l.id === lessonId);
      setDraft(existing ? { title: existing.title, startMinutes: existing.startMinutes, endMinutes: existing.endMinutes, backgroundColor: existing.backgroundColor, textColor: existing.textColor } : makeDefaultLesson(data.lessons));
      setLoading(false);
    })();
  }, [date, lessonId]);

  const validation = useMemo(() => (draft ? validateLessonDraft(draft, lessons, lessonId) : { errors: [], warnings: [] }), [draft, lessons, lessonId]);

  const setField = <K extends keyof LessonDraft>(key: K, value: LessonDraft[K]) => {
    setDraft((d) => (d ? { ...d, [key]: value } : d));
  };

  const onTimeChange = (kind: 'start' | 'end') => (_: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS !== 'ios') kind === 'start' ? setShowStart(false) : setShowEnd(false);
    if (!selected || !draft) return;
    const minutes = selected.getHours() * 60 + selected.getMinutes();
    if (kind === 'start') {
      const duration = Math.max(5, draft.endMinutes - draft.startMinutes);
      const startMinutes = minutes;
      const endMinutes = Math.min(23 * 60 + 59, startMinutes + duration);
      setDraft({ ...draft, startMinutes, endMinutes: Math.max(endMinutes, startMinutes + 1) });
    } else {
      setDraft({ ...draft, endMinutes: minutes });
    }
  };

  const save = async () => {
    if (!draft) return;
    const result = validateLessonDraft(draft, lessons, lessonId);
    if (result.errors.length) {
      Alert.alert('Проверьте данные', result.errors.join('\n'));
      return;
    }
    const normalized: LessonDraft = { ...draft, title: draft.title.trim(), backgroundColor: normalizeHex(draft.backgroundColor), textColor: normalizeHex(draft.textColor) };
    const nextLessons = lessonId
      ? lessons.map((l) => (l.id === lessonId ? { ...l, ...normalized } : l))
      : [...lessons, { id: createId(), ...normalized }];
    if (nextLessons.length > MAX_LESSONS_PER_DAY) {
      Alert.alert('Лимит уроков', `В день можно добавить не более ${MAX_LESSONS_PER_DAY} уроков.`);
      return;
    }
    await saveDaySchedule({ date, lessons: sortLessons(nextLessons) });
    nav.goBack();
  };

  const remove = () => {
    if (!lessonId) return;
    Alert.alert('Удалить урок?', 'Это действие нельзя отменить.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить', style: 'destructive', onPress: async () => {
          await saveDaySchedule({ date, lessons: lessons.filter((l) => l.id !== lessonId) });
          nav.goBack();
        }
      },
    ]);
  };

  if (loading || !draft) {
    return <LinearGradient colors={p.background} style={styles.flex}><View style={styles.content}><GlassCard tint={dark ? 'dark' : 'light'}><Text style={{ color: p.subtext }}>Загрузка...</Text></GlassCard></View></LinearGradient>;
  }

  return (
    <LinearGradient colors={p.background} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <GlassCard tint={dark ? 'dark' : 'light'}>
          <Text style={[styles.title, { color: p.text }]}>{lessonId ? 'Редактирование урока' : 'Новый урок'}</Text>

          <Text style={[styles.label, { color: p.text }]}>Название урока</Text>
          <TextInput
            accessibilityLabel="Название урока"
            value={draft.title}
            onChangeText={(v) => setField('title', v)}
            placeholder="Например, Математика"
            placeholderTextColor={p.subtext}
            style={[styles.input, { color: p.text, borderColor: p.border, backgroundColor: dark ? 'rgba(15,23,42,0.25)' : 'rgba(255,255,255,0.35)' }]}
          />

          <View style={styles.timeRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: p.text }]}>Начало</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Выбрать время начала" onPress={() => setShowStart(true)} style={[styles.timeBtn, { borderColor: p.border }]}> 
                <Text style={[styles.timeText, { color: p.text }]}>{minutesToTime(draft.startMinutes)}</Text>
              </Pressable>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: p.text }]}>Окончание</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Выбрать время окончания" onPress={() => setShowEnd(true)} style={[styles.timeBtn, { borderColor: p.border }]}> 
                <Text style={[styles.timeText, { color: p.text }]}>{minutesToTime(draft.endMinutes)}</Text>
              </Pressable>
            </View>
          </View>

          {showStart && <DateTimePicker value={minutesToDate(draft.startMinutes)} mode="time" is24Hour display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onTimeChange('start')} />}
          {showEnd && <DateTimePicker value={minutesToDate(draft.endMinutes)} mode="time" is24Hour display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onTimeChange('end')} />}

          <View style={[styles.duration, { borderColor: p.border }]}> 
            <Text style={{ color: p.subtext }}>Длительность</Text>
            <Text style={{ color: p.text, fontWeight: '800', fontSize: 18 }}>{formatDuration(draft.startMinutes, draft.endMinutes)}</Text>
          </View>

          <View style={[styles.preview, { backgroundColor: draft.backgroundColor }]}> 
            <Text style={{ color: draft.textColor, fontSize: 20, fontWeight: '800' }}>{draft.title || 'Название урока'}</Text>
            <Text style={{ color: draft.textColor, opacity: 0.9, marginTop: 4 }}>{minutesToTime(draft.startMinutes)} – {minutesToTime(draft.endMinutes)}</Text>
          </View>

          <ColorPickerField label="Цвет фона" value={draft.backgroundColor} onChange={(c) => setField('backgroundColor', c)} dark={dark} />
          <ColorPickerField label="Цвет текста" value={draft.textColor} againstColor={draft.backgroundColor} onChange={(c) => setField('textColor', c)} dark={dark} />

          <View style={styles.helperRow}>
            <GlassButton label="Автоцвет текста" variant="ghost" onPress={() => setField('textColor', suggestTextColor(draft.backgroundColor))} style={{ flex: 1 }} />
          </View>

          {validation.errors.map((e) => <Text key={e} style={styles.error}>{e}</Text>)}
          {validation.warnings.map((w) => <Text key={w} style={styles.warning}>{w}</Text>)}

          <View style={styles.footer}>
            <GlassButton label="Сохранить" onPress={save} style={{ flex: 1 }} />
            {lessonId ? <GlassButton label="Удалить" variant="danger" onPress={remove} style={{ width: 120 }} /> : null}
          </View>
        </GlassCard>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 12 },
  label: { fontSize: 15, fontWeight: '700', marginTop: 12, marginBottom: 8 },
  input: { minHeight: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  timeRow: { flexDirection: 'row', gap: 12 },
  timeBtn: { minHeight: 52, borderRadius: 14, borderWidth: 1, justifyContent: 'center', paddingHorizontal: 14, backgroundColor: 'rgba(255,255,255,0.08)' },
  timeText: { fontSize: 20, fontWeight: '800' },
  duration: { marginTop: 14, padding: 14, borderRadius: 14, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.08)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  preview: { marginTop: 16, padding: 16, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  helperRow: { marginTop: 12 },
  error: { color: '#FCA5A5', marginTop: 10, fontWeight: '600' },
  warning: { color: '#FDE68A', marginTop: 8 },
  footer: { flexDirection: 'row', gap: 10, marginTop: 18 },
});
