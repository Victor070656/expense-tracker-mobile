# Expense Tracker App

A cross-platform mobile expense tracking application built with Expo and React Native. This app helps users manage their finances by tracking income and expenses with intuitive charts and reports.

## Features

- **Transaction Management**: Add, edit, and delete income and expense transactions
- **Category Tracking**: Organize transactions by categories with visual pie charts
- **Financial Reports**: View comprehensive reports and analytics
- **Cross-Platform**: Works on iOS, Android, and Web
- **Dark/Light Theme**: Adaptive UI with system color scheme support
- **File-Based Routing**: Modern navigation using Expo Router

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Development

### Project Structure

- `app/` - Main application screens using file-based routing
- `components/` - Reusable React components including charts and UI elements
- `hooks/` - Custom React hooks for database and transactions
- `services/` - Database and API services
- `constants/` - App constants and theme configurations

### Key Technologies

- **Expo Router** - File-based routing system
- **React Native** - Cross-platform mobile development
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling with NativeWind
- **SQLite** - Local database for transaction storage

### Reset Project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
