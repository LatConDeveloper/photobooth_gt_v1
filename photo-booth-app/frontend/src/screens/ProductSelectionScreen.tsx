import React, { useState } from 'react'
import {
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native'
import Card from '../components/Card'
import PrimaryButton from '../components/PrimaryButton'

const { width, height } = Dimensions.get('window')

// E5.1 — Choose digital or print
export default function ProductSelectionScreen({ navigation, route }: any) {
  const [cart, setCart] = useState<{[key: string]: number}>({})
  
  // Mock photos data - in real app, this would come from route params or context
  const photos = [
    { id: 1, uri: 'https://picsum.photos/300/400?random=1', processed: true },
    { id: 2, uri: 'https://picsum.photos/300/400?random=2', processed: true },
    { id: 3, uri: 'https://picsum.photos/300/400?random=3', processed: true }
  ]
  
  const layoutInfo = route?.params?.layoutInfo || {
    name: '3-Photo Strip',
    shots: 3,
    orientation: 'portrait'
  }

  const products = [
    { 
      id: 'digital', 
      name: 'Digital Copy', 
      price: 0, 
      description: 'High-resolution digital photos',
      features: ['Instant download', 'Share on social media', 'Print later'],
      icon: '📱'
    },
    { 
      id: 'print', 
      name: 'Physical Print', 
      price: 5, 
      description: 'Premium quality photo prints',
      features: ['High-quality paper', 'Instant printing', 'Take home today'],
      icon: '🖨️'
    }
  ]

  const addToCart = (productId: string) => {
    setCart(prev => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1
    }))
  }

  const removeFromCart = (productId: string) => {
    setCart(prev => ({
      ...prev,
      [productId]: Math.max(0, (prev[productId] || 0) - 1)
    }))
  }

  const getCartTotal = () => {
    return Object.entries(cart).reduce((total, [productId, quantity]) => {
      const product = products.find(p => p.id === productId)
      return total + (product?.price || 0) * quantity
    }, 0)
  }

  const getCartItemsCount = () => {
    return Object.values(cart).reduce((total, quantity) => total + quantity, 0)
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header with Session Info */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Choose Your Products</Text>
        <Text style={styles.headerSubtitle}>
          {layoutInfo.name} • {photos.length} photos ready
        </Text>
      </View>

      {/* Photo Preview Section */}
      <View style={styles.photoSection}>
        <Text style={styles.sectionTitle}>📸 Your Photos</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.photoContainer}
        >
          {photos.map((photo, index) => (
            <View key={photo.id} style={styles.photoWrapper}>
              <Image source={{ uri: photo.uri }} style={styles.photoPreview} />
              <View style={styles.photoOverlay}>
                <Text style={styles.photoNumber}>{index + 1}</Text>
                {photo.processed && (
                  <View style={styles.processedBadge}>
                    <Text style={styles.processedText}>✓</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </ScrollView>
        <Text style={styles.photoInfo}>
          All photos have been processed and are ready for your products
        </Text>
      </View>

      {/* Products Section */}
      <View style={styles.productsSection}>
        <Text style={styles.sectionTitle}>🛍️ Available Products</Text>
        
        {products.map(product => (
          <Card key={product.id} style={styles.productCard}>
            <View style={styles.productHeader}>
              <View style={styles.productInfo}>
                <View style={styles.productTitleRow}>
                  <Text style={styles.productIcon}>{product.icon}</Text>
                  <View>
                    <Text style={styles.productName}>{product.name}</Text>
                    <Text style={styles.productDescription}>{product.description}</Text>
                  </View>
                </View>
                <Text style={styles.productPrice}>
                  {product.price === 0 ? 'FREE' : `$${product.price}`}
                </Text>
              </View>
            </View>

            <View style={styles.productFeatures}>
              {product.features.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <Text style={styles.featureBullet}>•</Text>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            <View style={styles.productActions}>
              <View style={styles.quantityControls}>
                <TouchableOpacity 
                  style={[styles.quantityButton, !(cart[product.id] > 0) && styles.quantityButtonDisabled]}
                  onPress={() => removeFromCart(product.id)}
                  disabled={!(cart[product.id] > 0)}
                >
                  <Text style={[styles.quantityButtonText, !(cart[product.id] > 0) && styles.quantityButtonTextDisabled]}>-</Text>
                </TouchableOpacity>
                
                <Text style={styles.quantityText}>
                  {cart[product.id] || 0}
                </Text>
                
                <TouchableOpacity 
                  style={styles.quantityButton}
                  onPress={() => addToCart(product.id)}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
              
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => addToCart(product.id)}
              >
                <Text style={styles.addButtonText}>Add to Cart</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ))}
      </View>

      {/* Cart Summary */}
      {getCartItemsCount() > 0 && (
        <View style={styles.cartSummary}>
          <View style={styles.cartHeader}>
            <Text style={styles.cartTitle}>🛒 Cart Summary</Text>
            <Text style={styles.cartItemsCount}>
              {getCartItemsCount()} item{getCartItemsCount() !== 1 ? 's' : ''}
            </Text>
          </View>
          
          {Object.entries(cart).filter(([_, quantity]) => quantity > 0).map(([productId, quantity]) => {
            const product = products.find(p => p.id === productId)
            if (!product) return null
            
            return (
              <View key={productId} style={styles.cartItem}>
                <Text style={styles.cartItemName}>
                  {product.icon} {product.name} x{quantity}
                </Text>
                <Text style={styles.cartItemPrice}>
                  ${(product.price * quantity).toFixed(2)}
                </Text>
              </View>
            )
          })}
          
          <View style={styles.cartTotal}>
            <Text style={styles.cartTotalLabel}>Total:</Text>
            <Text style={styles.cartTotalAmount}>${getCartTotal().toFixed(2)}</Text>
          </View>
        </View>
      )}

      {/* Checkout Button */}
      <View style={styles.checkoutSection}>
        <PrimaryButton 
          title={getCartItemsCount() > 0 ? `Proceed to Checkout ($${getCartTotal().toFixed(2)})` : 'Add Items to Cart'} 
          onPress={() => {
            // Navigate to delivery selection first, then checkout
            const selectedProducts = Object.keys(cart).filter(key => cart[key] > 0)
            const hasPrint = selectedProducts.includes('print')
            const hasDigital = selectedProducts.includes('digital')
            
            if (hasDigital || hasPrint) {
              navigation.navigate('DeliverySelection', { 
                cart, 
                photos, 
                layoutInfo,
                printSelected: hasPrint 
              })
            } else {
              navigation.navigate('Checkout', { cart, photos, layoutInfo })
            }
          }}
          style={[
            styles.checkoutButton,
            getCartItemsCount() === 0 && styles.checkoutButtonDisabled
          ]}
          disabled={getCartItemsCount() === 0}
        />
        
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back to Photos</Text>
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
  
  // Header Styles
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

  // Section Styles
  sectionTitle: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 15
  },

  // Photo Section
  photoSection: {
    padding: 20,
    marginBottom: 10
  },
  photoContainer: {
    paddingHorizontal: 0
  },
  photoWrapper: {
    position: 'relative',
    marginRight: 15
  },
  photoPreview: {
    width: 80,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#333'
  },
  photoOverlay: {
    position: 'absolute',
    top: 5,
    left: 5,
    right: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  photoNumber: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: '#fff',
    fontSize: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    fontWeight: 'bold'
  },
  processedBadge: {
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  processedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  photoInfo: {
    color: '#aaa',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 15,
    fontStyle: 'italic'
  },

  // Products Section
  productsSection: {
    paddingHorizontal: 20,
    marginBottom: 20
  },
  productCard: {
    marginBottom: 20,
    padding: 20
  },
  productHeader: {
    marginBottom: 15
  },
  productInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  productTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1
  },
  productIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2
  },
  productName: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 4
  },
  productDescription: {
    fontSize: 14,
    color: '#aaa',
    lineHeight: 20
  },
  productPrice: {
    fontSize: 18,
    color: '#E91E63',
    fontWeight: 'bold'
  },

  // Product Features
  productFeatures: {
    marginBottom: 20
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  featureBullet: {
    color: '#E91E63',
    fontSize: 16,
    marginRight: 8,
    fontWeight: 'bold'
  },
  featureText: {
    color: '#ccc',
    fontSize: 14,
    flex: 1
  },

  // Product Actions
  productActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333',
    borderRadius: 8,
    padding: 4
  },
  quantityButton: {
    backgroundColor: '#E91E63',
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center'
  },
  quantityButtonDisabled: {
    backgroundColor: '#555'
  },
  quantityButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  quantityButtonTextDisabled: {
    color: '#999'
  },
  quantityText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 15,
    minWidth: 20,
    textAlign: 'center'
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
    marginLeft: 15,
    alignItems: 'center'
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },

  // Cart Summary
  cartSummary: {
    backgroundColor: '#1a1a1a',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333'
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#333'
  },
  cartTitle: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600'
  },
  cartItemsCount: {
    fontSize: 12,
    color: '#aaa',
    backgroundColor: '#333',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  cartItemName: {
    color: '#fff',
    fontSize: 14,
    flex: 1
  },
  cartItemPrice: {
    color: '#E91E63',
    fontSize: 14,
    fontWeight: 'bold'
  },
  cartTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#333',
    marginTop: 10
  },
  cartTotalLabel: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold'
  },
  cartTotalAmount: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: 'bold'
  },

  // Checkout Section
  checkoutSection: {
    paddingHorizontal: 20,
    paddingBottom: 30
  },
  checkoutButton: {
    marginBottom: 15
  },
  checkoutButtonDisabled: {
    opacity: 0.5
  },
  backButton: {
    alignItems: 'center',
    paddingVertical: 12
  },
  backButtonText: {
    color: '#aaa',
    fontSize: 16
  }
})
