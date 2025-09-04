import React from 'react';
import { Pressable, ActivityIndicator, View } from 'react-native';
import BIText from './BIText';

/**
 * BIButton - A responsive button component that supports different variants and themes
 * 
 * @param {Object} props
 * @param {'primary' | 'secondary' | 'outline' | 'text'} props.variant - Button style variant
 * @param {'default' | 'small' | 'large'} props.size - Button size
 * @param {boolean} props.round - Whether the button should be rounded (circular for icon buttons)
 * @param {boolean} props.disabled - Whether the button is disabled
 * @param {boolean} props.loading - Whether to show a loading indicator
 * @param {function} props.onPress - Function to call when button is pressed
 * @param {string} props.className - Additional class names
 * @param {React.ReactNode} props.children - Content to render
 * @param {React.ReactNode} props.leftIcon - Icon to show before text
 * @param {React.ReactNode} props.rightIcon - Icon to show after text
 * @param {Object} props.rest - Additional props passed to Pressable component
 */
const BIButton = ({
  variant = 'primary',
  size = 'default',
  round = false,
  disabled = false,
  loading = false,
  onPress,
  className = '',
  children,
  leftIcon,
  rightIcon,
  ...rest
}) => {
  // Base button styles
  const baseStyles = "flex flex-row items-center justify-center";
  
  // Border radius styles
  const borderStyles = round ? {
    small: "rounded-full h-8 w-8",
    default: "rounded-full h-10 w-10",
    large: "rounded-full h-12 w-12",
  } : {
    small: "rounded-md",
    default: "rounded-md",
    large: "rounded-md",
  };
  
  // Size styles
  const sizeStyles = round ? {
    small: "",
    default: "",
    large: "",
  } : {
    small: "px-2 py-1",
    default: "px-4 py-2",
    large: "px-6 py-3",
  };
  
  // Variant styles
  const variantStyles = {
    primary: "bg-blue-600 dark:bg-blue-500",
    secondary: "bg-gray-200 dark:bg-gray-700",
    outline: "border border-blue-600 dark:border-blue-400",
    text: "bg-transparent",
  };
  
  // Text colors based on variant
  const textColors = {
    primary: "text-white",
    secondary: "text-gray-800 dark:text-white",
    outline: "text-blue-600 dark:text-blue-400",
    text: "text-blue-600 dark:text-blue-400",
  };
  
  // Disabled styles
  const disabledStyles = disabled ? "opacity-50" : "";
  
  // Active/Pressed styles
  const activeStyles = {
    primary: "active:bg-blue-700 dark:active:bg-blue-600",
    secondary: "active:bg-gray-300 dark:active:bg-gray-600",
    outline: "active:bg-blue-50 dark:active:bg-gray-800",
    text: "active:bg-blue-50 dark:active:bg-gray-800",
  };
  
  // Build the className string
  const buttonClassName = `${baseStyles} ${borderStyles[size]} ${sizeStyles[size]} ${variantStyles[variant]} ${!disabled ? activeStyles[variant] : ''} ${disabledStyles} ${className}`.trim();

  // Determine text size based on button size
  const textSize = {
    small: "small",
    default: "body",
    large: "subtitle",
  };

  return (
    <Pressable
      className={buttonClassName}
      onPress={onPress}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && (
        <ActivityIndicator 
          size="small" 
          color={variant === 'primary' ? 'white' : '#3B82F6'} 
          className={round ? "" : "mr-2"}
        />
      )}
      
      {!loading && leftIcon && !round && (
        <View className="mr-2">{leftIcon}</View>
      )}
      
      {!round && (
        <BIText
          variant={textSize[size]}
          color={variant === 'primary' ? 'primary' : 'accent'}
          bold={size === 'large'}
          className={textColors[variant]}
        >
          {children}
        </BIText>
      )}
      
      {round && !loading && (
        <View className="flex items-center justify-center">
          {leftIcon || children}
        </View>
      )}
      
      {!loading && rightIcon && !round && (
        <View className="ml-2">{rightIcon}</View>
      )}
    </Pressable>
  );
};

export default BIButton;