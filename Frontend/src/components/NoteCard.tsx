import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import type { Note } from '../types';

type NoteCardProps = {
  note: Note;
  onPress: () => void;
  onToggleComplete: () => void;
  onDelete: () => void;
};

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function NoteCard({ note, onPress, onToggleComplete, onDelete }: NoteCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        note.completed && styles.cardCompleted,
        pressed && styles.pressed,
      ]}
    >
      <Pressable
        accessibilityLabel={note.completed ? 'Mark as incomplete' : 'Mark as complete'}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: note.completed }}
        hitSlop={8}
        onPress={onToggleComplete}
        style={({ pressed }) => [
          styles.completeButton,
          note.completed && styles.completeButtonActive,
          pressed && styles.completePressed,
        ]}
      >
        {note.completed ? (
          <Ionicons color="#FFFFFF" name="checkmark" size={18} />
        ) : null}
      </Pressable>

      <View style={styles.content}>
        <Text
          numberOfLines={1}
          style={[styles.title, note.completed && styles.textCompleted]}
        >
          {note.title}
        </Text>
        <Text
          numberOfLines={2}
          style={[styles.body, note.completed && styles.textCompleted]}
        >
          {note.content}
        </Text>
        <Text style={styles.date}>{formatDate(note.updatedAt)}</Text>
      </View>

      <Pressable
        accessibilityLabel="Delete note"
        accessibilityRole="button"
        hitSlop={8}
        onPress={onDelete}
        style={({ pressed }) => [styles.deleteButton, pressed && styles.deletePressed]}
      >
        <Ionicons color={colors.danger} name="trash-outline" size={20} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardCompleted: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.92,
  },
  completeButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 2,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  completeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  completePressed: {
    opacity: 0.7,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  body: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  textCompleted: {
    opacity: 0.55,
    textDecorationLine: 'line-through',
  },
  date: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  deleteButton: {
    alignItems: 'center',
    backgroundColor: colors.dangerLight,
    borderRadius: 10,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  deletePressed: {
    opacity: 0.7,
  },
});
