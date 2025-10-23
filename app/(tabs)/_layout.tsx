import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { Colors, Shadow } from "@/constants/design-system";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary[500],
        tabBarInactiveTintColor: Colors.gray[500],
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          Platform.OS === "ios" && styles.tabBarIOS,
          Platform.OS === "android" && styles.tabBarAndroid,
        ],
        tabBarItemStyle: styles.tabBarItem,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarBackground: () => (
          <BlurView
            intensity={90}
            style={StyleSheet.absoluteFill}
            tint="light"
          />
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ focused }) => (
            <View style={styles.iconContainer}>
              <Ionicons
                name={focused ? "home" : "home-outline"}
                size={focused ? 26 : 24}
                color={focused ? Colors.primary[500] : Colors.gray[400]}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: "Transactions",
          tabBarIcon: ({ focused }) => (
            <View style={styles.iconContainer}>
              <Ionicons
                name={focused ? "list" : "list-outline"}
                size={focused ? 26 : 24}
                color={focused ? Colors.primary[500] : Colors.gray[400]}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: "Add",
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconContainer, styles.addIconContainer]}>
              <Ionicons
                name="add"
                size={focused ? 28 : 26}
                color={Colors.white}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: "Reports",
          tabBarIcon: ({ focused }) => (
            <View style={styles.iconContainer}>
              <Ionicons
                name={focused ? "bar-chart" : "bar-chart-outline"}
                size={focused ? 26 : 24}
                color={focused ? Colors.primary[500] : Colors.gray[400]}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ focused }) => (
            <View style={styles.iconContainer}>
              <Ionicons
                name={focused ? "settings" : "settings-outline"}
                size={focused ? 26 : 24}
                color={focused ? Colors.primary[500] : Colors.gray[400]}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    bottom: 5,
    left: 10,
    right: 10,
    height: 80,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderTopWidth: 0,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    overflow: "hidden",
    ...Shadow.colored,
    elevation: 15,
    shadowColor: Colors.primary[600],
    shadowOffset: {
      width: 0,
      height: -8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  tabBarIOS: {
    height: 85,
    paddingBottom: 20,
    paddingTop: 10,
  },
  tabBarAndroid: {
    height: 75,
    paddingBottom: 15,
    paddingTop: 8,
  },
  tabBarItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 4,
    minHeight: 60,
  },
  tabBarLabel: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 2,
    letterSpacing: -0.2,
    textAlign: "center",
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
    marginBottom: 10,
  },
  addIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: Colors.primary[500],
    borderRadius: 24,
    shadowColor: Colors.primary[600],
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
