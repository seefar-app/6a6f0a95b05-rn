import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown, FadeInRight } from 'react-native-reanimated';
import { useAuthStore } from '@/store/useAuthStore';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ProfileCard } from '@/components/shared/ProfileCard';

interface SettingsItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  badge?: string;
  badgeVariant?: 'default' | 'success' | 'warning' | 'error' | 'premium';
  showArrow?: boolean;
  index?: number;
}

function SettingsItem({
  icon,
  title,
  subtitle,
  onPress,
  badge,
  badgeVariant,
  showArrow = true,
  index = 0,
}: SettingsItemProps) {
  return (
    <Animated.View entering={FadeInRight.delay(index * 50).duration(300)}>
      <Pressable style={styles.settingsItem} onPress={onPress}>
        <View style={styles.settingsIcon}>
          <Ionicons name={icon as any} size={22} color="#dc2626" />
        </View>
        <View style={styles.settingsContent}>
          <Text style={styles.settingsTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingsSubtitle}>{subtitle}</Text>}
        </View>
        {badge && <Badge label={badge} variant={badgeVariant} size="sm" />}
        {showArrow && <Ionicons name="chevron-forward" size={20} color="#6b7280" />}
      </Pressable>
    </Animated.View>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, currentProfile, profiles, subscription, logout, switchProfile, createProfile } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleAddProfile = () => {
    Alert.prompt(
      'New Profile',
      'Enter a name for the new profile',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create',
          onPress: (name) => {
            if (name) createProfile(name, false);
          },
        },
      ],
      'plain-text'
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <Animated.View style={styles.header} entering={FadeIn.duration(400)}>
          <Text style={styles.title}>Profile</Text>
        </Animated.View>

        {/* Profile Switcher */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <Text style={styles.sectionTitle}>Who's Watching?</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.profilesContainer}
          >
            {profiles.map((profile, index) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                onPress={() => switchProfile(profile)}
                index={index}
              />
            ))}
            <ProfileCard
              profile={{ id: 'new', user_id: '', name: '', avatar: '', parental_controls_enabled: false, maturity_rating_limit: 'G', is_kids: false }}
              onPress={handleAddProfile}
              isAddNew
              index={profiles.length}
            />
          </ScrollView>
        </Animated.View>

        {/* Subscription Card */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.subscriptionSection}>
          <Card style={styles.subscriptionCard}>
            <LinearGradient
              colors={['#dc2626', '#b91c1c']}
              style={styles.subscriptionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.subscriptionHeader}>
                <View>
                  <Text style={styles.subscriptionPlan}>
                    {subscription?.tier.toUpperCase()} PLAN
                  </Text>
                  <Text style={styles.subscriptionPrice}>
                    ${subscription?.price}/month
                  </Text>
                </View>
                <Ionicons name="diamond" size={40} color="rgba(255,255,255,0.3)" />
              </View>
              <View style={styles.subscriptionFeatures}>
                <View style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color="#ffffff" />
                  <Text style={styles.featureText}>4K Ultra HD</Text>
                </View>
                <View style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color="#ffffff" />
                  <Text style={styles.featureText}>4 Screens</Text>
                </View>
                <View style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color="#ffffff" />
                  <Text style={styles.featureText}>Downloads</Text>
                </View>
              </View>
              <Pressable style={styles.upgradeButton}>
                <Text style={styles.upgradeButtonText}>Manage Subscription</Text>
              </Pressable>
            </LinearGradient>
          </Card>
        </Animated.View>

        {/* Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          <View style={styles.settingsGroup}>
            <SettingsItem
              icon="person-outline"
              title="Account"
              subtitle={user?.email}
              onPress={() => {}}
              index={0}
            />
            <SettingsItem
              icon="notifications-outline"
              title="Notifications"
              subtitle="Push notifications, emails"
              onPress={() => {}}
              index={1}
            />
            <SettingsItem
              icon="download-outline"
              title="Downloads"
              subtitle="Downloaded content"
              badge="3"
              onPress={() => {}}
              index={2}
            />
            <SettingsItem
              icon="shield-checkmark-outline"
              title="Parental Controls"
              subtitle="Manage viewing restrictions"
              onPress={() => {}}
              index={3}
            />
          </View>

          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Preferences</Text>
          <View style={styles.settingsGroup}>
            <SettingsItem
              icon="language-outline"
              title="Language"
              subtitle="English"
              onPress={() => {}}
              index={4}
            />
            <SettingsItem
              icon="play-circle-outline"
              title="Playback Settings"
              subtitle="Quality, autoplay"
              onPress={() => {}}
              index={5}
            />
            <SettingsItem
              icon="color-palette-outline"
              title="Appearance"
              subtitle="Dark mode"
              badge="Dark"
              badgeVariant="default"
              onPress={() => {}}
              index={6}
            />
          </View>

          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Support</Text>
          <View style={styles.settingsGroup}>
            <SettingsItem
              icon="help-circle-outline"
              title="Help Center"
              onPress={() => {}}
              index={7}
            />
            <SettingsItem
              icon="document-text-outline"
              title="Terms of Service"
              onPress={() => {}}
              index={8}
            />
            <SettingsItem
              icon="shield-outline"
              title="Privacy Policy"
              onPress={() => {}}
              index={9}
            />
          </View>

          {/* Sign Out */}
          <Pressable style={styles.signOutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color="#ef4444" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>

          {/* App Version */}
          <Text style={styles.version}>StreamVerse v1.0.0</Text>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  scrollContent: {
    paddingBottom: 20,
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9ca3af',
    paddingHorizontal: 20,
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  profilesContainer: {
    paddingHorizontal: 12,
    marginBottom: 24,
  },
  subscriptionSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  subscriptionCard: {
    overflow: 'hidden',
  },
  subscriptionGradient: {
    padding: 20,
  },
  subscriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  subscriptionPlan: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1,
    marginBottom: 4,
  },
  subscriptionPrice: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
  },
  subscriptionFeatures: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureText: {
    fontSize: 13,
    color: '#ffffff',
    fontWeight: '500',
  },
  upgradeButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  upgradeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  settingsSection: {
    paddingTop: 8,
  },
  settingsGroup: {
    backgroundColor: '#111827',
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1f2937',
  },
  settingsIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingsContent: {
    flex: 1,
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#f9fafb',
  },
  settingsSubtitle: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 2,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 32,
    marginHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  version: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 24,
  },
});