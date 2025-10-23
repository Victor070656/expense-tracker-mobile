import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  Animated,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTransactions } from "@/hooks/useTransactions";
import { getTransactionById } from "@/services/database";
import { Category, Transaction } from "@/types";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Colors,
  Spacing,
  BorderRadius,
  Shadow,
  Typography,
  CommonStyles,
} from "@/constants/design-system";

const { width } = Dimensions.get("window");

const INCOME_CATEGORIES = [
  { name: Category.SALARY, icon: "wallet", color: "#6C5CE7" },
  { name: Category.FREELANCE, icon: "laptop", color: "#00B894" },
  { name: Category.INVESTMENT, icon: "trending-up", color: "#FDCB6E" },
  { name: Category.BUSINESS, icon: "briefcase", color: "#E17055" },
  { name: Category.RENTAL, icon: "home", color: "#74B9FF" },
  { name: Category.OTHER_INCOME, icon: "add-circle", color: "#55A3FF" },
];

const EXPENSE_CATEGORIES = [
  { name: Category.FOOD, icon: "restaurant", color: "#FF6B6B" },
  { name: Category.TRANSPORT, icon: "car", color: "#4ECDC4" },
  { name: Category.SHOPPING, icon: "cart", color: "#45B7D1" },
  { name: Category.ENTERTAINMENT, icon: "film", color: "#96CEB4" },
  { name: Category.BILLS, icon: "document-text", color: "#FECA57" },
  { name: Category.HEALTHCARE, icon: "medical", color: "#FF9FF3" },
  { name: Category.EDUCATION, icon: "school", color: "#54A0FF" },
  { name: Category.PERSONAL, icon: "person", color: "#48DBFB" },
  { name: Category.GIFTS, icon: "gift", color: "#FD79A8" },
  {
    name: Category.OTHER_EXPENSE,
    icon: "ellipsis-horizontal",
    color: "#A29BFE",
  },
];

