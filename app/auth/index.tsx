
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { commonStyles, colors, typography, spacing } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';

export default function AuthScreen() {
  const { t } = useTranslation();
  const [isSignUp, setIsSignUp] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOTP = async () => {
    if (!phoneNumber.trim()) {
      Alert.alert(t('common.error'), 'Please enter your phone number');
      return;
    }

    if (isSignUp && !name.trim()) {
      Alert.alert(t('common.error'), 'Please enter your name');
      return;
    }

    setIsLoading(true);
    console.log('Sending OTP for:', phoneNumber, isSignUp ? 'Sign Up' : 'Login');

    // Mock OTP sending delay
    setTimeout(() => {
      setIsLoading(false);
      router.push({
        pathname: '/auth/otp',
        params: {
          phoneNumber,
          name: isSignUp ? name : '',
          isSignUp: isSignUp.toString(),
        },
      });
    }, 1500);
  };

  return (
    <View style={commonStyles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <IconSymbol name="agriculture" size={64} color={colors.primary} />
          <Text style={styles.title}>{t('auth.welcome')}</Text>
          <Text style={styles.subtitle}>{t('auth.subtitle')}</Text>
        </View>

        <View style={styles.form}>
          {isSignUp && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('auth.name')}</Text>
              <TextInput
                style={[commonStyles.input, styles.input]}
                placeholder={t('auth.enterName')}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                autoComplete="name"
              />
            </View>
          )}

          <View style={styles.inputContainer}>
            <Text style={styles.label}>{t('auth.phoneNumber')}</Text>
            <TextInput
              style={[commonStyles.input, styles.input]}
              placeholder={t('auth.enterPhone')}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
              autoComplete="tel"
            />
          </View>

          <TouchableOpacity
            style={[commonStyles.button, styles.otpButton]}
            onPress={handleSendOTP}
            disabled={isLoading}
          >
            <Text style={[commonStyles.buttonText, styles.otpButtonText]}>
              {isLoading ? t('common.loading') : t('auth.sendOTP')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchModeButton}
            onPress={() => setIsSignUp(!isSignUp)}
          >
            <Text style={styles.switchModeText}>
              {isSignUp ? t('auth.existingUser') : t('auth.newUser')}{' '}
              <Text style={styles.switchModeLink}>
                {isSignUp ? t('auth.login') : t('auth.signUp')}
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
    color: colors.text,
  },
  input: {
    fontSize: 16,
  },
  otpButton: {
    backgroundColor: colors.primary,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  otpButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  switchModeButton: {
    alignItems: 'center',
    padding: spacing.md,
  },
  switchModeText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  switchModeLink: {
    color: colors.primary,
    fontWeight: '600',
  },
});
