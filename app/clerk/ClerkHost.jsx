"use client"
import React from 'react'
import ClerkWrapper from './ClerkWrapper'

export default function ClerkHost({ enabled, children }) {
  if (!enabled) {
    // Render children as-is when Clerk is disabled. Optionally we could
    // show a dev banner here to make it explicit that auth is disabled.
    return <>{children}</>
  }

  return <ClerkWrapper>{children}</ClerkWrapper>
}