export default function EditTransactionScreen() {
  const { editTransaction } = useTransactions();
  const params = useLocalSearchParams();
  const router = useRouter();
  const [fadeAnim] = useState(new Animated.Value(0));

  const id = params.id as string;

  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    type: "expense" as "income" | "expense",
    category: "",
    date: "",
    notes: "",
  });

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadTransactionData = useCallback(
    async (transactionId: string) => {
      try {
        const tx = await getTransactionById(transactionId);

        if (!tx) {
          Alert.alert("Error", "Transaction not found");
          router.back();
          return;
        }

        setTransaction(tx);
        setFormData({
          title: tx.title,
          amount: tx.amount.toString(),
          type: tx.type,
          category: tx.category,
          date: tx.date,
          notes: tx.notes || "",
        });
      } catch {
        Alert.alert("Error", "Failed to load transaction data");
        router.back();
      }
    },
    [router]
  );

  useEffect(() => {
    if (id) {
      loadTransactionData(id);
    }
  }, [id, loadTransactionData]);

  const getAvailableCategories = () => {
    return formData.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }

    if (
      !formData.amount.trim() ||
      isNaN(Number(formData.amount)) ||
      Number(formData.amount) <= 0
    ) {
      newErrors.amount = "Valid amount is required";
    }

    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    if (!formData.date) {
      newErrors.date = "Date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !transaction) {
      return;
    }

    setIsLoading(true);
    try {
      await editTransaction(transaction.id, {
        title: formData.title.trim(),
        amount: Number(formData.amount),
        type: formData.type,
        category: formData.category as Category,
        date: formData.date,
        notes: formData.notes.trim(),
      });

      Alert.alert("Success", "Transaction updated successfully!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Error", "Failed to update transaction. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategorySelect = (category: Category) => {
    setFormData({ ...formData, category });
    setShowCategoryModal(false);
    setErrors({ ...errors, category: "" });
  };

  const getSelectedCategoryDetails = () => {
    const allCategories = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];
    return allCategories.find((cat) => cat.name === formData.category);
  };

  if (!transaction) {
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
              <Ionicons name="create-outline" size={48} color="#fff" />
            </View>
            <Text style={styles.loadingText}>Loading transaction...</Text>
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
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.greeting}>Edit Transaction</Text>
            <Text style={styles.headerTitle}>Update Record</Text>
          </View>
          <View style={styles.headerIconContainer}>
            <LinearGradient
              colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.15)"]}
              style={styles.headerIcon}
            >
              <Ionicons name="create-outline" size={28} color="#fff" />
            </LinearGradient>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Transaction Type Selector */}
          <View style={styles.typeContainer}>
            <Text style={styles.sectionLabel}>Transaction Type</Text>
            <View style={styles.typeSelector}>
              {(["income", "expense"] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeButton,
                    formData.type === type && styles.activeTypeButton,
                  ]}
                  onPress={() =>
                    setFormData({ ...formData, type, category: "" })
                  }
                >
                  <View
                    style={[
                      styles.typeIconContainer,
                      formData.type === type &&
                        (type === "income"
                          ? styles.activeIncomeIcon
                          : styles.activeExpenseIcon),
                    ]}
                  >
                    <Ionicons
                      name={
                        type === "income"
                          ? "arrow-down-circle"
                          : "arrow-up-circle"
                      }
                      size={24}
                      color={formData.type === type ? "#fff" : "#64748b"}
                    />
                  </View>
                  <Text
                    style={[
                      styles.typeButtonText,
                      formData.type === type && styles.activeTypeButtonText,
                    ]}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Form Container */}
          <View style={styles.formContainer}>
            {/* Title Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Title</Text>
              <View
                style={[styles.inputWrapper, errors.title && styles.inputError]}
              >
                <Ionicons
                  name="text-outline"
                  size={20}
                  color="#94a3b8"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter transaction title"
                  placeholderTextColor="#94a3b8"
                  value={formData.title}
                  onChangeText={(text) =>
                    setFormData({ ...formData, title: text })
                  }
                />
              </View>
              {errors.title && (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle" size={14} color="#ef4444" />
                  <Text style={styles.errorText}>{errors.title}</Text>
                </View>
              )}
            </View>

            {/* Amount Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Amount</Text>
              <View
                style={[
                  styles.inputWrapper,
                  errors.amount && styles.inputError,
                ]}
              >
                <Text style={styles.currencySymbol}>₦</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0.00"
                  placeholderTextColor="#94a3b8"
                  value={formData.amount}
                  onChangeText={(text) =>
                    setFormData({ ...formData, amount: text })
                  }
                  keyboardType="numeric"
                />
              </View>
              {errors.amount && (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle" size={14} color="#ef4444" />
                  <Text style={styles.errorText}>{errors.amount}</Text>
                </View>
              )}
            </View>

            {/* Category Selector */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Category</Text>
              <TouchableOpacity
                style={[
                  styles.categorySelector,
                  errors.category && styles.inputError,
                ]}
                onPress={() => setShowCategoryModal(true)}
              >
                {formData.category ? (
                  <View style={styles.selectedCategory}>
                    <View
                      style={[
                        styles.selectedCategoryIcon,
                        {
                          backgroundColor:
                            getSelectedCategoryDetails()?.color + "20",
                        },
                      ]}
                    >
                      <Ionicons
                        name={getSelectedCategoryDetails()?.icon as any}
                        size={20}
                        color={getSelectedCategoryDetails()?.color}
                      />
                    </View>
                    <Text style={styles.selectedCategoryText}>
                      {formData.category}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.categorySelectorPlaceholder}>
                    <Ionicons
                      name="grid-outline"
                      size={20}
                      color="#94a3b8"
                      style={styles.inputIcon}
                    />
                    <Text style={styles.categorySelectorText}>
                      Select category
                    </Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
              </TouchableOpacity>
              {errors.category && (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle" size={14} color="#ef4444" />
                  <Text style={styles.errorText}>{errors.category}</Text>
                </View>
              )}
            </View>

            {/* Date Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Date</Text>
              <View
                style={[styles.inputWrapper, errors.date && styles.inputError]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color="#94a3b8"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#94a3b8"
                  value={formData.date}
                  onChangeText={(text) =>
                    setFormData({ ...formData, date: text })
                  }
                />
              </View>
              {errors.date && (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle" size={14} color="#ef4444" />
                  <Text style={styles.errorText}>{errors.date}</Text>
                </View>
              )}
            </View>

            {/* Notes Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes (Optional)</Text>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="document-text-outline"
                  size={20}
                  color="#94a3b8"
                  style={[styles.inputIcon, styles.textareaIcon]}
                />
                <TextInput
                  style={[styles.input, styles.textareaInput]}
                  placeholder="Add any additional notes..."
                  placeholderTextColor="#94a3b8"
                  value={formData.notes}
                  onChangeText={(text) =>
                    setFormData({ ...formData, notes: text })
                  }
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => router.back()}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={20}
                  color="#64748b"
                />
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSubmit}
                disabled={isLoading}
              >
                <LinearGradient
                  colors={["#667eea", "#764ba2"]}
                  style={styles.saveGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  <Text style={styles.saveButtonText}>
                    {isLoading ? "Saving..." : "Save Changes"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Category Selection Modal */}
        <Modal
          visible={showCategoryModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowCategoryModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Category</Text>
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setShowCategoryModal(false)}
                >
                  <Ionicons name="close" size={24} color="#64748b" />
                </TouchableOpacity>
              </View>

              {/* Categories Grid */}
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.categoryGrid}>
                  {getAvailableCategories().map((category) => (
                    <TouchableOpacity
                      key={category.name}
                      style={[
                        styles.categoryOption,
                        formData.category === category.name &&
                          styles.selectedCategoryOption,
                      ]}
                      onPress={() => handleCategorySelect(category.name)}
                    >
                      <View
                        style={[
                          styles.categoryOptionIcon,
                          { backgroundColor: category.color + "20" },
                        ]}
                      >
                        <Ionicons
                          name={category.icon as any}
                          size={24}
                          color={category.color}
                        />
                      </View>
                      <Text
                        style={[
                          styles.categoryOptionName,
                          formData.category === category.name &&
                            styles.selectedCategoryOptionName,
                        ]}
                      >
                        {category.name}
                      </Text>
                      {formData.category === category.name && (
                        <View style={styles.categoryCheckmark}>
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  greeting: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "500",
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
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
    paddingBottom: 100,
  },

  // Type Selector
  typeContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  typeSelector: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  typeButton: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: Spacing.md,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  activeTypeButton: {
    transform: [{ scale: 1.02 }],
  },
  typeIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  activeIncomeIcon: {
    backgroundColor: "#10b981",
  },
  activeExpenseIcon: {
    backgroundColor: "#ef4444",
  },
  typeButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#64748b",
  },
  activeTypeButtonText: {
    color: "#1e293b",
  },

  // Form Container
  formContainer: {
    paddingHorizontal: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: Spacing.sm,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  inputError: {
    borderColor: "#ef4444",
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  textareaIcon: {
    alignSelf: "flex-start",
    marginTop: 4,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#1e293b",
    fontWeight: "500",
    paddingVertical: 8,
  },
  textareaInput: {
    minHeight: 80,
    textAlignVertical: "top",
    paddingTop: 8,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: "700",
    color: "#667eea",
    marginRight: Spacing.xs,
  },

  // Category Selector
  categorySelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  categorySelectorPlaceholder: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  categorySelectorText: {
    fontSize: 15,
    color: "#94a3b8",
    fontWeight: "500",
  },
  selectedCategory: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  selectedCategoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.sm,
  },
  selectedCategoryText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1e293b",
  },

  // Error
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
    gap: 4,
  },
  errorText: {
    fontSize: 12,
    color: "#ef4444",
    fontWeight: "600",
  },

  // Action Buttons
  buttonContainer: {
    flexDirection: "row",
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  cancelButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#64748b",
  },
  saveButton: {
    flex: 1,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#667eea",
    shadowOpacity: 0.3,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  saveGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#fff",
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
    maxHeight: "80%",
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

  // Category Grid
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  categoryOption: {
    width: (width - Spacing.lg * 2 - Spacing.sm) / 2,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#f1f5f9",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  selectedCategoryOption: {
    borderColor: "#667eea",
    backgroundColor: "#f8f9ff",
  },
  categoryOptionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  categoryOptionName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1e293b",
    textAlign: "center",
  },
  selectedCategoryOptionName: {
    color: "#667eea",
  },
  categoryCheckmark: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#667eea",
    justifyContent: "center",
    alignItems: "center",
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
});
