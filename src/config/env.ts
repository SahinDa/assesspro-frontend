export const ENV = {
    API_BASE_URL:
      import.meta.env.VITE_API_URL ||
      'https://assesspro-backend-icbw.onrender.com/api',
      RAZORPAY_KEY_ID:
    import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_THQHUb1UYYzWJ1',
    IS_PROD: import.meta.env.PROD,
  } as const;