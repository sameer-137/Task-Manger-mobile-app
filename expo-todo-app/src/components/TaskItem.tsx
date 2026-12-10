import React, { useRef } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { Category, Task } from '../types';

export interface TaskItemProps {
  task: Task;
  category?: Category;
  onToggle: (taskId: string) => void;
  onPress: (taskId: string) => void;
  onDelete: (taskId: string) => void;
}

/**
 * Swipeable task list row with accessible completion checkbox, metadata, and delete confirmation.
 */
export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  category,
  onToggle,
  onPress,
  onDelete,
}) => {
  const swipeableRef = useRef<Swipeable>(null);

  const confirmDelete = () => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${task.title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => swipeableRef.current?.close(),
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(task.id),
        },
      ]
    );
  };

  const renderRightActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.85],
      extrapolate: 'clamp',
    });

    return (
      <Pressable
        onPress={confirmDelete}
        accessibilityRole="button"
        accessibilityLabel={`Delete task ${task.title}`}
        style={styles.swipeDeleteButton}
      >
        <Animated.View style={[styles.swipeDeleteInner, { transform: [{ scale }] }]}>
          <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
          <Text style={styles.swipeDeleteText}>Delete</Text>
        </Animated.View>
      </Pressable>
    );
  };

  const metadataParts: string[] = [];
  metadataParts.push(category ? category.name : 'Uncategorized');
  if (task.dueDate) {
    metadataParts.push(`Due ${task.dueDate}`);
  }
  metadataParts.push(task.completed ? 'Completed' : 'Active');

  return (
    <Swipeable
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      overshootRight={false}
    >
      <View style={styles.rowContainer}>
        <Pressable
          onPress={() => onToggle(task.id)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: task.completed }}
          accessibilityLabel={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
          hitSlop={8}
          style={styles.checkboxHitTarget}
        >
          <View
            style={[
              styles.checkbox,
              task.completed && styles.checkboxChecked,
            ]}
          >
            {task.completed ? (
              <Ionicons name="checkmark" size={16} color="#FFFFFF" />
            ) : null}
          </View>
        </Pressable>

        <Pressable
          onPress={() => onPress(task.id)}
          accessibilityRole="button"
          accessibilityLabel={`Open details for ${task.title}`}
          accessibilityHint="Navigates to task details screen"
          style={styles.contentArea}
        >
          <Text
            numberOfLines={1}
            style={[styles.title, task.completed && styles.titleCompleted]}
          >
            {task.title}
          </Text>
          <Text numberOfLines={1} style={styles.metadata}>
            {metadataParts.join(' · ')}
          </Text>
        </Pressable>

        <Pressable
          onPress={confirmDelete}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${task.title}`}
          hitSlop={8}
          style={styles.deleteButton}
        >
          <Ionicons name="trash-outline" size={18} color="#94A3B8" />
        </Pressable>
      </View>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 10,
    minHeight: 68,
  },
  checkboxHitTarget: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxChecked: {
    backgroundColor: '#4338CA',
    borderColor: '#4338CA',
  },
  contentArea: {
    flex: 1,
    paddingHorizontal: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#64748B',
  },
  metadata: {
    fontSize: 12,
    color: '#64748B',
    fontVariant: ['tabular-nums'],
  },
  deleteButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swipeDeleteButton: {
    backgroundColor: '#BE123C',
    justifyContent: 'center',
    alignItems: 'center',
    width: 84,
    marginBottom: 10,
    borderRadius: 14,
    marginLeft: 8,
  },
  swipeDeleteInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  swipeDeleteText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
