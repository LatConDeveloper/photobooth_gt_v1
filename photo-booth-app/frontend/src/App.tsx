import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import { ConfigInitializer } from './components'
import AdminConfigScreen from './screens/AdminConfigScreen'
import AdminPinScreen from './screens/AdminPinScreen'
import AttractScreen from './screens/AttractScreen'
import CameraScreen from './screens/CameraScreen'
import CaptureScreen from './screens/CaptureScreen'
import CheckoutScreen from './screens/CheckoutScreen'
import DeliverySelectionScreen from './screens/DeliverySelectionScreen'
import LayoutSelectionScreen from './screens/LayoutSelectionScreen'
import ProductSelectionScreen from './screens/ProductSelectionScreen'
import SuccessScreen from './screens/SuccessScreen'
import TemplateScreen from './screens/TemplateScreen'

// Suppress specific deprecated warnings
const originalWarn = console.warn
console.warn = (...args) => {
  if (args[0] && typeof args[0] === 'string' && 
      args[0].includes('Constants.platform.ios.model has been deprecated')) {
    return
  }
  originalWarn.apply(console, args)
}

const Stack = createNativeStackNavigator()
const queryClient = new QueryClient()

export default function App() {
  return (
    <ConfigInitializer>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Attract" component={AttractScreen} />
            <Stack.Screen name="LayoutSelection" component={LayoutSelectionScreen} />
            <Stack.Screen name="Capture" component={CaptureScreen} />
            <Stack.Screen name="Camera" component={CameraScreen} />
            <Stack.Screen name="Template" component={TemplateScreen} />
            <Stack.Screen name="ProductSelection" component={ProductSelectionScreen} />
            <Stack.Screen name="DeliverySelection" component={DeliverySelectionScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen name="Success" component={SuccessScreen} />
            <Stack.Screen name="AdminPin" component={AdminPinScreen} />
            <Stack.Screen name="AdminConfig" component={AdminConfigScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </QueryClientProvider>
    </ConfigInitializer>
  )
}
