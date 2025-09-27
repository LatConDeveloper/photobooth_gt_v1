import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  TextInput,
  Switch,
  Modal,
  Dimensions
} from 'react-native';
import { useLayoutManager } from '../hooks/useLayoutManager';
import { 
  Layout, 
  LAYOUT_CATEGORIES, 
  WATERMARK_POSITIONS, 
  BORDER_COLORS,
  createDefaultLayout 
} from '../config/layouts';

const { width } = Dimensions.get('window');

export const LayoutManager: React.FC = () => {
  const {
    layouts,
    selectedLayout,
    isLoading,
    hasChanges,
    setSelectedLayout,
    createLayout,
    updateLayout,
    deleteLayout,
    toggleLayoutEnabled,
    duplicateLayout,
    saveAllLayouts,
    resetToDefaults,
    getLayoutStats
  } = useLayoutManager();

  const [showEditor, setShowEditor] = useState(false);
  const [editingLayout, setEditingLayout] = useState<Partial<Layout> | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const stats = getLayoutStats();

  const openEditor = (layout?: Layout) => {
    if (layout) {
      setEditingLayout({ ...layout });
    } else {
      setEditingLayout(createDefaultLayout());
    }
    setShowEditor(true);
  };

  const closeEditor = () => {
    setShowEditor(false);
    setEditingLayout(null);
  };

  const saveLayout = () => {
    if (!editingLayout) return;

    const errors = editingLayout.id 
      ? updateLayout(editingLayout.id, editingLayout)
      : createLayout(editingLayout);

    if (errors.length > 0) {
      Alert.alert('Validation Error', errors.join('\n'));
      return;
    }

    closeEditor();
  };

  const handleDelete = (layout: Layout) => {
    Alert.alert(
      'Delete Layout',
      `Are you sure you want to delete "${layout.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            try {
              deleteLayout(layout.id);
            } catch (error) {
              Alert.alert('Error', error instanceof Error ? error.message : 'Failed to delete layout');
            }
          }
        }
      ]
    );
  };

  const handleSaveAll = async () => {
    try {
      await saveAllLayouts();
      Alert.alert('Success', 'All layouts saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save layouts');
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset to Defaults',
      'This will remove all custom layouts and reset to default settings. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: resetToDefaults
        }
      ]
    );
  };

  const filteredLayouts = selectedCategory === 'all' 
    ? layouts 
    : layouts.filter(layout => layout.category === selectedCategory);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading layouts...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Stats Header */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.enabled}</Text>
          <Text style={styles.statLabel}>Enabled</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.disabled}</Text>
          <Text style={styles.statLabel}>Disabled</Text>
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryFilter}>
        <TouchableOpacity
          style={[styles.categoryButton, selectedCategory === 'all' && styles.selectedCategoryButton]}
          onPress={() => setSelectedCategory('all')}
        >
          <Text style={[styles.categoryButtonText, selectedCategory === 'all' && styles.selectedCategoryText]}>
            All ({layouts.length})
          </Text>
        </TouchableOpacity>
        {LAYOUT_CATEGORIES.map(category => {
          const count = stats.byCategory[category.id] || 0;
          return (
            <TouchableOpacity
              key={category.id}
              style={[styles.categoryButton, selectedCategory === category.id && styles.selectedCategoryButton]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <Text style={styles.categoryEmoji}>{category.emoji}</Text>
              <Text style={[styles.categoryButtonText, selectedCategory === category.id && styles.selectedCategoryText]}>
                {category.name} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton} onPress={() => openEditor()}>
          <Text style={styles.actionButtonText}>+ New Layout</Text>
        </TouchableOpacity>
        {hasChanges && (
          <TouchableOpacity style={styles.saveButton} onPress={handleSaveAll}>
            <Text style={styles.saveButtonText}>💾 Save All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Layouts List */}
      <ScrollView style={styles.layoutsList}>
        {filteredLayouts.map((layout, index) => (
          <View key={layout.id} style={styles.layoutCard}>
            <View style={styles.layoutHeader}>
              <View style={styles.layoutInfo}>
                <Text style={styles.layoutPreview}>{layout.preview}</Text>
                <View>
                  <Text style={styles.layoutName}>{layout.name}</Text>
                  <Text style={styles.layoutDetails}>
                    {layout.shots} photos • ${layout.price} • {layout.orientation}
                  </Text>
                </View>
              </View>
              <Switch
                value={layout.enabled}
                onValueChange={() => toggleLayoutEnabled(layout.id)}
                trackColor={{ false: '#333', true: '#E91E63' }}
              />
            </View>

            {layout.description && (
              <Text style={styles.layoutDescription}>{layout.description}</Text>
            )}

            <View style={styles.layoutActions}>
              <TouchableOpacity
                style={styles.layoutActionButton}
                onPress={() => openEditor(layout)}
              >
                <Text style={styles.layoutActionText}>✏️ Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.layoutActionButton}
                onPress={() => duplicateLayout(layout.id)}
              >
                <Text style={styles.layoutActionText}>📋 Duplicate</Text>
              </TouchableOpacity>
              {!['strip3', 'strip4'].includes(layout.id) && (
                <TouchableOpacity
                  style={[styles.layoutActionButton, styles.deleteButton]}
                  onPress={() => handleDelete(layout)}
                >
                  <Text style={styles.deleteButtonText}>🗑️ Delete</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Reset Button */}
      <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
        <Text style={styles.resetButtonText}>🔄 Reset to Defaults</Text>
      </TouchableOpacity>

      {/* Layout Editor Modal */}
      <Modal visible={showEditor} animationType="slide" presentationStyle="formSheet">
        <LayoutEditor
          layout={editingLayout}
          onSave={saveLayout}
          onCancel={closeEditor}
          onUpdate={setEditingLayout}
        />
      </Modal>
    </View>
  );
};

// Layout Editor Component
interface LayoutEditorProps {
  layout: Partial<Layout> | null;
  onSave: () => void;
  onCancel: () => void;
  onUpdate: (layout: Partial<Layout>) => void;
}

const LayoutEditor: React.FC<LayoutEditorProps> = ({ layout, onSave, onCancel, onUpdate }) => {
  if (!layout) return null;

  const updateField = (field: keyof Layout, value: any) => {
    onUpdate({ ...layout, [field]: value });
  };

  const updateNestedField = (parent: keyof Layout, field: string, value: any) => {
    const parentObj = layout[parent] as any;
    onUpdate({
      ...layout,
      [parent]: { ...parentObj, [field]: value }
    });
  };

  return (
    <View style={styles.editorContainer}>
      <View style={styles.editorHeader}>
        <TouchableOpacity onPress={onCancel}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.editorTitle}>
          {layout.id ? 'Edit Layout' : 'New Layout'}
        </Text>
        <TouchableOpacity onPress={onSave}>
          <Text style={styles.saveButton}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.editorContent}>
        {/* Basic Info */}
        <View style={styles.editorSection}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <Text style={styles.fieldLabel}>Name</Text>
          <TextInput
            style={styles.textInput}
            value={layout.name || ''}
            onChangeText={(text) => updateField('name', text)}
            placeholder="Enter layout name"
          />

          <Text style={styles.fieldLabel}>Description</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={layout.description || ''}
            onChangeText={(text) => updateField('description', text)}
            placeholder="Enter description"
            multiline
          />

          <Text style={styles.fieldLabel}>Preview Emoji</Text>
          <TextInput
            style={styles.textInput}
            value={layout.preview || ''}
            onChangeText={(text) => updateField('preview', text)}
            placeholder="📸"
          />
        </View>

        {/* Layout Settings */}
        <View style={styles.editorSection}>
          <Text style={styles.sectionTitle}>Layout Settings</Text>
          
          <Text style={styles.fieldLabel}>Number of Photos</Text>
          <TextInput
            style={styles.textInput}
            value={layout.shots?.toString() || ''}
            onChangeText={(text) => updateField('shots', parseInt(text) || 1)}
            keyboardType="numeric"
            placeholder="3"
          />

          <Text style={styles.fieldLabel}>Price ($)</Text>
          <TextInput
            style={styles.textInput}
            value={layout.price?.toString() || ''}
            onChangeText={(text) => updateField('price', parseFloat(text) || 0)}
            keyboardType="decimal-pad"
            placeholder="5.00"
          />

          <Text style={styles.fieldLabel}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {LAYOUT_CATEGORIES.map(category => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryOption,
                  layout.category === category.id && styles.selectedCategoryOption
                ]}
                onPress={() => updateField('category', category.id)}
              >
                <Text style={styles.categoryEmoji}>{category.emoji}</Text>
                <Text style={[
                  styles.categoryOptionText,
                  layout.category === category.id && styles.selectedCategoryOptionText
                ]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.fieldLabel}>Orientation</Text>
          <View style={styles.radioGroup}>
            {['portrait', 'landscape'].map(orientation => (
              <TouchableOpacity
                key={orientation}
                style={[
                  styles.radioOption,
                  layout.orientation === orientation && styles.radioSelected
                ]}
                onPress={() => updateField('orientation', orientation)}
              >
                <Text style={[
                  styles.radioText,
                  layout.orientation === orientation && styles.radioTextSelected
                ]}>
                  {orientation === 'portrait' ? '📱 Portrait' : '🖥️ Landscape'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#aaa',
    fontSize: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 15,
    backgroundColor: '#1a1a1a',
    marginBottom: 15,
    borderRadius: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    color: '#E91E63',
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#aaa',
    fontSize: 12,
    marginTop: 2,
  },
  categoryFilter: {
    maxHeight: 50,
    marginBottom: 15,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  selectedCategoryButton: {
    backgroundColor: '#E91E63',
    borderColor: '#E91E63',
  },
  categoryEmoji: {
    fontSize: 16,
    marginRight: 5,
  },
  categoryButtonText: {
    color: '#aaa',
    fontSize: 12,
  },
  selectedCategoryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  actionButton: {
    backgroundColor: '#E91E63',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 10,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  layoutsList: {
    flex: 1,
  },
  layoutCard: {
    backgroundColor: '#1a1a1a',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  layoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  layoutInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  layoutPreview: {
    fontSize: 24,
    marginRight: 12,
  },
  layoutName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  layoutDetails: {
    color: '#aaa',
    fontSize: 12,
    marginTop: 2,
  },
  layoutDescription: {
    color: '#aaa',
    fontSize: 14,
    marginBottom: 10,
    fontStyle: 'italic',
  },
  layoutActions: {
    flexDirection: 'row',
    marginTop: 10,
  },
  layoutActionButton: {
    backgroundColor: '#333',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
  },
  layoutActionText: {
    color: '#fff',
    fontSize: 12,
  },
  deleteButton: {
    backgroundColor: '#f44336',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
  },
  resetButton: {
    backgroundColor: '#FF9800',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  // Editor Styles
  editorContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  editorTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    color: '#aaa',
    fontSize: 16,
  },
  editorContent: {
    flex: 1,
    padding: 20,
  },
  editorSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  fieldLabel: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 5,
    marginTop: 10,
  },
  textInput: {
    backgroundColor: '#1a1a1a',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoryOption: {
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 10,
    borderRadius: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#333',
    minWidth: 80,
  },
  selectedCategoryOption: {
    backgroundColor: '#E91E63',
    borderColor: '#E91E63',
  },
  categoryOptionText: {
    color: '#aaa',
    fontSize: 12,
    marginTop: 2,
  },
  selectedCategoryOptionText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  radioOption: {
    backgroundColor: '#1a1a1a',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    flex: 1,
  },
  radioSelected: {
    borderColor: '#E91E63',
    backgroundColor: 'rgba(233, 30, 99, 0.1)',
  },
  radioText: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
  },
  radioTextSelected: {
    color: '#E91E63',
    fontWeight: 'bold',
  },
});