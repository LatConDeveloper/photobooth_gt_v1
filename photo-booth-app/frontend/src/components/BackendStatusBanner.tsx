import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'

interface BackendStatusProps {
  connected: boolean
  error?: string | null
  onRetry?: () => void
}

export const BackendStatusBanner = ({ connected, error, onRetry }: BackendStatusProps) => {
  if (connected) {
    return (
      <View style={[styles.banner, styles.success]}>
        <Text style={styles.text}>✅ Backend Connected</Text>
      </View>
    )
  }

  return (
    <View style={[styles.banner, styles.error]}>
      <View style={styles.errorContent}>
        <Text style={styles.text}>❌ Backend Disconnected</Text>
        {error && <Text style={styles.errorText}>{error}</Text>}
        {onRetry && (
          <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1
  },
  success: {
    backgroundColor: '#d4edda',
    borderColor: '#c3e6cb'
  },
  error: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb'
  },
  errorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap'
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333'
  },
  errorText: {
    fontSize: 12,
    color: '#721c24',
    marginTop: 4,
    flex: 1
  },
  retryButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    marginLeft: 10
  },
  retryText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600'
  }
})

export default BackendStatusBanner