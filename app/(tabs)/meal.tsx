import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';

// 식단 탭 - 음식 사진 분석 및 코칭
export default function MealScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>식단</Text>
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
