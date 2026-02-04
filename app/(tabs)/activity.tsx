
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { commonStyles, colors, typography, spacing } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { getActivities, addActivity, Activity, getUser } from '@/utils/storage';

const activityTypes = ['sowing', 'irrigation', 'spraying', 'pest', 'harvest', 'other'] as const;

export default function ActivityScreen() {
  const { t } = useTranslation();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [activityType, setActivityType] = useState<Activity['type']>('sowing');
  const [description, setDescription] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    try {
      const activityData = await getActivities();
      setActivities(activityData);
      console.log('Activities loaded:', activityData.length);
    } catch (error) {
      console.error('Error loading activities:', error);
    }
  };

  const handleSaveActivity = async () => {
    if (!description.trim()) {
      Alert.alert(t('common.error'), 'Please enter a description');
      return;
    }

    setIsLoading(true);
    console.log('Saving activity:', { activityType, description, photoUri });

    try {
      const user = await getUser();
      if (!user) {
        Alert.alert(t('common.error'), 'User not found');
        return;
      }

      const activity: Activity = {
        id: Date.now().toString(),
        farmerId: user.id,
        type: activityType,
        description: description.trim(),
        photoUri,
        voiceUri: undefined, // Mock voice recording
        createdAt: new Date().toISOString(),
      };

      await addActivity(activity);
      setActivities(prev => [activity, ...prev]);
      
      // Reset form
      setDescription('');
      setPhotoUri(undefined);
      setShowForm(false);
      
      console.log('Activity saved successfully');
      Alert.alert(t('common.success'), 'Activity logged successfully!');
    } catch (error) {
      console.error('Error saving activity:', error);
      Alert.alert(t('common.error'), 'Failed to save activity');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera permission is required to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
        console.log('Photo taken:', result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert(t('common.error'), 'Failed to take photo');
    }
  };

  const handleVoiceInput = () => {
    setIsRecording(!isRecording);
    console.log('Voice recording:', !isRecording ? 'started' : 'stopped');
    
    if (!isRecording) {
      // Mock voice recording
      setTimeout(() => {
        setIsRecording(false);
        const mockVoiceInputs = [
          'Watered the tomato plants in the north field',
          'Applied fertilizer to the wheat crop',
          'Harvested 50kg of potatoes today',
          'Sprayed pesticide on the cotton plants',
          'Planted new seeds in the south field',
        ];
        const randomInput = mockVoiceInputs[Math.floor(Math.random() * mockVoiceInputs.length)];
        setDescription(randomInput);
        Alert.alert('Voice Input', 'Voice converted to text successfully!');
      }, 3000);
    }
  };

  const getActivityIcon = (type: Activity['type']): string => {
    const icons = {
      sowing: 'eco',
      irrigation: 'water-drop',
      spraying: 'spray',
      pest: 'bug-report',
      harvest: 'agriculture',
      other: 'work',
    };
    return icons[type] || 'work';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={commonStyles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t('activity.title')}</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowForm(!showForm)}
        >
          <IconSymbol name={showForm ? 'close' : 'add'} size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Add Activity Form */}
        {showForm && (
          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>{t('activity.addActivity')}</Text>
            
            {/* Activity Type */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('activity.type')}</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={activityType}
                  onValueChange={setActivityType}
                  style={styles.picker}
                >
                  {activityTypes.map((type) => (
                    <Picker.Item
                      key={type}
                      label={t(`activity.types.${type}`)}
                      value={type}
                    />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Description */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('activity.description')}</Text>
              <TextInput
                style={[commonStyles.input, styles.descriptionInput]}
                placeholder="Enter activity details..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Media Buttons */}
            <View style={styles.mediaButtons}>
              <TouchableOpacity
                style={styles.mediaButton}
                onPress={handleTakePhoto}
              >
                <IconSymbol name="camera-alt" size={20} color={colors.primary} />
                <Text style={styles.mediaButtonText}>{t('activity.photo')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.mediaButton, isRecording && styles.recordingButton]}
                onPress={handleVoiceInput}
              >
                <IconSymbol name="mic" size={20} color={isRecording ? '#FFFFFF' : colors.primary} />
                <Text style={[styles.mediaButtonText, isRecording && styles.recordingText]}>
                  {isRecording ? t('chatbot.listening') : t('activity.voice')}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Photo Preview */}
            {photoUri && (
              <View style={styles.photoPreview}>
                <Image source={{ uri: photoUri }} style={styles.previewImage} />
                <TouchableOpacity
                  style={styles.removePhotoButton}
                  onPress={() => setPhotoUri(undefined)}
                >
                  <IconSymbol name="close" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            )}

            {/* Save Button */}
            <TouchableOpacity
              style={[commonStyles.button, styles.saveButton]}
              onPress={handleSaveActivity}
              disabled={isLoading}
            >
              <Text style={[commonStyles.buttonText, styles.saveButtonText]}>
                {isLoading ? t('common.loading') : t('activity.save')}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Activity Timeline */}
        <View style={styles.timelineContainer}>
          <Text style={styles.timelineTitle}>{t('activity.timeline')}</Text>
          
          {activities.length === 0 ? (
            <View style={styles.emptyState}>
              <IconSymbol name="assignment" size={64} color={colors.textSecondary} />
              <Text style={styles.emptyText}>No activities logged yet</Text>
              <Text style={styles.emptySubtext}>Start by adding your first farming activity</Text>
            </View>
          ) : (
            activities.map((activity, index) => (
              <View key={activity.id} style={styles.timelineItem}>
                <View style={styles.timelineIcon}>
                  <IconSymbol
                    name={getActivityIcon(activity.type) as any}
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.timelineContent}>
                  <View style={styles.timelineHeader}>
                    <Text style={styles.activityType}>
                      {t(`activity.types.${activity.type}`)}
                    </Text>
                    <Text style={styles.activityDate}>
                      {formatDate(activity.createdAt)}
                    </Text>
                  </View>
                  <Text style={styles.activityDescription}>
                    {activity.description}
                  </Text>
                  {activity.photoUri && (
                    <Image source={{ uri: activity.photoUri }} style={styles.activityImage} />
                  )}
                  {activity.voiceUri && (
                    <View style={styles.voiceNote}>
                      <IconSymbol name="play-arrow" size={16} color={colors.primary} />
                      <Text style={styles.voiceText}>Voice Note</Text>
                    </View>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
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
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },
  formContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    ...commonStyles.shadow,
  },
  formTitle: {
    ...typography.h3,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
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
  descriptionInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  mediaButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  mediaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    width: '48%',
  },
  recordingButton: {
    backgroundColor: colors.error,
    borderColor: colors.error,
  },
  mediaButtonText: {
    ...typography.body,
    color: colors.primary,
    marginLeft: spacing.sm,
    fontWeight: '600',
  },
  recordingText: {
    color: '#FFFFFF',
  },
  photoPreview: {
    position: 'relative',
    marginBottom: spacing.lg,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  removePhotoButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.error,
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButton: {
    backgroundColor: colors.primary,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  timelineContainer: {
    marginTop: spacing.lg,
  },
  timelineTitle: {
    ...typography.h3,
    marginBottom: spacing.lg,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  emptySubtext: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  timelineIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  activityType: {
    ...typography.body,
    fontWeight: '600',
    color: colors.primary,
  },
  activityDate: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  activityDescription: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  activityImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  voiceNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.sm,
  },
  voiceText: {
    ...typography.caption,
    color: colors.primary,
    marginLeft: spacing.sm,
  },
});
