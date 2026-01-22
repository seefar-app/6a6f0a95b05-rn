import { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  StatusBar,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useStore } from '@/store/useStore';
import { Content } from '@/types';

const { width, height } = Dimensions.get('window');

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getContentById, updateProgress } = useStore();
  const [content, setContent] = useState<Content | undefined>(undefined);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const controlsTimeout = useRef<NodeJS.Timeout | null>(null);
  const controlsOpacity = useSharedValue(1);

  useEffect(() => {
    StatusBar.setHidden(true);
    if (id) {
      const data = getContentById(id);
      setContent(data);
      setDuration(data?.duration ? data.duration * 60 : 7200); // Convert minutes to seconds
    }

    return () => {
      StatusBar.setHidden(false);
    };
  }, [id]);

  useEffect(() => {
    if (showControls) {
      controlsOpacity.value = withTiming(1, { duration: 200 });
      resetControlsTimeout();
    } else {
      controlsOpacity.value = withTiming(0, { duration: 200 });
    }
  }, [showControls]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            setIsPlaying(false);
            return duration;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, duration]);

  const resetControlsTimeout = () => {
    if (controlsTimeout.current) {
      clearTimeout(controlsTimeout.current);
    }
    controlsTimeout.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  const toggleControls = () => {
    setShowControls(!showControls);
  };

  const togglePlayPause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsPlaying(!isPlaying);
    resetControlsTimeout();
  };

  const handleSeek = (value: number) => {
    setCurrentTime(value);
    resetControlsTimeout();
  };

  const handleSkip = (seconds: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentTime((prev) => Math.max(0, Math.min(duration, prev + seconds)));
    resetControlsTimeout();
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const controlsAnimatedStyle = useAnimatedStyle(() => ({
    opacity: controlsOpacity.value,
  }));

  if (!content) {
    return (
      <View style={[styles.container, styles.loading]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const progress = (currentTime / duration) * 100;

  return (
    <View style={styles.container}>
      <Pressable style={styles.videoContainer} onPress={toggleControls}>
        <Image
          source={{ uri: content.backdrop_url }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        
        {/* Simulated video gradient */}
        <LinearGradient
          colors={['rgba(0,0,0,0.3)', 'transparent', 'rgba(0,0,0,0.5)']}
          style={StyleSheet.absoluteFill}
        />

        {/* Controls Overlay */}
        {showControls && (
          <Animated.View
            style={[styles.controlsOverlay, controlsAnimatedStyle]}
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
          >
            {/* Top Controls */}
            <View style={styles.topControls}>
              <Pressable style={styles.controlButton} onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={28} color="#ffffff" />
              </Pressable>
              <View style={styles.topCenter}>
                <Text style={styles.contentTitle} numberOfLines={1}>
                  {content.title}
                </Text>
                {content.type === 'series' && (
                  <Text style={styles.episodeInfo}>S1 E1 - Episode Title</Text>
                )}
              </View>
              <View style={styles.topRight}>
                <Pressable style={styles.controlButton}>
                  <Ionicons name="settings-outline" size={24} color="#ffffff" />
                </Pressable>
                <Pressable style={styles.controlButton}>
                  <Ionicons name="chatbubble-ellipses-outline" size={24} color="#ffffff" />
                </Pressable>
              </View>
            </View>

            {/* Center Controls */}
            <View style={styles.centerControls}>
              <Pressable style={styles.skipButton} onPress={() => handleSkip(-10)}>
                <Ionicons name="play-back" size={32} color="#ffffff" />
                <Text style={styles.skipText}>10</Text>
              </Pressable>
              <Pressable style={styles.playButton} onPress={togglePlayPause}>
                <Ionicons
                  name={isPlaying ? 'pause' : 'play'}
                  size={48}
                  color="#000000"
                />
              </Pressable>
              <Pressable style={styles.skipButton} onPress={() => handleSkip(10)}>
                <Ionicons name="play-forward" size={32} color="#ffffff" />
                <Text style={styles.skipText}>10</Text>
              </Pressable>
            </View>

            {/* Bottom Controls */}
            <View style={styles.bottomControls}>
              <View style={styles.progressContainer}>
                <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={duration}
                  value={currentTime}
                  onValueChange={handleSeek}
                  minimumTrackTintColor="#dc2626"
                  maximumTrackTintColor="rgba(255,255,255,0.3)"
                  thumbTintColor="#dc2626"
                />
                <Text style={styles.timeText}>{formatTime(duration)}</Text>
              </View>
              <View style={styles.bottomActions}>
                <Pressable style={styles.bottomButton}>
                  <Ionicons name="volume-high" size={24} color="#ffffff" />
                </Pressable>
                <Pressable style={styles.bottomButton}>
                  <Ionicons name="speedometer-outline" size={24} color="#ffffff" />
                  <Text style={styles.bottomButtonText}>1x</Text>
                </Pressable>
                <Pressable style={styles.bottomButton}>
                  <Ionicons name="text" size={24} color="#ffffff" />
                  <Text style={styles.bottomButtonText}>Subtitles</Text>
                </Pressable>
                <Pressable style={styles.bottomButton}>
                  <Ionicons name="expand" size={24} color="#ffffff" />
                </Pressable>
              </View>
            </View>
          </Animated.View>
        )}

        {/* Playing indicator */}
        {!isPlaying && !showControls && (
          <View style={styles.pausedIndicator}>
            <Ionicons name="pause" size={48} color="rgba(255,255,255,0.8)" />
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  loading: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 16,
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  episodeInfo: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  topRight: {
    flexDirection: 'row',
    gap: 8,
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 48,
  },
  skipButton: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  skipText: {
    position: 'absolute',
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
    bottom: -2,
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  bottomControls: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
    minWidth: 50,
    textAlign: 'center',
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  bottomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bottomButtonText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500',
  },
  pausedIndicator: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});