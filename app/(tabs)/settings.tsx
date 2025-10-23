import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
  Animated,
  ScrollView,
  StyleSheet,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useDatabase } from "@/hooks/useDatabase";
import { getSetting, setSetting } from "@/services/database";
import { AppSettings } from "@/types";
import {
  Colors,
  Spacing,
  BorderRadius,
  Shadow,
  Typography,
  CommonStyles,
} from "@/constants/design-system";

const { width } = Dimensions.get("window");

const CURRENCIES = [
  { code: "NGN", symbol: "₦", name: "Nigerian Naira", flag: "🇳🇬" },
  { code: "USD", symbol: "$", name: "US Dollar", flag: "🇺🇸" },
  { code: "EUR", symbol: "€", name: "Euro", flag: "🇪🇺" },
  { code: "GBP", symbol: "£", name: "British Pound", flag: "🇬🇧" },
];

export default function SettingsScreen() {
  const { isInitialized } = useDatabase();
  const [fadeAnim] = useState(new Animated.Value(0));

  const [settings, setSettings] = useState<Partial<AppSettings>>({
    currency: "NGN",
    darkMode: "auto",
    biometricEnabled: false,
    notificationsEnabled: true,
  });

  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (isInitialized) {
      loadSettings();
    }
  }, [isInitialized]);

  const loadSettings = async () => {
    try {
      const loadedSettings = await getSetting("currency");
      if (loadedSettings) {
        const allSettings: Partial<AppSettings> = {};
        const keys: (keyof AppSettings)[] = [
          "currency",
          "darkMode",
          "biometricEnabled",
          "notificationsEnabled",
        ];

        for (const key of keys) {
          const value = await getSetting(key);
          if (value) {
            if (key === "biometricEnabled" || key === "notificationsEnabled") {
              allSettings[key] = value === "true";
            } else {
              allSettings[key] = value as any;
            }
          }
        }

        setSettings(allSettings);
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    }
  };

  const updateSetting = async (
    key: keyof AppSettings,
    value: string | boolean
  ) => {
    try {
      setIsLoading(true);
      const stringValue = typeof value === "boolean" ? value.toString() : value;
      await setSetting(key, stringValue);
      setSettings((prev) => ({ ...prev, [key]: value }));
    } catch {
      Alert.alert("Error", "Failed to update setting");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetData = () => {
    Alert.alert(
      "Reset Data",
      "Are you sure you want to reset all data? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Coming Soon",
              "Data reset functionality will be implemented soon."
            );
          },
        },
      ]
    );
  };

  const handleExportData = () => {
    Alert.alert(
      "Coming Soon",
      "Data export functionality will be implemented soon."
    );
  };

  const getCurrencyDisplay = () => {
    const currency = CURRENCIES.find((c) => c.code === settings.currency);
    return currency
      ? `${currency.flag} ${currency.symbol} ${currency.name}`
      : "Select Currency";
  };

  if (!isInitialized) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={["#667eea", "#764ba2"]}
          style={styles.backgroundGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <View style={styles.loadingIconContainer}>
              <Ionicons name="settings-outline" size={48} color="#fff" />
            </View>
            <Text style={styles.loadingText}>Loading settings...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={["#667eea", "#764ba2"]}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.greeting}>Preferences</Text>
            <Text style={styles.headerTitle}>Settings</Text>
          </View>
          <View style={styles.headerIconContainer}>
            <LinearGradient
              colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.15)"]}
              style={styles.headerIcon}
            >
              <Ionicons name="settings-outline" size={28} color="#fff" />
            </LinearGradient>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Currency Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>General</Text>

            <TouchableOpacity
              style={styles.settingCard}
              onPress={() => setShowCurrencyModal(true)}
            >
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIconContainer,
                    { backgroundColor: "rgba(102, 126, 234, 0.1)" },
                  ]}
                >
                  <Ionicons name="wallet-outline" size={24} color="#667eea" />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Currency</Text>
                  <Text style={styles.settingSubtitle}>
                    {CURRENCIES.find((c) => c.code === settings.currency)
                      ?.name || "Select Currency"}
                  </Text>
                </View>
              </View>
              <View style={styles.settingRight}>
                <Text style={styles.currencyDisplay}>
                  {CURRENCIES.find((c) => c.code === settings.currency)?.flag ||
                    ""}
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
              </View>
            </TouchableOpacity>
          </View>

          {/* Appearance Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Appearance</Text>

            <View style={styles.settingCard}>
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIconContainer,
                    { backgroundColor: "rgba(139, 92, 246, 0.1)" },
                  ]}
                >
                  <Ionicons name="moon-outline" size={24} color="#8b5cf6" />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Theme</Text>
                  <Text style={styles.settingSubtitle}>
                    Choose your preferred theme
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.themeSelector}>
              {(["auto", "light", "dark"] as const).map((mode) => (
                <TouchableOpacity
                  key={mode}
                  style={[
                    styles.themeOption,
                    settings.darkMode === mode && styles.activeThemeOption,
                  ]}
                  onPress={() => updateSetting("darkMode", mode)}
                >
                  <Ionicons
                    name={
                      mode === "auto"
                        ? "phone-portrait-outline"
                        : mode === "light"
                          ? "sunny-outline"
                          : "moon-outline"
                    }
                    size={20}
                    color={settings.darkMode === mode ? "#fff" : "#64748b"}
                  />
                  <Text
                    style={[
                      styles.themeOptionText,
                      settings.darkMode === mode &&
                        styles.activeThemeOptionText,
                    ]}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Security Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Security & Privacy</Text>

            <View style={styles.settingCard}>
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIconContainer,
                    { backgroundColor: "rgba(239, 68, 68, 0.1)" },
                  ]}
                >
                  <Ionicons
                    name="finger-print-outline"
                    size={24}
                    color="#ef4444"
                  />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Biometric Lock</Text>
                  <Text style={styles.settingSubtitle}>
                    Use fingerprint or Face ID
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.biometricEnabled || false}
                onValueChange={(value) =>
                  updateSetting("biometricEnabled", value)
                }
                disabled={isLoading}
                trackColor={{ false: "#e2e8f0", true: "#667eea" }}
                thumbColor="#ffffff"
                ios_backgroundColor="#e2e8f0"
              />
            </View>

            <View style={styles.settingCard}>
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIconContainer,
                    { backgroundColor: "rgba(16, 185, 129, 0.1)" },
                  ]}
                >
                  <Ionicons
                    name="notifications-outline"
                    size={24}
                    color="#10b981"
                  />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Notifications</Text>
                  <Text style={styles.settingSubtitle}>
                    Receive app notifications
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.notificationsEnabled || false}
                onValueChange={(value) =>
                  updateSetting("notificationsEnabled", value)
                }
                disabled={isLoading}
                trackColor={{ false: "#e2e8f0", true: "#10b981" }}
                thumbColor="#ffffff"
                ios_backgroundColor="#e2e8f0"
              />
            </View>
          </View>

          {/* Data Management Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Data Management</Text>

            <TouchableOpacity
              style={styles.settingCard}
              onPress={handleExportData}
            >
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIconContainer,
                    { backgroundColor: "rgba(59, 130, 246, 0.1)" },
                  ]}
                >
                  <Ionicons name="download-outline" size={24} color="#3b82f6" />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Export Data</Text>
                  <Text style={styles.settingSubtitle}>
                    Download your transactions
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.settingCard}
              onPress={handleResetData}
            >
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIconContainer,
                    { backgroundColor: "rgba(239, 68, 68, 0.1)" },
                  ]}
                >
                  <Ionicons name="refresh-outline" size={24} color="#ef4444" />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={[styles.settingTitle, { color: "#ef4444" }]}>
                    Reset Data
                  </Text>
                  <Text style={styles.settingSubtitle}>
                    Clear all transactions
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
            </TouchableOpacity>
          </View>

          {/* About Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>

            <View style={styles.aboutCard}>
              <View style={styles.aboutRow}>
                <View style={styles.aboutLeft}>
                  <Ionicons
                    name="information-circle-outline"
                    size={20}
                    color="#64748b"
                  />
                  <Text style={styles.aboutLabel}>Version</Text>
                </View>
                <Text style={styles.aboutValue}>1.0.0</Text>
              </View>

              <View style={styles.aboutRow}>
                <View style={styles.aboutLeft}>
                  <Ionicons name="code-outline" size={20} color="#64748b" />
                  <Text style={styles.aboutLabel}>Developer</Text>
                </View>
                <Text style={styles.aboutValue}>Expense Tracker Team</Text>
              </View>

              <View style={styles.aboutRow}>
                <View style={styles.aboutLeft}>
                  <Ionicons
                    name="document-text-outline"
                    size={20}
                    color="#64748b"
                  />
                  <Text style={styles.aboutLabel}>License</Text>
                </View>
                <Text style={styles.aboutValue}>MIT</Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Made with ❤️ for better financial management
            </Text>
          </View>

          {/* Bottom Spacing */}
          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Currency Selection Modal */}
        <Modal
          visible={showCurrencyModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowCurrencyModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Currency</Text>
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setShowCurrencyModal(false)}
                >
                  <Ionicons name="close" size={24} color="#64748b" />
                </TouchableOpacity>
              </View>

              {/* Currency List */}
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.currencyList}>
                  {CURRENCIES.map((currency) => (
                    <TouchableOpacity
                      key={currency.code}
                      style={[
                        styles.currencyOption,
                        settings.currency === currency.code &&
                          styles.selectedCurrencyOption,
                      ]}
                      onPress={() => {
                        updateSetting("currency", currency.code);
                        setShowCurrencyModal(false);
                      }}
                    >
                      <View style={styles.currencyLeft}>
                        <Text style={styles.currencyFlag}>{currency.flag}</Text>
                        <View style={styles.currencyInfo}>
                          <Text style={styles.currencyName}>
                            {currency.name}
                          </Text>
                          <Text style={styles.currencyCode}>
                            {currency.symbol} • {currency.code}
                          </Text>
                        </View>
                      </View>
                      {settings.currency === currency.code && (
                        <View style={styles.currencyCheckmark}>
                          <Ionicons name="checkmark" size={16} color="#fff" />
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  backgroundGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: 200,
  },
  safeArea: {
    flex: 1,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  headerContent: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "500",
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.3,
  },
  headerIconContainer: {
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },

  // Scroll View
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },

  // Section
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748b",
    marginBottom: Spacing.md,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Setting Card
  settingCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  settingIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "500",
  },
  settingRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  currencyDisplay: {
    fontSize: 24,
  },

  // Theme Selector
  themeSelector: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  themeOption: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    gap: Spacing.xs,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  activeThemeOption: {
    backgroundColor: "#667eea",
  },
  themeOptionText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748b",
  },
  activeThemeOptionText: {
    color: "#fff",
  },

  // About Card
  aboutCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: Spacing.md,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  aboutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  aboutLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  aboutLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748b",
  },
  aboutValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1e293b",
  },

  // Footer
  footer: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
  },
  footerText: {
    fontSize: 13,
    color: "#94a3b8",
    fontWeight: "500",
    textAlign: "center",
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  loadingText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1e293b",
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
  },

  // Currency List
  currencyList: {
    gap: Spacing.sm,
  },
  currencyOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: Spacing.md,
    borderWidth: 2,
    borderColor: "#f1f5f9",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  selectedCurrencyOption: {
    borderColor: "#667eea",
    backgroundColor: "#f8f9ff",
  },
  currencyLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  currencyFlag: {
    fontSize: 32,
    marginRight: Spacing.md,
  },
  currencyInfo: {
    flex: 1,
  },
  currencyName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 2,
  },
  currencyCode: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "500",
  },
  currencyCheckmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#667eea",
    justifyContent: "center",
    alignItems: "center",
  },
});
