import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FormInput } from '../components/FormInput';
import { useTodo } from '../context/TodoContext';
import { Category } from '../types';
import { CATEGORY_MAX_LENGTH, validateCategoryName } from '../utils/validators';

export const CategoriesScreen: React.FC = () => {
  const { state, addCategory, renameCategory, deleteCategory } = useTodo();

  const [newName, setNewName] = useState('');
  const [newTouched, setNewTouched] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editTouched, setEditTouched] = useState(false);

  const newValidation = useMemo(
    () => validateCategoryName(newName, state.categories),
    [newName, state.categories]
  );

  const editValidation = useMemo(
    () =>
      editingId
        ? validateCategoryName(editingName, state.categories, editingId)
        : { isValid: false, error: null },
    [editingId, editingName, state.categories]
  );

  const taskCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const task of state.tasks) {
      if (task.categoryId) {
        counts.set(task.categoryId, (counts.get(task.categoryId) ?? 0) + 1);
      }
    }
    return counts;
  }, [state.tasks]);

  const handleCreate = () => {
    setNewTouched(true);
    const result = validateCategoryName(newName, state.categories);
    if (!result.isValid) {
      return;
    }
    addCategory(newName);
    setNewName('');
    setNewTouched(false);
  };

  const startEditing = (category: Category) => {
    setEditingId(category.id);
    setEditingName(category.name);
    setEditTouched(false);
  };

  const handleSaveRename = () => {
    if (!editingId) {
      return;
    }
    setEditTouched(true);
    const result = validateCategoryName(
      editingName,
      state.categories,
      editingId
    );
    if (!result.isValid) {
      return;
    }
    renameCategory(editingId, editingName);
    setEditingId(null);
    setEditingName('');
    setEditTouched(false);
  };

  const confirmDelete = (category: Category) => {
    const assignedCount = taskCounts.get(category.id) ?? 0;
    const message =
      assignedCount > 0
        ? `Delete "${category.name}"? ${assignedCount} task(s) will become Uncategorized.`
        : `Delete "${category.name}"?`;

    Alert.alert('Delete Category', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteCategory(category.id),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.createCard}>
        <FormInput
          label="New Category"
          required
          value={newName}
          onChangeText={setNewName}
          onBlur={() => setNewTouched(true)}
          placeholder="e.g., Fitness"
          characterCount={{
            current: newName.trim().length,
            max: CATEGORY_MAX_LENGTH,
          }}
          error={newTouched ? newValidation.error : null}
          helperText="Unique name, up to 20 characters."
          returnKeyType="done"
          onSubmitEditing={handleCreate}
        />

        <Pressable
          onPress={handleCreate}
          disabled={!newValidation.isValid}
          accessibilityRole="button"
          accessibilityState={{ disabled: !newValidation.isValid }}
          accessibilityLabel="Add category"
          style={[
            styles.createButton,
            !newValidation.isValid && styles.buttonDisabled,
          ]}
        >
          <Text style={styles.createButtonText}>Add Category</Text>
        </Pressable>
      </View>

      <FlatList
        data={state.categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No categories</Text>
            <Text style={styles.emptyBody}>
              Create a category above to organize your tasks.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const isEditing = editingId === item.id;
          const count = taskCounts.get(item.id) ?? 0;

          return (
            <View style={styles.categoryRow}>
              {isEditing ? (
                <View style={styles.editContainer}>
                  <FormInput
                    label="Rename Category"
                    required
                    value={editingName}
                    onChangeText={setEditingName}
                    onBlur={() => setEditTouched(true)}
                    characterCount={{
                      current: editingName.trim().length,
                      max: CATEGORY_MAX_LENGTH,
                    }}
                    error={editTouched ? editValidation.error : null}
                  />
                  <View style={styles.editActions}>
                    <Pressable
                      onPress={() => setEditingId(null)}
                      accessibilityRole="button"
                      accessibilityLabel="Cancel rename"
                      style={styles.cancelEditButton}
                    >
                      <Text style={styles.cancelEditText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      onPress={handleSaveRename}
                      disabled={!editValidation.isValid}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: !editValidation.isValid }}
                      accessibilityLabel={`Save name for ${item.name}`}
                      style={[
                        styles.saveEditButton,
                        !editValidation.isValid && styles.buttonDisabled,
                      ]}
                    >
                      <Text style={styles.saveEditText}>Save</Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <View style={styles.rowInner}>
                  <View
                    style={[styles.colorDot, { backgroundColor: item.color }]}
                  />
                  <View style={styles.rowInfo}>
                    <Text style={styles.rowTitle}>{item.name}</Text>
                    <Text style={styles.rowMeta}>
                      {count} {count === 1 ? 'task' : 'tasks'}
                      {item.isDefault ? ' · Default' : ''}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => startEditing(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Rename ${item.name}`}
                    style={styles.iconAction}
                  >
                    <Ionicons name="pencil-outline" size={18} color="#475569" />
                  </Pressable>
                  <Pressable
                    onPress={() => confirmDelete(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${item.name}`}
                    style={styles.iconAction}
                  >
                    <Ionicons name="trash-outline" size={18} color="#BE123C" />
                  </Pressable>
                </View>
              )}
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  createCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  createButton: {
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: '#4338CA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#94A3B8',
    opacity: 0.7,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  categoryRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  rowInfo: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  rowMeta: {
    marginTop: 2,
    fontSize: 12,
    color: '#64748B',
    fontVariant: ['tabular-nums'],
  },
  iconAction: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editContainer: {
    paddingTop: 4,
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelEditButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelEditText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  saveEditButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    backgroundColor: '#4338CA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveEditText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  emptyBody: {
    marginTop: 4,
    fontSize: 14,
    color: '#64748B',
  },
});
