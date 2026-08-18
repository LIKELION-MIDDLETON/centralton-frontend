import { Text, View } from 'react-native';

export function FaceGuide({ active = true }: { active?: boolean }) {
  return (
    <View className="h-72 items-center justify-center overflow-hidden rounded-[28px] bg-ink">
      <View className="absolute left-5 top-5 h-10 w-10 border-l-2 border-t-2 border-aloe" />
      <View className="absolute right-5 top-5 h-10 w-10 border-r-2 border-t-2 border-aloe" />
      <View className="absolute bottom-5 left-5 h-10 w-10 border-b-2 border-l-2 border-aloe" />
      <View className="absolute bottom-5 right-5 h-10 w-10 border-b-2 border-r-2 border-aloe" />
      <View
        className={`h-48 w-36 rounded-[70px] border-2 ${
          active ? 'border-aloe' : 'border-zinc-600'
        }`}
      />
      <View className="absolute top-[128px] h-px w-48 bg-white/20" />
      <Text className="absolute bottom-7 text-xs font-medium text-zinc-300">
        얼굴을 선 안에 맞춰주세요
      </Text>
    </View>
  );
}
