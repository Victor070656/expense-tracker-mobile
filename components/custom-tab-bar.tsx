import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow, Typography } from '@/constants/design-system';

const tabs = [
  { name: 'Dashboard', path: '/(tabs)', icon: 'home' },
  { name: 'Transactions', path: '/(tabs)/transactions', icon: 'list' },
  { name: 'Add', path: '/(tabs)/add', icon: 'add-circle', isSpecial: true },
  { name: 'Reports', path: '/(tabs)/reports', icon: 'bar-chart' },
  { name: 'Settings', path: '/(tabs)/settings', icon: 'settings' },
];

export default function CustomTabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [animatedValues] = useState(
    tabs.map(() => new Animated.Value(0))
  );

  const handleTabPress = (index: number, path: string) => {
    // Animate the tab press
    Animated.sequence([
      Animated.timing(animatedValues[index], {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValues[index], {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();

    router.push(path as any);
  };

  const isActiveTab = (path: string) => {
    if (path === '/(tabs)' && (pathname === '/' || pathname === '/(tabs)')) return true;
    return pathname === path;
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <BlurView intensity={80} tint="light" style={StyleSheet.absoluteFill}>
        <View style={styles.content}>
          {/* Main tab bar */}
          <View style={styles.tabBar}>
            <LinearGradient
              colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
              style={styles.tabBarGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            >
              {/* Active indicator line */}
              <View style={styles.indicatorContainer}>
                {tabs.map((tab) => {
                  const isActive = isActiveTab(tab.path);
                  return (
                    <View
                      key={tab.path}
                      style={[
                        styles.indicatorWrapper,
                        {
                          flex: 1,
                          alignItems: 'center',
                        },
                      ]}
                    >
                      {isActive && <View style={styles.activeIndicator} />}
                    </View>
                  );
                })}
              </View>

              {/* Tab items */}
              <View style={styles.tabItems}>
                {tabs.map((tab, index) => {
                  const isActive = isActiveTab(tab.path);
                  const scale = animatedValues[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 0.95],
                  });

                  return (
                    <TouchableOpacity
                      key={tab.path}
                      style={styles.tabItem}
                      onPress={() => handleTabPress(index, tab.path)}
                      activeOpacity={0.7}
                    >
                      <Animated.View style={[styles.tabContent, { transform: [{ scale }] }]}>
                        {/* Icon container with background for active state */}
                        <View
                          style={[
                            styles.iconContainer,
                            tab.isSpecial && styles.specialIconContainer,
                            isActive && styles.activeIconContainer,
                          ]}
                        >
                          <LinearGradient
                            colors={
                              tab.isSpecial
                                ? [Colors.primary[500], Colors.secondary[500]]
                                : isActive
                                ? [Colors.primary[500], Colors.primary[600]]
                                : ['transparent', 'transparent']
                            }
                            style={styles.iconGradient}
                          >
                            <Ionicons
                              name={tab.icon as any}
                              size={tab.isSpecial ? 32 : 24}
                              color={
                                tab.isSpecial
                                  ? Colors.white
                                  : isActive
                                  ? Colors.white
                                  : Colors.gray[400]
                              }
                            />
                          </LinearGradient>
                        </View>

                        {/* Tab label */}
                        <Text
                          style={[
                            styles.tabLabel,
                            isActive && styles.activeTabLabel,
                            tab.isSpecial && styles.specialTabLabel,
                          ]}
                        >
                          {tab.name}
                        </Text>
                      </Animated.View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </LinearGradient>
          </View>

          {/* Floating shadow effect */}
          <View style={styles.floatingShadow} />
        </View>
      </BlurView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
  },
  content: {
    position: 'relative',
  },
  tabBar: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.xxxl,
    overflow: 'hidden',
    ...Shadow.colored,
    elevation: 20,
    shadowColor: Colors.primary[600],
    shadowOffset: {
      width: 0,
      height: -10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  tabBarGradient: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: BorderRadius.xxxl,
  },
  indicatorContainer: {
    flexDirection: 'row',
    height: 4,
    marginBottom: Spacing.xs,
  },
  indicatorWrapper: {
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    left: '25%',
    width: '50%',
    height: 3,
    backgroundColor: Colors.primary[500],
    borderRadius: 2,
  },
  tabItems: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  tabContent: {
    alignItems: 'center',
    gap: 2,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.gray[100],
  },
  specialIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  activeIconContainer: {
    backgroundColor: 'transparent',
  },
  iconGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabLabel: {
    ...Typography.caption,
    color: Colors.gray[500],
    fontWeight: '600',
    textAlign: 'center',
  },
  activeTabLabel: {
    color: Colors.primary[500],
    fontWeight: '700',
  },
  specialTabLabel: {
    color: Colors.primary[500],
    fontWeight: '700',
  },
  floatingShadow: {
    position: 'absolute',
    bottom: -5,
    left: Spacing.lg + 10,
    right: Spacing.lg + 10,
    height: 20,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 20,
  },
});