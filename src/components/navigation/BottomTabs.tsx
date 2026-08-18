import { Pressable, Text, View } from 'react-native';
import { tabs } from '../../navigation/tabs';
import type { TabKey } from '../../types/skincare';

interface BottomTabsProps {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
}

export function BottomTabs({ activeTab, onChange }: BottomTabsProps) {
  return (
    <View className="flex-row border-t border-line bg-white px-2 pb-1 pt-2">
      {tabs.map(tab => {
        const active = tab.key === activeTab;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${tab.label} 탭`}
            onPress={() => onChange(tab.key)}
            testID={`tab-${tab.key}`}
            className={`mx-1 min-h-12 flex-1 items-center justify-center rounded-full border ${
              active ? 'border-aloe bg-aloe' : 'border-aloe bg-pistachio'
            }`}
          >
            <Text
              className={`text-[13px] ${
                active ? 'font-semibold text-white' : 'font-medium text-aloe'
              }`}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
