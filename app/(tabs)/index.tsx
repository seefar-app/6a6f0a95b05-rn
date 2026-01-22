import { useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Pressable,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInRight, useAnimatedScrollHandler, useSharedValue, useAnimatedStyle, interpolate } from 'react-native-reanimated';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import { ContentCard } from '@/components/shared/ContentCard';
import { Avatar } from '@/components/ui/Avatar';
import { Content } from '@/types';

const { width, height } = Dimensions.get('window');
const HEADER_HEIGHT = 300;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const { trendingContent, newReleases, recommendations, continueWatching, genres } = useStore();
  const { currentProfile } = useAuthStore();
  const [refreshing, setRefreshing] = React.useState(false);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const headerAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [0, 150], [1, 0]);
    const scale = interpolate(scrollY.value, [0, 150], [1, 0.95]);
    return { opacity, transform: [{ scale }] };
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const navigateToContent = (id: string) => {
    router.push(`/content/${id}`);
  };

  const featuredContent = trendingContent[0];

  const renderSection = (title: string, data: Content[], showSeeAll = true) => (
    <Animated.View style={styles.section} entering={FadeInDown.delay(200).duration(500)}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {showSeeAll && (
          <Pressable style={styles.seeAllButton}>
            <Text style={styles.seeAllText}>See All</Text>
            <Ionicons name="chevron-forward" size={16} color="#dc2626" />
          </Pressable>
        )}
      </View>
      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
        renderItem={({ item, index }) => (
          <ContentCard
            content={item}
            onPress={() => navigateToContent(item.id)}
            index={index}
          />
        )}
        keyExtractor={(item) => item.id}
      />
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#dc2626"
            progressViewOffset={insets.top}
          />
        }
      >
        {/* Hero Section */}
        <Animated.View style={[styles.hero, headerAnimatedStyle]}>
          <Image
            source={{ uri: featuredContent?.backdrop_url }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(3, 7, 18, 0.6)', '#030712']}
            style={StyleSheet.absoluteFill}
            locations={[0, 0.5, 1]}
          />
          <View style={[styles.heroContent, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <LinearGradient colors={['#dc2626', '#b91c1c']} style={styles.logo}>
                  <Text style={styles.logoText}>SV</Text>
                </LinearGradient>
                <Text style={styles.appName}>StreamVerse</Text>
              </View>
              <View style={styles.headerRight}>
                <Pressable style={styles.iconButton}>
                  <Ionicons name="notifications-outline" size={24} color="#ffffff" />
                </Pressable>
                <Pressable>
                  <Avatar source={currentProfile?.avatar} size="sm" />
                </Pressable>
              </View>
            </View>

            {/* Featured Content */}
            <View style={styles.featuredInfo}>
              <View style={styles.featuredBadges}>
                <View style={styles.topTenBadge}>
                  <Text style={styles.topTenText}>TOP 10</Text>
                </View>
                <Text style={styles.featuredType}>
                  {featuredContent?.type === 'series' ? 'TV Series' : 'Movie'}
                </Text>
              </View>
              <Text style={styles.featuredTitle}>{featuredContent?.title}</Text>
              <Text style={styles.featuredGenres}>
                {featuredContent?.genres.join(' • ')}
              </Text>
              <View style={styles.featuredActions}>
                <Pressable
                  style={styles.playButton}
                  onPress={() => router.push(`/player/${featuredContent?.id}`)}
                >
                  <Ionicons name="play" size={22} color="#000000" />
                  <Text style={styles.playButtonText}>Play</Text>
                </Pressable>
                <Pressable
                  style={styles.infoButton}
                  onPress={() => navigateToContent(featuredContent?.id || '1')}
                >
                  <Ionicons name="information-circle-outline" size={22} color="#ffffff" />
                  <Text style={styles.infoButtonText}>More Info</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Content Sections */}
        <View style={styles.content}>
          {/* Continue Watching */}
          {continueWatching.length > 0 && (
            <Animated.View style={styles.section} entering={FadeInDown.delay(100).duration(500)}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Continue Watching</Text>
              </View>
              <FlatList
                data={continueWatching}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
                renderItem={({ item, index }) => (
                  <ContentCard
                    content={item}
                    onPress={() => navigateToContent(item.id)}
                    index={index}
                    variant="landscape"
                    showProgress
                    progress={item.progress}
                  />
                )}
                keyExtractor={(item) => item.id}
              />
            </Animated.View>
          )}

          {renderSection('Trending Now', trendingContent)}
          {renderSection('New Releases', newReleases)}
          {renderSection('Recommended for You', recommendations)}

          {/* Genres Quick Access */}
          <Animated.View style={styles.section} entering={FadeInDown.delay(400).duration(500)}>
            <Text style={styles.sectionTitle}>Browse by Genre</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.genresList}
            >
              {genres.map((genre, index) => (
                <Pressable
                  key={genre.id}
                  style={[styles.genreCard, { borderColor: genre.color }]}
                  onPress={() => router.push({ pathname: '/(tabs)/search', params: { genre: genre.name } })}
                >
                  <Ionicons name={genre.icon as any} size={24} color={genre.color} />
                  <Text style={styles.genreCardText}>{genre.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </Animated.View>

          {/* Bottom Padding for Tab Bar */}
          <View style={{ height: 100 }} />
        </View>
      </Animated.ScrollView>
    </View>
  );
}

import React from 'react';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  scrollView: {
    flex: 1,
  },
  hero: {
    height: HEADER_HEIGHT + 150,
    width: '100%',
  },
  heroContent: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
  },
  appName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconButton: {
    padding: 4,
  },
  featuredInfo: {
    marginBottom: 20,
  },
  featuredBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  topTenBadge: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  topTenText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 1,
  },
  featuredType: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '500',
  },
  featuredTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
  },
  featuredGenres: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 16,
  },
  featuredActions: {
    flexDirection: 'row',
    gap: 12,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  playButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  infoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  infoButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  content: {
    backgroundColor: '#030712',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontSize: 14,
    color: '#dc2626',
    fontWeight: '500',
  },
  horizontalList: {
    paddingLeft: 20,
  },
  genresList: {
    paddingLeft: 20,
    paddingTop: 12,
    gap: 12,
  },
  genreCard: {
    backgroundColor: '#111827',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
    marginRight: 12,
    minWidth: 100,
  },
  genreCardText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#d1d5db',
  },
});