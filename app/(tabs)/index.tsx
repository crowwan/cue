import { Redirect } from 'expo-router';

// 기본 탭을 식단 탭으로 리다이렉트
export default function TabIndex() {
  return <Redirect href="/meal" />;
}
