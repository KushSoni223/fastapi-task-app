import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useAuth } from './AuthContext';
import {
  completeTask,
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  taskToNote,
  updateTask,
} from '../services/tasks';
import type { Note } from '../types';

type NotesContextValue = {
  notes: Note[];
  loading: boolean;
  refreshNotes: () => Promise<void>;
  addNote: (title: string, content: string) => Promise<void>;
  updateNote: (id: string, title: string, content: string) => Promise<void>;
  toggleCompleteNote: (id: string) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  fetchNoteById: (id: string) => Promise<Note | undefined>;
  getNote: (id: string) => Note | undefined;
};

const NotesContext = createContext<NotesContextValue | null>(null);

export function NotesProvider({ children }: { children: ReactNode }) {
  const { accessToken } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshNotes = useCallback(async () => {
    if (!accessToken) {
      setNotes([]);
      return;
    }

    setLoading(true);
    try {
      const response = await getTasks(accessToken);
      setNotes(response.tasks.map(taskToNote));
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  const addNote = useCallback(
    async (title: string, content: string) => {
      if (!accessToken) {
        return;
      }

      const response = await createTask(accessToken, {
        title,
        description: content,
        completed: false,
      });
      const note = taskToNote(response.task);
      setNotes((prev) => [note, ...prev]);
    },
    [accessToken],
  );

  const updateNote = useCallback(
    async (id: string, title: string, content: string) => {
      if (!accessToken) {
        return;
      }

      const existing = notes.find((n) => n.id === id);
      const updated = await updateTask(accessToken, Number(id), {
        title,
        description: content,
        completed: existing?.completed ?? false,
      });
      const note = taskToNote(updated);
      setNotes((prev) => prev.map((n) => (n.id === id ? note : n)));
    },
    [accessToken, notes],
  );

  const toggleCompleteNote = useCallback(
    async (id: string) => {
      if (!accessToken) {
        return;
      }

      const updated = await completeTask(accessToken, Number(id));
      const note = taskToNote(updated);
      setNotes((prev) => prev.map((n) => (n.id === id ? note : n)));
    },
    [accessToken],
  );

  const deleteNote = useCallback(
    async (id: string) => {
      if (!accessToken) {
        return;
      }

      await deleteTask(accessToken, Number(id));
      setNotes((prev) => prev.filter((note) => note.id !== id));
    },
    [accessToken],
  );

  const fetchNoteById = useCallback(
    async (id: string) => {
      if (!accessToken) {
        return undefined;
      }

      const task = await getTaskById(accessToken, Number(id));
      const note = taskToNote(task);
      setNotes((prev) => {
        const exists = prev.some((n) => n.id === note.id);
        if (exists) {
          return prev.map((n) => (n.id === note.id ? note : n));
        }
        return [note, ...prev];
      });
      return note;
    },
    [accessToken],
  );

  const getNote = useCallback(
    (id: string) => notes.find((note) => note.id === id),
    [notes],
  );

  const value = useMemo(
    () => ({
      notes,
      loading,
      refreshNotes,
      addNote,
      updateNote,
      toggleCompleteNote,
      deleteNote,
      fetchNoteById,
      getNote,
    }),
    [
      notes,
      loading,
      refreshNotes,
      addNote,
      updateNote,
      toggleCompleteNote,
      deleteNote,
      fetchNoteById,
      getNote,
    ],
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes must be used within NotesProvider');
  }
  return context;
}
