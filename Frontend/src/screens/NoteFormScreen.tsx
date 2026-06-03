import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '../components/Button';
import { ApiError, useAuth } from '../context/AuthContext';
import { useNotes } from '../context/NotesContext';
import type { MainStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<MainStackParamList, 'NoteForm'>;

export function NoteFormScreen({ navigation, route }: Props) {
  const { noteId } = route.params;
  const isEditing = Boolean(noteId);
  const { getNote, fetchNoteById, addNote, updateNote, deleteNote, toggleCompleteNote } =
    useNotes();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [completed, setCompleted] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const [loadingNote, setLoadingNote] = useState(false);

  useEffect(() => {
    if (!noteId) {
      return;
    }

    const note = getNote(noteId);
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setCompleted(note.completed);
      return;
    }

    setLoadingNote(true);
    fetchNoteById(noteId)
      .then((fetched) => {
        if (fetched) {
          setTitle(fetched.title);
          setContent(fetched.content);
          setCompleted(fetched.completed);
        }
      })
      .catch((error) => {
        console.log('[NoteFormScreen] Load task failed:', error);
        setErrors({
          form:
            error instanceof ApiError
              ? error.message
              : 'Unable to load this note.',
        });
      })
      .finally(() => {
        setLoadingNote(false);
      });
  }, [noteId, getNote, fetchNoteById]);

  const handleSave = async () => {
    const nextErrors: typeof errors = {};

    if (!title.trim()) {
      nextErrors.title = 'Title is required';
    }

    if (!content.trim()) {
      nextErrors.content = 'Content is required';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (isEditing && noteId) {
      setLoading(true);
      setErrors({});
      try {
        await updateNote(noteId, title.trim(), content.trim());
        console.log('[NoteFormScreen] Task updated');
        navigation.goBack();
      } catch (error) {
        const message =
          error instanceof ApiError
            ? error.message
            : 'Something went wrong. Please try again.';
        setErrors({ form: message });
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await addNote(title.trim(), content.trim());
      console.log('[NoteFormScreen] Task created');
      navigation.goBack();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Something went wrong. Please try again.';
      setErrors({ form: message });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async () => {
    if (!noteId) {
      return;
    }

    setLoading(true);
    try {
      await toggleCompleteNote(noteId);
      setCompleted((prev) => !prev);
      console.log('[NoteFormScreen] Task completion toggled');
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to update task status.';
      Alert.alert('Update failed', message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    if (!noteId) {
      return;
    }

    Alert.alert('Delete note', 'This note will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            await deleteNote(noteId);
            console.log('[NoteFormScreen] Task deleted');
            navigation.goBack();
          } catch (error) {
            const message =
              error instanceof ApiError
                ? error.message
                : 'Unable to delete note.';
            Alert.alert('Delete failed', message);
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <Ionicons color={colors.text} name="arrow-back" size={22} />
        </Pressable>
        <Text style={styles.screenTitle}>{isEditing ? 'Edit Note' : 'New Note'}</Text>
        {isEditing ? (
          <Pressable
            accessibilityLabel="Delete note"
            accessibilityRole="button"
            onPress={handleDelete}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          >
            <Ionicons color={colors.danger} name="trash-outline" size={22} />
          </Pressable>
        ) : (
          <View style={styles.iconSpacer} />
        )}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {errors.form ? <Text style={styles.formError}>{errors.form}</Text> : null}

          {isEditing ? (
            <Pressable
              accessibilityLabel={completed ? 'Mark as incomplete' : 'Mark as complete'}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: completed }}
              disabled={loading || loadingNote}
              onPress={handleToggleComplete}
              style={({ pressed }) => [
                styles.completeRow,
                completed && styles.completeRowActive,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.completeCheckbox,
                  completed && styles.completeCheckboxActive,
                ]}
              >
                {completed ? (
                  <Ionicons color="#FFFFFF" name="checkmark" size={18} />
                ) : null}
              </View>
              <Text style={styles.completeLabel}>
                {completed ? 'Completed' : 'Mark as complete'}
              </Text>
            </Pressable>
          ) : null}

          <View style={styles.field}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              editable={!loading && !loadingNote}
              onChangeText={setTitle}
              placeholder="Note title"
              placeholderTextColor={colors.textMuted}
              style={[styles.titleInput, errors.title ? styles.inputError : null]}
              value={title}
            />
            {errors.title ? <Text style={styles.error}>{errors.title}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Content</Text>
            <TextInput
              editable={!loading && !loadingNote}
              multiline
              onChangeText={setContent}
              placeholder="Write your note here..."
              placeholderTextColor={colors.textMuted}
              style={[styles.contentInput, errors.content ? styles.inputError : null]}
              textAlignVertical="top"
              value={content}
            />
            {errors.content ? <Text style={styles.error}>{errors.content}</Text> : null}
          </View>

          <Button
            label={isEditing ? 'Save Changes' : 'Create Note'}
            loading={loading}
            onPress={handleSave}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  iconButton: {
    alignItems: 'center',
    borderRadius: 10,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  iconSpacer: {
    width: 40,
  },
  pressed: {
    opacity: 0.7,
  },
  screenTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  container: {
    gap: 20,
    padding: 20,
    paddingBottom: 40,
  },
  formError: {
    backgroundColor: colors.dangerLight,
    borderRadius: 10,
    color: colors.danger,
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    textAlign: 'center',
  },
  completeRow: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 14,
  },
  completeRowActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  completeCheckbox: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 2,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  completeCheckboxActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  completeLabel: {
    color: colors.text,
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  field: {
    gap: 8,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  titleInput: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  contentInput: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.text,
    fontSize: 16,
    lineHeight: 24,
    minHeight: 220,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inputError: {
    borderColor: colors.danger,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
});
