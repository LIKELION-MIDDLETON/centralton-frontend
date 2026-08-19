import { validateProfileSetup } from '../src/services/profileValidation';

test('프로필 입력은 닉네임·한국 우편번호·기본 주소를 검증한다', () => {
  expect(validateProfileSetup({
    nickname: 'a',
    postalCode: '1234',
    addressLine1: '',
    addressLine2: '',
  })).toEqual({
    nickname: '닉네임은 2~20자로 입력해 주세요.',
    postalCode: '우편번호는 숫자 5자리로 입력해 주세요.',
    addressLine1: '기본 주소를 입력해 주세요.',
  });

  expect(validateProfileSetup({
    nickname: '서윤',
    postalCode: '04000',
    addressLine1: '서울특별시 마포구',
    addressLine2: '',
  })).toEqual({});
});
