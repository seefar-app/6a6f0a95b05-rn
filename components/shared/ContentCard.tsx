import React from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInRight, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Content } from '@/types';
import { Badge } from '../ui/Badge';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ContentCardProps {
  content: Content;
  onPress: () => void;
  variant?: 'poster' | 'landscape' | 'featured';
  index?: number;
  showProgress?: boolean;
  progress?: number;
}

const { width } = Dimensions.get('window');

export function ContentCard({
  content,
  onPress,
  variant = 'poster',
  index = 0,
  showProgress = false,
  progress = 0,
}: ContentCardProps) {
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

  const getCardDimensions = () => {
    switch (variant) {
      case 'landscape':
        return { width: width * 0.7, height: 160 };
      case 'featured':
        return { width: width - 32, height: 200 };
      default:
        return { width: 140, height: 200 };
    }
  };

  const dimensions = getCardDimensions();

  return (
    <AnimatedPressable
      style={[styles.container, dimensions, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      entering={FadeInRight.delay(index * 100).duration(400)}
    >
      <Image
        source={{ uri: variant === 'featured' ? content.backdrop_url : content.poster_url }}
        style={styles.image}
        contentFit="cover"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.9)']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          {content.type === 'series' && (
            <Badge label="SERIES" variant="premium" size="sm" />
          )}
          <Text style={styles.title} numberOfLines={2}>
            {content.title}
          </Text>
          <View style={styles.meta}>
            <View style={styles.rating}>
              <Ionicons name="star" size={12} color="#fbbf24" />
              <Text style={styles.ratingText}>{content.rating.toFixed(1)}</Text>
            </View>
            <Text style={styles.year}>{content.year}</Text>
          </View>
        </View>
      </LinearGradient>
      {showProgress && progress > 0 && (
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    padding: 12,
  },
  content: {
    gap: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fbbf24',
  },
  year: {
    fontSize: 12,
    color: '#9ca3af',
  },
  progressContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#dc2626',
  },
});