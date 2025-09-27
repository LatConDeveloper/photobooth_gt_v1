import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'

// E3.2 — Countdown per shot
export default function CaptureScreen({ navigation, route }: any) {
  const { layoutId } = route.params || {}
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Capture - layout {layoutId}</Text>
      <Pressable onPress={() => navigation.navigate('Template')} style={styles.button}>
        <Text style={styles.btnText}>Proceed</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 20 },
  button: { marginTop: 20, padding: 12, backgroundColor: '#007bff', borderRadius: 8 },
  btnText: { color: '#fff' }
})
