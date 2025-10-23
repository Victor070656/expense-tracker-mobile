
### 🚀 Prompt:

**Build a complete Expense Tracker App using React Native (Expo) and SQLite as the local database.**

#### 🔧 Core Requirements:

* Use **React Native (Expo)** for the frontend.
* Use **SQLite (expo-sqlite)** for offline data storage.
* Follow **clean, modular code structure** (screens, components, services, database).
* Apply **modern UI design** with Tailwind (via `nativewind`) or custom styling.

#### 📱 App Features:

1. **Dashboard Screen**

   * Show total income, total expenses, and current balance.
   * Use animated charts (e.g., `react-native-svg-charts` or `victory-native`) to visualize spending trends.

2. **Add Transaction**

   * Add new income or expense with:

     * Title
     * Amount
     * Category (Food, Transport, Bills, etc.)
     * Date (use date picker)
     * Notes (optional)
   * Validate all fields before saving.
   * Store data in **SQLite**.

3. **Transaction List**

   * Display all transactions (with infinite scroll or pagination).
   * Filter by date range or category.
   * Search bar for quick lookup.
   * Swipe left/right to **edit** or **delete** entries.

4. **Edit & Delete**

   * Allow editing of any transaction record.
   * Confirm before deleting (with modal).

5. **Reports**

   * Monthly and category-based spending charts.
   * Summary: Top 3 expense categories this month.

6. **Backup & Restore**

   * Export SQLite database as `.db` or `.json`.
   * Import data for restore.

7. **Dark Mode**

   * Toggle between light/dark themes with persistent preference (stored locally).

8. **Settings Screen**

   * Manage currency (₦, $, €, £).
   * Toggle dark mode.
   * Reset all data (with confirmation).

#### 💡 Bonus Features (Optional but Impressive):

* Add biometric authentication (via `expo-local-authentication`) for opening the app.
* Include push notifications/reminders (via `expo-notifications`) to log daily expenses.
* Support multiple profiles (e.g., personal vs business).
* Allow data sync with cloud backup (using Supabase or Firebase later).

#### 🧩 Technical Details:

* Use **TypeScript** for better type safety.
* Implement **custom hooks** for database operations (`useDatabase`, `useTransactions`).
* Create reusable UI components: Button, Card, Chart, Modal, Input.
* Follow **MVVM** or **Controller-Service** architecture for clarity.

#### 🎨 UI & Design Notes:

* Clean, minimal, and professional layout.
* Use consistent color palette (primary, success, danger, neutral).
* Use icons from `@expo/vector-icons` or `lucide-react-native`.
* Include small animations using `react-native-reanimated` or `moti`.

