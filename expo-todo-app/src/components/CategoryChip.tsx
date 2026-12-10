import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export interface CategoryChipProps {
  label: string;
  color?: string;
  selected: boolean;
  onPress: () => void;
  count?: number;
}

/**
 * Interactive category selection control meeting 44px minimum touch height.
 */
export const CategoryChip: React.FC<CategoryChipProps> = ({
  label,
  color = '#4338CA',
  selected,
  onPress,
  count,
}) => {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`Filter by ${label}${typeof count === 'number' ? `, ${count} tasks` : ''}`}
      style={({ pressed }) => [
        styles.chip,
        selected ? { backgroundColor: '#4338CA', borderColor: '#4338CA' } : styles.chipIdle,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.swatch,
          { backgroundColor: selected ? '#FFFFFF' : color },
        ]}
      />
      <Text
        numberOfLines={1}
        style={[styles.label, selected ? styles.labelSelected : styles.labelIdle]}
      >
        {label}
        {typeof count === 'number' ? ` (${count})` : ''}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  chipIdle: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  pressed: {
    opacity: 0.85,
  },
  swatch: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  labelSelected: {
    color: '#FFFFFF',
  },
  labelIdle: {
    color: '#334155',
  },
});
