import React, {createContext, useContext, useState} from 'react';

export const DevContext = createContext();

export default DevProvider = ({children}) => {
  const [inputMode, setInputMode] = useState('keypad');
  const [isPreviewing, setIsPreviewing] = useState(false);
  // const [isRecording, setIsRecording] = useState(false);
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);

  return (
    <DevContext.Provider
      value={{
        isPreviewing,
        // isRecording,
        isMenuExpanded,
        inputMode,
        setIsPreviewing,
        // setIsRecording,
        setIsMenuExpanded,
        setInputMode,
      }}>
      {children}
    </DevContext.Provider>
  );
};

export const useDev = () => useContext(DevContext);
