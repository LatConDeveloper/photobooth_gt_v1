import { useState, useEffect } from 'react';
import { Layout, DEFAULT_LAYOUTS, validateLayout } from '../config/layouts';

// Conditional import of AsyncStorage
let AsyncStorage: any = null;
try {
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (error) {
  console.warn('AsyncStorage not available, using in-memory storage');
}

const STORAGE_KEY = '@photobooth_layouts';

export const useLayoutManager = () => {
  const [layouts, setLayouts] = useState<Layout[]>(DEFAULT_LAYOUTS);
  const [selectedLayout, setSelectedLayout] = useState<Layout | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  // Load layouts from storage
  useEffect(() => {
    loadLayoutsFromStorage();
  }, []);

  const loadLayoutsFromStorage = async () => {
    try {
      setIsLoading(true);
      
      // If AsyncStorage is not available, use defaults
      if (!AsyncStorage) {
        console.warn('AsyncStorage not available, using default layouts');
        setLayouts(DEFAULT_LAYOUTS);
        setIsLoading(false);
        return;
      }
      
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedLayouts = JSON.parse(stored);
        setLayouts(parsedLayouts);
      }
    } catch (error) {
      console.error('Error loading layouts:', error);
      // Fall back to defaults if loading fails
      setLayouts(DEFAULT_LAYOUTS);
    } finally {
      setIsLoading(false);
    }
  };

  const saveLayoutsToStorage = async (layoutsToSave: Layout[]) => {
    try {
      // If AsyncStorage is not available, just update state
      if (!AsyncStorage) {
        console.warn('AsyncStorage not available, changes will not persist');
        setHasChanges(false);
        return;
      }
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(layoutsToSave));
      setHasChanges(false);
    } catch (error) {
      console.error('Error saving layouts:', error);
      throw new Error('Failed to save layouts');
    }
  };

  const saveAllLayouts = async () => {
    await saveLayoutsToStorage(layouts);
  };

  const createLayout = (layoutData: Partial<Layout>): string[] => {
    const errors = validateLayout(layoutData);
    if (errors.length > 0) return errors;

    const newLayout: Layout = {
      id: `layout_${Date.now()}`,
      name: layoutData.name!,
      description: layoutData.description || '',
      shots: layoutData.shots!,
      price: layoutData.price!,
      category: layoutData.category!,
      orientation: layoutData.orientation!,
      enabled: layoutData.enabled ?? true,
      preview: layoutData.preview || '📸',
      dimensions: layoutData.dimensions!,
      spacing: layoutData.spacing!,
      border: layoutData.border!,
      watermark: layoutData.watermark!,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setLayouts(prev => [...prev, newLayout]);
    setHasChanges(true);
    return [];
  };

  const updateLayout = (id: string, updates: Partial<Layout>): string[] => {
    const errors = validateLayout(updates);
    if (errors.length > 0) return errors;

    setLayouts(prev => prev.map(layout => 
      layout.id === id 
        ? { ...layout, ...updates, updatedAt: new Date().toISOString() }
        : layout
    ));
    setHasChanges(true);
    return [];
  };

  const deleteLayout = (id: string) => {
    // Don't allow deletion of default layouts
    const layout = layouts.find(l => l.id === id);
    if (!layout) return;

    // Prevent deletion of essential layouts
    if (['strip3', 'strip4'].includes(id)) {
      throw new Error('Cannot delete default layouts');
    }

    setLayouts(prev => prev.filter(layout => layout.id !== id));
    if (selectedLayout?.id === id) {
      setSelectedLayout(null);
    }
    setHasChanges(true);
  };

  const toggleLayoutEnabled = (id: string) => {
    setLayouts(prev => prev.map(layout =>
      layout.id === id
        ? { ...layout, enabled: !layout.enabled, updatedAt: new Date().toISOString() }
        : layout
    ));
    setHasChanges(true);
  };

  const duplicateLayout = (id: string) => {
    const layout = layouts.find(l => l.id === id);
    if (!layout) return;

    const duplicated: Layout = {
      ...layout,
      id: `layout_${Date.now()}`,
      name: `${layout.name} (Copy)`,
      category: 'custom',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setLayouts(prev => [...prev, duplicated]);
    setHasChanges(true);
  };

  const reorderLayouts = (fromIndex: number, toIndex: number) => {
    const newLayouts = [...layouts];
    const [removed] = newLayouts.splice(fromIndex, 1);
    newLayouts.splice(toIndex, 0, removed);
    setLayouts(newLayouts);
    setHasChanges(true);
  };

  const resetToDefaults = () => {
    setLayouts(DEFAULT_LAYOUTS);
    setSelectedLayout(null);
    setHasChanges(true);
  };

  const getLayoutStats = () => {
    const total = layouts.length;
    const enabled = layouts.filter(l => l.enabled).length;
    const byCategory = layouts.reduce((acc, layout) => {
      acc[layout.category] = (acc[layout.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      enabled,
      disabled: total - enabled,
      byCategory
    };
  };

  return {
    // State
    layouts,
    selectedLayout,
    isLoading,
    hasChanges,

    // Actions
    setSelectedLayout,
    createLayout,
    updateLayout,
    deleteLayout,
    toggleLayoutEnabled,
    duplicateLayout,
    reorderLayouts,
    saveAllLayouts,
    resetToDefaults,
    loadLayoutsFromStorage,

    // Utils
    getLayoutStats
  };
};