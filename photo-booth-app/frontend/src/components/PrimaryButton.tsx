import React from 'react'
import { TouchableOpacity, Text, StyleSheet } from 'react-native'

export default function PrimaryButton({ title, onPress, style }: any) {
  return (
    <TouchableOpacity style={[styles.btn, style]} onPress={onPress}>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: { backgroundColor: '#e91e63', padding: 14, borderRadius: 12, alignItems: 'center' },
  text: { color: '#fff', fontWeight: '700' }
})
