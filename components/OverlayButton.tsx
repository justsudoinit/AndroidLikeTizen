import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, PanResponder, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TIZEN_BLUE = '#0066CC';

interface OverlayButtonProps {
  onPress: () => void;
  onLongPress: () => void;
}

export default function OverlayButton({ onPress, onLongPress }: OverlayButtonProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [corner, setCorner] = useState<'top-right' | 'bottom-right' | 'bottom-left' | 'top-left'>('top-right');
  const pan = useState(new Animated.ValueXY({ x: 0, y: 0 }))[0];

  const panResponder = React.useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          pan.setOffset({ x: pan.x._value, y: pan.y._value });
          pan.setValue({ x: 0, y: 0 });
        },
        onPanResponderMove: Animated.event(
          [
            null,
            { dx: pan.x, dy: pan.y },
          ],
          { useNativeDriver: false }
        ),
        onPanResponderRelease: (_, gesture) => {
          pan.flattenOffset();
          // Snap to nearest corner
          const { width, height } = getScreenDimensions();
          const btnSize = 56;
          const margin = 20;
          
          let newX = pan.x._value;
          let newY = pan.y._value;
          let newCorner: typeof corner = 'top-right';

          // Determine closest corner
          const corners = [
            { x: margin, y: margin, name: 'top-left' as const },
            { x: width - btnSize - margin, y: margin, name: 'top-right' as const },
            { x: margin, y: height - btnSize - margin - 100, name: 'bottom-left' as const },
            { x: width - btnSize - margin, y: height - btnSize - margin - 100, name: 'bottom-right' as const },
          ];

          let minDist = Infinity;
          for (const c of corners) {
            const dist = Math.hypot(pan.x._value - c.x, pan.y._value - c.y);
            if (dist < minDist) {
              minDist = dist;
              newX = c.x;
              newY = c.y;
              newCorner = c.name;
            }
          }

          Animated.spring(pan, {
            toValue: { x: newX, y: newY },
            useNativeDriver: false,
            tension: 100,
            friction: 8,
          }).start();

          setCorner(newCorner);
        },
      }),
    []
  );

  const getScreenDimensions = () => {
    // This is approximate - in reality we'd use Dimensions API
    return { width: 800, height: 480 };
  };

  const handleLongPress = () => {
    // Cycle through corners
    const corners: typeof corner[] = ['top-right', 'bottom-right', 'bottom-left', 'top-left'];
    const currentIndex = corners.indexOf(corner);
    const nextCorner = corners[(currentIndex + 1) % corners.length];
    
    const { width, height } = getScreenDimensions();
    const btnSize = 56;
    const margin = 20;
    
    const cornerPositions = {
      'top-left': { x: margin, y: margin },
      'top-right': { x: width - btnSize - margin, y: margin },
      'bottom-left': { x: margin, y: height - btnSize - margin - 100 },
      'bottom-right': { x: width - btnSize - margin, y: height - btnSize - margin - 100 },
    };

    const nextPos = cornerPositions[nextCorner];
    Animated.spring(pan, {
      toValue: nextPos,
      useNativeDriver: false,
      tension: 100,
      friction: 8,
    }).start();
    
    setCorner(nextCorner);
    onLongPress();
  };

  // Initial position based on corner
  useEffect(() => {
    const { width, height } = getScreenDimensions();
    const btnSize = 56;
    const margin = 20;
    
    const cornerPositions = {
      'top-left': { x: margin, y: margin },
      'top-right': { x: width - btnSize - margin, y: margin },
      'bottom-left': { x: margin, y: height - btnSize - margin - 100 },
      'bottom-right': { x: width - btnSize - margin, y: height - btnSize - margin - 100 },
    };

    const pos = cornerPositions[corner];
    pan.setValue(pos);
  }, [corner]);

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateX: pan.x }, { translateY: pan.y }] }
      ]}
      {...panResponder.panHandlers}
    >
      <TouchableOpacity
        style={styles.button}
        onPress={onPress}
        onLongPress={handleLongPress}
        activeOpacity={0.8}
      >
        <Ionicons name="logo-android" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 9999,
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: TIZEN_BLUE,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 2,
    borderColor: 'rgba(0, 102, 204, 0.8)',
  },
});