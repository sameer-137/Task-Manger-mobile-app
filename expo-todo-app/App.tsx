import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TodoProvider } from './src/context/TodoContext';
import { AppNavigator } from './src/navigation/AppNavigator';

/**
 * Application root wrapping GestureHandler, SafeAreaProvider, TodoProvider, and Navigation.
 */
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <TodoProvider>
          <StatusBar style="dark" />
          <AppNavigator />
        </TodoProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
