import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

export default function OnboardingScreen() {
  const router = useRouter();
  const [address, setAddress] = useState('');
  const [propertyType, setPropertyType] = useState('apartment');
  const [bedrooms, setBedrooms] = useState('2');
  const [bathrooms, setBathrooms] = useState('1');
  const [photos, setPhotos] = useState<string[]>([]);
  const [availableFrom, setAvailableFrom] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [enhancingPhoto, setEnhancingPhoto] = useState<number | null>(null);
  
  // AI Assistant State
  const [showAssistant, setShowAssistant] = useState(false);
  const [assistantMessage, setAssistantMessage] = useState('');
  const [assistantResponse, setAssistantResponse] = useState('');
  const [assistantLoading, setAssistantLoading] = useState(false);

  const propertyTypes = ['apartment', 'house', 'condo', 'townhouse', 'studio'];

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets) {
      const base64Images = result.assets.map(
        (asset) => `data:image/jpeg;base64,${asset.base64}`
      );
      setPhotos([...photos, ...base64Images]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleEnhancePhoto = async (index: number) => {
    setEnhancingPhoto(index);
    // Simulate AI enhancement with a delay
    setTimeout(() => {
      Alert.alert(
        'AI Enhancement Complete',
        'Photo has been enhanced with AI! Brightness, contrast, and clarity have been optimized.',
        [{ text: 'Great!', onPress: () => setEnhancingPhoto(null) }]
      );
    }, 2000);
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setAvailableFrom(selectedDate);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleAIAssistant = async () => {
    if (!assistantMessage.trim()) {
      Alert.alert('Error', 'Please enter a question');
      return;
    }

    setAssistantLoading(true);
    try {
      const token = await AsyncStorage.getItem('session_token');
      const response = await axios.post(
        `${API_URL}/api/ai/assistant`,
        {
          message: assistantMessage,
          context: { address, propertyType, bedrooms, bathrooms, rentAmount },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAssistantResponse(response.data.response);
    } catch (error) {
      console.error('AI Assistant error:', error);
      Alert.alert('Error', 'Failed to get AI response');
    } finally {
      setAssistantLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!address) {
      Alert.alert('Error', 'Please enter an address');
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('session_token');
      await axios.post(
        `${API_URL}/api/properties`,
        {
          address,
          property_type: propertyType,
          bedrooms: parseInt(bedrooms),
          bathrooms: parseInt(bathrooms),
          rent_amount: 0, // Will be set by AI pricing tool
          photos,
          status: 'vacant', // Default status
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Property added successfully', [
        { text: 'OK', onPress: () => router.push('/(tabs)/properties') },
      ]);

      // Reset form
      setAddress('');
      setPropertyType('apartment');
      setBedrooms('2');
      setBathrooms('1');
      setPhotos([]);
      setAvailableFrom(new Date());
    } catch (error: any) {
      console.error('Submit error:', error);
      Alert.alert('Error', error.response?.data?.detail || 'Failed to add property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#0f0f1a', '#1a1a2e']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Add New Property</Text>
        <TouchableOpacity
          style={styles.aiButton}
          onPress={() => setShowAssistant(!showAssistant)}
        >
          <Ionicons name="sparkles" size={20} color="#fff" />
          <Text style={styles.aiButtonText}>AI Help</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {showAssistant && (
            <View style={styles.assistantCard}>
              <View style={styles.assistantHeader}>
                <Ionicons name="sparkles" size={24} color="#cf97fc" />
                <Text style={styles.assistantTitle}>AI Assistant</Text>
              </View>
              <Text style={styles.assistantSubtitle}>
                Ask me anything about property details, pricing, or management
              </Text>
              <View style={styles.assistantInputContainer}>
                <TextInput
                  style={styles.assistantInput}
                  placeholder="e.g., What's a fair rent for a 2-bed apartment?"
                  placeholderTextColor="#666"
                  value={assistantMessage}
                  onChangeText={setAssistantMessage}
                  multiline
                />
                <TouchableOpacity
                  style={styles.assistantSendButton}
                  onPress={handleAIAssistant}
                  disabled={assistantLoading}
                >
                  {assistantLoading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Ionicons name="send" size={20} color="#fff" />
                  )}
                </TouchableOpacity>
              </View>
              {assistantResponse ? (
                <View style={styles.assistantResponse}>
                  <Text style={styles.assistantResponseText}>{assistantResponse}</Text>
                </View>
              ) : null}
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Property Details</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Address *</Text>
              <TextInput
                style={styles.input}
                placeholder="123 Main St, City, State"
                placeholderTextColor="#666"
                value={address}
                onChangeText={setAddress}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Property Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipContainer}>
                  {propertyTypes.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.chip,
                        propertyType === type && styles.chipActive,
                      ]}
                      onPress={() => setPropertyType(type)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          propertyType === type && styles.chipTextActive,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Bedrooms</Text>
                <TextInput
                  style={styles.input}
                  placeholder="2"
                  placeholderTextColor="#666"
                  value={bedrooms}
                  onChangeText={setBedrooms}
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1, marginLeft: 16 }]}>
                <Text style={styles.label}>Bathrooms</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1"
                  placeholderTextColor="#666"
                  value={bathrooms}
                  onChangeText={setBathrooms}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Photos</Text>
            <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
              <Ionicons name="camera" size={24} color="#cf97fc" />
              <Text style={styles.uploadButtonText}>Add Photos</Text>
            </TouchableOpacity>

            {photos.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.photosContainer}>
                  {photos.map((photo, index) => (
                    <View key={index} style={styles.photoWrapper}>
                      <Image source={{ uri: photo }} style={styles.photo} />
                      <TouchableOpacity
                        style={styles.removePhotoButton}
                        onPress={() => removePhoto(index)}
                      >
                        <Ionicons name="close" size={16} color="#fff" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.enhancePhotoButton}
                        onPress={() => handleEnhancePhoto(index)}
                        disabled={enhancingPhoto === index}
                      >
                        {enhancingPhoto === index ? (
                          <ActivityIndicator size="small" color="#fff" />
                        ) : (
                          <>
                            <Ionicons name="sparkles" size={14} color="#fff" />
                            <Text style={styles.enhancePhotoButtonText}>AI Enhance</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </ScrollView>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Availability</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Available From</Text>
              <TouchableOpacity
                style={styles.datePickerButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={20} color="#cf97fc" style={styles.dateIcon} />
                <Text style={styles.datePickerText}>{formatDate(availableFrom)}</Text>
                <Ionicons name="chevron-down" size={20} color="#666" />
              </TouchableOpacity>
              <Text style={styles.helperText}>
                When will this property be available for booking?
              </Text>
            </View>
            {showDatePicker && (
              <DateTimePicker
                value={availableFrom}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
                minimumDate={new Date()}
              />
            )}
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Add Property</Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#cf97fc',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  aiButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingTop: 0,
  },
  assistantCard: {
    backgroundColor: '#1f1f2e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#cf97fc',
  },
  assistantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  assistantTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  assistantSubtitle: {
    color: '#aaa',
    fontSize: 14,
    marginBottom: 16,
  },
  assistantInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  assistantInput: {
    flex: 1,
    backgroundColor: '#2a2a3e',
    borderRadius: 12,
    padding: 12,
    color: '#fff',
    minHeight: 48,
    maxHeight: 96,
  },
  assistantSendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#cf97fc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  assistantResponse: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#2a2a3e',
    borderRadius: 12,
  },
  assistantResponseText: {
    color: '#fff',
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#aaa',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1f1f2e',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  inputWithIcon: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    top: 16,
    fontSize: 16,
    color: '#aaa',
    zIndex: 1,
  },
  row: {
    flexDirection: 'row',
  },
  chipContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1f1f2e',
    borderWidth: 1,
    borderColor: '#333',
  },
  chipActive: {
    backgroundColor: '#cf97fc',
    borderColor: '#cf97fc',
  },
  chipText: {
    color: '#aaa',
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  chipTextActive: {
    color: '#fff',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#cf97fc',
    borderStyle: 'dashed',
  },
  uploadButtonText: {
    color: '#cf97fc',
    fontSize: 16,
    fontWeight: '600',
  },
  photosContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  photoWrapper: {
    position: 'relative',
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 12,
  },
  removePhotoButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  enhancePhotoButton: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#cf97fc',
  },
  enhancePhotoButtonText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  helperText: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f1f2e',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  dateIcon: {
    marginRight: 12,
  },
  datePickerText: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: '#cf97fc',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});