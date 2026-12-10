import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormInput } from '../components/FormInput';
import { CategoryChip } from '../components/CategoryChip';
import { useTodo } from '../context/TodoContext';
import { TasksStackParamList } from '../types';
import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  validateDueDate,
  validateTaskDescription,
  validateTaskForm,
  validateTaskTitle,
} from '../utils/validators';

type Props = NativeStackScreenProps<TasksStackParamList, 'AddEditTask'>;

type TouchedFields = {
  title: boolean;
  description: boolean;
  dueDate: boolean;
};

export const AddEditTaskScreen: React.FC<Props> = ({ navigation, route }) => {
  const { state, addTask, updateTask } = useTodo();

  const taskId = route.params?.taskId;
  const routeCategoryId = route.params?.categoryId;

  const existingTask = useMemo(
    () => (taskId ? state.tasks.find((t) => t.id === taskId) : undefined),
    [taskId, state.tasks]
  );

  const isEditing = Boolean(taskId);
  const isInvalidTaskParam = Boolean(taskId && !existingTask);

  // Determine initial category safely if a categoryId param was supplied
  const initialCategoryId = useMemo(() => {
    if (existingTask) {
      return existingTask.categoryId;
    }
    if (
      routeCategoryId &&
      state.categories.some((cat) => cat.id === routeCategoryId)
    ) {
      return routeCategoryId;
    }
    return state.categories[0]?.id ?? null;
  }, [existingTask, routeCategoryId, state.categories]);

  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [description, setDescription] = useState(
    existingTask?.description ?? ''
  );
  const [dueDate, setDueDate] = useState(existingTask?.dueDate ?? '');
  const [categoryId, setCategoryId] = useState<string | null>(initialCategoryId);
  const [touched, setTouched] = useState<TouchedFields>({
    title: false,
    description: false,
    dueDate: false,
  });

  const validation = useMemo(
    () => validateTaskForm({ title, description, dueDate }),
    [title, description, dueDate]
  );

  // Gracefully handle invalid taskId passed in route params
  if (isInvalidTaskParam) {
    return (
      <View style={styles.fallbackContainer}>
        <Text style={styles.fallbackTitle}>Task Not Found</Text>
        <Text style={styles.fallbackBody}>
          The task you tried to edit could not be found or was already deleted.
        </Text>
        <Pressable
          onPress={() => navigation.navigate('TaskList')}
          accessibilityRole="button"
          accessibilityLabel="Return to task list"
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>Back to Tasks</Text>
        </Pressable>
      </View>
    );
  }

  const handleSubmit = () => {
    setTouched({ title: true, description: true, dueDate: true });
    const result = validateTaskForm({ title, description, dueDate });

    if (!result.isValid) {
      return;
    }

    if (existingTask) {
      updateTask({
        id: existingTask.id,
        title,
        description,
        categoryId,
        dueDate,
        completed: existingTask.completed,
      });
    } else {
      addTask({
        title,
        description,
        categoryId,
        dueDate,
      });
    }

    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <FormInput
          label="Title"
          required
          value={title}
          onChangeText={setTitle}
          onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
          placeholder="e.g., Review architecture proposal"
          maxLength={TITLE_MAX_LENGTH + 10}
          characterCount={{ current: title.trim().length, max: TITLE_MAX_LENGTH }}
          error={touched.title ? validateTaskTitle(title).error : null}
          helperText="3 to 60 characters."
          returnKeyType="next"
        />

        <FormInput
          label="Description"
          value={description}
          onChangeText={setDescription}
          onBlur={() => setTouched((prev) => ({ ...prev, description: true }))}
          placeholder="Optional notes, checklists, or context..."
          multiline
          characterCount={{
            current: description.trim().length,
            max: DESCRIPTION_MAX_LENGTH,
          }}
          error={
            touched.description
              ? validateTaskDescription(description).error
              : null
          }
          helperText="Optional. Up to 250 characters."
        />

        <FormInput
          label="Due Date"
          value={dueDate}
          onChangeText={setDueDate}
          onBlur={() => setTouched((prev) => ({ ...prev, dueDate: true }))}
          placeholder="YYYY-MM-DD"
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
          autoCorrect={false}
          error={touched.dueDate ? validateDueDate(dueDate).error : null}
          helperText="Optional. Format: YYYY-MM-DD (cannot be in the past)."
        />

        <View style={styles.categorySection}>
          <Text style={styles.categoryLabel}>Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            <CategoryChip
              label="None"
              color="#64748B"
              selected={categoryId === null}
              onPress={() => setCategoryId(null)}
            />
            {state.categories.map((cat) => (
              <CategoryChip
                key={cat.id}
                label={cat.name}
                color={cat.color}
                selected={categoryId === cat.id}
                onPress={() => setCategoryId(cat.id)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Cancel and return"
            style={styles.cancelButton}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>

          <Pressable
            onPress={handleSubmit}
            disabled={!validation.isValid}
            accessibilityRole="button"
            accessibilityState={{ disabled: !validation.isValid }}
            accessibilityLabel={isEditing ? 'Save task changes' : 'Create task'}
            style={[
              styles.submitButton,
              !validation.isValid && styles.submitButtonDisabled,
            ]}
          >
            <Text style={styles.submitButtonText}>
              {isEditing ? 'Save Changes' : 'Create Task'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 10,
  },
  categoryRow: {
    paddingVertical: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
  },
  submitButton: {
    flex: 2,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#4338CA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#94A3B8',
    opacity: 0.7,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  fallbackContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  fallbackTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  fallbackBody: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 20,
  },
  primaryButton: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#4338CA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
