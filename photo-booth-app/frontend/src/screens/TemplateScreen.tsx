import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Dimensions } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { TEMPLATES, FILTERS, TEMPLATE_CATEGORIES, getFilterStyle, getTemplateStyle } from '../config/templates'

const { width, height } = Dimensions.get('window')

// E4.1 — Template selection — E4.10 Apply template + basic filters
export default function TemplateScreen({ navigation, route }: any) {
  const [photo, setPhoto] = useState<string | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [selectedFilter, setSelectedFilter] = useState<string>('none')
  const [selectedCategory, setSelectedCategory] = useState<string>('basic')

  useEffect(() => {
    ;(async () => {
      try {
        const lastPhoto = await AsyncStorage.getItem('lastPhoto')
        if (lastPhoto) setPhoto(lastPhoto)
      } catch (e) {
        console.warn('failed to read lastPhoto', e)
      }
    })()
  }, [])

  const filteredTemplates = TEMPLATES.filter(t => t.category === selectedCategory)

  const renderPhotoPreview = () => {
    if (!photo) {
      return (
        <View style={styles.noPhotoContainer}>
          <Text style={styles.noPhotoEmoji}>📷</Text>
          <Text style={styles.noPhotoText}>No photo captured</Text>
          <Text style={styles.noPhotoSubtext}>Take a photo to see templates</Text>
        </View>
      )
    }

    return (
      <View style={styles.photoContainer}>
        <View style={[styles.photoFrame, getTemplateStyle(selectedTemplate)]}>
          <Image 
            source={{ uri: photo }} 
            style={[styles.photo, getFilterStyle(selectedFilter)]}
            resizeMode="cover"
          />
          {selectedTemplate && selectedTemplate !== 'none' && (
            <View style={styles.templateOverlay}>
              <Text style={styles.templateWatermark}>
                {TEMPLATES.find(t => t.id === selectedTemplate)?.emoji}
              </Text>
            </View>
          )}
        </View>
        
        {/* Filter and template info */}
        <View style={styles.selectionInfo}>
          {selectedFilter !== 'none' && (
            <Text style={styles.infoText}>
              Filter: {FILTERS.find(f => f.id === selectedFilter)?.name}
            </Text>
          )}
          {selectedTemplate && selectedTemplate !== 'none' && (
            <Text style={styles.infoText}>
              Template: {TEMPLATES.find(t => t.id === selectedTemplate)?.name}
            </Text>
          )}
        </View>
      </View>
    )
  }

  const handleContinue = () => {
    // Save template and filter choices for later use
    AsyncStorage.multiSet([
      ['selectedTemplate', selectedTemplate || ''],
      ['selectedFilter', selectedFilter]
    ])
    
    // Get layout info from route params or use default
    const layoutInfo = route?.params?.layoutInfo || {
      id: 'strip3',
      name: '3-Photo Strip',
      shots: 3,
      price: 5.0,
      orientation: 'portrait'
    }

    // Simulate photos for the selected layout
    const mockPhotos = Array.from({ length: layoutInfo.shots }, (_, index) => ({
      id: index + 1,
      uri: `https://picsum.photos/300/400?random=${index + Math.floor(Math.random() * 1000)}`,
      processed: true,
      template: selectedTemplate,
      filter: selectedFilter
    }))

    navigation.navigate('ProductSelection', {
      layoutInfo,
      photos: mockPhotos,
      selectedTemplate,
      selectedFilter
    })
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Customize Your Photo</Text>
        <Text style={styles.headerSubtitle}>Choose templates and filters</Text>
      </View>

      {renderPhotoPreview()}

      <ScrollView style={styles.optionsContainer} showsVerticalScrollIndicator={false}>
        {/* Filters Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎨 Filters</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {FILTERS.map((filter) => (
              <TouchableOpacity
                key={filter.id}
                style={[
                  styles.optionCard,
                  styles.filterCard,
                  selectedFilter === filter.id && styles.selectedOption
                ]}
                onPress={() => setSelectedFilter(filter.id)}
              >
                <Text style={styles.optionEmoji}>{filter.emoji}</Text>
                <Text style={[styles.optionName, selectedFilter === filter.id && styles.selectedText]}>
                  {filter.name}
                </Text>
                <Text style={styles.optionDescription}>{filter.description}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Template Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🖼️ Template Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {TEMPLATE_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryCard,
                  selectedCategory === category.id && styles.selectedCategory
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text style={styles.categoryEmoji}>{category.emoji}</Text>
                <Text style={[styles.categoryName, selectedCategory === category.id && styles.selectedText]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Templates Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {TEMPLATE_CATEGORIES.find(c => c.id === selectedCategory)?.emoji} Templates
          </Text>
          <View style={styles.templatesGrid}>
            {filteredTemplates.map((template) => (
              <TouchableOpacity
                key={template.id}
                style={[
                  styles.optionCard,
                  styles.templateCard,
                  selectedTemplate === template.id && styles.selectedOption
                ]}
                onPress={() => setSelectedTemplate(template.id)}
              >
                <Text style={styles.optionEmoji}>{template.emoji}</Text>
                <Text style={[styles.optionName, selectedTemplate === template.id && styles.selectedText]}>
                  {template.name}
                </Text>
                <Text style={styles.optionDescription}>{template.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueText}>Continue →</Text>
        </TouchableOpacity>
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
    paddingBottom: 20,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333'
  },
  headerTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center'
  },
  headerSubtitle: {
    color: '#aaa',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 8
  },
  photoContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#111'
  },
  noPhotoContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    margin: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#333',
    borderStyle: 'dashed'
  },
  noPhotoEmoji: {
    fontSize: 40,
    marginBottom: 10
  },
  noPhotoText: {
    color: '#666',
    fontSize: 16
  },
  noPhotoSubtext: {
    color: '#444',
    fontSize: 14,
    marginTop: 5
  },
  photoFrame: {
    padding: 10,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5
  },
  photo: {
    width: width * 0.8,
    height: 240,
    borderRadius: 8
  },
  templateOverlay: {
    position: 'absolute',
    top: 15,
    right: 15,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 5
  },
  templateWatermark: {
    fontSize: 20
  },
  optionsContainer: {
    flex: 1,
    paddingHorizontal: 20
  },
  section: {
    marginVertical: 20
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15
  },
  horizontalScroll: {
    marginBottom: 10
  },
  templatesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10
  },
  optionCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#333'
  },
  filterCard: {
    minWidth: 100,
    marginRight: 10
  },
  templateCard: {
    width: '48%',
    marginBottom: 10
  },
  selectedOption: {
    borderColor: '#e91e63',
    backgroundColor: 'rgba(233, 30, 99, 0.1)'
  },
  optionEmoji: {
    fontSize: 30,
    marginBottom: 8
  },
  optionName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4
  },
  optionDescription: {
    color: '#aaa',
    fontSize: 12,
    textAlign: 'center'
  },
  selectedText: {
    color: '#e91e63'
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#333'
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#333',
    borderRadius: 20
  },
  backText: {
    color: '#fff',
    fontSize: 16
  },
  continueButton: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    backgroundColor: '#e91e63',
    borderRadius: 20
  },
  continueText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  // Template styles for different frames
  template_polaroid: {
    backgroundColor: '#fff',
    padding: 20,
    paddingBottom: 40,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8
  },
  template_wedding: {
    backgroundColor: '#f8f6f0',
    padding: 15,
    borderWidth: 3,
    borderColor: '#d4af37'
  },
  template_party: {
    backgroundColor: '#ff6b9d',
    padding: 12,
    borderWidth: 4,
    borderColor: '#ffd93d'
  },
  template_vintage: {
    backgroundColor: '#8b4513',
    padding: 18,
    borderWidth: 2,
    borderColor: '#654321'
  },
  selectionInfo: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 10
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    marginBottom: 5
  },
  categoryCard: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 10,
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#ddd'
  },
  selectedCategory: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF'
  },
  categoryEmoji: {
    fontSize: 24,
    marginBottom: 5
  },
  categoryName: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center'
  }
})
