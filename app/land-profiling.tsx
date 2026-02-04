
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Picker } from '@react-native-picker/picker';
import { commonStyles, colors, typography, spacing } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { 
  calculateRadius, 
  getMockLocation, 
  getSoilTypes, 
  getWaterSources, 
  getWeatherConditions, 
  getPestRisks 
} from '@/utils/landCalculations';
import { saveProfile, FarmerProfile, getUser } from '@/utils/storage';

export default function LandProfilingScreen() {
  const { t } = useTranslation();
  const [location, setLocation] = useState(getMockLocation());
  const [landSize, setLandSize] = useState(1);
  const [soilType, setSoilType] = useState(getSoilTypes()[0]);
  const [waterSource, setWaterSource] = useState(getWaterSources()[0]);
  const [weather, setWeather] = useState(getWeatherConditions()[0]);
  const [pestRisk, setPestRisk] = useState(getPestRisks()[0]);
  const [isLoading, setIsLoading] = useState(false);

  const radius = calculateRadius(landSize);

  const handleLocationDetect = () => {
    console.log('Detecting location...');
    // Mock location detection
    const mockLocation = getMockLocation();
    setLocation(mockLocation);
    Alert.alert(t('common.success'), 'Location detected successfully!');
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    console.log('Saving farm profile...');

    try {
      const user = await getUser();
      if (!user) {
        Alert.alert(t('common.error'), 'User not found. Please login again.');
        router.replace('/auth');
        return;
      }

      const profile: FarmerProfile = {
        id: Date.now().toString(),
        farmerId: user.id,
        location,
        landSize,
        soilType,
        waterSource,
        weather,
        pestRisk,
        createdAt: new Date().toISOString(),
      };

      await saveProfile(profile);
      console.log('Profile saved successfully:', profile);

      // Mock save delay
      setTimeout(() => {
        setIsLoading(false);
        Alert.alert(
          t('common.success'),
          'Farm profile saved successfully!',
          [{ text: t('common.continue'), onPress: () => router.replace('/(tabs)') }]
        );
      }, 1500);

    } catch (error) {
      console.error('Error saving profile:', error);
      setIsLoading(false);
      Alert.alert(t('common.error'), 'Failed to save profile. Please try again.');
    }
  };

  return (
    <View style={commonStyles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <IconSymbol name="map" size={64} color={colors.primary} />
          <Text style={styles.title}>{t('landProfiling.title')}</Text>
          <Text style={styles.subtitle}>{t('landProfiling.subtitle')}</Text>
        </View>

        {/* Location Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('landProfiling.location.title')}</Text>
          <View style={styles.mockMap}>
            <Text style={styles.mapText}>
              📍 Mock Map View{'\n'}
              Lat: {location.latitude.toFixed(4)}{'\n'}
              Lng: {location.longitude.toFixed(4)}
            </Text>
            <Text style={styles.mapNote}>
              Note: react-native-maps is not supported in Natively. 
              This is a mock representation.
            </Text>
          </View>
          <TouchableOpacity
            style={[commonStyles.button, styles.locationButton]}
            onPress={handleLocationDetect}
          >
            <IconSymbol name="my-location" size={20} color="#FFFFFF" />
            <Text style={[commonStyles.buttonText, { marginLeft: spacing.sm }]}>
              {t('landProfiling.location.detectLocation')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Land Size Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('landProfiling.landSize.title')}</Text>
          <View style={styles.landSizeContainer}>
            <View style={styles.landSizeInput}>
              <TextInput
                style={styles.landSizeValue}
                value={landSize.toString()}
                onChangeText={(text) => {
                  const value = parseInt(text) || 1;
                  setLandSize(Math.max(1, Math.min(100, value)));
                }}
                keyboardType="number-pad"
              />
              <Text style={styles.landSizeUnit}>{t('landProfiling.landSize.acres')}</Text>
            </View>
            <Text style={styles.radiusText}>
              {t('landProfiling.landSize.radius', { radius: radius })}
            </Text>
          </View>
          <View style={styles.mockCircle}>
            <Text style={styles.circleText}>
              🌾 Farm Area{'\n'}
              {landSize} acre(s){'\n'}
              Radius: {radius}m
            </Text>
          </View>
        </View>

        {/* Farm Data Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('landProfiling.farmData.title')}</Text>
          
          <View style={styles.dataItem}>
            <Text style={styles.dataLabel}>{t('landProfiling.farmData.soilType')}</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={soilType}
                onValueChange={setSoilType}
                style={styles.picker}
              >
                {getSoilTypes().map((type) => (
                  <Picker.Item key={type} label={type} value={type} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.dataItem}>
            <Text style={styles.dataLabel}>{t('landProfiling.farmData.waterSource')}</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={waterSource}
                onValueChange={setWaterSource}
                style={styles.picker}
              >
                {getWaterSources().map((source) => (
                  <Picker.Item key={source} label={source} value={source} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.dataItem}>
            <Text style={styles.dataLabel}>{t('landProfiling.farmData.weather')}</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={weather}
                onValueChange={setWeather}
                style={styles.picker}
              >
                {getWeatherConditions().map((condition) => (
                  <Picker.Item key={condition} label={condition} value={condition} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.dataItem}>
            <Text style={styles.dataLabel}>{t('landProfiling.farmData.pestRisk')}</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={pestRisk}
                onValueChange={setPestRisk}
                style={styles.picker}
              >
                {getPestRisks().map((risk) => (
                  <Picker.Item key={risk} label={risk} value={risk} />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[commonStyles.button, styles.saveButton]}
          onPress={handleSaveProfile}
          disabled={isLoading}
        >
          <Text style={[commonStyles.buttonText, styles.saveButtonText]}>
            {isLoading ? t('common.loading') : t('landProfiling.saveProfile')}
          </Text>
        </TouchableOpacity>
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
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  mockMap: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  mapText: {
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
  locationButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  landSizeContainer: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  landSizeInput: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  landSizeValue: {
    ...typography.h2,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    textAlign: 'center',
    minWidth: 80,
    marginRight: spacing.sm,
  },
  landSizeUnit: {
    ...typography.body,
    fontWeight: '600',
  },
  radiusText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  mockCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  circleText: {
    ...typography.caption,
    textAlign: 'center',
    color: colors.primary,
    fontWeight: '600',
  },
  dataItem: {
    marginBottom: spacing.lg,
  },
  dataLabel: {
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
  saveButton: {
    backgroundColor: colors.primary,
    marginTop: spacing.lg,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
