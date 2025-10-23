import { useColorScheme as useNativewindColorScheme } from 'nativewind';

export function useColorScheme(): 'light' | 'dark' | null | undefined {
  if (typeof window !== 'undefined' && 'matchMedia' in window) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  const nativeWindScheme = useNativewindColorScheme();
  return nativeWindScheme?.colorScheme;
}