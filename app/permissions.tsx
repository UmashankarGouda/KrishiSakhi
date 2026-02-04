
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { commonStyles, colors, typography, spacing } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { requestAllPermissions, PermissionType } from '@/utils/permissions';
import { setPermissionsShown } from '@/utils/storage';

const permissionIcons: { [key in PermissionType]: string } = {
  camera: 'camera',
  microphone: 'mic',
  location: 'location-on',
  storage: 'folder',
  notifications: 'notifications',
};

export default function PermissionsScreen() {
  const { t } = useTranslation();
  const [isRequesting, setIsRequesting] = useState(false);

  const permissions: { type: PermissionType; title: string; description: string }[] = [
    {
      type: 'camera',
      title: t('permissions.camera.title'),
      description: t('permissions.camera.description'),
    },
    {
      type: 'microphone',
      title: t('permissions.microphone.title'),
      description: t('permissions.microphone.description'),
    },
    {
      type: 'location',
      title: t('permissions.location.title'),
      description: t('permissions.location.description'),
    },
    {
      type: 'storage',
      title: t('permissions.storage.title'),
      description: t('permissions.storage.description'),
    },
    {
      type: 'notifications',
      title: t('permissions.notifications.title'),
      description: t('permissions.notifications.description'),
    },
  ];

  const handleAllowPermissions = async () => {
    setIsRequesting(true);
    console.log('Requesting all permissions...');
    
    try {
      const results = await requestAllPermissions();
      await setPermissionsShown();
      
      const grantedCount = Object.values(results).filter(Boolean).length;
      const totalCount = Object.keys(results).length;
      
      console.log(`Permissions granted: ${grantedCount}/${totalCount}`);
      
      if (grantedCount === totalCount) {
        Alert.alert(
          t('common.success'),
          'All permissions granted successfully!',
          [{ text: t('common.continue'), onPress: () => router.replace('/auth') }]
        );
      } else {
        Alert.alert(
          'Partial Permissions',
          `${grantedCount} out of ${totalCount} permissions were granted. You can continue, but some features may be limited.`,
          [{ text: t('common.continue'), onPress: () => router.replace('/auth') }]
        );
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
      Alert.alert(
        t('common.error'),
        'Failed to request permissions. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsRequesting(false);
    }
  };

  const handleSkip = async () => {
    console.log('Skipping permissions');
    await setPermissionsShown();
    router.replace('/auth');
  };

  return (
    <View style={commonStyles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <IconSymbol name="security" size={64} color={colors.primary} />
          <Text style={styles.title}>{t('permissions.title')}</Text>
          <Text style={styles.subtitle}>{t('permissions.subtitle')}</Text>
        </View>

        <View style={styles.permissionsList}>
          {permissions.map((permission) => (
            <View key={permission.type} style={styles.permissionItem}>
              <View style={styles.permissionIcon}>
                <IconSymbol 
                  name={permissionIcons[permission.type] as any} 
                  size={24} 
                  color={colors.primary} 
                />
              </View>
              <View style={styles.permissionText}>
                <Text style={styles.permissionTitle}>{permission.title}</Text>
                <Text style={styles.permissionDescription}>{permission.description}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[commonStyles.button, styles.allowButton]}
            onPress={handleAllowPermissions}
            disabled={isRequesting}
          >
            <Text style={[commonStyles.buttonText, styles.allowButtonText]}>
              {isRequesting ? t('common.loading') : t('permissions.allowAll')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.skipButton]}
            onPress={handleSkip}
            disabled={isRequesting}
          >
            <Text style={styles.skipButtonText}>{t('permissions.skipForNow')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingTop: spacing.xxl,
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
    lineHeight: 24,
  },
  permissionsList: {
    marginBottom: spacing.xl,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  permissionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  permissionText: {
    flex: 1,
  },
  permissionTitle: {
    ...typography.h3,
    fontSize: 16,
    marginBottom: spacing.xs,
  },
  permissionDescription: {
    ...typography.caption,
    lineHeight: 20,
  },
  buttonContainer: {
    marginTop: spacing.lg,
  },
  allowButton: {
    backgroundColor: colors.primary,
    marginBottom: spacing.md,
  },
  allowButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  skipButton: {
    padding: spacing.md,
    alignItems: 'center',
  },
  skipButtonText: {
    ...typography.body,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
});
