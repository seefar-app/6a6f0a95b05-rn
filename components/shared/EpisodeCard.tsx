import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Episode } from '@/types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface EpisodeCardProps {
  episode: Episode;
  onPress: () => void;
  isPlaying?: boolean;
}

export function EpisodeCard({ episode, onPress, isPlaying = false }: EpisodeCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <AnimatedPressable
      style={[styles.container, isPlaying && styles.playing, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <View style={styles.thumbnail}>
        <Image source={{ uri: episode.thumbnail_url }} style={styles.image} contentFit="cover" />
        <View style={styles.playOverlay}>
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={24} color="#ffffff" />
        </View>
        <View style={styles.duration}>
          <Text style={styles.durationText}>{episode.duration} min</Text>
        </View>
      </View>
      <View style={styles.info}>
        <Text style={styles.episodeNumber}>
          S{episode.season} E{episode.episode_number}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {episode.title}
        </Text>
        <Text style={styles.synopsis} numberOfLines={2}>
          {episode.synopsis}
        </Text>
      </View>
      <Ionicons name="download-outline" size={24} color="#9ca3af" style={styles.download} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#111827',
    borderRadius: 12,
    marginBottom: 12,
  },
  playing: {
    borderWidth: 2,
    borderColor: '#dc2626',
  },
  thumbnail: {
    width: 120,
    height: 70,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  duration: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '500',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  episodeNumber: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: '600',
    marginBottom: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 4,
  },
  synopsis: {
    fontSize: 12,
    color: '#9ca3af',
    lineHeight: 16,
  },
  download: {
    marginLeft: 8,
  },
});