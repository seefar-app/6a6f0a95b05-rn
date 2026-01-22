import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'premium';
  size?: 'sm' | 'md';
}

export function Badge({ label, variant = 'default', size = 'md' }: BadgeProps) {
  const getVariantStyle = () => {
    switch (variant) {
      case 'success':
        return styles.success;
      case 'warning':
        return styles.warning;
      case 'error':
        return styles.error;
      case 'premium':
        return styles.premium;
      default:
        return styles.default;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'success':
        return styles.successText;
      case 'warning':
        return styles.warningText;
      case 'error':
        return styles.errorText;
      case 'premium':
        return styles.premiumText;
      default:
        return styles.defaultText;
    }
  };

  return (
    <View style={[styles.base, getVariantStyle(), size === 'sm' && styles.sm]}>
      <Text style={[styles.text, getTextStyle(), size === 'sm' && styles.smText]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  sm: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  smText: {
    fontSize: 10,
  },
  default: {
    backgroundColor: '#374151',
  },
  defaultText: {
    color: '#d1d5db',
  },
  success: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  successText: {
    color: '#10b981',
  },
  warning: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  warningText: {
    color: '#f59e0b',
  },
  error: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  errorText: {
    color: '#ef4444',
  },
  premium: {
    backgroundColor: 'rgba(250, 204, 21, 0.2)',
  },
  premiumText: {
    color: '#fbbf24',
  },
});