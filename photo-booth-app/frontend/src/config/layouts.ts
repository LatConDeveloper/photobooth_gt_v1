// Layout configuration system for PhotoBooth Admin
// Following E2.1 layout selection requirements

export interface Layout {
  id: string;
  name: string;
  description: string;
  shots: number;
  price: number;
  category: string;
  orientation: 'portrait' | 'landscape';
  enabled: boolean;
  preview: string; // emoji or icon
  dimensions: {
    width: number;
    height: number;
  };
  spacing: {
    horizontal: number;
    vertical: number;
  };
  border: {
    enabled: boolean;
    width: number;
    color: string;
  };
  watermark: {
    enabled: boolean;
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
    opacity: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface LayoutCategory {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
}

export const LAYOUT_CATEGORIES: LayoutCategory[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional photo strips',
    emoji: '📸',
    color: '#4A90E2'
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Contemporary layouts',
    emoji: '🎨',
    color: '#7ED321'
  },
  {
    id: 'event',
    name: 'Event',
    description: 'Special occasions',
    emoji: '🎉',
    color: '#F5A623'
  },
  {
    id: 'custom',
    name: 'Custom',
    description: 'User created layouts',
    emoji: '⚡',
    color: '#E91E63'
  }
];

export const DEFAULT_LAYOUTS: Layout[] = [
  {
    id: 'strip3',
    name: '3-Photo Strip',
    description: 'Classic vertical photo strip with 3 photos',
    shots: 3,
    price: 5.0,
    category: 'classic',
    orientation: 'portrait',
    enabled: true,
    preview: '📏',
    dimensions: { width: 300, height: 900 },
    spacing: { horizontal: 10, vertical: 15 },
    border: { enabled: true, width: 2, color: '#ffffff' },
    watermark: { enabled: false, position: 'bottom-right', opacity: 0.7 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'strip4',
    name: '4-Photo Strip',
    description: 'Extended photo strip with 4 photos',
    shots: 4,
    price: 6.0,
    category: 'classic',
    orientation: 'portrait',
    enabled: true,
    preview: '📐',
    dimensions: { width: 300, height: 1200 },
    spacing: { horizontal: 10, vertical: 15 },
    border: { enabled: true, width: 2, color: '#ffffff' },
    watermark: { enabled: false, position: 'bottom-right', opacity: 0.7 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'grid2x2',
    name: '2x2 Grid',
    description: 'Square grid layout with 4 photos',
    shots: 4,
    price: 7.0,
    category: 'modern',
    orientation: 'landscape',
    enabled: true,
    preview: '⬜',
    dimensions: { width: 800, height: 600 },
    spacing: { horizontal: 20, vertical: 20 },
    border: { enabled: true, width: 3, color: '#000000' },
    watermark: { enabled: false, position: 'bottom-right', opacity: 0.7 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'single_large',
    name: 'Single Large',
    description: 'One large photo with border',
    shots: 1,
    price: 3.0,
    category: 'modern',
    orientation: 'portrait',
    enabled: true,
    preview: '🖼️',
    dimensions: { width: 600, height: 800 },
    spacing: { horizontal: 30, vertical: 30 },
    border: { enabled: true, width: 10, color: '#333333' },
    watermark: { enabled: true, position: 'bottom-right', opacity: 0.5 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'event_collage',
    name: 'Event Collage',
    description: 'Special event layout with 6 photos',
    shots: 6,
    price: 10.0,
    category: 'event',
    orientation: 'landscape',
    enabled: false,
    preview: '🎊',
    dimensions: { width: 1000, height: 700 },
    spacing: { horizontal: 15, vertical: 15 },
    border: { enabled: true, width: 5, color: '#FFD700' },
    watermark: { enabled: true, position: 'center', opacity: 0.3 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const WATERMARK_POSITIONS = [
  { id: 'top-left', name: 'Top Left' },
  { id: 'top-right', name: 'Top Right' },
  { id: 'bottom-left', name: 'Bottom Left' },
  { id: 'bottom-right', name: 'Bottom Right' },
  { id: 'center', name: 'Center' }
];

export const BORDER_COLORS = [
  { id: '#ffffff', name: 'White', color: '#ffffff' },
  { id: '#000000', name: 'Black', color: '#000000' },
  { id: '#FFD700', name: 'Gold', color: '#FFD700' },
  { id: '#E91E63', name: 'Pink', color: '#E91E63' },
  { id: '#2196F3', name: 'Blue', color: '#2196F3' },
  { id: '#4CAF50', name: 'Green', color: '#4CAF50' }
];

// Utility functions
export const getLayoutsByCategory = (layouts: Layout[], categoryId: string): Layout[] => {
  return layouts.filter(layout => layout.category === categoryId);
};

export const getEnabledLayouts = (layouts: Layout[]): Layout[] => {
  return layouts.filter(layout => layout.enabled);
};

export const calculateLayoutPrice = (basePrice: number, shots: number): number => {
  // Price calculation logic - more shots = better value per shot
  const pricePerShot = basePrice / shots;
  return Math.round((basePrice + (shots - 1) * pricePerShot * 0.8) * 100) / 100;
};

export const validateLayout = (layout: Partial<Layout>): string[] => {
  const errors: string[] = [];
  
  if (!layout.name?.trim()) errors.push('Layout name is required');
  if (!layout.shots || layout.shots < 1 || layout.shots > 10) errors.push('Shots must be between 1 and 10');
  if (!layout.price || layout.price < 0) errors.push('Price must be greater than 0');
  if (!layout.category) errors.push('Category is required');
  if (!layout.dimensions?.width || !layout.dimensions?.height) errors.push('Dimensions are required');
  
  return errors;
};

export const createDefaultLayout = (category: string = 'custom'): Partial<Layout> => {
  return {
    name: '',
    description: '',
    shots: 3,
    price: 5.0,
    category,
    orientation: 'portrait',
    enabled: true,
    preview: '📸',
    dimensions: { width: 300, height: 900 },
    spacing: { horizontal: 10, vertical: 15 },
    border: { enabled: true, width: 2, color: '#ffffff' },
    watermark: { enabled: false, position: 'bottom-right', opacity: 0.7 }
  };
};