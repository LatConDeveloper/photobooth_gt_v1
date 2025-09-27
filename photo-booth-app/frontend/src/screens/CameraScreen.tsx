import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, Image, StyleSheet, Alert, Animated, Dimensions } from 'react-native'
import { Camera } from 'expo-camera'
import AsyncStorage from '@react-native-async-storage/async-storage'
import useCamera from '../hooks/useCamera'
import { config } from '../config'

const { width, height } = Dimensions.get('window')

const CameraScreen = ({ navigation, route }: any) => {
  const { hasPermission, takePicture, simulateMode, cameraRef } = useCamera()
  const [preview, setPreview] = useState<string | null>(null)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [retakesLeft, setRetakesLeft] = useState(config.capture.maxRetakes)
  const [fadeAnim] = useState(new Animated.Value(1))
  
  const selectedLayout = route?.params?.layoutId || 'strip3'
  const layoutMap = { strip3: { name: '3-Photo Strip', shots: 3 }, strip4: { name: '4-Photo Strip', shots: 4 } }
  const layoutData = layoutMap[selectedLayout as keyof typeof layoutMap] || layoutMap.strip3

  useEffect(() => {
    if (hasPermission === false) {
      Alert.alert('Camera permission denied')
    }
  }, [hasPermission])

  const startCountdown = () => {
    if (isCapturing) return
    setIsCapturing(true)
    setCountdown(config.capture.countdownS)
    
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(countdownInterval)
          handleActualCapture()
          return null
        }
        return prev - 1
      })
    }, 1000)
  }

  const handleActualCapture = async () => {
    if (hasPermission !== true) return
    
    const photo: any = await takePicture()
    if (photo) {
      setPreview(photo.uri)
      // persist for next screen
      try {
        await AsyncStorage.setItem('lastPhoto', photo.uri)
      } catch (e) {
        console.warn('failed to save photo', e)
      }
      
      // Flash effect
      Animated.sequence([
        Animated.timing(fadeAnim, { duration: 100, toValue: 0, useNativeDriver: true }),
        Animated.timing(fadeAnim, { duration: 100, toValue: 1, useNativeDriver: true })
      ]).start()
    }
    setIsCapturing(false)
  }

  const handleRetake = () => {
    if (retakesLeft <= 0) {
      Alert.alert('No more retakes available')
      return
    }
    setRetakesLeft(prev => prev - 1)
    setPreview(null)
    setCountdown(null)
  }

  const handleNext = () => {
    const layoutInfo = route?.params?.layoutInfo || {
      id: selectedLayout,
      name: layoutData.name,
      shots: layoutData.shots,
      price: selectedLayout === 'strip3' ? 5.0 : 6.0,
      orientation: 'portrait'
    }
    
    navigation.navigate('Template', {
      layoutInfo,
      photoUri: preview
    })
  }

  return (
    <View style={styles.container}>
      {/* Header with layout info */}
      <View style={styles.header}>
        <Text style={styles.headerText}>{layoutData.name}</Text>
        <Text style={styles.headerSubtext}>Shot 1 of {layoutData.shots}</Text>
      </View>

      {/* Camera/Preview Area */}
      <Animated.View style={[styles.previewContainer, { opacity: fadeAnim }]}>
        {countdown !== null ? (
          <View style={styles.countdownContainer}>
            <Text style={styles.countdownText}>{countdown}</Text>
            <Text style={styles.countdownLabel}>Get Ready!</Text>
          </View>
        ) : preview ? (
          <Image source={{ uri: preview }} style={styles.preview} />
        ) : simulateMode ? (
          <View style={styles.simulatedView}>
            <Text style={styles.simText}>📸</Text>
            <Text style={styles.simLabel}>Simulated Camera</Text>
          </View>
        ) : (
          <Camera
            ref={(ref) => {
              // @ts-ignore
              cameraRef.current = ref
            }}
            style={styles.preview}
            ratio="16:9"
          />
        )}
      </Animated.View>

      {/* Controls */}
      <View style={styles.controls}>
        {preview ? (
          <View style={styles.previewControls}>
            <View style={styles.retakeInfo}>
              <Text style={styles.retakeText}>Retakes left: {retakesLeft}</Text>
            </View>
            <View style={styles.buttonRow}>
              <TouchableOpacity 
                style={[styles.actionButton, styles.retakeButton, retakesLeft <= 0 && styles.disabledButton]} 
                onPress={handleRetake}
                disabled={retakesLeft <= 0}
              >
                <Text style={styles.actionButtonText}>RETAKE</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, styles.approveButton]} 
                onPress={handleNext}
              >
                <Text style={styles.actionButtonText}>APPROVE</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.captureControls}>
            <TouchableOpacity 
              style={[styles.captureButton, isCapturing && styles.disabledButton]} 
              onPress={startCountdown}
              disabled={isCapturing}
            >
              <Text style={styles.captureText}>
                {isCapturing ? 'CAPTURING...' : 'CAPTURE'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.skipButton} onPress={() => {
              const layoutInfo = route?.params?.layoutInfo || {
                id: selectedLayout,
                name: layoutData.name,
                shots: layoutData.shots,
                price: selectedLayout === 'strip3' ? 5.0 : 6.0,
                orientation: 'portrait'
              }
              navigation.navigate('Template', { layoutInfo, photoUri: null })
            }}>
              <Text style={styles.skipText}>Skip Photo</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#000' 
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333'
  },
  headerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center'
  },
  headerSubtext: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4
  },
  previewContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    padding: 20
  },
  preview: { 
    width: '100%', 
    height: '100%', 
    borderRadius: 12,
    backgroundColor: '#222'
  },
  simulatedView: { 
    width: '100%', 
    height: '100%', 
    borderRadius: 12, 
    backgroundColor: '#222', 
    justifyContent: 'center', 
    alignItems: 'center'
  },
  simText: { 
    color: '#fff', 
    fontSize: 48,
    marginBottom: 10
  },
  simLabel: {
    color: '#aaa',
    fontSize: 16
  },
  countdownContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 12
  },
  countdownText: {
    color: '#fff',
    fontSize: height * 0.15, // E3.10 - Large countdown ≥5% screen height
    fontWeight: '900',
    textAlign: 'center'
  },
  countdownLabel: {
    color: '#fff',
    fontSize: 24,
    marginTop: 20,
    textAlign: 'center'
  },
  controls: { 
    padding: 30,
    paddingBottom: 40,
    backgroundColor: '#1a1a1a'
  },
  captureControls: {
    alignItems: 'center'
  },
  captureButton: { 
    width: width * 0.8, 
    padding: 20, 
    backgroundColor: '#e91e63', 
    borderRadius: 50, 
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5
  },
  captureText: { 
    color: '#fff', 
    fontWeight: '700',
    fontSize: 18
  },
  skipButton: {
    marginTop: 15,
    padding: 10
  },
  skipText: {
    color: '#888',
    fontSize: 16,
    textAlign: 'center'
  },
  previewControls: {
    alignItems: 'center'
  },
  retakeInfo: {
    marginBottom: 20,
    alignItems: 'center'
  },
  retakeText: {
    color: '#fff',
    fontSize: 14
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 15,
    justifyContent: 'center'
  },
  actionButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    minWidth: 120,
    alignItems: 'center'
  },
  retakeButton: {
    backgroundColor: '#666'
  },
  approveButton: {
    backgroundColor: '#4caf50'
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16
  },
  disabledButton: {
    opacity: 0.5
  }
})

export default CameraScreen