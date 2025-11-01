import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

export default function GoogleCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { setUser } = useAuth();
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    // Add a small delay to ensure the app is fully mounted
    const timer = setTimeout(() => {
      handleGoogleCallback();
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  const handleGoogleCallback = async () => {
    if (processing) return;
    setProcessing(true);

    try {
      // Get session_id from URL fragment or params
      const sessionId = params.session_id || params['#session_id'];
      
      if (!sessionId) {
        console.error('No session ID found in params:', params);
        setTimeout(() => {
          Alert.alert('Error', 'No session ID found', [
            { text: 'OK', onPress: () => router.push('/auth/welcome') }
          ]);
        }, 500);
        return;
      }

      // Exchange session_id for session_token
      const response = await axios.get(`${API_URL}/api/auth/session`, {
        headers: { 'X-Session-ID': sessionId },
      });

      // Store session token
      await AsyncStorage.setItem('session_token', response.data.session_token);
      setUser(response.data.user);

      // Navigate to main app with a small delay
      setTimeout(() => {
        router.push('/(tabs)/properties');
      }, 100);
    } catch (error: any) {
      console.error('Google auth failed:', error);
      setTimeout(() => {
        Alert.alert('Authentication Failed', 'Please try again', [
          { text: 'OK', onPress: () => router.push('/auth/welcome') }
        ]);
      }, 500);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#cf97fc" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f0f1a',
  },
});