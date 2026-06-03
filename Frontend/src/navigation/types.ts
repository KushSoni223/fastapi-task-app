export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type MainStackParamList = {
  NotesList: undefined;
  NoteForm: { noteId?: string };
};

export type RootStackParamList = AuthStackParamList & MainStackParamList;
