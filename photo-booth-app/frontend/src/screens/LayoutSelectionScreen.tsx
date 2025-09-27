import React from 'react'
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useLayouts } from '../hooks/api/useLayouts'
import { useConfig } from '../hooks/useConfig'

const { width } = Dimensions.get('window')

// E2.1 — Choose layout (grid) — E2.10 Pre-capture layout with price badges
export default function LayoutSelectionScreen({ navigation }: any) {
  const { data = [], isLoading } = useLayouts()
  const { config, loading: configLoading } = useConfig()

  // Filter layouts based on config's enabled IDs
  const enabledLayoutIds = config?.layout?.enabledIds || ['strip3', 'strip4']
  const enabledLayouts = Array.isArray(data) 
    ? data.filter(item => item && item.id && enabledLayoutIds.includes(item.id) && item.is_enabled) 
    : []

  console.log('[LayoutSelectionScreen] Available layouts:', {
    allLayouts: data?.length || 0,
    enabledIds: enabledLayoutIds,
    filteredLayouts: enabledLayouts.length,
    configLoading,
    isLoading
  })

  const renderLayoutCard = ({ item }: { item: any }) => {
    if (!item || !item.id) {
      return null
    }
    
    return (
      <Pressable 
        style={styles.layoutCard}
        onPress={() => navigation.navigate('Camera', { 
          layoutId: item.id,
          layoutInfo: {
            id: item.id,
            name: item.name,
            shots: item.shots,
            price: item.price,
            orientation: item.id === 'strip3' || item.id === 'strip4' ? 'portrait' : 'landscape'
          }
        })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.layoutPreview}>
            <Text style={styles.previewEmoji}>
              {item.id === 'strip3' ? '📏' : item.id === 'strip4' ? '📐' : '🖼️'}
            </Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.layoutName}>{item.name || 'Unknown Layout'}</Text>
            <Text style={styles.layoutShots}>{item.shots || 0} photos</Text>
            <Text style={styles.layoutDescription}>
              Perfect for {item.id === 'strip3' ? 'quick memories' : 'group shots'}
            </Text>
          </View>
        </View>
        
        <View style={styles.cardFooter}>
          <View style={styles.priceSection}>
            <Text style={styles.priceLabel}>Price</Text>
            <Text style={styles.priceText}>${item.price || 0}</Text>
          </View>
          <View style={styles.selectButton}>
            <Text style={styles.selectText}>SELECT</Text>
          </View>
        </View>
      </Pressable>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Choose Your Layout</Text>
        <Text style={styles.headerSubtitle}>Select the perfect format for your photos</Text>
      </View>
      
      {isLoading || configLoading ? (
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading layouts...</Text>
        </View>
      ) : enabledLayouts.length > 0 ? (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {enabledLayouts.map((item: any, index: number) => (
            <View key={item?.id || `layout-${index}`}>
              {renderLayoutCard({ item })}
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.loading}>
          <Text style={styles.loadingText}>
            {data.length === 0 ? 'No layouts available' : 'No layouts enabled by admin'}
          </Text>
        </View>
      )}
      
      <View style={styles.footer}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back to Start</Text>
        </Pressable>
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
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 30,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333'
  },
  headerTitle: { 
    fontSize: 28, 
    fontWeight: '700', 
    color: '#fff',
    textAlign: 'center'
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    marginTop: 8
  },
  list: {
    padding: 20,
    gap: 20
  },
  layoutCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#333',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 20
  },
  layoutPreview: {
    width: 80,
    height: 80,
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15
  },
  previewEmoji: {
    fontSize: 32
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center'
  },
  layoutName: { 
    fontSize: 20, 
    fontWeight: '600', 
    color: '#fff',
    marginBottom: 4
  },
  layoutShots: { 
    color: '#e91e63',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4
  },
  layoutDescription: {
    color: '#aaa',
    fontSize: 14
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  priceSection: {
    alignItems: 'flex-start'
  },
  priceLabel: {
    color: '#aaa',
    fontSize: 12,
    marginBottom: 2
  },
  priceText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700'
  },
  selectButton: {
    backgroundColor: '#e91e63',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#e91e63',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5
  },
  selectText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700'
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    color: '#aaa',
    fontSize: 16
  },
  footer: {
    padding: 20,
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#333'
  },
  backButton: {
    alignItems: 'center',
    padding: 15
  },
  backText: {
    color: '#aaa',
    fontSize: 16
  }
})
