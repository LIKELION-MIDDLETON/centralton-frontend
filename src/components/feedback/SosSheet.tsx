import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '../ui/Button';

interface SosSheetProps {
  visible: boolean;
  onClose: () => void;
  onActivate: () => void;
}

export function SosSheet({ visible, onClose, onActivate }: SosSheetProps) {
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
          className="max-h-[90%] rounded-t-[28px] bg-white"
          contentContainerClassName="px-6 pb-10 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-6 h-1 w-10 self-center rounded-full bg-zinc-300" />
          <Text className="text-[30px] font-light leading-9 tracking-tight text-ink">
            자극이 느껴졌나요?
          </Text>
          <Text className="mt-3 text-base leading-6 text-muted">
            최근 72시간에 새로 쓴 제품부터 잠시 멈추고, 단순한 회복 루틴으로
            전환할 수 있어요.
          </Text>

          <View className="my-6 rounded-card bg-cream p-5">
            <Text className="text-xs font-semibold text-muted">
              우선 확인할 제품
            </Text>
            <Text className="mt-2 text-lg font-semibold text-ink">
              레티놀 0.3% 리뉴 세럼
            </Text>
            <Text className="mt-2 text-sm leading-5 text-muted">
              어제 저녁 처음 사용 · 붉어짐 피드백과 시간상 가장 가까워요
            </Text>
          </View>

          <View className="mb-4 rounded-card bg-pistachio p-5">
            <Text className="text-base font-semibold text-ink">
              회복 루틴으로 바뀌는 것
            </Text>
            <Text className="mt-2 text-sm leading-5 text-muted">
              레티놀과 각질 케어를 중단하고, 순한 세안·센텔라 앰플·장벽 크림만
              남깁니다.
            </Text>
          </View>

          <Button onPress={onActivate} testID="activate-recovery">
            의심 제품 멈추고 전환하기
          </Button>
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            className="mt-2 min-h-12 items-center justify-center"
          >
            <Text className="text-sm font-semibold text-muted">
              지금은 유지할게요
            </Text>
          </Pressable>
          <Text className="mt-2 text-center text-xs leading-4 text-zinc-500">
            심한 통증, 부종, 호흡 불편이 있거나 증상이 지속되면 의료기관의
            도움을 받으세요. 이 기능은 진단이나 치료를 대신하지 않습니다.
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
}
