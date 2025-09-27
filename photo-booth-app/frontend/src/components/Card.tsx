import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

export default function Card({ children, style }: any) {
  return <View style={[styles.card, style]}>{children}</View>
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6 }
})
