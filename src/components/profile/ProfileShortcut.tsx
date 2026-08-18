import { Pressable, Text, View } from 'react-native';

interface ProfileShortcutProps {
  onPress: () => void;
  testID: string;
  initials?: string;
}

export function ProfileShortcut({
  onPress,
  testID,
  initials = 'SY',
}: ProfileShortcutProps) {
  return (
    <Pressable
      accessibilityLabel="마이페이지 열기"
      accessibilityRole="button"
      hitSlop={6}
      onPress={onPress}
      testID={testID}
      className="min-h-12 flex-row items-center border border-aloe bg-aloe px-3"
      style={({ pressed }) => ({
        borderTopLeftRadius: 22,
        borderTopRightRadius: 13,
        borderBottomRightRadius: 22,
        borderBottomLeftRadius: 15,
        opacity: pressed ? 0.72 : 1,
      })}
    >
      <View className="h-7 w-7 items-center justify-center rounded-full border border-white bg-aloe">
        <Text className="text-[11px] font-bold text-white">{initials}</Text>
      </View>
      <Text className="ml-2 text-xs font-semibold text-white">마이</Text>
    </Pressable>
  );
}
