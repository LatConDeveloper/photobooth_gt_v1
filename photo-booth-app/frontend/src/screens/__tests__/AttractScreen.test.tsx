import React from 'react'
import { render, fireEvent } from '@testing-library/react-native'
import AttractScreen from '../AttractScreen'

test('E1.1 - Tap to Start navigates to LayoutSelection', () => {
  const navigate = jest.fn()
  const { getByText } = render(<AttractScreen navigation={{ navigate }} />)
  fireEvent.press(getByText('Tap to Start'))
  expect(navigate).toHaveBeenCalledWith('LayoutSelection')
})
