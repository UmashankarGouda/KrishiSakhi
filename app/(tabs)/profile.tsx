
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Picker } from '@react-native-picker/picker';
import { router } from 'expo-router';
import { commonStyles, colors, typography, spacing } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { 
  getUser, 
  getProfile, 
  saveProfile, 
  saveLanguage, 
  clearAllData, 
  User, 
  FarmerProfile 
} from '@/utils/storage';
import { getSoilTypes, calculateRadius } from '@/utils/landCalculations';
import i18n from '@/utils/i18n';

interface ProfileItemProps {
  label: string;
  value: string;
  icon: string;
  onPress?: () => void;
  editable?: boolean;
}

export default function ProfileScreen() {
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editLandSize, setEditLandSize] = useState('1');
  const [editSoilType, setEditSoilType] = useState('');
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'ml'>('en');

  useEffect(() => {
    loadUserData();
    setCurrentLanguage(i18n.language as 'en' | 'ml');
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await getUser();
      const profileData = await getProfile();
      
      setUser(userData);
      setProfile(profileData);
      
      if (profileData) {
        setEditLandSize(profileData.landSize.toString());
        setEditSoilType(profileData.soilType);
      }
      
      console.log('Profile data loaded:', { userData, profileData });
    } catch (error) {
      console.error('Error loading profile data:', error);
    }
  };

  const handleSaveChanges = async () => {
    if (!profile) return;

    try {
      const landSize = parseInt(editLandSize) || 1;
      const updatedProfile: FarmerProfile = {
        ...profile,
        landSize,
        soilType: editSoilType,
      };

      await saveProfile(updatedProfile);
      setProfile(updatedProfile);
      setIsEditing(false);
      
      Alert.alert(t('common.success'), 'Profile updated successfully!');
      console.log('Profile updated:', updatedProfile);
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert(t('common.error'), 'Failed to update profile');
    }
  };

  const handleLanguageChange = async (language: 'en' | 'ml') => {
    try {
      await saveLanguage(language);
      await i18n.changeLanguage(language);
      setCurrentLanguage(language);
      console.log('Language changed to:', language);
    } catch (error) {
      console.error('Error changing language:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      t('profile.logout'),
      'Are you sure you want to logout?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('profile.logout'),
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllData();
              console.log('User logged out');
              router.replace('/auth');
            } catch (error) {
              console.error('Error during logout:', error);
            }
          },
        },
      ]
    );
  };

  const ProfileItem: React.FC<ProfileItemProps> = ({ label, value, icon, onPress, editable = false }) => (
    <TouchableOpacity
      style={styles.profileItem}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.profileItemIcon}>
        <IconSymbol name={icon as any} size={20} color={colors.primary} />
      </View>
      <View style={styles.profileItemContent}>
        <Text style={styles.profileItemLabel}>{label}</Text>
        <Text style={styles.profileItemValue}>{value}</Text>
      </View>
      {(onPress || editable) && (
        <IconSymbol name="chevron-right" size={20} color={colors.textSecondary} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={commonStyles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t('profile.title')}</Text>
        {profile && (
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setIsEditing(!isEditing)}
          >
            <IconSymbol name={isEditing ? 'close' : 'edit'} size={20} color={colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* User Info */}
        {user && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('profile.personalInfo')}</Text>
            <ProfileItem
              label="Name"
              value={user.name}
              icon="person"
            />
            <ProfileItem
              label="Phone"
              value={user.phone}
              icon="phone"
            />
          </View>
        )}

        {/* Farm Info */}
        {profile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('profile.farmInfo')}</Text>
            
            {isEditing ? (
              <View style={styles.editContainer}>
                <View style={styles.editItem}>
                  <Text style={styles.editLabel}>{t('profile.landSize')}</Text>
                  <TextInput
                    style={styles.editInput}
                    value={editLandSize}
                    onChangeText={setEditLandSize}
                    keyboardType="number-pad"
                    placeholder="Land size in acres"
                  />
                  <Text style={styles.editUnit}>acres</Text>
                </View>

                <View style={styles.editItem}>
                  <Text style={styles.editLabel}>Soil Type</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={editSoilType}
                      onValueChange={setEditSoilType}
                      style={styles.picker}
                    >
                      {getSoilTypes().map((type) => (
                        <Picker.Item key={type} label={type} value={type} />
                      ))}
                    </Picker>
                  </View>
                </View>

                <TouchableOpacity
                  style={[commonStyles.button, styles.saveButton]}
                  onPress={handleSaveChanges}
                >
                  <Text style={[commonStyles.buttonText, styles.saveButtonText]}>
                    {t('common.save')}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <ProfileItem
                  label={t('profile.landSize')}
                  value={`${profile.landSize} acres (${calculateRadius(profile.landSize)}m radius)`}
                  icon="landscape"
                  editable
                />
                <ProfileItem
                  label="Soil Type"
                  value={profile.soilType}
                  icon="terrain"
                  editable
                />
                <ProfileItem
                  label="Water Source"
                  value={profile.waterSource}
                  icon="water-drop"
                />
                <ProfileItem
                  label={t('profile.location')}
                  value={`${profile.location.latitude.toFixed(4)}, ${profile.location.longitude.toFixed(4)}`}
                  icon="location-on"
                />
              </>
            )}
          </View>
        )}

        {/* Mock Map Preview */}
        {profile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Farm Location</Text>
            <View style={styles.mockMapPreview}>
              <Text style={styles.mapPreviewText}>
                📍 Farm Location Preview{'\n'}
                Lat: {profile.location.latitude.toFixed(4)}{'\n'}
                Lng: {profile.location.longitude.toFixed(4)}{'\n'}
                Area: {profile.landSize} acres
              </Text>
              <Text style={styles.mapNote}>
                Note: react-native-maps is not supported in Natively.
              </Text>
            </View>
          </View>
        )}

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.settings')}</Text>
          
          <View style={styles.languageContainer}>
            <View style={styles.languageHeader}>
              <IconSymbol name="language" size={20} color={colors.primary} />
              <Text style={styles.languageLabel}>{t('profile.language')}</Text>
            </View>
            <View style={styles.languageButtons}>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  currentLanguage === 'en' && styles.activeLanguageButton,
                ]}
                onPress={() => handleLanguageChange('en')}
              >
                <Text
                  style={[
                    styles.languageButtonText,
                    currentLanguage === 'en' && styles.activeLanguageText,
                  ]}
                >
                  English
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  currentLanguage === 'ml' && styles.activeLanguageButton,
                ]}
                onPress={() => handleLanguageChange('ml')}
              >
                <Text
                  style={[
                    styles.languageButtonText,
                    currentLanguage === 'ml' && styles.activeLanguageText,
                  ]}
                >
                  മലയാളം
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <IconSymbol name="logout" size={20} color={colors.error} />
          <Text style={styles.logoutText}>{t('profile.logout')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  title: {
    ...typography.h2,
  },
  editButton: {
    padding: spacing.sm,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  profileItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  profileItemContent: {
    flex: 1,
  },
  profileItemLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  profileItemValue: {
    ...typography.body,
    fontWeight: '600',
  },
  editContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
  },
  editItem: {
    marginBottom: spacing.lg,
  },
  editLabel: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  editInput: {
    ...commonStyles.input,
    marginBottom: spacing.sm,
  },
  editUnit: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  picker: {
    height: 50,
  },
  saveButton: {
    backgroundColor: colors.primary,
    marginTop: spacing.md,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  mockMapPreview: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  mapPreviewText: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  mapNote: {
    ...typography.caption,
    textAlign: 'center',
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  languageContainer: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  languageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  languageLabel: {
    ...typography.body,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  languageButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  languageButton: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.md,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeLanguageButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  languageButtonText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
  },
  activeLanguageText: {
    color: '#FFFFFF',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.error,
  },
  logoutText: {
    ...typography.body,
    color: colors.error,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
});
