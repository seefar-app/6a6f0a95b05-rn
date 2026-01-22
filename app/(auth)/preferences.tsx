import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface GenreItemProps {
  name: string;
  icon: string;
  color: string;
  selected: boolean;
  onPress: () => void;
  index: number;
}

function GenreItem({ name, icon, color, selected, onPress, index }: GenreItemProps) {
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
        styles.genreItem,
        selected && styles.genreItemSelected,
        animatedStyle,
      ]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      entering={FadeInDown.delay(index * 50).duration(400)}
    >
      <LinearGradient
        colors={selected ? ['#dc2626', '#b91c1c'] : ['#1f2937', '#111827']}
        style={styles.genreGradient}
      >
        <Ionicons
          name={icon as any}
          size={32}
          color={selected ? '#ffffff' : color}
        />
        <Text style={[styles.genreName, selected && styles.genreNameSelected]}>
          {name}
        </Text>
        {selected && (
          <View style={styles.checkmark}>
            <Ionicons name="checkmark" size={14} color="#ffffff" />
          </View>
        )}
      </LinearGradient>
    </AnimatedPressable>
  );
}

const genres = [
  { id: '1', name: 'Action', icon: 'flame', color: '#ef4444' },
  { id: '2', name: 'Comedy', icon: 'happy', color: '#fbbf24' },
  { id: '3', name: 'Drama', icon: 'heart', color: '#ec4899' },
  { id: '4', name: 'Sci-Fi', icon: 'planet', color: '#8b5cf6' },
  { id: '5', name: 'Horror', icon: 'skull', color: '#6b7280' },
  { id: '6', name: 'Romance', icon: 'rose', color: '#f472b6' },
  { id: '7', name: 'Thriller', icon: 'eye', color: '#14b8a6' },
  { id: '8', name: 'Documentary', icon: 'film', color: '#059669' },
  { id: '9', name: 'Fantasy', icon: 'sparkles', color: '#a78bfa' },
  { id: '10', name: 'Animation', icon: 'color-palette', color: '#fb923c' },
  { id: '11', name: 'Mystery', icon: 'search', color: '#64748b' },
  { id: '12', name: 'Adventure', icon: 'compass', color: '#10b981' },
];

export default function PreferencesScreen() {
  const insets = useSafeAreaInsets();
  const { setPreferences } = useAuthStore();
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  const toggleGenre = (name: string) => {
    setSelectedGenres(prev =>
      prev.includes(name)
        ? prev.filter(g => g !== name)
        : [...prev, name]
    );
  };

  const handleContinue = () => {
    setPreferences(selectedGenres);
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#111827', '#030712']}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={styles.header} entering={FadeInUp.delay(200).duration(600)}>
          <View style={styles.stepIndicator}>
            <View style={styles.stepDot} />
            <View style={styles.stepDot} />
            <View style={[styles.stepDot, styles.stepDotActive]} />
          </View>
          <Text style={styles.title}>What do you like to watch?</Text>
          <Text style={styles.subtitle}>
            Select at least 3 genres to personalize your experience
          </Text>
        </Animated.View>

        <View style={styles.genresGrid}>
          {genres.map((genre, index) => (
            <GenreItem
              key={genre.id}
              name={genre.name}
              icon={genre.icon}
              color={genre.color}
              selected={selectedGenres.includes(genre.name)}
              onPress={() => toggleGenre(genre.name)}
              index={index}
            />
          ))}
        </View>
      </ScrollView>

      <Animated.View
        style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}
        entering={FadeInDown.delay(600).duration(600)}
      >
        <LinearGradient
          colors={['transparent', '#030712']}
          style={styles.footerGradient}
        />
        <View style={styles.footerContent}>
          <Text style={styles.selectedCount}>
            {selectedGenres.length} selected
          </Text>
          <Button
            title="Continue"
            onPress={handleContinue}
            disabled={selectedGenres.length < 3}
            fullWidth
            icon="arrow-forward"
            iconPosition="right"
          />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  stepIndicator: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#374151',
  },
  stepDotActive: {
    backgroundColor: '#dc2626',
    width: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  genresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  genreItem: {
    width: '48%',
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  genreItemSelected: {
    borderWidth: 2,
    borderColor: '#dc2626',
  },
  genreGradient: {
    padding: 20,
    alignItems: 'center',
    position: 'relative',
  },
  genreName: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '600',
    color: '#d1d5db',
  },
  genreNameSelected: {
    color: '#ffffff',
  },
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  footerGradient: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    height: 40,
  },
  footerContent: {
    backgroundColor: '#030712',
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  selectedCount: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 12,
  },
});