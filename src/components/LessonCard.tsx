import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Lesson } from '@/models/schedule';
import { formatDuration, minutesToTime } from '@/utils/schedule';

type Props = {
  lesson: Lesson;
  onPress: () => void;
};

export function LessonCard({ lesson, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Урок ${lesson.title}, ${minutesToTime(lesson.startMinutes)} - ${minutesToTime(lesson.endMinutes)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: lesson.backgroundColor }, pressed && { opacity: 0.92, transform: [{ scale: 0.995 }] }]}
    >
      <LinearGradient colors={['rgba(255,255,255,0.28)', 'rgba(255,255,255,0.02)']} style={StyleSheet.absoluteFill} />
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: lesson.textColor }]} numberOfLines={2}>{lesson.title || 'Без названия'}</Text>
          <Text style={[styles.time, { color: lesson.textColor, opacity: 0.9 }]}>
            {minutesToTime(lesson.startMinutes)} – {minutesToTime(lesson.endMinutes)}
          </Text>
        </View>
        <View style={[styles.badge, { borderColor: lesson.textColor + '55' }]}>
          <Text style={[styles.badgeText, { color: lesson.textColor }]}>{formatDuration(lesson.startMinutes, lesson.endMinutes)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    minHeight: 84,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 6 },
  time: { fontSize: 15, fontWeight: '600' },
  badge: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 14, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.12)' },
  badgeText: { fontSize: 13, fontWeight: '700' },
});
