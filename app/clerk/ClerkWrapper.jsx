"use client"
import React from 'react'
import { ClerkProvider } from '@clerk/nextjs'

export default function ClerkWrapper({ children }) {
  return (
    <ClerkProvider>
      {children}
    </ClerkProvider>
  )
}
