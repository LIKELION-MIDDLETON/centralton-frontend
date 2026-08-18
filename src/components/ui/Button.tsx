import type { PropsWithChildren } from 'react';
import { Pressable, Text } from 'react-native';

interface ButtonProps extends PropsWithChildren {
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'aloe';
  testID?: string;
  disabled?: boolean;
}

const containerClasses = {
  primary: 'bg-ink border-ink',
  outline: 'bg-cream border-ink',
  aloe: 'bg-aloe border-aloe',
};

const labelClasses = {
  primary: 'text-white',
  outline: 'text-ink',
  aloe: 'text-ink',
};

export function Button({
  children,
  onPress,
  variant = 'primary',
  testID,
  disabled = false,
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      className={`min-h-12 items-center justify-center rounded-full border px-6 ${
        containerClasses[variant]
      } ${disabled ? 'opacity-40' : ''}`}
      style={({ pressed }) => ({
        opacity: pressed ? 0.72 : disabled ? 0.4 : 1,
      })}
    >
      <Text className={`text-base font-semibold ${labelClasses[variant]}`}>
        {children}
      </Text>
    </Pressable>
  );
}
