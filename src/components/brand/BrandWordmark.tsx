import { Image } from 'react-native';

const wordmark = require('../../../assets/main-logo.png');

export function BrandWordmark({ width = 72 }: { width?: number }) {
  return (
    <Image
      accessibilityLabel="Packly"
      accessible
      resizeMode="contain"
      source={wordmark}
      style={{ width, height: width * (612 / 924) }}
    />
  );
}
