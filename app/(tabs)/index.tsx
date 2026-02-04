
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { commonStyles, colors, typography, spacing } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { getUser, getNotifications, User } from '@/utils/storage';
import { getMockWeatherData, getMockCropData } from '@/utils/mockData';
import { router } from 'expo-router';

interface DashboardCardProps {
  title: string;
  value: string;
  icon: string;
  color?: string;
  onPress?: () => void;
}

export default function HomeScreen() {
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadUserData();
    loadNotifications();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await getUser();
      setUser(userData);
      console.log('User loaded:', userData);
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const loadNotifications = async () => {
    try {
      const notifications = await getNotifications();
      const unread = notifications.filter(n => !n.read).length;
      setUnreadCount(unread);
      console.log('Unread notifications:', unread);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const handleNotificationPress = () => {
    router.push('/notifications');
  };

  const mockWeather = getMockWeatherData();
  const mockCrop = getMockCropData();

  const DashboardCard: React.FC<DashboardCardProps> = ({ title, value, icon, color = colors.primary, onPress }) => (
    <TouchableOpacity
      style={[styles.card, commonStyles.shadow]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <IconSymbol name={icon as any} size={24} color={color} />
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      <Text style={styles.cardValue}>{value}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={commonStyles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.greeting}>
            <Text style={styles.greetingText}>
              {t('dashboard.greeting', { name: user?.name || 'Farmer' })}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={handleNotificationPress}
          >
            <IconSymbol name="notifications" size={24} color={colors.text} />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Dashboard Cards */}
        <View style={styles.cardsContainer}>
          <DashboardCard
            title={t('dashboard.cropHealth')}
            value={`${mockCrop.health}% 🌱`}
            icon="eco"
            color={colors.success}
            onPress={() => Alert.alert('Crop Health', `Your crops are ${mockCrop.health}% healthy!`)}
          />

          <DashboardCard
            title={t('dashboard.soilMoisture')}
            value={`${mockCrop.soilMoisture}% 💧`}
            icon="water-drop"
            color={colors.info}
            onPress={() => Alert.alert('Soil Moisture', `Soil moisture level: ${mockCrop.soilMoisture}%`)}
          />

          <DashboardCard
            title={t('dashboard.waterUsage')}
            value={mockCrop.irrigation.waterUsage}
            icon="opacity"
            color={colors.primary}
            onPress={() => Alert.alert('Water Usage', `Weekly consumption: ${mockCrop.irrigation.waterUsage}`)}
          />

          <DashboardCard
            title={t('dashboard.weather')}
            value={`${mockWeather.current.condition} ${mockWeather.current.temperature}°C`}
            icon="wb-sunny"
            color={colors.warning}
            onPress={() => Alert.alert('Weather', `Current: ${mockWeather.current.condition}, ${mockWeather.current.temperature}°C\nHumidity: ${mockWeather.current.humidity}%`)}
          />
        </View>

        {/* Weather Forecast */}
        <View style={styles.weatherSection}>
          <Text style={styles.sectionTitle}>7-Day Weather Forecast</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weatherScroll}>
            {mockWeather.forecast.map((day, index) => (
              <View key={index} style={styles.weatherCard}>
                <Text style={styles.weatherDay}>{day.day}</Text>
                <Text style={styles.weatherIcon}>{day.icon}</Text>
                <Text style={styles.weatherTemp}>{day.high}°/{day.low}°</Text>
                <Text style={styles.weatherCondition}>{day.condition}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Mock Charts Section */}
        <View style={styles.chartsSection}>
          <Text style={styles.sectionTitle}>Farm Analytics</Text>
          
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Crop Health Trend (Last 4 weeks)</Text>
            <View style={styles.mockChart}>
              <Text style={styles.chartText}>
                📊 Health Progress{'\n'}
                Week 1: 85%  Week 2: 88%{'\n'}
                Week 3: 92%  Week 4: {mockCrop.health}%{'\n'}
                Trend: ↗️ Improving
              </Text>
            </View>
          </View>

          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Nutrient Levels</Text>
            <View style={styles.mockChart}>
              <Text style={styles.chartText}>
                🧪 NPK Status{'\n'}
                Nitrogen: {mockCrop.nutrients.nitrogen}%{'\n'}
                Phosphorus: {mockCrop.nutrients.phosphorus}%{'\n'}
                Potassium: {mockCrop.nutrients.potassium}%
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/(tabs)/activity')}
            >
              <IconSymbol name="add" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Log Activity</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/(tabs)/chatbot')}
            >
              <IconSymbol name="chat" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Ask Assistant</Text>
            </TouchableOpacity>
          </View>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  greeting: {
    flex: 1,
  },
  greetingText: {
    ...typography.h2,
    color: colors.text,
  },
  notificationButton: {
    position: 'relative',
    padding: spacing.sm,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    width: '48%',
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  cardTitle: {
    ...typography.caption,
    marginLeft: spacing.sm,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  cardValue: {
    ...typography.h3,
    color: colors.text,
  },
  weatherSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  weatherScroll: {
    marginHorizontal: -spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  weatherCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginRight: spacing.md,
    alignItems: 'center',
    minWidth: 80,
  },
  weatherDay: {
    ...typography.caption,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  weatherIcon: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  weatherTemp: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  weatherCondition: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  chartsSection: {
    marginBottom: spacing.xl,
  },
  chartContainer: {
    marginBottom: spacing.lg,
  },
  chartTitle: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  mockChart: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  chartText: {
    ...typography.body,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  quickActions: {
    marginBottom: spacing.xl,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48%',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
});
