import React from 'react'
import { render, waitFor } from '@testing-library/react-native'
import LayoutSelectionScreen from '../LayoutSelectionScreen'
import { TestWrapper } from '../../services/test-utils'

test('E2.1 - Layouts load and display', async () => {
  const { getByText } = render(<LayoutSelectionScreen navigation={{ navigate: jest.fn() }} />, { wrapper: TestWrapper })
  await waitFor(() => expect(getByText('3‑photo strip')).toBeTruthy())
  expect(getByText('$5')).toBeTruthy()
})
