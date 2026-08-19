import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '../ui/Button';

interface SosSheetProps {
  visible: boolean;
  onClose: () => void;
  onReport: () => void;
}

export function SosSheet({ visible, onClose, onReport }: SosSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/40">
        <Pressable
          className="flex-1"
          accessibilityLabel="SOS 닫기"
          onPress={onClose}
        />
        <ScrollView
          className="max-h-[82%] rounded-t-[28px] bg-white"
          contentContainerClassName="px-6 pb-10 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-6 h-1 w-10 self-center rounded-full bg-zinc-300" />
          <Text className="text-[30px] font-light leading-9 tracking-tight text-ink">
            피부가 불편하게 느껴졌나요?
          </Text>
          <Text className="mt-3 text-base leading-6 text-muted">
            사용을 잠시 멈추고 상태를 기록해 주세요. 특정 제품의 원인을 단정하지
            않으며, 증상이 심하거나 지속되면 의료기관에 상담을 권해요.
          </Text>

          <View className="my-6 rounded-card bg-pistachio p-5">
            <Text className="text-xs font-semibold text-aloe">먼저 할 일</Text>
            <View className="mt-3 gap-2">
              {[
                '불편함이 느껴지는 제품은 잠시 멈추기',
                '언제부터 어떤 느낌이었는지 기록하기',
                '심하거나 지속되면 의료기관에 문의하기',
              ].map(item => (
                <Text key={item} className="text-sm leading-5 text-ink">
                  • {item}
                </Text>
              ))}
            </View>
          </View>

          <Button onPress={onReport} testID="sos-report">
            신고·문의 준비하기
          </Button>
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            className="mt-2 min-h-12 items-center justify-center"
          >
            <Text className="text-sm font-semibold text-muted">닫기</Text>
          </Pressable>
          <Text className="mt-2 text-center text-xs leading-4 text-muted">
            이 기능은 진단이나 치료를 대신하지 않습니다.
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
}
