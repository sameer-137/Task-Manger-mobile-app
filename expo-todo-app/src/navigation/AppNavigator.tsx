import React from 'react';
import { LinkingOptions, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { RootTabParamList } from '../types';
import { TasksStackNavigator } from './TasksStackNavigator';
import { CategoriesScreen } from '../screens/CategoriesScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { NotFoundScreen } from '../screens/NotFoundScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

/**
 * Deep linking configuration with wildcard fallback to NotFoundScreen
 * so invalid or unknown routes never crash the app.
 */
const linking: LinkingOptions<RootTabParamList> = {
  prefixes: ['taskflow://', 'https://taskflow.app'],
  config: {
    screens: {
      TasksTab: {
        screens: {
          TaskList: 'tasks',
          AddEditTask: 'tasks/edit/:taskId?',
          TaskDetails: 'tasks/:taskId',
          NotFound: '*',
        },
      },
      CategoriesTab: 'categories',
      SettingsTab: 'settings',
      NotFound: '*',
    },
  },
};

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer linking={linking}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: '#FFFFFF' },
          headerTitleStyle: { fontWeight: '700', fontSize: 17, color: '#0F172A' },
          headerShadowVisible: false,
          tabBarActiveTintColor: '#4338CA',
          tabBarInactiveTintColor: '#64748B',
          tabBarStyle: {
            backgroundColor: '#FFFFFF',
            borderTopColor: '#E2E8F0',
            height: 64,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
          tabBarIcon: ({ focused, color, size }) => {
            if (route.name === 'TasksTab') {
              return (
                <Ionicons
                  name={focused ? 'checkbox' : 'checkbox-outline'}
                  size={size}
                  color={color}
                />
              );
            }
            if (route.name === 'CategoriesTab') {
              return (
                <Ionicons
                  name={focused ? 'folder' : 'folder-outline'}
                  size={size}
                  color={color}
                />
              );
            }
            if (route.name === 'SettingsTab') {
              return (
                <Ionicons
                  name={focused ? 'settings' : 'settings-outline'}
                  size={size}
                  color={color}
                />
              );
            }
            return <Ionicons name="alert-circle-outline" size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name="TasksTab"
          component={TasksStackNavigator}
          options={{
            title: 'Tasks',
            headerShown: false,
            tabBarAccessibilityLabel: 'Tasks tab',
          }}
        />
        <Tab.Screen
          name="CategoriesTab"
          component={CategoriesScreen}
          options={{
            title: 'Categories',
            tabBarAccessibilityLabel: 'Categories tab',
          }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsScreen}
          options={{
            title: 'Settings',
            tabBarAccessibilityLabel: 'Settings tab',
          }}
        />
        <Tab.Screen
          name="NotFound"
          component={NotFoundScreen}
          options={{
            title: 'Not Found',
            // Hide from bottom tab bar; reachable only via unknown routes/deep links
            tabBarButton: () => null,
            tabBarItemStyle: { display: 'none' },
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
