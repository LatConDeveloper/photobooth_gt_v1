// Central config keys (from AI Feed)
export const config = {
  attract: { videoUrl: '', text: 'Tap to Start', timeoutS: 45 },
  layout: { enabledIds: ['strip3', 'strip4'], defaultId: 'strip3', priceMap: { strip3: 5.0, strip4: 6.0 } },
  capture: { countdownS: 3, maxRetakes: 1 },
  payment: { flow: 'post', simulationAmount: 0.01 }
}
