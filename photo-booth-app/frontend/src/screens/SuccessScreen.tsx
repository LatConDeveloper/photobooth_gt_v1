import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native'

const { width } = Dimensions.get('window')

// E7.1 — Branded success screen
export default function SuccessScreen({ navigation, route }: any) {
  const [countdown, setCountdown] = useState(10)
  
  const { 
    orderDetails, 
    photos = [], 
    paymentMethod, 
    transactionId,
    paymentResult 
  } = route?.params || {}

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          navigation.navigate('Attract')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [navigation])

  const getPaymentMethodName = (method: string) => {
    const methods: { [key: string]: string } = {
      'free': 'Free',
      'card': 'Credit/Debit Card',
      'square': 'Square Terminal',
      'apple_pay': 'Apple Pay',
      'google_pay': 'Google Pay',
      'venmo': 'Venmo'
    }
    return methods[method] || method
  }

  const formatTransactionId = (txnId: string) => {
    if (!txnId) return 'N/A'
    // Format transaction ID for better readability
    return txnId.replace(/(.{4})/g, '$1 ').trim().toUpperCase()
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Success Icon */}
      <View style={styles.iconContainer}>
        <Text style={styles.successIcon}>✅</Text>
        <View style={styles.successPulse} />
      </View>

      {/* Success Message */}
      <View style={styles.messageContainer}>
        <Text style={styles.header}>Payment Successful!</Text>
        <Text style={styles.subtitle}>
          {orderDetails?.total === 0 
            ? 'Your digital photos are ready to download.'
            : 'Thank you for your purchase! Your photos are being processed.'
          }
        </Text>
      </View>

      {/* Transaction Details */}
      <View style={styles.detailsContainer}>
        <Text style={styles.detailsTitle}>📋 Transaction Details</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Transaction ID:</Text>
          <Text style={styles.detailValue}>{formatTransactionId(transactionId)}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Payment Method:</Text>
          <Text style={styles.detailValue}>{getPaymentMethodName(paymentMethod)}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Amount Paid:</Text>
          <Text style={styles.detailValue}>
            {orderDetails?.total === 0 ? 'FREE' : `$${orderDetails?.total?.toFixed(2) || '0.00'}`}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Photos:</Text>
          <Text style={styles.detailValue}>
            {photos.length} photo{photos.length !== 1 ? 's' : ''}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Layout:</Text>
          <Text style={styles.detailValue}>{orderDetails?.layoutName || 'Standard'}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date & Time:</Text>
          <Text style={styles.detailValue}>
            {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
          </Text>
        </View>
      </View>

      {/* Next Steps */}
      <View style={styles.nextStepsContainer}>
        <Text style={styles.nextStepsTitle}>📱 What's Next?</Text>
        
        {orderDetails?.items?.map((item: any, index: number) => (
          <View key={index} style={styles.nextStepItem}>
            <Text style={styles.nextStepIcon}>{item.icon}</Text>
            <View style={styles.nextStepContent}>
              <Text style={styles.nextStepTitle}>
                {item.name} x{item.quantity}
              </Text>
              <Text style={styles.nextStepDescription}>
                {item.id === 'digital' 
                  ? 'Check your email for download links within 5 minutes.'
                  : 'Your prints will be ready at the counter in 2-3 minutes.'
                }
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Auto Return Notice */}
      <View style={styles.autoReturnContainer}>
        <Text style={styles.autoReturnText}>
          🏠 Automatically returning to start screen in {countdown} seconds
        </Text>
        
        <TouchableOpacity 
          style={styles.returnButton}
          onPress={() => navigation.navigate('Attract')}
        >
          <Text style={styles.returnButtonText}>Return to Start Now</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Thank you for using PhotoBooth! 📸
        </Text>
        <Text style={styles.footerSubtext}>
          Have questions? Contact support with your transaction ID.
        </Text>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  contentContainer: {
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 30,
    position: 'relative',
  },
  successIcon: {
    fontSize: 64,
    textAlign: 'center',
  },
  successPulse: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4CAF50',
    opacity: 0.2,
    top: -8,
    left: -8,
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  header: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  detailsContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    width: width - 40,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  detailsTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500' as const,
  },
  detailValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600' as const,
    textAlign: 'right',
    flex: 1,
    marginLeft: 20,
  },
  nextStepsContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    width: width - 40,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  nextStepsTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  nextStepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  nextStepIcon: {
    fontSize: 24,
    marginRight: 16,
    marginTop: 4,
  },
  nextStepContent: {
    flex: 1,
  },
  nextStepTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#333',
    marginBottom: 4,
  },
  nextStepDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  autoReturnContainer: {
    alignItems: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  autoReturnText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  returnButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  returnButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600' as const,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '600' as const,
    textAlign: 'center',
    marginBottom: 8,
  },
  footerSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
})
