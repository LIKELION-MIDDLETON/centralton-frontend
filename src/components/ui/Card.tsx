import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

interface CardProps extends PropsWithChildren {
  tone?: 'white' | 'aloe' | 'pistachio' | 'ink' | 'soft';
  className?: string;
}

const tones = {
  white: 'bg-cream border-line',
  aloe: 'bg-aloe border-aloe',
  pistachio: 'bg-pistachio border-pistachio',
  ink: 'bg-ink border-ink',
  soft: 'bg-soft border-soft',
};

export function Card({ children, tone = 'white', className = '' }: CardProps) {
  return (
    <View className={`rounded-card border p-5 ${tones[tone]} ${className}`}>
      {children}
    </View>
  );
}
