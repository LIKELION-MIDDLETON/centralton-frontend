import { Text, View } from 'react-native';

interface SectionTitleProps {
  title: string;
  description?: string;
}

export function SectionTitle({ title, description }: SectionTitleProps) {
  return (
    <View className="mb-4 mt-8 flex-row items-end justify-between">
      <View className="flex-1 pr-4">
        <Text className="text-[22px] font-semibold tracking-tight text-ink">
          {title}
        </Text>
        {description ? (
          <Text className="mt-1 text-sm leading-5 text-muted">
            {description}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
