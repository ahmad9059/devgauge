import { usePathname, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue } from 'react-native-reanimated';

const TABS = ['usage', 'connectors', 'settings'] as const;

/**
 * Horizontal tab changes are handled here instead of the native pager.
 * The pan only activates after a deliberate sideways drag and fails as soon as
 * the finger moves vertically, so scrolling with a little drift never switches
 * tabs. A real horizontal swipe switches during the drag, not after release.
 */
export function TabSwipe({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const current = Math.max(
    0,
    TABS.findIndex((tab) => pathname.endsWith(tab)),
  );
  // One switch per gesture; reset when a new touch starts.
  const switched = useSharedValue(false);

  const go = (direction: -1 | 1) => {
    const next = TABS[current + direction];
    if (next) router.navigate(`/(tabs)/${next}`);
  };

  const pan = Gesture.Pan()
    // Wait for 24 px of horizontal travel before claiming the gesture.
    .activeOffsetX([-24, 24])
    // A vertical drag of 12 px first means the user is scrolling, not swiping.
    .failOffsetY([-12, 12])
    .onBegin(() => {
      switched.value = false;
    })
    .onUpdate((event) => {
      if (switched.value) return;
      const horizontal =
        Math.abs(event.translationX) > Math.abs(event.translationY) * 1.5;
      if (!horizontal || Math.abs(event.translationX) < 60) return;
      switched.value = true;
      runOnJS(go)(event.translationX < 0 ? 1 : -1);
    });

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.fill}>{children}</View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
