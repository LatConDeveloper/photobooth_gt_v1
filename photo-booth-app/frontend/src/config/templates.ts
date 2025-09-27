// Template configuration and utilities
export const TEMPLATES = [
  {
    id: 'none',
    name: 'No Template',
    emoji: '📷',
    description: 'Original photo without frame',
    category: 'basic'
  },
  {
    id: 'polaroid',
    name: 'Polaroid Classic',
    emoji: '📸',
    description: 'Vintage instant camera style',
    category: 'vintage'
  },
  {
    id: 'wedding',
    name: 'Wedding Elegance',
    emoji: '💒',
    description: 'Romantic border with florals',
    category: 'event'
  },
  {
    id: 'party',
    name: 'Party Fun',
    emoji: '🎉',
    description: 'Colorful celebration theme',
    category: 'event'
  },
  {
    id: 'vintage',
    name: 'Retro Frame',
    emoji: '📻',
    description: 'Classic vintage aesthetic',
    category: 'vintage'
  },
  {
    id: 'holiday',
    name: 'Holiday Spirit',
    emoji: '🎄',
    description: 'Festive holiday decorations',
    category: 'seasonal'
  },
  {
    id: 'birthday',
    name: 'Birthday Bash',
    emoji: '🎂',
    description: 'Celebration with balloons',
    category: 'event'
  },
  {
    id: 'graduation',
    name: 'Graduation Day',
    emoji: '🎓',
    description: 'Academic achievement theme',
    category: 'event'
  }
]

export const FILTERS = [
  {
    id: 'none',
    name: 'Original',
    emoji: '📷',
    description: 'No filter applied'
  },
  {
    id: 'bw',
    name: 'Black & White',
    emoji: '⚫',
    description: 'Classic monochrome'
  },
  {
    id: 'sepia',
    name: 'Sepia Tone',
    emoji: '🟫',
    description: 'Warm vintage brown'
  },
  {
    id: 'glam',
    name: 'Glamour',
    emoji: '✨',
    description: 'Enhanced with glow'
  },
  {
    id: 'cool',
    name: 'Cool Blue',
    emoji: '🔵',
    description: 'Cool temperature tint'
  },
  {
    id: 'warm',
    name: 'Warm Sunset',
    emoji: '🟠',
    description: 'Warm orange glow'
  }
]

export const TEMPLATE_CATEGORIES = [
  { id: 'basic', name: 'Basic', emoji: '📷' },
  { id: 'vintage', name: 'Vintage', emoji: '📻' },
  { id: 'event', name: 'Events', emoji: '🎉' },
  { id: 'seasonal', name: 'Seasonal', emoji: '🌟' }
]

// E4.10 - Apply template + basic filters under 300ms
export const getFilterStyle = (filterId: string) => {
  switch (filterId) {
    case 'bw':
      // For true B&W, you'd need native image processing
      return { opacity: 0.9 }
    case 'sepia':
      return { 
        opacity: 0.85,
        // Sepia effect would need native processing for true sepia
        tintColor: undefined 
      }
    case 'glam':
      return { 
        shadowColor: '#FFD700',
        shadowOpacity: 0.3,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 }
      }
    case 'cool':
      return { 
        opacity: 0.9,
        // Cool blue tint
      }
    case 'warm':
      return { 
        opacity: 0.85,
        // Warm orange tint
      }
    default:
      return {}
  }
}

export const getTemplateStyle = (templateId: string | null) => {
  const baseFrame = {
    borderRadius: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5
  }

  switch (templateId) {
    case 'polaroid':
      return {
        ...baseFrame,
        backgroundColor: '#fff',
        padding: 20,
        paddingBottom: 60, // Space for polaroid bottom
        elevation: 8,
        shadowOffset: { width: 2, height: 4 },
        shadowOpacity: 0.4,
        transform: [{ rotate: '-2deg' }]
      }
    case 'wedding':
      return {
        ...baseFrame,
        backgroundColor: '#f8f6f0',
        padding: 15,
        borderWidth: 8,
        borderColor: '#d4af37',
        borderStyle: 'solid'
      }
    case 'party':
      return {
        ...baseFrame,
        backgroundColor: '#ff6b9d',
        padding: 12,
        borderWidth: 6,
        borderColor: '#ffd93d',
        borderStyle: 'solid'
      }
    case 'vintage':
      return {
        ...baseFrame,
        backgroundColor: '#8b4513',
        padding: 18,
        borderWidth: 4,
        borderColor: '#654321',
        borderStyle: 'solid'
      }
    case 'holiday':
      return {
        ...baseFrame,
        backgroundColor: '#0f5132',
        padding: 15,
        borderWidth: 5,
        borderColor: '#dc3545',
        borderStyle: 'solid'
      }
    case 'birthday':
      return {
        ...baseFrame,
        backgroundColor: '#ffb3d9',
        padding: 15,
        borderWidth: 4,
        borderColor: '#ff1a8c',
        borderStyle: 'dashed'
      }
    case 'graduation':
      return {
        ...baseFrame,
        backgroundColor: '#1a1a2e',
        padding: 18,
        borderWidth: 6,
        borderColor: '#16213e',
        borderStyle: 'solid'
      }
    default:
      return baseFrame
  }
}