import React, { useEffect, useState } from 'react'
import { Alert, Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

// E8.10 — Admin PIN entry after hidden gesture
export default function AdminPinScreen({ navigation }: any) {
  const [pin, setPin] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [isLocked, setIsLocked] = useState(false)
  const [lockTimer, setLockTimer] = useState(0)
  const [shakeAnim] = useState(new Animated.Value(0))
  
  const ADMIN_PIN = '1234' // In production, this would be configurable
  const MAX_ATTEMPTS = 5
  const LOCKOUT_TIME = 60 // seconds

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isLocked && lockTimer > 0) {
      interval = setInterval(() => {
        setLockTimer(prev => {
          if (prev <= 1) {
            setIsLocked(false)
            setAttempts(0)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isLocked, lockTimer])

  const handlePinPress = (digit: string) => {
    if (isLocked) return
    
    if (pin.length < 4) {
      setPin(prev => prev + digit)
    }
  }

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1))
  }

  const handleClear = () => {
    setPin('')
  }

  const handleSubmit = () => {
    if (pin.length !== 4) return
    
    if (pin === ADMIN_PIN) {
      // Success - navigate to admin config
      navigation.replace('AdminConfig')
    } else {
      // Failed attempt
      const newAttempts = attempts + 1
      setAttempts(newAttempts)
      
      if (newAttempts >= MAX_ATTEMPTS) {
        setIsLocked(true)
        setLockTimer(LOCKOUT_TIME)
        Alert.alert('Access Locked', `Too many failed attempts. Try again in ${LOCKOUT_TIME} seconds.`)
      } else {
        // Shake animation for wrong PIN
        Animated.sequence([
          Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -10, duration: 100, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true })
        ]).start()
        
        Alert.alert('Incorrect PIN', `${MAX_ATTEMPTS - newAttempts} attempts remaining`)
      }
      setPin('')
    }
  }

  const renderKeypad = () => {
    const keys = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['', '0', 'del']
    ]

    return (
      <View style={styles.keypad}>
        {keys.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.keypadRow}>
            {row.map((key, keyIndex) => (
              <TouchableOpacity
                key={keyIndex}
                style={[
                  styles.keypadButton,
                  key === '' && styles.emptyKey,
                  isLocked && styles.disabledKey
                ]}
                onPress={() => {
                  if (key === 'del') handleDelete()
                  else if (key !== '') handlePinPress(key)
                }}
                disabled={isLocked || key === ''}
              >
                <Text style={styles.keypadText}>
                  {key === 'del' ? '⌫' : key}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin Access</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {isLocked ? (
          <View style={styles.lockoutContainer}>
            <Text style={styles.lockoutEmoji}>🔒</Text>
            <Text style={styles.lockoutText}>Access Locked</Text>
            <Text style={styles.lockoutTimer}>Try again in {lockTimer}s</Text>
          </View>
        ) : (
          <>
            <Text style={styles.instruction}>Enter 4-digit PIN</Text>
            
            <Animated.View style={[styles.pinContainer, { transform: [{ translateX: shakeAnim }] }]}>
              {[0, 1, 2, 3].map(index => (
                <View
                  key={index}
                  style={[
                    styles.pinDot,
                    index < pin.length && styles.pinDotFilled
                  ]}
                />
              ))}
            </Animated.View>

            {attempts > 0 && (
              <Text style={styles.attemptsText}>
                {MAX_ATTEMPTS - attempts} attempts remaining
              </Text>
            )}

            {renderKeypad()}

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.clearButton]}
                onPress={handleClear}
              >
                <Text style={styles.clearButtonText}>Clear</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.submitButton,
                  (pin.length !== 4 || isLocked) && styles.disabledButton
                ]}
                onPress={handleSubmit}
                disabled={pin.length !== 4 || isLocked}
              >
                <Text style={styles.submitButtonText}>Enter</Text>
              </TouchableOpacity>
            </View>
          </>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333'
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600'
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center'
  },
  backText: {
    color: '#fff',
    fontSize: 18
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  instruction: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 40,
    textAlign: 'center'
  },
  pinContainer: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 40
  },
  pinDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#333',
    borderWidth: 2,
    borderColor: '#555'
  },
  pinDotFilled: {
    backgroundColor: '#e91e63',
    borderColor: '#e91e63'
  },
  attemptsText: {
    color: '#ff6b6b',
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center'
  },
  keypad: {
    gap: 15,
    marginBottom: 40
  },
  keypadRow: {
    flexDirection: 'row',
    gap: 15
  },
  keypadButton: {
    width: 70,
    height: 70,
    backgroundColor: '#1a1a1a',
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333'
  },
  emptyKey: {
    backgroundColor: 'transparent',
    borderColor: 'transparent'
  },
  disabledKey: {
    opacity: 0.3
  },
  keypadText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600'
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 20
  },
  actionButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    minWidth: 120,
    alignItems: 'center'
  },
  clearButton: {
    backgroundColor: '#333'
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  submitButton: {
    backgroundColor: '#e91e63'
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  disabledButton: {
    opacity: 0.5
  },
  lockoutContainer: {
    alignItems: 'center'
  },
  lockoutEmoji: {
    fontSize: 80,
    marginBottom: 20
  },
  lockoutText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 10
  },
  lockoutTimer: {
    color: '#e91e63',
    fontSize: 18
  }
})