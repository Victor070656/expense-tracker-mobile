export function useColorScheme(): 'light' | 'dark' | null | undefined {
  if (typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return undefined;
}