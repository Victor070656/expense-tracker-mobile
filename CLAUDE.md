# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Project Management
- `npm install` - Install dependencies
- `npm run reset-project` - Reset project to blank state (moves existing files to app-example)
- `npm run start` - Start development server with Expo
- `npm run android` - Start for Android development
- `npm run ios` - Start for iOS development
- `npm run web` - Start for web development
- `npm run lint` - Run ESLint

### Testing
- No test framework is currently configured in this project

### Development Workflow
1. Use `npx expo start` to start the development server
2. File-based routing is configured in the `app/` directory
3. Tab navigation is set up in `app/(tabs)/_layout.tsx`
4. Root layout and stack navigation are in `app/_layout.tsx`
5. Path aliases: `@/*` points to project root (configured in tsconfig.json)

## Architecture Overview

### Project Structure
This is an Expo React Native project using file-based routing with Expo Router:

- `app/` - Main application screens using file-based routing
  - `_layout.tsx` - Root layout with stack navigation and theme provider
  - `(tabs)/` - Tab-based navigation screens
    - `_layout.tsx` - Tab navigation configuration
    - `index.tsx` - Home screen
    - `explore.tsx` - Explore screen
  - `modal.tsx` - Modal screen example
- `components/` - Reusable React components
  - `ui/` - UI components (IconSymbol component)
  - Component files: external-link, haptic-tab, hello-wave, parallax-scroll-view, themed-text, themed-view
- `hooks/` - Custom React hooks
  - `use-color-scheme.ts` - Color scheme detection
  - `use-color-scheme.web.ts` - Web-specific color scheme
  - `use-theme-color.ts` - Theme color utilities
- `constants/` - App constants and configurations
  - `theme.ts` - Color and font definitions for light/dark themes
- `scripts/` - Build and utility scripts
  - `reset-project.js` - Project reset utility

### Key Technologies
- **Expo Router** - File-based routing system with typed routes enabled
- **React Navigation** - Stack and tab navigation
- **TypeScript** - Type safety with strict mode enabled
- **React Native Reanimated** - Animations and gestures
- **Expo Symbols** - Native icon system with Material Icons fallback
- **React Compiler** - Enabled experiment for performance optimization

### Theme System
The app uses a comprehensive theme system defined in `constants/theme.ts`:
- Light and dark color schemes
- Platform-specific font configurations
- Colors: text, background, tint, icon, tabIcon states
- Theme provider wraps the entire app in `app/_layout.tsx`

### Navigation Structure
- Root stack navigator with tab navigation as anchor
- Tab navigation with Home and Explore tabs
- Modal presentation support
- Haptic feedback on tab interactions

### Component Architecture
- Custom IconSymbol component for cross-platform icons (SF Symbols on iOS, Material Icons elsewhere)
- Theme-aware components using the useColorScheme hook
- Reusable UI components in the components/ui directory
- Haptic feedback integration for better UX

## Project-Specific Notes

### Expo Configuration
The app is configured in `app.json` with:
- App name: "expense" with scheme "expense"
- New Architecture enabled for React Native
- Typed routes and React Compiler experiments enabled
- Platform-specific configurations for iOS, Android, and web
- Splash screen with light/dark theme variants

### Color Scheme Management
The project uses a custom color scheme system:
- Colors are defined in `constants/theme.ts` for both light and dark modes
- Use the `useColorScheme` hook to access the current color scheme
- Theme colors are applied consistently across navigation and components

### Icon Usage
Icons should use the IconSymbol component which provides:
- SF Symbols on iOS for native appearance
- Material Icons fallback on Android and web
- Manual mapping required for SF Symbol names to Material Icons in `components/ui/icon-symbol.tsx`

### File-Based Routing
All new screens should be added to the `app/` directory following Expo Router conventions:
- Use `_layout.tsx` files for layout configuration
- Tab screens go in `app/(tabs)/`
- Modal screens can be defined at the root level
- Routes are typed - update types when adding new screens