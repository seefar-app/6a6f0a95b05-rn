import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown, SlideOutRight } from 'react-native-reanimated';
import { useStore } from '@/store/useStore';
import { ContentCard } from '@/components/shared/ContentCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

type TabType = 'watchlist' | 'continue';

export default function WatchlistScreen() {
  const insets = useSafeAreaInsets();
  const { watchlist, continueWatching, removeFromWatchlist } = useStore();
  const [activeTab, setActiveTab] = useState<TabType>('watchlist');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  const renderWatchlistItem = ({ item, index }: { item: any; index: number }) => (
    <Animated.View
      entering={FadeIn.delay(index * 50).duration(300)}
      exiting={SlideOutRight.duration(300)}
      style={styles.listItem}
    >
      <Pressable
        style={styles.itemContent}
        onPress={() => router.push(`/content/${item.content.id}`)}
      >
        <ContentCard
          content={item.content}
          onPress={() => router.push(`/content/${item.content.id}`)}
          variant="landscape"
        />
      </Pressable>
      <Pressable
        style={styles.removeButton}
        onPress={() => removeFromWatchlist(item.content_id)}
      >
        <Ionicons name="trash-outline" size={20} color="#ef4444" />
      </Pressable>
    </Animated.View>
  );

  const renderContinueItem = ({ item, index }: { item: any; index: number }) => (
    <Animated.View
      entering={FadeIn.delay(index * 50).duration(300)}
      style={styles.continueItem}
    >
      <ContentCard
        content={item}
        onPress={() => router.push(`/content/${item.id}`)}
        variant="landscape"
        showProgress
        progress={item.progress}
      />
    </Animated.View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <Animated.View style={styles.header} entering={FadeInDown.duration(400)}>
        <Text style={styles.title}>My List</Text>
      </Animated.View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, activeTab === 'watchlist' && styles.tabActive]}
          onPress={() => setActiveTab('watchlist')}
        >
          <Ionicons
            name={activeTab === 'watchlist' ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={activeTab === 'watchlist' ? '#dc2626' : '#6b7280'}
          />
          <Text style={[styles.tabText, activeTab === 'watchlist' && styles.tabTextActive]}>
            Watchlist
          </Text>
          {watchlist.length > 0 && (
            <Badge label={watchlist.length.toString()} size="sm" />
          )}
        </Pressable>
        <Pressable
          style={[styles.tab, activeTab === 'continue' && styles.tabActive]}
          onPress={() => setActiveTab('continue')}
        >
          <Ionicons
            name={activeTab === 'continue' ? 'play-circle' : 'play-circle-outline'}
            size={18}
            color={activeTab === 'continue' ? '#dc2626' : '#6b7280'}
          />
          <Text style={[styles.tabText, activeTab === 'continue' && styles.tabTextActive]}>
            Continue Watching
          </Text>
          {continueWatching.length > 0 && (
            <Badge label={continueWatching.length.toString()} size="sm" variant="warning" />
          )}
        </Pressable>
      </View>

      {/* Content */}
      {activeTab === 'watchlist' ? (
        watchlist.length > 0 ? (
          <FlatList
            data={watchlist}
            renderItem={renderWatchlistItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#dc2626" />
            }
            ListFooterComponent={<View style={{ height: 120 }} />}
          />
        ) : (
          <Animated.View style={styles.emptyState} entering={FadeIn.duration(400)}>
            <View style={styles.emptyIcon}>
              <Ionicons name="bookmark-outline" size={48} color="#374151" />
            </View>
            <Text style={styles.emptyTitle}>Your watchlist is empty</Text>
            <Text style={styles.emptyText}>
              Add movies and shows to your watchlist to watch them later
            </Text>
            <Button
              title="Browse Content"
              onPress={() => router.push('/(tabs)/search')}
              variant="outline"
              icon="search"
            />
          </Animated.View>
        )
      ) : continueWatching.length > 0 ? (
        <FlatList
          data={continueWatching}
          renderItem={renderContinueItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#dc2626" />
          }
          ListFooterComponent={<View style={{ height: 120 }} />}
        />
      ) : (
        <Animated.View style={styles.emptyState} entering={FadeIn.duration(400)}>
          <View style={styles.emptyIcon}>
            <Ionicons name="play-circle-outline" size={48} color="#374151" />
          </View>
          <Text style={styles.emptyTitle}>Nothing to continue</Text>
          <Text style={styles.emptyText}>
            Start watching something and pick up where you left off
          </Text>
          <Button
            title="Start Watching"
            onPress={() => router.push('/(tabs)')}
            variant="outline"
            icon="play"
          />
        </Animated.View>
      )}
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
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#111827',
  },
  tabActive: {
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    borderWidth: 1,
    borderColor: '#dc2626',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  tabTextActive: {
    color: '#dc2626',
  },
  list: {
    paddingHorizontal: 20,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  itemContent: {
    flex: 1,
  },
  removeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  continueItem: {
    marginBottom: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f9fafb',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
});