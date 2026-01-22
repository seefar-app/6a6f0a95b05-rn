import React from 'react';
import { Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Genre } from '@/types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface GenreChipProps {
  genre: Genre;
  selected?: boolean;
  onPress: () => void;
}

export function GenreChip({ genre, selected = false, onPress }: GenreChipProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <AnimatedPressable
      style={[
        styles.container,
        selected && styles.selected,
        { borderColor: genre.color },
        animatedStyle,
      ]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Ionicons
        name={genre.icon as any}
        size={16}
        color={selected ? '#ffffff' : genre.color}
      />
      <Text style={[styles.text, selected && styles.selectedText]}>
        {genre.name}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1.5,
    backgroundColor: '#111827',
    marginRight: 10,
  },
  selected: {
    backgroundColor: '#dc2626',
    borderColor: '#dc2626',
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: '#d1d5db',
  },
  selectedText: {
    color: '#ffffff',
  },
});