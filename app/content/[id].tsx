import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
  Share,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown, FadeInRight, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EpisodeCard } from '@/components/shared/EpisodeCard';
import { ContentCard } from '@/components/shared/ContentCard';
import { Content } from '@/types';

const { width, height } = Dimensions.get('window');

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ContentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { getContentById, isInWatchlist, addToWatchlist, removeFromWatchlist, recommendations } = useStore();
  const [content, setContent] = useState<Content | undefined>(undefined);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const inList = content ? isInWatchlist(content.id) : false;

  const heartScale = useSharedValue(1);

  useEffect(() => {
    if (id) {
      const data = getContentById(id);
      setContent(data);
    }
  }, [id]);

  const handleToggleWatchlist = () => {
    if (!content) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    heartScale.value = withSpring(1.3, {}, () => {
      heartScale.value = withSpring(1);
    });
    
    if (inList) {
      removeFromWatchlist(content.id);
    } else {
      addToWatchlist(content);
    }
  };

  const handleShare = async () => {
    if (!content) return;
    try {
      await Share.share({
        message: `Check out "${content.title}" on StreamVerse!`,
        title: content.title,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const heartAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  if (!content) {
    return (
      <View style={[styles.container, styles.loading]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Hero Section */}
        <View style={styles.hero}>
          <Image
            source={{ uri: content.backdrop_url }}
            style={styles.backdrop}
            contentFit="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(3, 7, 18, 0.8)', '#030712']}
            style={styles.heroGradient}
            locations={[0, 0.6, 1]}
          />

          {/* Back Button */}
          <Pressable
            style={[styles.backButton, { top: insets.top + 10 }]}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#ffffff" />
          </Pressable>

          {/* Content Info */}
          <View style={styles.heroContent}>
            <Animated.View entering={FadeInDown.delay(200).duration(500)}>
              <View style={styles.badges}>
                <Badge label={content.maturity_rating} />
                <Badge label={content.year.toString()} />
                <Badge label={`${content.duration} min`} />
                {content.type === 'series' && (
                  <Badge label={`${content.seasons} Seasons`} variant="premium" />
                )}
              </View>
              <Text style={styles.title}>{content.title}</Text>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={18} color="#fbbf24" />
                <Text style={styles.rating}>{content.rating.toFixed(1)}</Text>
                <Text style={styles.genres}>{content.genres.join(' • ')}</Text>
              </View>
            </Animated.View>
          </View>
        </View>

        {/* Action Buttons */}
        <Animated.View style={styles.actions} entering={FadeInDown.delay(300).duration(500)}>
          <Button
            title="Play"
            onPress={() => router.push(`/player/${content.id}`)}
            icon="play"
            fullWidth
            size="lg"
          />
          <View style={styles.secondaryActions}>
            <AnimatedPressable
              style={[styles.actionButton, heartAnimatedStyle]}
              onPress={handleToggleWatchlist}
            >
              <Ionicons
                name={inList ? 'heart' : 'heart-outline'}
                size={24}
                color={inList ? '#dc2626' : '#ffffff'}
              />
              <Text style={styles.actionButtonText}>My List</Text>
            </AnimatedPressable>
            <Pressable style={styles.actionButton} onPress={handleShare}>
              <Ionicons name="share-outline" size={24} color="#ffffff" />
              <Text style={styles.actionButtonText}>Share</Text>
            </Pressable>
            <Pressable style={styles.actionButton}>
              <Ionicons name="download-outline" size={24} color="#ffffff" />
              <Text style={styles.actionButtonText}>Download</Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* Synopsis */}
        <Animated.View style={styles.section} entering={FadeInDown.delay(400).duration(500)}>
          <Text style={styles.synopsis}>{content.synopsis}</Text>
        </Animated.View>

        {/* Episodes (for series) */}
        {content.type === 'series' && content.episodes && (
          <Animated.View style={styles.section} entering={FadeInDown.delay(500).duration(500)}>
            <View style={styles.episodesHeader}>
              <Text style={styles.sectionTitle}>Episodes</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {Array.from({ length: content.seasons || 1 }, (_, i) => (
                  <Pressable
                    key={i + 1}
                    style={[
                      styles.seasonTab,
                      selectedSeason === i + 1 && styles.seasonTabActive,
                    ]}
                    onPress={() => setSelectedSeason(i + 1)}
                  >
                    <Text
                      style={[
                        styles.seasonTabText,
                        selectedSeason === i + 1 && styles.seasonTabTextActive,
                      ]}
                    >
                      Season {i + 1}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
            {content.episodes
              .filter((ep) => ep.season === selectedSeason)
              .map((episode) => (
                <EpisodeCard
                  key={episode.id}
                  episode={episode}
                  onPress={() => router.push(`/player/${content.id}`)}
                />
              ))}
          </Animated.View>
        )}

        {/* Cast */}
        {content.cast.length > 0 && (
          <Animated.View style={styles.section} entering={FadeInDown.delay(600).duration(500)}>
            <Text style={styles.sectionTitle}>Cast</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {content.cast.map((member, index) => (
                <Animated.View
                  key={member.id}
                  style={styles.castMember}
                  entering={FadeInRight.delay(index * 50).duration(300)}
                >
                  <Avatar source={member.avatar} size="lg" />
                  <Text style={styles.castName}>{member.name}</Text>
                  <Text style={styles.castRole}>{member.role}</Text>
                </Animated.View>
              ))}
            </ScrollView>
          </Animated.View>
        )}

        {/* More Like This */}
        <Animated.View style={styles.section} entering={FadeInDown.delay(700).duration(500)}>
          <Text style={styles.sectionTitle}>More Like This</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {recommendations.slice(0, 5).map((item, index) => (
              <ContentCard
                key={item.id}
                content={item}
                onPress={() => router.push(`/content/${item.id}`)}
                index={index}
              />
            ))}
          </ScrollView>
        </Animated.View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  loading: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#9ca3af',
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  hero: {
    height: height * 0.5,
    position: 'relative',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  backButton: {
    position: 'absolute',
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  heroContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rating: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fbbf24',
  },
  genres: {
    fontSize: 14,
    color: '#9ca3af',
    flex: 1,
  },
  actions: {
    padding: 20,
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  actionButton: {
    alignItems: 'center',
    gap: 6,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  section: {
    padding: 20,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 16,
  },
  synopsis: {
    fontSize: 15,
    color: '#d1d5db',
    lineHeight: 24,
  },
  episodesHeader: {
    marginBottom: 16,
  },
  seasonTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#111827',
    marginRight: 8,
    marginTop: 12,
  },
  seasonTabActive: {
    backgroundColor: '#dc2626',
  },
  seasonTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9ca3af',
  },
  seasonTabTextActive: {
    color: '#ffffff',
  },
  castMember: {
    alignItems: 'center',
    marginRight: 20,
    width: 80,
  },
  castName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f9fafb',
    marginTop: 8,
    textAlign: 'center',
  },
  castRole: {
    fontSize: 11,
    color: '#9ca3af',
    textAlign: 'center',
  },
});