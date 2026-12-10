import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useTodo } from '../context/TodoContext';
import { RootTabParamList } from '../types';

type Props = BottomTabScreenProps<RootTabParamList, 'SettingsTab'>;

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { state, reloadData, resetAllData } = useTodo();

  const completedCount = state.tasks.filter((t) => t.completed).length;
  const activeCount = state.tasks.length - completedCount;

  const handleReset = () => {
    Alert.alert(
      'Reset App Data',
      'This will delete all tasks and restore the default categories (Personal, Work, Shopping).',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            void resetAllData();
          },
        },
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Workspace Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{activeCount}</Text>
            <Text style={styles.summaryLabel}>Active Tasks</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{completedCount}</Text>
            <Text style={styles.summaryLabel}>Completed</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{state.categories.length}</Text>
            <Text style={styles.summaryLabel}>Categories</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Storage & Diagnostics</Text>
        <Pressable
          onPress={() => void reloadData()}
          accessibilityRole="button"
          accessibilityLabel="Reload tasks from AsyncStorage"
          style={styles.actionRow}
        >
          <Text style={styles.actionText}>Reload from Local Storage</Text>
        </Pressable>

        <Pressable
          onPress={() =>
            navigation.navigate('NotFound', {
              attemptedRoute: 'taskflow://unknown-route',
            })
          }
          accessibilityRole="button"
          accessibilityLabel="Preview 404 Not Found screen"
          style={styles.actionRow}
        >
          <Text style={styles.actionText}>Test Unknown Route (404 Fallback)</Text>
        </Pressable>

        <Pressable
          onPress={handleReset}
          accessibilityRole="button"
          accessibilityLabel="Clear all tasks and restore default categories"
          style={[styles.actionRow, styles.dangerRow]}
        >
          <Text style={styles.dangerText}>Reset All Data</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#F8FAFC',
    flexGrow: 1,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 14,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  summaryLabel: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  actionRow: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    justifyContent: 'center',
    marginBottom: 10,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  dangerRow: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
    marginBottom: 0,
  },
  dangerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#BE123C',
  },
});
