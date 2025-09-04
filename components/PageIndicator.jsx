import React from 'react';
import { View, Animated } from 'react-native';
import { useMemo } from 'react';

const PageIndicator = ({ 
  totalPages, 
  scrollPosition, 
  dotSize = 8,
  spacing = 8,
  activeColor = '#3B82F6',
  inactiveColor = '#D1D5DB'
}) => {
  // Create animated values for each dot
  const animatedValues = useMemo(
    () => Array.from({ length: totalPages }, (_, i) => new Animated.Value(i === 0 ? 1 : 0)),
    [totalPages]
  );

  // Update animations based on scroll position
  React.useEffect(() => {
    const currentPage = Math.floor(scrollPosition);
    const progress = scrollPosition - currentPage;

    // Reset all dots first
    animatedValues.forEach((value, index) => {
      if (index !== currentPage && index !== currentPage + 1) {
        value.setValue(0);
      }
    });

    // Handle last page case
    if (currentPage === totalPages - 1) {
      animatedValues[currentPage].setValue(1);
      animatedValues[currentPage - 1].setValue(0);
    } 
    // Handle normal case
    else {
      animatedValues[currentPage].setValue(1 - progress);
      animatedValues[currentPage + 1].setValue(progress);
    }
  }, [scrollPosition, totalPages, animatedValues]);

  return (
    <View style={{ 
      flexDirection: 'row', 
      alignItems: 'center',
      justifyContent: 'center',
      height: dotSize + spacing * 2,
    }}>
      {Array.from({ length: totalPages }).map((_, index) => {
        // Animate both the size and color of the dot
        const dotScale = animatedValues[index].interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.3],
        });

        const dotColor = animatedValues[index].interpolate({
          inputRange: [0, 1],
          outputRange: [inactiveColor, activeColor],
        });

        return (
          <Animated.View
            key={index}
            style={{
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: dotColor,
              marginHorizontal: spacing / 2,
              transform: [{ scale: dotScale }],
            }}
          />
        );
      })}
    </View>
  );
};

export default PageIndicator;