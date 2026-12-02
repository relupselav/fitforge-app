import { useEffect, useState, type PropsWithChildren } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

type CollapsibleProps = PropsWithChildren<{ expanded: boolean }>;

/** Reveals its content by animating height and opacity. */
export function Collapsible({ expanded, children }: CollapsibleProps) {
  const [contentHeight, setContentHeight] = useState(0);
  const [progress] = useState(() => new Animated.Value(expanded ? 1 : 0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: expanded ? 1 : 0,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      // Height can't be animated by the native driver.
      useNativeDriver: false,
    }).start();
  }, [expanded, progress]);

  return (
    <Animated.View
      accessibilityElementsHidden={!expanded}
      importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
      style={[
        styles.clip,
        {
          height: progress.interpolate({ inputRange: [0, 1], outputRange: [0, contentHeight] }),
          opacity: progress,
        },
      ]}>
      {/* Absolutely positioned so it keeps its natural height while the container animates. */}
      <View style={styles.content} onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}>
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  content: { position: 'absolute', top: 0, left: 0, right: 0 },
});
