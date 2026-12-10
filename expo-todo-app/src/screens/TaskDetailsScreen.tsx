import React, { useMemo } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTodo } from '../context/TodoContext';
import { TasksStackParamList } from '../types';

type Props = NativeStackScreenProps<TasksStackParamList, 'TaskDetails'>;

export const TaskDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { state, toggleTask, deleteTask } = useTodo();
  const taskId = route.params?.taskId;

  const task = useMemo(
    () => (taskId ? state.tasks.find((item) => item.id === taskId) : undefined),
    [taskId, state.tasks]
  );

  const category = useMemo(
    () =>
      task?.categoryId
        ? state.categories.find((cat) => cat.id === task.categoryId)
        : undefined,
    [task, state.categories]
  );

  // Gracefully handle missing or invalid taskId route parameter
  if (!task) {
    return (
      <View style={styles.missingContainer}>
        <Ionicons name="alert-circle-outline" size={44} color="#64748B" />
        <Text style={styles.missingTitle}>Task Unavailable</Text>
        <Text style={styles.missingBody}>
          This task could not be loaded because its route parameter is missing or
          no longer exists.
        </Text>
        <Pressable
          onPress={() => navigation.navigate('TaskList')}
          accessibilityRole="button"
          accessibilityLabel="Go back to task list"
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>Back to Tasks</Text>
        </Pressable>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to permanently delete "${task.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteTask(task.id);
            navigation.navigate('TaskList');
          },
        },
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.metaLine}>
          {category ? category.name : 'Uncategorized'} ·{' '}
          {task.completed ? 'Completed' : 'Active'}
          {task.dueDate ? ` · Due ${task.dueDate}` : ''}
        </Text>

        <Text style={[styles.title, task.completed && styles.titleCompleted]}>
          {task.title}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.description}>
          {task.description && task.description.trim().length > 0
            ? task.description
            : 'No description provided.'}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.timestampText}>
          Created {new Date(task.createdAt).toLocaleDateString()} · Updated{' '}
          {new Date(task.updatedAt).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => toggleTask(task.id)}
          accessibilityRole="button"
          accessibilityLabel={
            task.completed ? 'Mark task as active' : 'Mark task as completed'
          }
          style={styles.primaryButton}
        >
          <Ionicons
            name={task.completed ? 'refresh-outline' : 'checkmark-outline'}
            size={18}
            color="#FFFFFF"
          />
          <Text style={styles.primaryButtonText}>
            {task.completed ? 'Mark as Active' : 'Mark as Completed'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('AddEditTask', { taskId: task.id })}
          accessibilityRole="button"
          accessibilityLabel="Edit task"
          style={styles.secondaryButton}
        >
          <Ionicons name="create-outline" size={18} color="#0F172A" />
          <Text style={styles.secondaryButtonText}>Edit Task</Text>
        </Pressable>

        <Pressable
          onPress={handleDelete}
          accessibilityRole="button"
          accessibilityLabel="Delete task"
          style={styles.deleteButton}
        >
          <Ionicons name="trash-outline" size={18} color="#BE123C" />
          <Text style={styles.deleteButtonText}>Delete Task</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    backgroundColor: '#F8FAFC',
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 20,
    marginBottom: 20,
  },
  metaLine: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 8,
    fontVariant: ['tabular-nums'],
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 28,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#64748B',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
  },
  description: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
  },
  timestampText: {
    fontSize: 12,
    color: '#94A3B8',
    fontVariant: ['tabular-nums'],
  },
  actions: {
    gap: 10,
  },
  primaryButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#4338CA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  secondaryButtonText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '600',
  },
  deleteButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  deleteButtonText: {
    color: '#BE123C',
    fontSize: 15,
    fontWeight: '600',
  },
  missingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  missingTitle: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  missingBody: {
    marginTop: 8,
    marginBottom: 20,
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
  },
});
