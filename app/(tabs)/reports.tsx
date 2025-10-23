import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Dimensions,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import {
  useTransactions,
  useCategorySpending,
  useTransactionSummary,
} from "@/hooks/useTransactions";
import {
  Colors,
  Spacing,
  BorderRadius,
  Shadow,
  Typography,
  CommonStyles,
} from "@/constants/design-system";

const { width } = Dimensions.get("window");

export default function ReportsScreen() {
  const { transactions, refreshTransactions } = useTransactions();
  const { calculateCategorySpending } = useCategorySpending();
  const { summary, calculateSummary, updateSummary } = useTransactionSummary();
  const [selectedPeriod, setSelectedPeriod] = useState<
    "month" | "year" | "all"
  >("month");
  const [fadeAnim] = useState(new Animated.Value(0));
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (transactions.length > 0) {
      calculateCategorySpending(transactions);
      calculateSummary(transactions);
    }
  }, [transactions, calculateCategorySpending, calculateSummary]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Refresh transactions data
      await refreshTransactions();

      // Update summary calculations
      if (updateSummary) {
        await updateSummary();
      }

      // Recalculate category spending
      if (transactions.length > 0) {
        calculateCategorySpending(transactions);
        calculateSummary(transactions);
      }

      // Add a small delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      Alert.alert("Error", "Failed to refresh analytics data");
    } finally {
      setRefreshing(false);
    }
  };

  const getFilteredTransactions = () => {
    const now = new Date();
    let startDate: Date;

    switch (selectedPeriod) {
      case "month":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case "year":
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      case "all":
      default:
        return transactions;
    }

    return transactions.filter((tx) => new Date(tx.date) >= startDate);
  };

  const getTopCategories = () => {
    const filteredTransactions = getFilteredTransactions();
    const categoryTotals = filteredTransactions
      .filter((tx) => tx.type === "expense")
      .reduce(
        (acc, tx) => {
          acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
          return acc;
        },
        {} as Record<string, number>
      );

    return Object.entries(categoryTotals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([category, amount]) => ({ category, amount }));
  };

  const getMonthlyTrend = () => {
    const monthlyData = transactions
      .filter((tx) => tx.type === "expense")
      .reduce(
        (acc, tx) => {
          const month = tx.date.substring(0, 7);
          if (!acc[month]) {
            acc[month] = 0;
          }
          acc[month] += tx.amount;
          return acc;
        },
        {} as Record<string, number>
      );

    return Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6);
  };

  const filteredTransactions = getFilteredTransactions();
  const topCategories = getTopCategories();
  const monthlyTrend = getMonthlyTrend();

  const incomeCount = filteredTransactions.filter(
    (tx) => tx.type === "income"
  ).length;
  const expenseCount = filteredTransactions.filter(
    (tx) => tx.type === "expense"
  ).length;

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
            <Text style={styles.greeting}>Financial Insights</Text>
            <Text style={styles.headerTitle}>Analytics</Text>
          </View>
          <TouchableOpacity
            style={styles.headerIconContainer}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <LinearGradient
              colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.15)"]}
              style={styles.headerIcon}
            >
              <Ionicons
                name={refreshing ? "sync" : "sync-outline"}
                size={28}
                color="#fff"
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Period Selector */}
        <View style={styles.periodContainer}>
          <View style={styles.periodSelector}>
            {(["month", "year", "all"] as const).map((period) => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.periodChip,
                  selectedPeriod === period && styles.activePeriodChip,
                ]}
                onPress={() => setSelectedPeriod(period)}
              >
                <Text
                  style={[
                    styles.periodChipText,
                    selectedPeriod === period && styles.activePeriodChipText,
                  ]}
                >
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#667eea"
              colors={["#667eea"]}
              progressBackgroundColor="#fff"
            />
          }
        >
          {/* Summary Cards */}
          <View style={styles.summaryContainer}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <View style={styles.summaryCards}>
              {/* Income Card */}
              <View style={styles.summaryCard}>
                <View style={styles.summaryCardHeader}>
                  <View
                    style={[
                      styles.summaryIcon,
                      { backgroundColor: "rgba(16, 185, 129, 0.1)" },
                    ]}
                  >
                    <Ionicons
                      name="arrow-down-circle"
                      size={24}
                      color="#10b981"
                    />
                  </View>
                  <Text style={styles.summaryLabel}>Income</Text>
                </View>
                <Text style={[styles.summaryValue, { color: "#10b981" }]}>
                  ₦{summary.totalIncome.toLocaleString()}
                </Text>
                <View style={styles.summaryBadge}>
                  <Ionicons name="trending-up" size={12} color="#10b981" />
                  <Text style={[styles.summaryBadgeText, { color: "#10b981" }]}>
                    {incomeCount} transactions
                  </Text>
                </View>
              </View>

              {/* Expense Card */}
              <View style={styles.summaryCard}>
                <View style={styles.summaryCardHeader}>
                  <View
                    style={[
                      styles.summaryIcon,
                      { backgroundColor: "rgba(239, 68, 68, 0.1)" },
                    ]}
                  >
                    <Ionicons
                      name="arrow-up-circle"
                      size={24}
                      color="#ef4444"
                    />
                  </View>
                  <Text style={styles.summaryLabel}>Expenses</Text>
                </View>
                <Text style={[styles.summaryValue, { color: "#ef4444" }]}>
                  ₦{summary.totalExpenses.toLocaleString()}
                </Text>
                <View style={styles.summaryBadge}>
                  <Ionicons name="trending-down" size={12} color="#ef4444" />
                  <Text style={[styles.summaryBadgeText, { color: "#ef4444" }]}>
                    {expenseCount} transactions
                  </Text>
                </View>
              </View>
            </View>

            {/* Net Balance Card */}
            <View style={styles.balanceCard}>
              <LinearGradient
                colors={
                  summary.balance >= 0
                    ? ["#10b981", "#059669"]
                    : ["#ef4444", "#dc2626"]
                }
                style={styles.balanceGradient}
              >
                <View style={styles.balanceHeader}>
                  <Text style={styles.balanceLabel}>Net Balance</Text>
                  <View style={styles.balanceIconContainer}>
                    <Ionicons name="wallet-outline" size={20} color="#fff" />
                  </View>
                </View>
                <Text style={styles.balanceValue}>
                  ₦{summary.balance.toLocaleString()}
                </Text>
                <Text style={styles.balanceSubtext}>
                  {summary.balance >= 0
                    ? "You are doing great!"
                    : "Consider reducing expenses"}
                </Text>
              </LinearGradient>
            </View>
          </View>

          {/* Top Expense Categories */}
          <View style={styles.categoriesSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Top Categories</Text>
              <View style={styles.sectionIconButton}>
                <Ionicons name="pie-chart-outline" size={18} color="#667eea" />
              </View>
            </View>

            {topCategories.length === 0 ? (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconContainer}>
                  <Ionicons
                    name="stats-chart-outline"
                    size={48}
                    color="#cbd5e1"
                  />
                </View>
                <Text style={styles.emptyTitle}>No data available</Text>
                <Text style={styles.emptyText}>
                  Add some transactions to see your spending patterns
                </Text>
                <TouchableOpacity
                  style={styles.refreshButton}
                  onPress={handleRefresh}
                >
                  <Ionicons name="refresh-outline" size={20} color="#667eea" />
                  <Text style={styles.refreshButtonText}>Pull to refresh</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.categoriesList}>
                {topCategories.map((item, index) => {
                  const percentage =
                    summary.totalExpenses > 0
                      ? (item.amount / summary.totalExpenses) * 100
                      : 0;

                  const colors = [
                    "#667eea",
                    "#10b981",
                    "#f59e0b",
                    "#ef4444",
                    "#8b5cf6",
                  ];
                  const color = colors[index % colors.length];

                  return (
                    <View key={item.category} style={styles.categoryCard}>
                      <View style={styles.categoryCardHeader}>
                        <View style={styles.categoryRank}>
                          <LinearGradient
                            colors={[color, color + "CC"]}
                            style={styles.categoryRankGradient}
                          >
                            <Text style={styles.categoryRankText}>
                              #{index + 1}
                            </Text>
                          </LinearGradient>
                        </View>
                        <View style={styles.categoryInfo}>
                          <Text style={styles.categoryName}>
                            {item.category}
                          </Text>
                          <Text style={styles.categoryAmount}>
                            ₦{item.amount.toLocaleString()}
                          </Text>
                        </View>
                        <View style={styles.categoryPercentageContainer}>
                          <Text style={[styles.categoryPercentage, { color }]}>
                            {percentage.toFixed(1)}%
                          </Text>
                        </View>
                      </View>
                      <View style={styles.categoryProgressBar}>
                        <View
                          style={[
                            styles.categoryProgressFill,
                            {
                              width: `${percentage}%`,
                              backgroundColor: color,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* Monthly Trend */}
          {monthlyTrend.length > 0 && (
            <View style={styles.trendSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Monthly Trend</Text>
                <View style={styles.sectionIconButton}>
                  <Ionicons
                    name="trending-up-outline"
                    size={18}
                    color="#667eea"
                  />
                </View>
              </View>

              <View style={styles.trendCard}>
                {monthlyTrend.map(([month, amount], index) => {
                  const maxAmount = Math.max(
                    ...monthlyTrend.map(([, amt]) => amt)
                  );
                  const barHeight = (amount / maxAmount) * 120;
                  const date = new Date(month + "-01");
                  const monthName = date.toLocaleDateString("en-US", {
                    month: "short",
                  });

                  return (
                    <View key={month} style={styles.trendItem}>
                      <View style={styles.trendBarContainer}>
                        <View style={[styles.trendBar, { height: barHeight }]}>
                          <LinearGradient
                            colors={["#667eea", "#764ba2"]}
                            style={styles.trendBarGradient}
                          />
                        </View>
                      </View>
                      <Text style={styles.trendMonth}>{monthName}</Text>
                      <Text style={styles.trendAmount}>
                        ₦{(amount / 1000).toFixed(0)}k
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Transaction Stats */}
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Transaction Stats</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <View
                  style={[
                    styles.statIconContainer,
                    { backgroundColor: "rgba(102, 126, 234, 0.1)" },
                  ]}
                >
                  <Ionicons name="receipt-outline" size={24} color="#667eea" />
                </View>
                <Text style={styles.statValue}>
                  {filteredTransactions.length}
                </Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>

              <View style={styles.statCard}>
                <View
                  style={[
                    styles.statIconContainer,
                    { backgroundColor: "rgba(16, 185, 129, 0.1)" },
                  ]}
                >
                  <Ionicons
                    name="arrow-down-outline"
                    size={24}
                    color="#10b981"
                  />
                </View>
                <Text style={styles.statValue}>{incomeCount}</Text>
                <Text style={styles.statLabel}>Income</Text>
              </View>

              <View style={styles.statCard}>
                <View
                  style={[
                    styles.statIconContainer,
                    { backgroundColor: "rgba(239, 68, 68, 0.1)" },
                  ]}
                >
                  <Ionicons name="arrow-up-outline" size={24} color="#ef4444" />
                </View>
                <Text style={styles.statValue}>{expenseCount}</Text>
                <Text style={styles.statLabel}>Expenses</Text>
              </View>
            </View>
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

  // Period Selector
  periodContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  periodSelector: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  periodChip: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 16,
    backgroundColor: "#fff",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  activePeriodChip: {
    backgroundColor: "#667eea",
  },
  periodChipText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#64748b",
  },
  activePeriodChipText: {
    color: "#fff",
  },

  // Scroll View
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },

  // Summary Section
  summaryContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1e293b",
    marginBottom: Spacing.md,
    letterSpacing: -0.5,
  },
  summaryCards: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: Spacing.md,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  summaryCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.xs,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: Spacing.xs,
    letterSpacing: -0.5,
  },
  summaryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  summaryBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },

  // Balance Card
  balanceCard: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  balanceGradient: {
    padding: Spacing.lg,
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  balanceLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "rgba(255,255,255,0.9)",
  },
  balanceIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: "900",
    color: "#fff",
    marginBottom: Spacing.xs,
    letterSpacing: -1,
  },
  balanceSubtext: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "500",
  },

  // Categories Section
  categoriesSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
  },
  categoriesList: {
    gap: Spacing.sm,
  },
  categoryCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: Spacing.md,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  categoryCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  categoryRank: {
    marginRight: Spacing.md,
  },
  categoryRankGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryRankText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#fff",
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 2,
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748b",
  },
  categoryPercentageContainer: {
    alignItems: "flex-end",
  },
  categoryPercentage: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  categoryProgressBar: {
    height: 6,
    backgroundColor: "#f1f5f9",
    borderRadius: 3,
    overflow: "hidden",
  },
  categoryProgressFill: {
    height: "100%",
    borderRadius: 3,
  },

  // Trend Section
  trendSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  trendCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: Spacing.lg,
    flexDirection: "row",
    justifyContent: "space-around",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  trendItem: {
    alignItems: "center",
  },
  trendBarContainer: {
    height: 140,
    justifyContent: "flex-end",
    marginBottom: Spacing.xs,
  },
  trendBar: {
    width: 32,
    borderRadius: 8,
    overflow: "hidden",
    minHeight: 20,
  },
  trendBarGradient: {
    flex: 1,
  },
  trendMonth: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    marginTop: Spacing.xs,
  },
  trendAmount: {
    fontSize: 10,
    fontWeight: "600",
    color: "#94a3b8",
    marginTop: 2,
  },

  // Stats Section
  statsSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  statsGrid: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: Spacing.md,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1e293b",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748b",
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
    marginBottom: Spacing.lg,
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9ff",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: "#667eea",
  },
  refreshButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#667eea",
  },
});
