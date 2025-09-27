import React, { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native'
import PrimaryButton from '../components/PrimaryButton'
import { PaymentRequest, usePayment } from '../hooks/usePayment'

const { width, height } = Dimensions.get('window')

// E6.2 — Show price before paying
export default function CheckoutScreen({ navigation, route }: any) {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null)
  
  const { 
    isProcessing, 
    lastResult, 
    processPayment, 
    validatePaymentRequest,
    showPaymentError,
    clearLastResult 
  } = usePayment()

  // Get data from route params
  const { cart = {}, photos = [], layoutInfo = {}, deliveryData = {} } = route?.params || {}

  // Debug logging
  console.log('[CheckoutScreen] Route params:', route?.params)
  console.log('[CheckoutScreen] Cart:', cart)
  console.log('[CheckoutScreen] Photos:', photos?.length)
  console.log('[CheckoutScreen] LayoutInfo:', layoutInfo)

  const paymentMethods = [
    {
      id: 'card',
      name: 'Credit/Debit Card',
      icon: '💳',
      provider: 'Stripe',
      description: 'Visa, Mastercard, American Express',
      enabled: true,
      processingTime: 'Instant'
    },
    {
      id: 'square',
      name: 'Square Terminal',
      icon: '📱',
      provider: 'Square',
      description: 'Tap, chip, or swipe',
      enabled: true,
      processingTime: 'Instant'
    },
    {
      id: 'apple_pay',
      name: 'Apple Pay',
      icon: '🍎',
      provider: 'Apple',
      description: 'Touch ID or Face ID',
      enabled: true,
      processingTime: 'Instant'
    },
    {
      id: 'google_pay',
      name: 'Google Pay',
      icon: '🔍',
      provider: 'Google',
      description: 'Quick and secure',
      enabled: true,
      processingTime: 'Instant'
    },
    {
      id: 'venmo',
      name: 'Venmo',
      icon: '💙',
      provider: 'PayPal',
      description: 'Pay with friends',
      enabled: false,
      processingTime: '1-2 minutes'
    }
  ]

  const products = [
    { 
      id: 'digital', 
      name: 'Digital Copy', 
      price: 0, 
      icon: '📱',
      description: 'High-resolution digital photos'
    },
    { 
      id: 'print', 
      name: 'Physical Print', 
      price: 5, 
      icon: '🖨️',
      description: 'Premium quality photo prints'
    }
  ]

  // Calculate order details in real-time instead of using multiple useEffects
  const calculateOrderDetails = () => {
    console.log('[CheckoutScreen] Calculating order details with cart:', cart)
    
    const items = Object.entries(cart).filter(([_, quantity]) => (quantity as number) > 0).map(([productId, quantity]) => {
      const product = products.find(p => p.id === productId)
      console.log(`[CheckoutScreen] Processing product ${productId}:`, { product, quantity })
      return {
        ...product,
        quantity: quantity as number,
        total: (product?.price || 0) * (quantity as number)
      }
    })

    console.log('[CheckoutScreen] Filtered items:', items)

    const subtotal = items.reduce((sum, item) => sum + item.total, 0)
    const tax = subtotal * 0.08 // 8% tax
    const processingFee = subtotal > 0 ? (selectedPaymentMethod === 'card' ? 0.30 : 0) : 0
    const total = subtotal + tax + processingFee

    const orderDetails = {
      items,
      subtotal,
      tax,
      processingFee,
      total,
      photoCount: photos.length,
      layoutName: layoutInfo.name || 'Standard Layout'
    }
    
    console.log('[CheckoutScreen] Final order details:', orderDetails)
    return orderDetails
  }

  // Use calculated order details
  const orderDetails = calculateOrderDetails()

  const handlePayment = async () => {
    if (!selectedPaymentMethod) {
      Alert.alert('Payment Method Required', 'Please select a payment method to continue.')
      return
    }

    if (!orderDetails || orderDetails.total <= 0) {
      // Free items, skip payment
      navigation.navigate('Success', { 
        orderDetails, 
        photos, 
        paymentMethod: 'free',
        transactionId: 'FREE_' + Date.now()
      })
      return
    }

    // Clear any previous results
    clearLastResult()

    // Create payment request
    const paymentRequest: PaymentRequest = {
      amount: orderDetails.total,
      currency: 'USD',
      description: `PhotoBooth - ${orderDetails.photoCount} photos (${orderDetails.layoutName})`,
      metadata: {
        layoutId: layoutInfo.id,
        photoCount: photos.length,
        items: orderDetails.items.map((item: any) => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        }))
      }
    }

    // Validate payment request
    const validationErrors = validatePaymentRequest(paymentRequest)
    if (validationErrors.length > 0) {
      Alert.alert('Payment Error', validationErrors.join('\n'))
      return
    }

    try {
      // Process payment using the selected method
      const result = await processPayment(selectedPaymentMethod, paymentRequest)

      if (result.success) {
        // Navigate to success screen
        navigation.navigate('Success', {
          orderDetails,
          photos,
          paymentMethod: selectedPaymentMethod,
          transactionId: result.transactionId,
          paymentResult: result
        })
      } else {
        // Show error message
        showPaymentError(result.error || 'Payment failed. Please try again.')
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred'
      showPaymentError(errorMessage)
    }
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Checkout</Text>
        <Text style={styles.headerSubtitle}>Review and pay for your photos</Text>
      </View>

      {/* Order Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Order Summary</Text>
        
        {/* Photos Preview */}
        <View style={styles.photosPreview}>
          <View style={styles.photosHeader}>
            <Text style={styles.photosTitle}>{orderDetails.photoCount} Photos - {orderDetails.layoutName}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {photos.slice(0, 3).map((photo: any, index: number) => (
              <Image key={index} source={{ uri: photo.uri }} style={styles.photoThumbnail} />
            ))}
            {photos.length > 3 && (
              <View style={[styles.photoThumbnail, styles.morePhotos]}>
                <Text style={styles.morePhotosText}>+{photos.length - 3}</Text>
              </View>
            )}
          </ScrollView>
        </View>

        {/* Items List */}
        <View style={styles.itemsList}>
          {orderDetails.items.map((item: any, index: number) => (
            <View key={index} style={styles.orderItem}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemIcon}>{item.icon}</Text>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemDescription}>{item.description}</Text>
                </View>
              </View>
              <View style={styles.itemPricing}>
                <Text style={styles.itemQuantity}>x{item.quantity}</Text>
                <Text style={styles.itemPrice}>${item.total.toFixed(2)}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Price Breakdown */}
        <View style={styles.priceBreakdown}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceValue}>${orderDetails.subtotal.toFixed(2)}</Text>
          </View>
          
          {orderDetails.tax > 0 && (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Tax (8%)</Text>
              <Text style={styles.priceValue}>${orderDetails.tax.toFixed(2)}</Text>
            </View>
          )}
          
          {orderDetails.processingFee > 0 && (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Processing Fee</Text>
              <Text style={styles.priceValue}>${orderDetails.processingFee.toFixed(2)}</Text>
            </View>
          )}
          
          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              {orderDetails.total === 0 ? 'FREE' : `$${orderDetails.total.toFixed(2)}`}
            </Text>
          </View>
        </View>
      </View>

      {/* Payment Methods */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💳 Payment Method</Text>
        
        {paymentMethods.map((method) => (
          <TouchableOpacity
            key={method.id}
            style={[
              styles.paymentMethod,
              selectedPaymentMethod === method.id && styles.selectedPaymentMethod,
              !method.enabled && styles.disabledPaymentMethod
            ]}
            onPress={() => method.enabled && setSelectedPaymentMethod(method.id)}
            disabled={!method.enabled}
          >
            <View style={styles.paymentMethodContent}>
              <View style={styles.paymentMethodLeft}>
                <Text style={styles.paymentMethodIcon}>{method.icon}</Text>
                <View style={styles.paymentMethodInfo}>
                  <Text style={[
                    styles.paymentMethodName,
                    !method.enabled && styles.disabledText
                  ]}>
                    {method.name}
                  </Text>
                  <Text style={[
                    styles.paymentMethodDescription,
                    !method.enabled && styles.disabledText
                  ]}>
                    {method.description}
                  </Text>
                </View>
              </View>
              
              <View style={styles.paymentMethodRight}>
                <Text style={[
                  styles.paymentMethodProvider,
                  !method.enabled && styles.disabledText
                ]}>
                  {method.provider}
                </Text>
                <Text style={[
                  styles.paymentMethodTime,
                  !method.enabled && styles.disabledText
                ]}>
                  {method.processingTime}
                </Text>
                {!method.enabled && (
                  <Text style={styles.comingSoon}>Coming Soon</Text>
                )}
              </View>
            </View>
            
            {selectedPaymentMethod === method.id && (
              <View style={styles.selectedIndicator}>
                <Text style={styles.selectedText}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Security Notice */}
      <View style={styles.securityNotice}>
        <Text style={styles.securityIcon}>🔒</Text>
        <Text style={styles.securityText}>
          Your payment is secured with industry-standard encryption
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <PrimaryButton
          title={
            isProcessing 
              ? 'Processing...' 
              : orderDetails.total === 0 
                ? 'Complete Order (Free)' 
                : `Pay $${orderDetails.total.toFixed(2)}`
          }
          onPress={handlePayment}
          style={[
            styles.payButton,
            (!selectedPaymentMethod || isProcessing) && styles.payButtonDisabled
          ]}
          disabled={!selectedPaymentMethod || isProcessing}
        />
        
        {isProcessing && (
          <View style={styles.processingIndicator}>
            <ActivityIndicator size="small" color="#E91E63" />
            <Text style={styles.processingText}>
              Processing your {paymentMethods.find(m => m.id === selectedPaymentMethod)?.name} payment...
            </Text>
          </View>
        )}
        
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          disabled={isProcessing}
        >
          <Text style={[styles.backButtonText, isProcessing && styles.disabledText]}>
            ← Back to Products
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#0b0b0b' 
  },
  
  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0b0b0b'
  },
  loadingText: {
    color: '#aaa',
    fontSize: 16,
    marginTop: 15
  },

  // Header
  header: { 
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333'
  },
  headerTitle: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '700',
    textAlign: 'center'
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#aaa',
    textAlign: 'center',
    marginTop: 5
  },

  // Sections
  section: {
    margin: 20,
    marginBottom: 10
  },
  sectionTitle: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 20
  },

  // Photos Preview
  photosPreview: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333'
  },
  photosHeader: {
    marginBottom: 15
  },
  photosTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  photoThumbnail: {
    width: 60,
    height: 75,
    borderRadius: 8,
    marginRight: 10,
    backgroundColor: '#333'
  },
  morePhotos: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#333'
  },
  morePhotosText: {
    color: '#aaa',
    fontSize: 14,
    fontWeight: 'bold'
  },

  // Items List
  itemsList: {
    marginBottom: 20
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#333'
  },
  itemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  itemIcon: {
    fontSize: 24,
    marginRight: 12
  },
  itemDetails: {
    flex: 1
  },
  itemName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2
  },
  itemDescription: {
    color: '#aaa',
    fontSize: 12,
    lineHeight: 16
  },
  itemPricing: {
    alignItems: 'flex-end'
  },
  itemQuantity: {
    color: '#aaa',
    fontSize: 12,
    marginBottom: 2
  },
  itemPrice: {
    color: '#E91E63',
    fontSize: 16,
    fontWeight: 'bold'
  },

  // Price Breakdown
  priceBreakdown: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#333'
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  priceLabel: {
    color: '#aaa',
    fontSize: 14
  },
  priceValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500'
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#333',
    paddingTop: 15,
    marginBottom: 0,
    marginTop: 10
  },
  totalLabel: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  totalValue: {
    color: '#4CAF50',
    fontSize: 20,
    fontWeight: 'bold'
  },

  // Payment Methods
  paymentMethod: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#333',
    position: 'relative'
  },
  selectedPaymentMethod: {
    borderColor: '#E91E63',
    backgroundColor: 'rgba(233, 30, 99, 0.05)'
  },
  disabledPaymentMethod: {
    opacity: 0.5,
    backgroundColor: '#111'
  },
  paymentMethodContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  paymentMethodIcon: {
    fontSize: 28,
    marginRight: 15
  },
  paymentMethodInfo: {
    flex: 1
  },
  paymentMethodName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4
  },
  paymentMethodDescription: {
    color: '#aaa',
    fontSize: 13,
    lineHeight: 18
  },
  paymentMethodRight: {
    alignItems: 'flex-end'
  },
  paymentMethodProvider: {
    color: '#E91E63',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2
  },
  paymentMethodTime: {
    color: '#4CAF50',
    fontSize: 11
  },
  comingSoon: {
    color: '#FF9800',
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 2
  },
  selectedIndicator: {
    position: 'absolute',
    top: 15,
    right: 15,
    backgroundColor: '#E91E63',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center'
  },
  selectedText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold'
  },
  disabledText: {
    color: '#666'
  },

  // Security Notice
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)'
  },
  securityIcon: {
    fontSize: 16,
    marginRight: 8
  },
  securityText: {
    color: '#4CAF50',
    fontSize: 12,
    textAlign: 'center',
    flex: 1
  },

  // Action Buttons
  actionButtons: {
    paddingHorizontal: 20,
    paddingBottom: 30
  },
  payButton: {
    marginBottom: 15
  },
  payButtonDisabled: {
    opacity: 0.5
  },
  processingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    padding: 15,
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333'
  },
  processingText: {
    color: '#E91E63',
    fontSize: 14,
    marginLeft: 10,
    fontWeight: '500'
  },
  backButton: {
    alignItems: 'center',
    paddingVertical: 12
  },
  backButtonText: {
    color: '#aaa',
    fontSize: 16
  },

  // Legacy styles (keeping for compatibility)
  summary: { 
    padding: 16, 
    backgroundColor: '#111', 
    borderRadius: 10, 
    alignItems: 'center' 
  }
})
