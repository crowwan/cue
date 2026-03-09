import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';

// 컨디션 탭 - HRV 기반 스트레스 모니터링
export default function ConditionScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>컨디션</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
