module.exports = {
  presets: ['module:@react-native/babel-preset', 'nativewind/babel'],
  plugins: [
    [
      'transform-inline-environment-variables',
      {
        include: [
          'CENTRALTON_API_BASE_URL',
          'CENTRALTON_GOOGLE_WEB_CLIENT_ID',
          'CENTRALTON_GOOGLE_IOS_CLIENT_ID',
          'CENTRALTON_GOOGLE_IOS_REVERSED_CLIENT_ID',
          'CENTRALTON_ENABLE_MOCK_GOOGLE_AUTH',
          'CENTRALTON_DEV_AUTH_HEADER_VALUE',
        ],
      },
    ],
  ],
};
