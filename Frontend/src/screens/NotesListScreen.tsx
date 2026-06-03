import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { EmptyState } from '../components/EmptyState';
import { NoteCard } from '../components/NoteCard';
import { ApiError, useAuth } from '../context/AuthContext';
import { useNotes } from '../context/NotesContext';
import { getProfileMe } from '../services/profile';
import type { MainStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<MainStackParamList, 'NotesList'>;

export function NotesListScreen({ navigation }: Props) {
  const { user, accessToken, logout } = useAuth();
  const { notes, loading, refreshNotes, deleteNote, toggleCompleteNote } = useNotes();
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    refreshNotes().catch((error) => {
      console.log('[NotesListScreen] Load tasks failed:', error);
    });

    getProfileMe(accessToken)
      .then((profile) => {
        console.log('[NotesListScreen] Profile /me response:', profile);
      })
      .catch((error) => {
        console.log('[NotesListScreen] Profile /me failed:', error);
      });
  }, [accessToken, refreshNotes]);

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return notes;
    }

    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query),
    );
  }, [notes, search]);

  const handleToggleComplete = async (id: string) => {
    try {
      await toggleCompleteNote(id);
      console.log('[NotesListScreen] Task completion toggled');
    } catch (error) {
      console.log('[NotesListScreen] Toggle complete failed:', error);
      Alert.alert(
        'Update failed',
        error instanceof ApiError
          ? error.message
          : 'Unable to update task status.',
      );
    }
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Delete note', `Delete "${title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteNote(id);
            console.log('[NotesListScreen] Task deleted');
          } catch (error) {
            console.log('[NotesListScreen] Delete failed:', error);
            Alert.alert(
              'Delete failed',
              error instanceof ApiError
                ? error.message
                : 'Unable to delete note.',
            );
          }
        },
      },
    ]);
  };

  const handleLogout = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            console.log('[NotesListScreen] Logout successful');
          } catch (error) {
            console.log('[NotesListScreen] Logout failed:', error);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name ?? 'there'}</Text>
          <Text style={styles.headerTitle}>My Notes</Text>
        </View>
        <Pressable
          accessibilityLabel="Sign out"
          accessibilityRole="button"
          onPress={handleLogout}
          style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
        >
          <Ionicons color={colors.textSecondary} name="log-out-outline" size={22} />
        </Pressable>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons color={colors.textMuted} name="search-outline" size={20} />
        <TextInput
          onChangeText={setSearch}
          placeholder="Search notes..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
          value={search}
        />
        {search.length > 0 ? (
          <Pressable hitSlop={8} onPress={() => setSearch('')}>
            <Ionicons color={colors.textMuted} name="close-circle" size={20} />
          </Pressable>
        ) : null}
      </View>

      <FlatList
        contentContainerStyle={
          filteredNotes.length === 0 && !loading ? styles.emptyList : styles.list
        }
        data={filteredNotes}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          loading ? null : (
            <EmptyState
            subtitle={
              search
                ? 'Try a different search term.'
                : 'Tap the + button below to create your first note.'
            }
            title={search ? 'No notes found' : 'No notes yet'}
          />
          )
        }
        renderItem={({ item }) => (
          <NoteCard
            note={item}
            onDelete={() => handleDelete(item.id, item.title)}
            onPress={() => navigation.navigate('NoteForm', { noteId: item.id })}
            onToggleComplete={() => handleToggleComplete(item.id)}
          />
        )}
        showsVerticalScrollIndicator={false}
      />

      <Pressable
        accessibilityLabel="Create note"
        accessibilityRole="button"
        onPress={() => navigation.navigate('NoteForm', {})}
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
      >
        <Ionicons color="#FFFFFF" name="add" size={28} />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  greeting: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: 4,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  logoutButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  pressed: {
    opacity: 0.7,
  },
  searchWrap: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
    marginHorizontal: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: 16,
  },
  list: {
    gap: 12,
    paddingBottom: 100,
    paddingHorizontal: 20,
  },
  emptyList: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  fab: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 28,
    bottom: 28,
    elevation: 6,
    height: 56,
    justifyContent: 'center',
    position: 'absolute',
    right: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    width: 56,
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
});
