import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';

// 브리핑 탭 - 모닝 브리핑 (수면/HRV/활동량 요약)
export default function BriefingScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>브리핑</Text>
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
