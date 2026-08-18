import { Text, View } from 'react-native';

interface PillProps {
  label: string;
  tone?: 'mint' | 'shade' | 'dark';
}

const containers = {
  mint: 'bg-aloe',
  shade: 'bg-zinc-200',
  dark: 'bg-ink',
};

const labels = {
  mint: 'text-ink',
  shade: 'text-ink',
  dark: 'text-white',
};

export function Pill({ label, tone = 'mint' }: PillProps) {
  return (
    <View className={`self-start rounded-full px-3 py-1 ${containers[tone]}`}>
      <Text className={`text-xs font-medium ${labels[tone]}`}>{label}</Text>
    </View>
  );
}
