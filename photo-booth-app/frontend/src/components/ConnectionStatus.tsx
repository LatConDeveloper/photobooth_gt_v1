import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useConfig } from '../hooks/useConfig'

interface ConnectionStatusProps {
  onPress?: () => void
  showDetails?: boolean
}

export default function ConnectionStatus({ onPress, showDetails = false }: ConnectionStatusProps) {
  const { isOnline, loading, getServiceStatus } = useConfig()
  const [serviceStatus, setServiceStatus] = React.useState<any>(null)

  React.useEffect(() => {
    if (showDetails) {
      const loadStatus = async () => {
        try {
          const status = await getServiceStatus()
          setServiceStatus(status)
        } catch (error) {
          console.warn('[ConnectionStatus] Failed to get service status:', error)
        }
      }
      
      loadStatus()
      const interval = setInterval(loadStatus, 5000) // Update every 5 seconds
      
      return () => clearInterval(interval)
    }
  }, [showDetails, getServiceStatus])

  const getStatusColor = () => {
    if (loading) return '#fbbf24' // Yellow for loading
    return isOnline ? '#4ade80' : '#ef4444' // Green for online, red for offline
  }

  const getStatusText = () => {
    if (loading) return 'Syncing...'
    return isOnline ? 'Online' : 'Offline'
  }

  const getStatusIcon = () => {
    if (loading) return '🔄'
    return isOnline ? '🟢' : '🔴'
  }

  const component = (
    <View style={[styles.container, { backgroundColor: `${getStatusColor()}15` }]}>
      <View style={styles.status}>
        <Text style={styles.icon}>{getStatusIcon()}</Text>
        <Text style={[styles.text, { color: getStatusColor() }]}>
          {getStatusText()}
        </Text>
      </View>
      
      {showDetails && serviceStatus && (
        <View style={styles.details}>
          <Text style={styles.detailText}>
            Last sync: {serviceStatus.cache.lastSync ? 
              new Date(serviceStatus.cache.lastSync).toLocaleTimeString() : 'Never'}
          </Text>
          {serviceStatus.syncQueueSize > 0 && (
            <Text style={[styles.detailText, styles.queueText]}>
              {serviceStatus.syncQueueSize} changes pending sync
            </Text>
          )}
        </View>
      )}
    </View>
  )

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress}>
        {component}
      </TouchableOpacity>
    )
  }

  return component
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    padding: 12,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  details: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  detailText: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 2,
  },
  queueText: {
    color: '#fbbf24',
    fontWeight: '500',
  },
})