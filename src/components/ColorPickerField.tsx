import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BASE_COLORS } from '@/models/schedule';
import { contrastRatio, normalizeHex, suggestTextColor } from '@/utils/schedule';

type Props = {
  label: string;
  value: string;
  onChange: (color: string) => void;
  againstColor?: string;
  dark: boolean;
};

export function ColorPickerField({ label, value, onChange, againstColor, dark }: Props) {
  const [custom, setCustom] = useState(value);
  const contrast = useMemo(() => (againstColor ? contrastRatio(value, againstColor) : null), [value, againstColor]);
  const textColor = dark ? '#F8FAFC' : '#0F172A';
  const sub = dark ? '#CBD5E1' : '#475569';

  const applyCustom = () => {
    const normalized = normalizeHex(custom);
    setCustom(normalized);
    onChange(normalized);
  };

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      <View style={styles.row}>
        {BASE_COLORS.map((c) => {
          const selected = normalizeHex(value) === normalizeHex(c.value);
          return (
            <Pressable
              key={c.value}
              accessibilityRole="button"
              accessibilityLabel={`${label}: ${c.name}`}
              onPress={() => { setCustom(c.value); onChange(c.value); }}
              style={[styles.swatch, { backgroundColor: c.value, borderColor: selected ? '#60A5FA' : 'rgba(255,255,255,0.5)', borderWidth: selected ? 3 : 1 }]}
            />
          );
        })}
      </View>
      <View style={styles.customRow}>
        <TextInput
          accessibilityLabel={`${label}, HEX`}
          value={custom}
          onChangeText={setCustom}
          onBlur={applyCustom}
          autoCapitalize="characters"
          placeholder="#RRGGBB"
          placeholderTextColor={sub}
          style={[styles.input, { color: textColor, borderColor: 'rgba(255,255,255,0.35)', backgroundColor: dark ? 'rgba(15,23,42,0.25)' : 'rgba(255,255,255,0.35)' }]}
        />
        <Pressable accessibilityRole="button" accessibilityLabel={`Применить ${label}`} onPress={applyCustom} style={[styles.apply, { backgroundColor: value }]}> 
          <Text style={{ color: suggestTextColor(value), fontWeight: '700' }}>OK</Text>
        </Pressable>
      </View>
      {contrast !== null && (
        <Text style={{ color: contrast >= 4.5 ? '#4ADE80' : '#FCA5A5', marginTop: 6 }}>
          Контраст: {contrast.toFixed(2)}:1 {contrast >= 4.5 ? '(читаемо)' : '(низкий, рекомендуется ≥ 4.5:1)'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 14 },
  label: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 40, height: 40, borderRadius: 12 },
  customRow: { flexDirection: 'row', gap: 10, marginTop: 10, alignItems: 'center' },
  input: { flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, fontSize: 15 },
  apply: { width: 52, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
});
