import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown, SlideInUp } from 'react-native-reanimated';
import { useStore } from '@/store/useStore';
import { ContentCard } from '@/components/shared/ContentCard';
import { GenreChip } from '@/components/shared/GenreChip';
import { Skeleton } from '@/components/ui/Skeleton';

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ genre?: string }>();
  const { genres, searchResults, searchQuery, selectedGenre, setSearchQuery, setSelectedGenre, searchContent } = useStore();
  const [isSearching, setIsSearching] = useState(false);
  const [localQuery, setLocalQuery] = useState('');

  useEffect(() => {
    if (params.genre) {
      setSelectedGenre(params.genre);
      searchContent('');
    }
  }, [params.genre]);

  useEffect(() => {
    if (localQuery || selectedGenre) {
      setIsSearching(true);
      const timer = setTimeout(() => {
        searchContent(localQuery);
        setIsSearching(false);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      searchContent('');
    }
  }, [localQuery, selectedGenre]);

  const handleGenreSelect = (genreName: string) => {
    if (selectedGenre === genreName) {
      setSelectedGenre(null);
    } else {
      setSelectedGenre(genreName);
    }
  };

  const clearSearch = () => {
    setLocalQuery('');
    setSelectedGenre(null);
    setSearchQuery('');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Search Header */}
      <Animated.View style={styles.header} entering={SlideInUp.duration(400)}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search movies, shows, genres..."
            placeholderTextColor="#6b7280"
            value={localQuery}
            onChangeText={setLocalQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {(localQuery || selectedGenre) && (
            <Pressable onPress={clearSearch}>
              <Ionicons name="close-circle" size={20} color="#6b7280" />
            </Pressable>
          )}
        </View>
      </Animated.View>

      {/* Genre Chips */}
      <Animated.View entering={FadeInDown.delay(200).duration(400)}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.genreChips}
        >
          {genres.map((genre) => (
            <GenreChip
              key={genre.id}
              genre={genre}
              selected={selectedGenre === genre.name}
              onPress={() => handleGenreSelect(genre.name)}
            />
          ))}
        </ScrollView>
      </Animated.View>

      {/* Results */}
      <View style={styles.results}>
        {isSearching ? (
          <View style={styles.loadingGrid}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <View key={i} style={styles.skeletonCard}>
                <Skeleton height={200} borderRadius={16} />
              </View>
            ))}
          </View>
        ) : searchResults.length > 0 ? (
          <FlatList
            data={searchResults}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.grid}
            columnWrapperStyle={styles.row}
            renderItem={({ item, index }) => (
              <Animated.View
                entering={FadeIn.delay(index * 50).duration(300)}
                style={styles.gridItem}
              >
                <ContentCard
                  content={item}
                  onPress={() => router.push(`/content/${item.id}`)}
                />
              </Animated.View>
            )}
            keyExtractor={(item) => item.id}
            ListFooterComponent={<View style={{ height: 120 }} />}
          />
        ) : localQuery || selectedGenre ? (
          <Animated.View style={styles.emptyState} entering={FadeIn.duration(300)}>
            <Ionicons name="film-outline" size={64} color="#374151" />
            <Text style={styles.emptyTitle}>No results found</Text>
            <Text style={styles.emptyText}>
              Try searching for something else or browse different genres
            </Text>
          </Animated.View>
        ) : (
          <Animated.View style={styles.browseState} entering={FadeIn.duration(300)}>
            <Ionicons name="search" size={64} color="#374151" />
            <Text style={styles.emptyTitle}>Discover Content</Text>
            <Text style={styles.emptyText}>
              Search for your favorite movies, shows, or browse by genre
            </Text>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f2937',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#f9fafb',
  },
  genreChips: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  results: {
    flex: 1,
  },
  loadingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  skeletonCard: {
    width: '47%',
    marginBottom: 12,
  },
  grid: {
    paddingHorizontal: 16,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  gridItem: {
    width: '48%',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  browseState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f9fafb',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 20,
  },
});