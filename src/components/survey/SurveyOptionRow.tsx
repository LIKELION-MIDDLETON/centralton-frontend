import { Pressable, Text, View } from 'react-native';

interface SurveyOptionRowProps {
  index: number;
  label: string;
  selected: boolean;
  mode: 'single' | 'multiple';
  onPress: () => void;
  testID: string;
}

export function SurveyOptionRow({
  index,
  label,
  selected,
  mode,
  onPress,
  testID,
}: SurveyOptionRowProps) {
  return (
    <Pressable
      accessibilityRole={mode === 'single' ? 'radio' : 'checkbox'}
      accessibilityState={{ checked: selected, selected }}
      accessibilityLabel={`${label}${selected ? ', 선택됨' : ''}`}
      onPress={onPress}
      testID={testID}
      className={`min-h-16 flex-row items-center border-b border-line px-5 py-4 ${
        selected ? 'bg-ink' : 'bg-cream'
      }`}
    >
      <View
        className={`h-10 w-10 items-center justify-center rounded-full ${
          selected ? 'bg-olive' : 'bg-white'
        }`}
      >
        <Text className="text-sm font-bold text-ink">{index + 1}</Text>
      </View>
      <Text
        className={`ml-4 flex-1 text-base font-semibold leading-6 ${
          selected ? 'text-white' : 'text-ink'
        }`}
      >
        {label}
      </Text>
      {selected ? (
        <View className="ml-3 rounded-full border border-white/30 px-3 py-1.5">
          <Text className="text-xs font-semibold text-white">선택됨</Text>
        </View>
      ) : null}
    </Pressable>
  );
}
