import React, { useState } from 'react'
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { useConfig } from '../hooks/useConfig'

// E5.2 — Digital channels — E5.12 Auto-included with print
export default function DeliverySelectionScreen({ navigation, route }: any) {
  const { config } = useConfig()
  const { photos, layoutInfo, printSelected = false, cart = {} } = route.params || {}
  
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [selectedMethods, setSelectedMethods] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  // Get available delivery channels from config
  const availableChannels = config?.delivery?.channels || ['email', 'sms', 'qr']
  const autoSendOnPrint = config?.delivery?.autoSendOnPrint || true

  console.log('[DeliverySelectionScreen] Config:', { 
    availableChannels, 
    autoSendOnPrint, 
    printSelected,
    photosCount: photos?.length,
    cart: cart
  })

  const toggleMethod = (method: string) => {
    setSelectedMethods(prev => 
      prev.includes(method) 
        ? prev.filter(m => m !== method)
        : [...prev, method]
    )
  }

  const validateInputs = () => {
    if (selectedMethods.includes('email') && !email.trim()) {
      Alert.alert('Email Required', 'Please enter your email address to receive photos via email.')
      return false
    }
    if (selectedMethods.includes('sms') && !phone.trim()) {
      Alert.alert('Phone Required', 'Please enter your phone number to receive photos via SMS.')
      return false
    }
    if (selectedMethods.length === 0) {
      Alert.alert('Selection Required', 'Please select at least one delivery method to continue.')
      return false
    }
    
    // Basic email validation
    if (selectedMethods.includes('email') && email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email.trim())) {
        Alert.alert('Invalid Email', 'Please enter a valid email address.')
        return false
      }
    }
    
    // Basic phone validation
    if (selectedMethods.includes('sms') && phone.trim()) {
      const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/
      if (!phoneRegex.test(phone.trim().replace(/\s/g, ''))) {
        Alert.alert('Invalid Phone', 'Please enter a valid phone number.')
        return false
      }
    }
    
    return true
  }

  const handleSubmit = async () => {
    if (!validateInputs()) return

    setLoading(true)
    
    try {
      // For now, just collect the delivery information and continue to checkout
      // In a real implementation, you might want to store this temporarily
      const deliveryData = {
        photos: photos,
        methods: selectedMethods,
        email: selectedMethods.includes('email') ? email : null,
        phone: selectedMethods.includes('sms') ? phone : null,
        layoutInfo
      }

      console.log('[DeliverySelectionScreen] Delivery configuration:', deliveryData)

      // Navigate to checkout with delivery information AND cart
      navigation.navigate('Checkout', {
        cart: cart, // ← Add the cart data
        photos: photos,
        layoutInfo: layoutInfo,
        printSelected: printSelected,
        deliveryData: deliveryData
      })

    } catch (error) {
      console.error('[DeliverySelectionScreen] Delivery error:', error)
      Alert.alert('Error', 'Failed to configure delivery. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const renderMethodOption = (method: string, icon: string, title: string, description: string) => {
    if (!availableChannels.includes(method)) return null
    
    const isSelected = selectedMethods.includes(method)
    
    return (
      <TouchableOpacity
        key={method}
        style={[styles.methodCard, isSelected && styles.selectedMethod]}
        onPress={() => toggleMethod(method)}
      >
        <View style={styles.methodHeader}>
          <Text style={styles.methodIcon}>{icon}</Text>
          <View style={styles.methodInfo}>
            <Text style={styles.methodTitle}>{title}</Text>
            <Text style={styles.methodDescription}>{description}</Text>
          </View>
          <View style={[styles.checkbox, isSelected && styles.checkedBox]}>
            {isSelected && <Text style={styles.checkmark}>✓</Text>}
          </View>
        </View>
        
        {/* Input fields for email and SMS */}
        {isSelected && method === 'email' && (
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Email Address *</Text>
            <TextInput
              style={[styles.input, !email && selectedMethods.includes('email') ? styles.errorInput : null]}
              placeholder="Enter your email address"
              placeholderTextColor="#888"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
            />
          </View>
        )}
        
        {isSelected && method === 'sms' && (
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Phone Number *</Text>
            <TextInput
              style={[styles.input, !phone && selectedMethods.includes('sms') ? styles.errorInput : null]}
              placeholder="Enter your phone number"
              placeholderTextColor="#888"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoCorrect={false}
              returnKeyType="done"
            />
          </View>
        )}
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>How would you like to receive your photos?</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {printSelected && autoSendOnPrint && (
          <View style={styles.autoIncludeNotice}>
            <Text style={styles.noticeIcon}>🎁</Text>
            <Text style={styles.noticeText}>
              Digital copies are included FREE with your print order!
            </Text>
          </View>
        )}

        <View style={styles.methodsSection}>
          {renderMethodOption(
            'email',
            '📧',
            'Email',
            'Get high-quality digital copies sent to your inbox'
          )}
          
          {renderMethodOption(
            'sms',
            '📱',
            'Text Message',
            'Receive a link to download your photos via SMS'
          )}
          
          {renderMethodOption(
            'qr',
            '📱',
            'QR Code',
            'Scan a QR code to download instantly'
          )}
          
          {availableChannels.includes('airdrop') && renderMethodOption(
            'airdrop',
            '📲',
            'AirDrop',
            'Share directly to your Apple device'
          )}
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>📋 What you'll receive:</Text>
          <Text style={styles.infoItem}>• High-resolution digital photos</Text>
          <Text style={styles.infoItem}>• {layoutInfo?.name || 'Selected layout'} format</Text>
          <Text style={styles.infoItem}>• {photos?.length || 0} photos total</Text>
          <Text style={styles.infoItem}>• Ready to share on social media</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.submitButton, loading && styles.disabledButton]} 
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitText}>
            {loading ? 'Sending...' : 'Send My Photos'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  backText: {
    color: '#fff',
    fontSize: 18,
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  autoIncludeNotice: {
    backgroundColor: '#1a4a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  noticeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  noticeText: {
    flex: 1,
    color: '#4ade80',
    fontSize: 16,
    fontWeight: '600',
  },
  methodsSection: {
    marginBottom: 32,
  },
  methodCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#333',
  },
  selectedMethod: {
    borderColor: '#4ade80',
    backgroundColor: '#0f2415',
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  methodIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  methodInfo: {
    flex: 1,
  },
  methodTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  methodDescription: {
    color: '#888',
    fontSize: 14,
    lineHeight: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#666',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedBox: {
    backgroundColor: '#4ade80',
    borderColor: '#4ade80',
  },
  checkmark: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  inputContainer: {
    marginTop: 12,
  },
  inputLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  errorInput: {
    borderColor: '#ef4444',
  },
  infoSection: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  infoTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  infoItem: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 6,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 20,
  },
  submitButton: {
    backgroundColor: '#4ade80',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  submitText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  },
})