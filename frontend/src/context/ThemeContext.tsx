import { createContext, useContext } from 'react';

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }: any) {
  // Always light mode — dark mode has been removed
  const value = {
    theme: 'light',
    isDark: false,
    toggleTheme: () => {},
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export default ThemeContext;
