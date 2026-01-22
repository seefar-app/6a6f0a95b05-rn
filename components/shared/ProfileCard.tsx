import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, FadeInUp } from 'react-native-reanimated';
import { UserProfile } from '@/types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ProfileCardProps {
  profile: UserProfile;
  onPress: () => void;
  index?: number;
  isAddNew?: boolean;
}

export function ProfileCard({ profile, onPress, index = 0, isAddNew = false }: ProfileCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.9);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  if (isAddNew) {
    return (
      <AnimatedPressable
        style={[styles.container, animatedStyle]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        entering={FadeInUp.delay(index * 100).duration(400)}
      >
        <View style={styles.addNewAvatar}>
          <Ionicons name="add" size={40} color="#9ca3af" />
        </View>
        <Text style={styles.addNewText}>Add Profile</Text>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      style={[styles.container, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      entering={FadeInUp.delay(index * 100).duration(400)}
    >
      <View style={[styles.avatarContainer, profile.is_kids && styles.kidsAvatar]}>
        <Image source={{ uri: profile.avatar }} style={styles.avatar} contentFit="cover" />
      </View>
      <Text style={styles.name}>{profile.name}</Text>
      {profile.is_kids && (
        <View style={styles.kidsBadge}>
          <Ionicons name="shield-checkmark" size={12} color="#10b981" />
          <Text style={styles.kidsText}>Kids</Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 100,
    marginHorizontal: 8,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  kidsAvatar: {
    borderColor: '#10b981',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  name: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#f9fafb',
    textAlign: 'center',
  },
  addNewAvatar: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#1f2937',
    borderWidth: 2,
    borderColor: '#374151',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addNewText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#9ca3af',
  },
  kidsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  kidsText: {
    fontSize: 11,
    color: '#10b981',
    fontWeight: '500',
  },
});