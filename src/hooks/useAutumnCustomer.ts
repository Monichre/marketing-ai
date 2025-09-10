import React from 'react'

interface CustomerFeatureBalance {
  balance?: number
}

interface CustomerFeatures {
  [key: string]: CustomerFeatureBalance
}

interface CustomerData {
  features?: CustomerFeatures
  products?: any[]
}

export function useCustomer() {
  const allowed = ({ featureId }: { featureId: string }) => true
  const customer: CustomerData = { features: {}, products: [] }
  const refetch = async () => {}
  return { allowed, customer, refetch }
}

