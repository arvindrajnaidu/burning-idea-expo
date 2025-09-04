import React, { createContext, useContext } from 'react';

// Step 1: Create a context for configuration
const ConfigContext = createContext();

// Step 2: Create a provider component
export const ConfigProvider = ({ children, initialConfig = {} }) => {
  return (
    <ConfigContext.Provider value={initialConfig}>
      {children}
    </ConfigContext.Provider>
  );
};

// Step 3: Create a custom hook to use the config
export const useConfig = () => {
  const config = useContext(ConfigContext);

  if (!config) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }

  return config;
};
