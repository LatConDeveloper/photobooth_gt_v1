import { useState, useCallback } from 'react';
import { Alert } from 'react-native';

export interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  provider: string;
  description: string;
  enabled: boolean;
  processingTime: string;
}

export interface PaymentRequest {
  amount: number;
  currency: string;
  description: string;
  metadata?: Record<string, any>;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
  paymentMethod?: string;
}

// Mock payment providers
const mockPaymentProviders = {
  stripe: {
    processPayment: async (request: PaymentRequest): Promise<PaymentResult> => {
      // Simulate Stripe API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simulate random success/failure (90% success rate)
      const success = Math.random() > 0.1;
      
      if (success) {
        return {
          success: true,
          transactionId: `stripe_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          paymentMethod: 'card'
        };
      } else {
        return {
          success: false,
          error: 'Card declined. Please try a different card.'
        };
      }
    }
  },
  
  square: {
    processPayment: async (request: PaymentRequest): Promise<PaymentResult> => {
      // Simulate Square API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const success = Math.random() > 0.05; // 95% success rate
      
      if (success) {
        return {
          success: true,
          transactionId: `square_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          paymentMethod: 'square'
        };
      } else {
        return {
          success: false,
          error: 'Terminal connection failed. Please try again.'
        };
      }
    }
  },
  
  applePay: {
    processPayment: async (request: PaymentRequest): Promise<PaymentResult> => {
      // Simulate Apple Pay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const success = Math.random() > 0.02; // 98% success rate
      
      if (success) {
        return {
          success: true,
          transactionId: `apple_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          paymentMethod: 'apple_pay'
        };
      } else {
        return {
          success: false,
          error: 'Face ID authentication failed.'
        };
      }
    }
  },
  
  googlePay: {
    processPayment: async (request: PaymentRequest): Promise<PaymentResult> => {
      // Simulate Google Pay
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      const success = Math.random() > 0.03; // 97% success rate
      
      if (success) {
        return {
          success: true,
          transactionId: `google_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          paymentMethod: 'google_pay'
        };
      } else {
        return {
          success: false,
          error: 'Authentication required. Please unlock your device.'
        };
      }
    }
  }
};

export const usePayment = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState<PaymentResult | null>(null);

  const processPayment = useCallback(async (
    paymentMethodId: string, 
    request: PaymentRequest
  ): Promise<PaymentResult> => {
    setIsProcessing(true);
    setLastResult(null);

    try {
      let result: PaymentResult;

      switch (paymentMethodId) {
        case 'card':
          result = await mockPaymentProviders.stripe.processPayment(request);
          break;
        case 'square':
          result = await mockPaymentProviders.square.processPayment(request);
          break;
        case 'apple_pay':
          result = await mockPaymentProviders.applePay.processPayment(request);
          break;
        case 'google_pay':
          result = await mockPaymentProviders.googlePay.processPayment(request);
          break;
        default:
          result = {
            success: false,
            error: `Unsupported payment method: ${paymentMethodId}`
          };
      }

      setLastResult(result);
      return result;

    } catch (error) {
      const errorResult: PaymentResult = {
        success: false,
        error: error instanceof Error ? error.message : 'An unexpected error occurred'
      };
      
      setLastResult(errorResult);
      return errorResult;

    } finally {
      setIsProcessing(false);
    }
  }, []);

  const validatePaymentRequest = useCallback((request: PaymentRequest): string[] => {
    const errors: string[] = [];
    
    if (!request.amount || request.amount <= 0) {
      errors.push('Amount must be greater than zero');
    }
    
    if (!request.currency || request.currency.length !== 3) {
      errors.push('Currency must be a 3-letter code (e.g., USD)');
    }
    
    if (!request.description || request.description.trim().length === 0) {
      errors.push('Payment description is required');
    }

    return errors;
  }, []);

  const showPaymentError = useCallback((error: string) => {
    Alert.alert(
      'Payment Failed',
      error,
      [{ text: 'OK', style: 'default' }]
    );
  }, []);

  const showPaymentSuccess = useCallback((result: PaymentResult) => {
    Alert.alert(
      'Payment Successful',
      `Transaction ID: ${result.transactionId}`,
      [{ text: 'OK', style: 'default' }]
    );
  }, []);

  return {
    // State
    isProcessing,
    lastResult,
    
    // Actions
    processPayment,
    validatePaymentRequest,
    showPaymentError,
    showPaymentSuccess,
    
    // Utils
    clearLastResult: () => setLastResult(null)
  };
};