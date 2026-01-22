import { Text, TextProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface ThemedTextProps extends TextProps {
  variant?: 'default' | 'secondary' | 'muted' | 'primary';
}

export function ThemedText({ style, variant = 'default', ...props }: ThemedTextProps) {
  const theme = useTheme();

  const getColor = () => {
    switch (variant) {
      case 'secondary':
        return theme.textSecondary;
      case 'muted':
        return theme.textMuted;
      case 'primary':
        return theme.primary;
      default:
        return theme.text;
    }
  };

  return <Text style={[{ color: getColor() }, style]} {...props} />;
}