declare global {
  interface Window {
    PaystackPop: {
      setup(options: {
        key: string
        email: string
        amount: number
        currency?: string
        ref?: string
        metadata?: Record<string, unknown>
        onClose: () => void
        callback: (response: { reference: string; status: string }) => void
      }): {
        openIframe(): void
      }
    }
  }
}

export {}
