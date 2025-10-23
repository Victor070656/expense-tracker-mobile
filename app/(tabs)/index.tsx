import { Colors, Spacing } from "@/constants/design-system";
import { useDatabase } from "@/hooks/useDatabase";
import {
  useTransactions,
  useTransactionSummary,
} from "@/hooks/useTransactions";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRef } from "react";
import {
  Animated,
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";

const { height, width } = Dimensions.get("window");

export default function DashboardScreen() {
  const { isInitialized, isLoading: dbLoading } = useDatabase();
  const {
    transactions,
    isLoading: txLoading,
    error,
    refreshTransactions,
  } = useTransactions();
  const {
    summary,
    isLoading: summaryLoading,
    updateSummary,
  } = useTransactionSummary();

  const scrollY = useRef(new Animated.Value(0)).current;
  const isLoading = dbLoading || txLoading || summaryLoading;

  const onRefresh = () => {
    refreshTransactions();
    updateSummary();
  };

  const headerScale = scrollY.interpolate({
    inputRange: [0, 150],
    outputRange: [1, 0.92],
    extrapolate: "clamp",
  });

  const cardTranslateY = scrollY.interpolate({
    inputRange: [0, 150],
    outputRange: [0, -30],
    extrapolate: "clamp",
  });

  if (!isInitialized) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={["#667eea", "#764ba2", "#f093fb"]}
          style={styles.gradientOverlay}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={styles.loadingContainer}>
          <View style={styles.loadingSpinner} />
          <Text style={styles.loadingText}>Initializing database...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={["#f093fb", "#f5576c"]}
          style={styles.gradientOverlay}
        />
        <View style={styles.loadingContainer}>
          <Ionicons name="alert-circle" size={60} color="#fff" />
          <Text style={styles.loadingText}>Error: {error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      {/* Animated Background Gradient */}
      <LinearGradient
        colors={["#667eea", "#764ba2"]}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <SafeAreaView style={styles.safeArea}>
        {/* Fixed Header */}
        <Animated.View
          style={[
            styles.fixedHeader,
            {
              transform: [{ scale: headerScale }],
            },
          ]}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Welcome back</Text>
              <Text style={styles.headerTitle}>Expense Tracker</Text>
            </View>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={["#ffecd2", "#fcb69f"]}
                style={styles.avatar}
              >
                <Ionicons name="person" size={24} color="#764ba2" />
              </LinearGradient>
            </View>
          </View>
        </Animated.View>

        {/* Scrollable Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={onRefresh}
              tintColor="#fff"
              colors={["#fff"]}
            />
          }
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false }
          )}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
          {/* Main Balance Card */}
          <Animated.View
            style={[
              styles.balanceCardContainer,
              {
                transform: [{ translateY: cardTranslateY }],
              },
            ]}
          >
            <View style={styles.balanceCard}>
              <LinearGradient
                colors={["rgba(255,255,255,0.25)", "rgba(255,255,255,0.1)"]}
                style={styles.glassCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.balanceHeader}>
                  <Text style={styles.balanceLabel}>Total Balance</Text>
                  <View style={styles.balanceBadge}>
                    <Ionicons name="eye-outline" size={16} color="#fff" />
                  </View>
                </View>

                <Text style={styles.balanceAmount}>
                  ₦{summary.balance.toLocaleString()}
                </Text>

                <View style={styles.trendContainer}>
                  <View style={styles.trendBadge}>
                    <Ionicons name="trending-up" size={14} color="#10b981" />
                    <Text style={styles.trendText}>+12.5%</Text>
                  </View>
                  <Text style={styles.trendPeriod}>vs last month</Text>
                </View>

                {/* Decorative circles */}
                <View style={styles.decorativeCircle1} />
                <View style={styles.decorativeCircle2} />
              </LinearGradient>
            </View>
          </Animated.View>

          {/* Income & Expenses Cards */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <LinearGradient
                  colors={["#10b981", "#059669"]}
                  style={styles.statIconGradient}
                >
                  <Ionicons name="arrow-down" size={20} color="#fff" />
                </LinearGradient>
              </View>
              <Text style={styles.statLabel}>Income</Text>
              <Text style={styles.statValue}>
                ₦{summary.totalIncome.toLocaleString()}
              </Text>
              <View style={styles.statProgress}>
                <View style={[styles.statProgressBar, { width: "70%" }]} />
              </View>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <LinearGradient
                  colors={["#ef4444", "#dc2626"]}
                  style={styles.statIconGradient}
                >
                  <Ionicons name="arrow-up" size={20} color="#fff" />
                </LinearGradient>
              </View>
              <Text style={styles.statLabel}>Expenses</Text>
              <Text style={styles.statValue}>
                ₦{summary.totalExpenses.toLocaleString()}
              </Text>
              <View style={styles.statProgress}>
                <View
                  style={[
                    styles.statProgressBar,
                    { width: "85%", backgroundColor: "#ef4444" },
                  ]}
                />
              </View>
            </View>
          </View>

          {/* Recent Transactions Section */}
          <View style={styles.transactionsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              <View style={styles.sectionIconButton}>
                <Ionicons name="filter" size={18} color="#667eea" />
              </View>
            </View>

            {transactions.length === 0 ? (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconContainer}>
                  <Ionicons name="wallet-outline" size={48} color="#cbd5e1" />
                </View>
                <Text style={styles.emptyTitle}>No transactions yet</Text>
                <Text style={styles.emptyText}>
                  Add your first transaction to start tracking your finances
                </Text>
              </View>
            ) : (
              <View style={styles.transactionsList}>
                {transactions.slice(0, 8).map((t, index) => (
                  <View key={t.id} style={styles.transactionItem}>
                    <View
                      style={[
                        styles.transactionIcon,
                        {
                          backgroundColor:
                            t.type === "income"
                              ? "rgba(16, 185, 129, 0.1)"
                              : "rgba(239, 68, 68, 0.1)",
                        },
                      ]}
                    >
                      <Ionicons
                        name={
                          t.type === "income"
                            ? "arrow-down-circle"
                            : "arrow-up-circle"
                        }
                        size={24}
                        color={t.type === "income" ? "#10b981" : "#ef4444"}
                      />
                    </View>

                    <View style={styles.transactionDetails}>
                      <Text style={styles.transactionTitle}>{t.title}</Text>
                      <View style={styles.transactionMeta}>
                        <View style={styles.categoryBadge}>
                          <Text style={styles.categoryText}>{t.category}</Text>
                        </View>
                        <Text style={styles.transactionDate}>
                          {new Date(t.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.transactionAmountContainer}>
                      <Text
                        style={[
                          styles.transactionAmount,
                          {
                            color: t.type === "income" ? "#10b981" : "#ef4444",
                          },
                        ]}
                      >
                        {t.type === "income" ? "+" : "-"}₦
                        {t.amount.toLocaleString()}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Bottom Spacing */}
          <View style={{ height: 100 }} />
        </ScrollView>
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
    height: height * 0.4,
  },
  gradientOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  safeArea: {
    flex: 1,
  },

  // Header Styles
  fixedHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  avatarContainer: {
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.3)",
  },

  // Scroll Content
  scrollContent: {
    paddingTop: Spacing.md,
  },

  // Balance Card (Glassmorphism)
  balanceCardContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  balanceCard: {
    borderRadius: 28,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  glassCard: {
    padding: Spacing.xl,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.3)",
    overflow: "hidden",
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  balanceLabel: {
    fontSize: 15,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  balanceBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  balanceAmount: {
    fontSize: 42,
    fontWeight: "900",
    color: "#fff",
    marginBottom: Spacing.md,
    letterSpacing: -1,
  },
  trendContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  trendText: {
    color: "#10b981",
    fontWeight: "700",
    fontSize: 13,
  },
  trendPeriod: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "500",
  },
  decorativeCircle1: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.08)",
    top: -30,
    right: -20,
  },
  decorativeCircle2: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.05)",
    bottom: -10,
    left: -10,
  },

  // Stats Cards
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: Spacing.lg,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  statIconContainer: {
    marginBottom: Spacing.md,
  },
  statIconGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1e293b",
    marginBottom: Spacing.sm,
  },
  statProgress: {
    height: 4,
    backgroundColor: "#f1f5f9",
    borderRadius: 2,
    overflow: "hidden",
  },
  statProgressBar: {
    height: "100%",
    backgroundColor: "#10b981",
    borderRadius: 2,
  },

  // Transactions Section
  transactionsSection: {
    paddingHorizontal: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1e293b",
    letterSpacing: -0.5,
  },
  sectionIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
  },

  // Transaction List
  transactionsList: {
    gap: Spacing.sm,
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: Spacing.md,
    borderRadius: 18,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  transactionIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 4,
  },
  transactionMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  categoryBadge: {
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
    textTransform: "capitalize",
  },
  transactionDate: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: "500",
  },
  transactionAmountContainer: {
    alignItems: "flex-end",
  },
  transactionAmount: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },

  // Empty State
  emptyState: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: Spacing.xxl,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: Spacing.xs,
  },
  emptyText: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 20,
  },

  // Loading States
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingSpinner: {
    marginBottom: 10,
  },
  loadingText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
});
