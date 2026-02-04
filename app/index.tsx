
import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { commonStyles, typography } from '@/styles/commonStyles';
import { getUser, getPermissionsShown, getActivities, getNotifications } from '@/utils/storage';
import { initializeLanguage } from '@/utils/i18n';
import { initializeMockData } from '@/utils/mockData';

export default function IndexScreen() {
  useEffect(() => {
    const initializeApp = async () => {
      console.log('Initializing app...');
      
      try {
        // Initialize i18n
        await initializeLanguage();
        
        // Check if permissions have been shown
        const permissionsShown = await getPermissionsShown();
        console.log('Permissions shown:', permissionsShown);
        
        if (!permissionsShown) {
          console.log('Redirecting to permissions');
          router.replace('/permissions');
          return;
        }
        
        // Check if user is authenticated
        const user = await getUser();
        console.log('User found:', user);
        
        // Initialize mock data if needed
        const existingActivities = await getActivities();
        const existingNotifications = await getNotifications();
        
        if (existingActivities.length === 0 && existingNotifications.length === 0) {
          await initializeMockData();
        }
        
        // Add a small delay to show the loading screen
        setTimeout(() => {
          if (user) {
            console.log('Redirecting to tabs');
            router.replace('/(tabs)');
          } else {
            console.log('Redirecting to auth');
            router.replace('/auth');
          }
        }, 1500);
        
      } catch (error) {
        console.error('Error initializing app:', error);
        // Fallback to auth screen
        setTimeout(() => {
          router.replace('/auth');
        }, 1000);
      }
    };

    initializeApp();
  }, []);

  return (
    <View style={[commonStyles.container, commonStyles.centered]}>
      <Text style={typography.h1}>Krishi Sakthi</Text>
      <Text style={[typography.caption, { marginTop: 16 }]}>Loading...</Text>
    </View>
  );
}
