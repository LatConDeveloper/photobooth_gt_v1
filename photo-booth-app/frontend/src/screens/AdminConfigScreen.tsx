import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { ConnectionStatus } from '../components'
import { useConfig } from '../hooks/useConfig'

// E8.10 — In-booth config access (hidden gesture + PIN)
export default function AdminConfigScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState('general')
  const { 
    config: serverConfig, 
    loading, 
    error, 
    updateConfig, 
    resetConfig,
    refreshConfig 
  } = useConfig()
  
  // Initialize with default values, will be updated when serverConfig loads
  const [settings, setSettings] = useState({
    attractText: 'Tap to Start',
    attractTimeout: 45,
    countdownSeconds: 3,
    maxRetakes: 1,
    paymentFlow: 'post' as 'pre' | 'post',
    simulationAmount: 0.01,
    enabledPaymentMethods: ['card', 'square', 'stripe'],
    enabledLayoutIds: ['strip3', 'strip4'],
    defaultLayoutId: 'strip3',
    layoutPrices: { strip3: 5.0, strip4: 6.0 } as Record<string, number>,
    deliveryChannels: ['email', 'sms', 'qr'],
    autoSendOnPrint: true,
    adminPin: '1234',
    sessionTimeout: 30
  })

  console.log('[AdminConfigScreen] Server config:', serverConfig)
  console.log('[AdminConfigScreen] Current settings:', settings)

  // Update local settings when server config loads
  useEffect(() => {
    if (serverConfig) {
      console.log('[AdminConfigScreen] Updating settings from server config')
      setSettings({
        attractText: serverConfig.attract.text,
        attractTimeout: serverConfig.attract.timeoutS,
        countdownSeconds: serverConfig.capture.countdownS,
        maxRetakes: serverConfig.capture.maxRetakes,
        paymentFlow: serverConfig.payment.flow,
        simulationAmount: serverConfig.payment.simulationAmount,
        enabledPaymentMethods: serverConfig.payment.enabledMethods,
        enabledLayoutIds: serverConfig.layout.enabledIds,
        defaultLayoutId: serverConfig.layout.defaultId,
        layoutPrices: serverConfig.layout.priceMap,
        deliveryChannels: serverConfig.delivery.channels,
        autoSendOnPrint: serverConfig.delivery.autoSendOnPrint,
        adminPin: serverConfig.admin.pinCode,
        sessionTimeout: serverConfig.admin.sessionTimeoutMinutes
      })
    }
  }, [serverConfig])

  const handleSave = async () => {
    console.log('[AdminConfigScreen] Saving configuration:', settings)
    
    const configUpdates = {
      attract: {
        videoUrl: serverConfig?.attract?.videoUrl || '',
        text: settings.attractText,
        timeoutS: settings.attractTimeout
      },
      layout: {
        enabledIds: settings.enabledLayoutIds,
        defaultId: settings.defaultLayoutId,
        priceMap: settings.layoutPrices
      },
      capture: {
        countdownS: settings.countdownSeconds,
        maxRetakes: settings.maxRetakes
      },
      payment: {
        flow: settings.paymentFlow,
        simulationAmount: settings.simulationAmount,
        enabledMethods: settings.enabledPaymentMethods,
        squareConfig: serverConfig?.payment?.squareConfig,
        stripeConfig: serverConfig?.payment?.stripeConfig
      },
      delivery: {
        channels: settings.deliveryChannels,
        autoSendOnPrint: settings.autoSendOnPrint
      },
      admin: {
        pinCode: settings.adminPin,
        sessionTimeoutMinutes: settings.sessionTimeout
      }
    }

    const success = await updateConfig(configUpdates)
    if (success) {
      Alert.alert('Success', 'Configuration updated successfully!')
    }
  }

  const handleReset = () => {
    Alert.alert(
      'Reset Configuration',
      'Are you sure you want to reset all settings to default values? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: () => resetConfig()
        }
      ]
    )
  }

  const tabs = [
    { id: 'general', name: 'General' },
    { id: 'capture', name: 'Capture' },
    { id: 'payment', name: 'Payment' },
    { id: 'layouts', name: 'Layouts' },
    { id: 'delivery', name: 'Delivery' },
    { id: 'admin', name: 'Admin' }
  ]

  if (loading && !serverConfig) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ade80" />
        <Text style={styles.loadingText}>Loading configuration...</Text>
      </View>
    )
  }

  const renderGeneralTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>🎭 Attract Screen</Text>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Call to Action Text</Text>
        <TextInput
          style={styles.input}
          value={settings.attractText}
          onChangeText={(text) => setSettings(prev => ({ ...prev, attractText: text }))}
          placeholder="Tap to Start"
          placeholderTextColor="#666"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Screen Timeout (seconds)</Text>
        <TextInput
          style={styles.input}
          value={settings.attractTimeout.toString()}
          onChangeText={(text) => setSettings(prev => ({ ...prev, attractTimeout: parseInt(text) || 45 }))}
          keyboardType="numeric"
          placeholderTextColor="#666"
        />
      </View>
    </View>
  )

  const renderCaptureTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>📸 Photo Capture</Text>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Countdown Duration (seconds)</Text>
        <TextInput
          style={styles.input}
          value={settings.countdownSeconds.toString()}
          onChangeText={(text) => setSettings(prev => ({ ...prev, countdownSeconds: parseInt(text) || 3 }))}
          keyboardType="numeric"
          placeholderTextColor="#666"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Maximum Retakes</Text>
        <TextInput
          style={styles.input}
          value={settings.maxRetakes.toString()}
          onChangeText={(text) => setSettings(prev => ({ ...prev, maxRetakes: parseInt(text) || 1 }))}
          keyboardType="numeric"
          placeholderTextColor="#666"
        />
      </View>
    </View>
  )

  const renderPaymentTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>💳 Payment Configuration</Text>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Payment Flow</Text>
        <View style={styles.radioGroup}>
          {[
            { value: 'pre', label: 'Pay Before Capture' },
            { value: 'post', label: 'Pay After Capture' }
          ].map((option) => (
            <TouchableOpacity
              key={option.value}
              style={styles.radioOption}
              onPress={() => setSettings(prev => ({ ...prev, paymentFlow: option.value as 'pre' | 'post' }))}
            >
              <View style={[styles.radio, settings.paymentFlow === option.value && styles.radioSelected]} />
              <Text style={styles.radioText}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Demo Amount ($)</Text>
        <TextInput
          style={styles.input}
          value={settings.simulationAmount.toString()}
          onChangeText={(text) => setSettings(prev => ({ ...prev, simulationAmount: parseFloat(text) || 0.01 }))}
          keyboardType="decimal-pad"
          placeholderTextColor="#666"
        />
      </View>
    </View>
  )

  const renderLayoutsTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>📏 Layout Management</Text>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Enabled Layouts</Text>
        {['strip3', 'strip4', 'collage', '4x6'].map((layoutId) => (
          <View key={layoutId} style={styles.checkboxRow}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => {
                const isEnabled = settings.enabledLayoutIds.includes(layoutId)
                if (isEnabled) {
                  setSettings(prev => ({
                    ...prev,
                    enabledLayoutIds: prev.enabledLayoutIds.filter(id => id !== layoutId)
                  }))
                } else {
                  setSettings(prev => ({
                    ...prev,
                    enabledLayoutIds: [...prev.enabledLayoutIds, layoutId]
                  }))
                }
              }}
            >
              {settings.enabledLayoutIds.includes(layoutId) && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
            <Text style={styles.checkboxLabel}>{layoutId}</Text>
            <TextInput
              style={[styles.input, styles.priceInput]}
              value={(settings.layoutPrices[layoutId] || 0).toString()}
              onChangeText={(text) => setSettings(prev => ({
                ...prev,
                layoutPrices: {
                  ...prev.layoutPrices,
                  [layoutId]: parseFloat(text) || 0
                }
              }))}
              keyboardType="decimal-pad"
              placeholder="Price"
              placeholderTextColor="#666"
            />
          </View>
        ))}
      </View>
    </View>
  )

  const renderDeliveryTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>📤 Photo Delivery</Text>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Available Delivery Methods</Text>
        {['email', 'sms', 'qr', 'airdrop'].map((method) => (
          <View key={method} style={styles.switchRow}>
            <Text style={styles.switchLabel}>{method.toUpperCase()}</Text>
            <Switch
              value={settings.deliveryChannels.includes(method)}
              onValueChange={(enabled) => {
                if (enabled) {
                  setSettings(prev => ({
                    ...prev,
                    deliveryChannels: [...prev.deliveryChannels, method]
                  }))
                } else {
                  setSettings(prev => ({
                    ...prev,
                    deliveryChannels: prev.deliveryChannels.filter(c => c !== method)
                  }))
                }
              }}
              trackColor={{ false: '#767577', true: '#4ade80' }}
              thumbColor={settings.deliveryChannels.includes(method) ? '#22c55e' : '#f4f3f4'}
            />
          </View>
        ))}
      </View>
      <View style={styles.inputGroup}>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Auto-send digital with print orders</Text>
          <Switch
            value={settings.autoSendOnPrint}
            onValueChange={(value) => setSettings(prev => ({ ...prev, autoSendOnPrint: value }))}
            trackColor={{ false: '#767577', true: '#4ade80' }}
            thumbColor={settings.autoSendOnPrint ? '#22c55e' : '#f4f3f4'}
          />
        </View>
      </View>
    </View>
  )

  const renderAdminTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>🔐 Admin Settings</Text>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Admin PIN Code</Text>
        <TextInput
          style={styles.input}
          value={settings.adminPin}
          onChangeText={(text) => setSettings(prev => ({ ...prev, adminPin: text }))}
          keyboardType="numeric"
          secureTextEntry
          maxLength={4}
          placeholderTextColor="#666"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Session Timeout (minutes)</Text>
        <TextInput
          style={styles.input}
          value={settings.sessionTimeout.toString()}
          onChangeText={(text) => setSettings(prev => ({ ...prev, sessionTimeout: parseInt(text) || 30 }))}
          keyboardType="numeric"
          placeholderTextColor="#666"
        />
      </View>
    </View>
  )

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Admin Configuration</Text>
        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Connection Status */}
      <ConnectionStatus />

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Tabs */}
      <ScrollView horizontal style={styles.tabsContainer} showsHorizontalScrollIndicator={false}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.activeTab]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>
              {tab.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Tab Content */}
      <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
        {activeTab === 'general' && renderGeneralTab()}
        {activeTab === 'capture' && renderCaptureTab()}
        {activeTab === 'payment' && renderPaymentTab()}
        {activeTab === 'layouts' && renderLayoutsTab()}
        {activeTab === 'delivery' && renderDeliveryTab()}
        {activeTab === 'admin' && renderAdminTab()}
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveText}>Save Configuration</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#fff',
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  backText: {
    color: '#4ade80',
    fontSize: 16,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  resetButton: {
    padding: 8,
  },
  resetText: {
    color: '#ef4444',
    fontSize: 16,
  },
  errorContainer: {
    backgroundColor: '#dc2626',
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 8,
  },
  errorText: {
    color: '#fff',
    textAlign: 'center',
  },
  tabsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
    maxHeight: 60,
  },
  tab: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginRight: 12,
    backgroundColor: '#2a2a2a',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#404040',
    minWidth: 90,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#4ade80',
    borderColor: '#4ade80',
  },
  tabText: {
    color: '#999',
    fontSize: 15,
    fontWeight: '500',
  },
  activeTabText: {
    color: '#000',
    fontWeight: '700',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  tabContent: {
    paddingBottom: 20,
  },
  sectionTitle: {
    color: '#4ade80',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 28,
  },
  label: {
    color: '#e5e7eb',
    fontSize: 17,
    marginBottom: 12,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 18,
    color: '#fff',
    fontSize: 18,
    borderWidth: 2,
    borderColor: '#404040',
    minHeight: 56,
  },
  radioGroup: {
    gap: 16,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#2a2a2a',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#404040',
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#666',
    marginRight: 16,
  },
  radioSelected: {
    backgroundColor: '#4ade80',
    borderColor: '#4ade80',
  },
  radioText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '500',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#2a2a2a',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#404040',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#666',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    backgroundColor: '#1a1a1a',
  },
  checkmark: {
    color: '#4ade80',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    color: '#fff',
    fontSize: 17,
    flex: 1,
    fontWeight: '500',
  },
  priceInput: {
    width: 100,
    marginLeft: 16,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#404040',
    textAlign: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#404040',
    marginBottom: 12,
  },
  switchLabel: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 24,
    backgroundColor: '#000',
  },
  saveButton: {
    backgroundColor: '#4ade80',
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#4ade80',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  saveText: {
    color: '#000',
    fontSize: 20,
    fontWeight: 'bold',
  },
})