import React from 'react';
import { Text as RNText } from 'react-native';

/**
 * BIText - A responsive text component that supports different variants and themes
 * 
 * @param {Object} props
 * @param {'hero' | 'h3' | 'h4' | 'subtitle' | 'body' | 'caption' | 'small'} props.variant - Text style variant
 * @param {'primary' | 'secondary' | 'accent' | 'muted'} props.color - Text color theme
 * @param {boolean} props.bold - Whether the text should be bold
 * @param {string} props.className - Additional class names
 * @param {React.ReactNode} props.children - Content to render
 * @param {Object} props.rest - Additional props passed to Text component
 */
const BIText = ({
  variant = 'body',
  color = 'primary',
  bold = false,
  className = '',
  children,
  ...rest
}) => {
  // Base text styles
  const baseStyles = "text-base leading-normal";
  
  // Variant styles
  const variantStyles = {
    hero: "text-4xl font-bold leading-tight",
    title: "text-xl font-bold leading-tight",
    subtitle: "text-base leading-snug",
    body: "text-md leading-normal",
    caption: "text-xs leading-normal",
    small: "text-xs leading-tight",
  };
  
  // Color styles that adapt to dark/light mode
  const colorStyles = {
    primary: "text-gray-900 dark:text-white",
    secondary: "text-gray-700 dark:text-gray-200",
    accent: "text-blue-600 dark:text-blue-400",
    muted: "text-gray-500 dark:text-gray-400",
  };
  
  // Font weight
  const fontWeight = bold ? "font-bold" : "";
  
  // Build the className string
  let textClassName = `${baseStyles} ${variantStyles[variant]} ${colorStyles[color]} ${fontWeight} ${className}`.trim();

  return (
    <RNText className={textClassName} {...rest}>
      {children}
    </RNText>
  );
};

export default BIText;