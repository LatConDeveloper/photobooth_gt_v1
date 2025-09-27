import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useBackendConnection } from '../hooks/useBackendConnection'
import { useLayouts } from '../hooks/api/useLayouts'
import { useProducts } from '../hooks/api/useProducts'
import { useConfig } from '../hooks/useConfig'

export const ConnectionDiagnosticScreen = () => {
  const [testResults, setTestResults] = useState<Record<string, boolean>>({})
  const { connected, loading, error, serverInfo, checkConnection, testEndpoints } = useBackendConnection()
  const { data: layouts, isLoading: layoutsLoading, error: layoutsError } = useLayouts()
  const { data: products, isLoading: productsLoading, error: productsError } = useProducts()
  const { config, loading: configLoading, error: configError } = useConfig()

  const runFullTest = async () => {
    Alert.alert('Testing Connection', 'Running comprehensive tests...')
    
    const results = await testEndpoints()
    setTestResults(results)
    
    const allPassed = Object.values(results).every(Boolean)
    Alert.alert(
      'Test Results',
      allPassed ? 'All tests passed! ✅' : 'Some tests failed ❌',
      [{ text: 'OK' }]
    )
  }

  const getStatusIcon = (status: boolean | undefined) => {
    if (status === true) return '✅'
    if (status === false) return '❌' 
    return '⏳'
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🔧 Backend Connection Diagnostic</Text>
      
      {/* Server Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📡 Server Connection</Text>
        <View style={styles.row}>
          <Text>Status: </Text>
          <Text style={[styles.status, connected ? styles.success : styles.error]}>
            {loading ? 'Checking...' : connected ? 'Connected ✅' : 'Disconnected ❌'}
          </Text>
        </View>
        {error && (
          <Text style={styles.error}>Error: {error}</Text>
        )}
        {serverInfo && (
          <View style={styles.serverInfo}>
            <Text>Timestamp: {new Date(serverInfo.timestamp).toLocaleTimeString()}</Text>
            <Text>Supabase: {serverInfo.services.supabase}</Text>
          </View>
        )}
      </View>

      {/* API Endpoints Test */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🛡️ API Endpoints</Text>
        {Object.entries(testResults).map(([endpoint, status]) => (
          <View key={endpoint} style={styles.row}>
            <Text>{endpoint}: </Text>
            <Text>{getStatusIcon(status)} {status ? 'Working' : 'Failed'}</Text>
          </View>
        ))}
        <TouchableOpacity style={styles.button} onPress={runFullTest}>
          <Text style={styles.buttonText}>Run Full Test</Text>
        </TouchableOpacity>
      </View>

      {/* Data Loading Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Data Loading</Text>
        
        <View style={styles.row}>
          <Text>Layouts: </Text>
          <Text>{getStatusIcon(!layoutsLoading && !layoutsError && layouts)} 
            {layoutsLoading ? 'Loading...' : layoutsError ? 'Error' : `${layouts?.length || 0} items`}
          </Text>
        </View>
        
        <View style={styles.row}>
          <Text>Products: </Text>
          <Text>{getStatusIcon(!productsLoading && !productsError && products)} 
            {productsLoading ? 'Loading...' : productsError ? 'Error' : `${products?.length || 0} items`}
          </Text>
        </View>
        
        <View style={styles.row}>
          <Text>Config: </Text>
          <Text>{getStatusIcon(!configLoading && !configError && !!config)} 
            {configLoading ? 'Loading...' : configError ? 'Error' : config ? 'Loaded' : 'Not loaded'}
          </Text>
        </View>
      </View>

      {/* Data Preview */}
      {layouts && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎨 Layouts Preview</Text>
          {layouts.slice(0, 3).map((layout: any) => (
            <View key={layout.id} style={styles.dataItem}>
              <Text>{layout.name} - ${layout.price} ({layout.shots} shots)</Text>
            </View>
          ))}
        </View>
      )}

      {products && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🛒 Products Preview</Text>
          {products.slice(0, 3).map((product: any) => (
            <View key={product.id} style={styles.dataItem}>
              <Text>{product.name} - ${product.price}</Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity style={styles.refreshButton} onPress={() => {
        checkConnection()
        // Force refetch of all data
        window.location.reload?.() // For web, or use navigation refresh for mobile
      }}>
        <Text style={styles.buttonText}>🔄 Refresh All</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333'
  },
  section: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333'
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5
  },
  status: {
    fontWeight: 'bold'
  },
  success: {
    color: '#4CAF50'
  },
  error: {
    color: '#F44336'
  },
  serverInfo: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 5
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 5,
    marginTop: 10
  },
  refreshButton: {
    backgroundColor: '#FF9800',
    padding: 15,
    borderRadius: 5,
    marginVertical: 20
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  dataItem: {
    padding: 8,
    backgroundColor: '#f9f9f9',
    borderRadius: 4,
    marginVertical: 2
  }
})

export default ConnectionDiagnosticScreen