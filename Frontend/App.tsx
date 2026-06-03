import { StatusBar } from 'expo-status-bar';

import { AuthProvider } from './src/context/AuthContext';
import { NotesProvider } from './src/context/NotesContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <NotesProvider>
        <AppNavigator />
        <StatusBar style="dark" />
      </NotesProvider>
    </AuthProvider>
  );
}
