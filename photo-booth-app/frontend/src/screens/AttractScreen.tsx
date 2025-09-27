import React, { useEffect, useState } from 'react'
import { Animated, Dimensions, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useConfig } from '../hooks/useConfig'

const { width, height } = Dimensions.get('window')

// E1.1 — Tap to Start — E1.4 Visual accessibility — E8.10 Hidden gesture
export default function AttractScreen({ navigation }: any) {
  const { config, loading: configLoading } = useConfig()
  const pulseAnim = new Animated.Value(1)
  const fadeAnim = new Animated.Value(1) // Start visible instead of 0
  const [adminTaps, setAdminTaps] = useState(0)
  const [tapTimeout, setTapTimeout] = useState<NodeJS.Timeout | null>(null)

  // Get attract config with defaults
  const attractText = config?.attract?.text || 'Tap to Start'
  const attractVideo = config?.attract?.videoUrl || null
  const timeoutS = config?.attract?.timeoutS || 45

  console.log('[AttractScreen] Config loaded:', { attractText, attractVideo, timeoutS, configLoading })

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true
    }).start()

    // Pulse animation for CTA
    const pulse = () => {
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ]).start(() => pulse())
    }
    pulse()
  }, [])

  // E8.10 — Hidden gesture: 5 taps in bottom-right corner within 2s window
  const handleAdminGesture = () => {
    const newTapCount = adminTaps + 1
    setAdminTaps(newTapCount)

    // Clear existing timeout
    if (tapTimeout) {
      clearTimeout(tapTimeout)
    }

    // If we reach 5 taps, go to admin pin
    if (newTapCount >= 5) {
      setAdminTaps(0)
      navigation.navigate('AdminPin')
      return
    }

    // Set timeout to reset tap count after 2 seconds
    const timeout = setTimeout(() => {
      setAdminTaps(0)
    }, 2000)
    setTapTimeout(timeout)
  }

  const handleMainPress = () => {
    // Don't navigate if user is tapping admin corner
    if (adminTaps > 0) return
    navigation.navigate('LayoutSelection')
  }

  return (
    <View style={styles.container}>
      <Pressable style={styles.mainArea} onPress={handleMainPress}>
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Main branding */}
          <View style={styles.brandSection}>
            <Text style={styles.emoji}>📸</Text>
            <Text style={styles.brand}>PhotoBooth</Text>
            <Text style={styles.tagline}>Professional Photos in Minutes</Text>
          </View>

          {/* Call to action - E1.4: ≥44×44 pt touch targets, WCAG AA contrast */}
          <Animated.View style={[styles.ctaSection, { transform: [{ scale: pulseAnim }] }]}>
            <View style={styles.ctaButton}>
              <Text style={styles.ctaText}>{attractText}</Text>
              <Text style={styles.ctaSubtext}>Tap anywhere to begin</Text>
            </View>
          </Animated.View>

          {/* Features */}
          <View style={styles.features}>
            <Text style={styles.feature}>✨ Multiple layouts available</Text>
            <Text style={styles.feature}>📱 Digital & Print options</Text>
            <Text style={styles.feature}>⚡ Instant results</Text>
          </View>

          {/* Debug info and loading indicator */}
          {__DEV__ && (
            <View style={styles.debugInfo}>
              <Text style={styles.debugText}>Config Loading: {configLoading.toString()}</Text>
              <Text style={styles.debugText}>Attract Text: {attractText}</Text>
            </View>
          )}
          
          {/* Loading indicator for config */}
          {configLoading && (
            <View style={styles.loadingIndicator}>
              <Text style={styles.loadingText}>Loading configuration...</Text>
            </View>
          )}
        </Animated.View>
      </Pressable>

      {/* Hidden admin gesture area - bottom right corner */}
      <TouchableOpacity 
        style={styles.adminGestureArea} 
        onPress={handleAdminGesture}
        activeOpacity={1}
      >
        {adminTaps > 0 && (
          <View style={styles.tapIndicator}>
            <Text style={styles.tapCount}>{adminTaps}/5</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#2a2a2a' // Lighter background for better visibility
  },
  mainArea: {
    flex: 1
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 30
  },
  brandSection: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center'
  },
  emoji: {
    fontSize: 80,
    marginBottom: 20
  },
  brand: { 
    color: '#ffffff', // Pure white for maximum contrast
    fontSize: 48, 
    textAlign: 'center', 
    fontWeight: '900',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4
  },
  tagline: { 
    color: '#4ade80', // Brighter green for better visibility
    fontSize: 18, 
    textAlign: 'center', 
    marginTop: 10,
    fontWeight: '600'
  },
  ctaSection: {
    alignItems: 'center',
    marginVertical: 40
  },
  ctaButton: {
    backgroundColor: '#4ade80', // Bright green instead of pink
    paddingVertical: 25,
    paddingHorizontal: 50,
    borderRadius: 50,
    minWidth: width * 0.7,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#4ade80',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    // E1.4: Ensure ≥44×44 pt touch targets
    minHeight: 80,
    borderWidth: 2,
    borderColor: '#ffffff'
  },
  ctaText: {
    color: '#000000', // Black text on bright green
    fontSize: 28, // E1.4: ≥24 pt for legibility at ~60 cm
    fontWeight: '900',
    textAlign: 'center'
  },
  ctaSubtext: {
    color: 'rgba(0,0,0,0.8)', // Dark text for contrast
    fontSize: 14,
    textAlign: 'center',
    marginTop: 5,
    fontWeight: '600'
  },
  features: {
    alignItems: 'center',
    gap: 12
  },
  feature: {
    color: '#d1d5db', // Lighter grey for better contrast
    fontSize: 16,
    textAlign: 'center'
  },
  // E8.10 — Hidden admin gesture area
  adminGestureArea: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center'
  },
  tapIndicator: {
    backgroundColor: 'rgba(233, 30, 99, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15
  },
  tapCount: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600'
  },
  // Debug styles (development only)
  debugInfo: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 10,
    borderRadius: 5
  },
  debugText: {
    color: '#fff',
    fontSize: 10
  },
  // Loading indicator styles
  loadingIndicator: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(74, 222, 128, 0.9)',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center'
  },
  loadingText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600'
  }
})
