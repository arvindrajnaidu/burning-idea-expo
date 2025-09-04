import React, {createContext, useContext, useState} from 'react';

// Create a ThemeContext to store the theme values
const ThemeContext = createContext();

// Define your light and dark themes using Tailwind utility classes
const lightTheme = {
  background: 'bg-gray-100',
  text: 'text-gray-900',
  primary: 'bg-blue-500',
  secondary: 'bg-yellow-500',
  accent: 'bg-orange-400',
  success: 'bg-green-500',
  error: 'bg-red-500',
};

const darkTheme = {
  background: 'bg-gray-800',
  text: 'text-gray-100',
  primary: 'bg-blue-400',
  secondary: 'bg-yellow-400',
  accent: 'bg-orange-300',
  success: 'bg-green-400',
  error: 'bg-red-400',
};

// ThemeProvider component to wrap the app and provide the theme
export const ThemeProvider = ({children}) => {
  const [theme, setTheme] = useState(lightTheme);

  // Toggle between light and dark theme
  const toggleTheme = () => {
    setTheme(theme === lightTheme ? darkTheme : lightTheme);
  };

  return (
    <ThemeContext.Provider value={{theme, toggleTheme}}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use the theme
export const useTheme = () => useContext(ThemeContext);
