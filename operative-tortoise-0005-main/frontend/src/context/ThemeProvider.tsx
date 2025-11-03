
/**
 * @fileoverview Defines the ThemeProvider component, a wrapper around "next-themes" to provide theme functionality.
 */

"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"

/**
 * A wrapper component for the `next-themes` ThemeProvider.
 * It configures the theme provider with default settings for the application.
 *
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.children - The child components to be wrapped by the provider.
 * @returns {JSX.Element} The rendered theme provider with its children.
 */
export function ThemeProvider({ children, ...props }: { children: React.ReactNode;[key: string]: any; }) {
  return (
    <NextThemesProvider 
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange={false}
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
} 