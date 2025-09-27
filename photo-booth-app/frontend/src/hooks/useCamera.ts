import { useEffect, useRef, useState } from 'react'
import { Camera } from 'expo-camera'
import { Alert, Platform } from 'react-native'

const useCamera = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [type, setType] = useState((Camera as any).Constants?.Type?.back ?? 0)
  const cameraRef = useRef<any>(null)
  const [simulateMode, setSimulateMode] = useState(false)

  useEffect(() => {
    ;(async () => {
      try {
        const { status } = await Camera.requestCameraPermissionsAsync()
        const granted = status === 'granted'
        // If we are in dev (simulator) and permission not granted, enable simulate mode
        if (!granted && __DEV__) {
          setSimulateMode(true)
          setHasPermission(true)
        } else {
          setHasPermission(granted)
        }
      } catch (err) {
        // On platforms where expo-camera isn't available (web / simulator) fall back to simulate in dev
        if (__DEV__) {
          setSimulateMode(true)
          setHasPermission(true)
        } else {
          setHasPermission(false)
        }
      }
    })()
  }, [])

  const takePicture = async () => {
    if (simulateMode) {
      // Return a small data-URI SVG as a simulated image
      const svg = encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'><rect width='100%' height='100%' fill='%23000' /><text x='50%' y='50%' fill='%23fff' font-size='40' text-anchor='middle' dominant-baseline='middle'>Simulated Photo</text></svg>`
      )
      const uri = `data:image/svg+xml;utf8,${svg}`
      return Promise.resolve({ uri, simulated: true })
    }

    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync()
      return photo
    }
    Alert.alert('Camera is not ready')
    return null
  }

  return {
    hasPermission,
    type,
    setType,
    cameraRef,
    takePicture,
    simulateMode,
  }
}

export default useCamera