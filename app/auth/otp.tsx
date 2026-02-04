
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { commonStyles, colors, typography, spacing } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { saveUser, User } from '@/utils/storage';

export default function OTPScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams();
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const phoneNumber = params.phoneNumber as string;
  const name = params.name as string;
  const isSignUp = params.isSignUp === 'true';

  const handleVerifyOTP = async () => {
    if (!otp.trim()) {
      Alert.alert(t('common.error'), 'Please enter the OTP');
      return;
    }

    if (otp !== '1234') {
      Alert.alert(t('common.error'), t('auth.otp.invalidOTP'));
      return;
    }

    setIsLoading(true);
    console.log('Verifying OTP:', otp, 'for', phoneNumber);

    try {
      // Create user object
      const user: User = {
        id: Date.now().toString(),
        name: name || 'User',
        phone: phoneNumber,
        lang: 'en', // Default language
      };

      // Save user to storage
      await saveUser(user);
      console.log('User saved successfully:', user);

      // Mock verification delay
      setTimeout(() => {
        setIsLoading(false);
        
        if (isSignUp) {
          // New user - go to land profiling
          console.log('New user - redirecting to land profiling');
          router.replace('/land-profiling');
        } else {
          // Existing user - go to dashboard
          console.log('Existing user - redirecting to dashboard');
          router.replace('/(tabs)');
        }
      }, 1500);

    } catch (error) {
      console.error('Error saving user:', error);
      setIsLoading(false);
      Alert.alert(t('common.error'), 'Failed to save user data. Please try again.');
    }
  };

  const handleResendOTP = () => {
    console.log('Resending OTP to:', phoneNumber);
    Alert.alert(t('common.success'), 'OTP sent successfully!');
  };

  return (
    <View style={commonStyles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <IconSymbol name="lock" size={64} color={colors.primary} />
          <Text style={styles.title}>{t('auth.otp.title')}</Text>
          <Text style={styles.subtitle}>
            {t('auth.otp.subtitle')} {phoneNumber}
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>{t('auth.otp.enterOTP')}</Text>
            <TextInput
              style={[commonStyles.input, styles.otpInput]}
              placeholder="1234"
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
              maxLength={4}
              textAlign="center"
              fontSize={24}
              letterSpacing={8}
            />
          </View>

          <TouchableOpacity
            style={[commonStyles.button, styles.verifyButton]}
            onPress={handleVerifyOTP}
            disabled={isLoading}
          >
            <Text style={[commonStyles.buttonText, styles.verifyButtonText]}>
              {isLoading ? t('common.loading') : t('auth.otp.verify')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resendButton}
            onPress={handleResendOTP}
            disabled={isLoading}
          >
            <Text style={styles.resendButtonText}>{t('auth.otp.resend')}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <IconSymbol name="arrow-back" size={20} color={colors.textSecondary} />
          <Text style={styles.backButtonText}>{t('common.back')}</Text>
        </TouchableOpacity>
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
    ...typography.h2,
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
    alignItems: 'center',
  },
  label: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.md,
    color: colors.text,
  },
  otpInput: {
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 8,
    textAlign: 'center',
    width: 200,
  },
  verifyButton: {
    backgroundColor: colors.primary,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  verifyButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  resendButton: {
    alignItems: 'center',
    padding: spacing.md,
  },
  resendButtonText: {
    ...typography.body,
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
    padding: spacing.md,
  },
  backButtonText: {
    ...typography.body,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
});
