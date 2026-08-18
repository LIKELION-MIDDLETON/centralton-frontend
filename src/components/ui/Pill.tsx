import { Text, View } from 'react-native';

interface PillProps {
  label: string;
  tone?: 'mint' | 'shade' | 'dark';
}

const containers = {
  mint: 'border border-aloe bg-aloe',
  shade: 'border border-aloe bg-pistachio',
  dark: 'border border-aloe bg-aloe',
};

const labels = {
  mint: 'text-white',
  shade: 'text-aloe',
  dark: 'text-white',
};

export function Pill({ label, tone = 'mint' }: PillProps) {
  return (
    <View className={`self-start rounded-full px-3 py-1 ${containers[tone]}`}>
      <Text className={`text-xs font-medium ${labels[tone]}`}>{label}</Text>
    </View>
  );
}
