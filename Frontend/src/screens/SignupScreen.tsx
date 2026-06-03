import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { ApiError, useAuth } from '../context/AuthContext';
import type { AuthStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

export function SignupScreen({ navigation }: Props) {
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    form?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    const nextErrors: typeof errors = {};

    if (!name.trim()) {
      nextErrors.name = 'Name is required';
    }

    if (!email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      nextErrors.email = 'Enter a valid email';
    }

    if (!password) {
      nextErrors.password = 'Password is required';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await signup(name.trim(), email.trim(), password);
      console.log('[SignupScreen] Registration successful');
    } catch (error) {
      console.log('[SignupScreen] Registration failed:', error);
      const message =
        error instanceof ApiError
          ? error.message
          : 'Something went wrong. Check your connection and try again.';
      setErrors({ form: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons color={colors.text} name="arrow-back" size={22} />
          </Pressable>

          <View style={styles.header}>
            <View style={styles.logo}>
              <Ionicons color={colors.primary} name="person-add-outline" size={32} />
            </View>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Start organizing your notes today</Text>
          </View>

          <View style={styles.form}>
            {errors.form ? <Text style={styles.formError}>{errors.form}</Text> : null}
            <Input
              autoCapitalize="words"
              autoComplete="name"
              editable={!loading}
              error={errors.name}
              label="Full name"
              onChangeText={setName}
              placeholder="John Doe"
              value={name}
            />
            <Input
              autoCapitalize="none"
              autoComplete="email"
              editable={!loading}
              error={errors.email}
              keyboardType="email-address"
              label="Email"
              onChangeText={setEmail}
              placeholder="you@example.com"
              value={email}
            />
            <Input
              autoCapitalize="none"
              autoComplete="new-password"
              editable={!loading}
              error={errors.password}
              label="Password"
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              secureTextEntry
              value={password}
            />
            <Input
              autoCapitalize="none"
              autoComplete="new-password"
              editable={!loading}
              error={errors.confirmPassword}
              label="Confirm password"
              onChangeText={setConfirmPassword}
              placeholder="Re-enter your password"
              secureTextEntry
              value={confirmPassword}
            />
            <Button label="Sign Up" loading={loading} onPress={handleSignup} />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <Pressable disabled={loading} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.link}>Sign in</Text>
            </Pressable>
          </View>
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
  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 12,
    padding: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logo: {
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: 20,
    height: 72,
    justifyContent: 'center',
    marginBottom: 20,
    width: 72,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 16,
    textAlign: 'center',
  },
  form: {
    gap: 16,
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
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    marginTop: 28,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  link: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
});
