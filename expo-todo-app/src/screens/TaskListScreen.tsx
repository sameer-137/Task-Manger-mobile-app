import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { CategoryChip } from '../components/CategoryChip';
import { TaskItem } from '../components/TaskItem';
import { useTodo } from '../context/TodoContext';
import { TaskStatusFilter, TasksStackParamList } from '../types';

type Props = NativeStackScreenProps<TasksStackParamList, 'TaskList'>;

const STATUS_OPTIONS: { value: TaskStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export const TaskListScreen: React.FC<Props> = ({ navigation, route }) => {
  const {
    state,
    filteredTasks,
    toggleTask,
    deleteTask,
    setCategoryFilter,
    setStatusFilter,
    reloadData,
    clearError,
  } = useTodo();

  const routeCategoryId = route.params?.categoryId;

  // Sync optional categoryId route param when navigating from Categories tab
  useEffect(() => {
    if (!routeCategoryId) {
      return;
    }
    const exists = state.categories.some((cat) => cat.id === routeCategoryId);
    setCategoryFilter(exists ? routeCategoryId : null);
  }, [routeCategoryId, state.categories, setCategoryFilter]);

  const categoryMap = useMemo(() => {
    const map = new Map(state.categories.map((cat) => [cat.id, cat]));
    return map;
  }, [state.categories]);

  const taskCountsByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const task of state.tasks) {
      if (task.categoryId) {
        counts.set(task.categoryId, (counts.get(task.categoryId) ?? 0) + 1);
      }
    }
    return counts;
  }, [state.tasks]);

  if (state.isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4338CA" />
        <Text style={styles.loadingText}>Loading your tasks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {state.error ? (
        <View style={styles.errorBanner} accessibilityRole="alert">
          <Text style={styles.errorBannerText}>{state.error}</Text>
          <View style={styles.errorActions}>
            <Pressable
              onPress={() => void reloadData()}
              accessibilityRole="button"
              accessibilityLabel="Retry loading tasks"
              style={styles.retryButton}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </Pressable>
            <Pressable
              onPress={clearError}
              accessibilityRole="button"
              accessibilityLabel="Dismiss error"
              style={styles.dismissButton}
            >
              <Text style={styles.dismissButtonText}>Dismiss</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Category Filter Strip */}
      <View style={styles.filtersSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScrollContent}
        >
          <CategoryChip
            label="All"
            selected={state.selectedCategoryId === null}
            onPress={() => setCategoryFilter(null)}
            count={state.tasks.length}
          />
          {state.categories.map((category) => (
            <CategoryChip
              key={category.id}
              label={category.name}
              color={category.color}
              selected={state.selectedCategoryId === category.id}
              onPress={() => setCategoryFilter(category.id)}
              count={taskCountsByCategory.get(category.id) ?? 0}
            />
          ))}
        </ScrollView>

        {/* Status Segmented Filter */}
        <View style={styles.statusSegmented} accessibilityRole="tablist">
          {STATUS_OPTIONS.map((option) => {
            const active = state.statusFilter === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => setStatusFilter(option.value)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Show ${option.label.toLowerCase()} tasks`}
                style={[styles.statusTab, active && styles.statusTabActive]}
              >
                <Text
                  style={[
                    styles.statusTabText,
                    active && styles.statusTabTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          filteredTasks.length === 0 ? styles.emptyListContent : styles.listContent
        }
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            category={item.categoryId ? categoryMap.get(item.categoryId) : undefined}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onPress={(taskId) => navigation.navigate('TaskDetails', { taskId })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-done-outline" size={40} color="#94A3B8" />
            <Text style={styles.emptyTitle}>
              {state.tasks.length === 0
                ? 'No tasks yet'
                : 'No tasks match your filters'}
            </Text>
            <Text style={styles.emptyBody}>
              {state.tasks.length === 0
                ? 'Create your first task to start organizing your day.'
                : 'Try switching category or status filters above.'}
            </Text>
            {state.tasks.length > 0 ? (
              <Pressable
                onPress={() => {
                  setCategoryFilter(null);
                  setStatusFilter('all');
                }}
                accessibilityRole="button"
                accessibilityLabel="Clear all filters"
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Reset Filters</Text>
              </Pressable>
            ) : null}
          </View>
        }
      />

      {/* Primary Add Task CTA */}
      <View style={styles.bottomActionBar}>
        <Pressable
          onPress={() =>
            navigation.navigate('AddEditTask', {
              categoryId: state.selectedCategoryId ?? undefined,
            })
          }
          accessibilityRole="button"
          accessibilityLabel="Add new task"
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.addButtonPressed,
          ]}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>New Task</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
  errorBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  errorBannerText: {
    fontSize: 13,
    color: '#9F1239',
    fontWeight: '500',
  },
  errorActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  retryButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  retryButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#BE123C',
  },
  dismissButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  dismissButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748B',
  },
  filtersSection: {
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  categoryScrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  statusSegmented: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 4,
  },
  statusTab: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  statusTabActive: {
    backgroundColor: '#FFFFFF',
  },
  statusTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  statusTabTextActive: {
    color: '#0F172A',
  },
  listContent: {
    padding: 16,
    paddingBottom: 96,
  },
  emptyListContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  emptyBody: {
    marginTop: 6,
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  secondaryButton: {
    marginTop: 16,
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  bottomActionBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
  addButton: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: '#4338CA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addButtonPressed: {
    opacity: 0.9,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
