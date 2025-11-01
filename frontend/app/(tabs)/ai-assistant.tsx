import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  userName?: string;
  userImage?: string;
}

export default function AIAssistantScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    // Example conversation showing guest issue resolution
    const exampleConversation: Message[] = [
      {
        id: '1',
        text: "Hi, the dishwasher is broken in my unit.",
        isUser: true,
        timestamp: new Date(Date.now() - 180000), // 3 minutes ago
        userName: "Emily Rodriguez",
        userImage: "https://i.pravatar.cc/150?img=5"
      },
      {
        id: '2',
        text: "Hello Emily, I'm sorry to hear that. Could you provide more details about what's happening with the dishwasher? Any error codes or specific issues you're noticing?",
        isUser: false,
        timestamp: new Date(Date.now() - 150000),
      },
      {
        id: '3',
        text: "The power button lights up but nothing happens when I press start. No error codes showing. The door also doesn't seem to latch properly.\n\n[Photo attached: dishwasher-issue.jpg]",
        isUser: true,
        timestamp: new Date(Date.now() - 120000),
        userName: "Emily Rodriguez",
        userImage: "https://i.pravatar.cc/150?img=5"
      },
      {
        id: '4',
        text: "Thank you for those details and the photo, Emily. I've created a maintenance report and scheduled a repair.\n\nReport Number: DH-2024-1847\nTrack Status: digihome.app/reports/DH-2024-1847\n\nScheduled Maintenance:\nDate: Today, November 1st, 2025\nTime: 2:00 PM - 4:00 PM\nTechnician: Mike Thompson\nCompany: Quick Fix Appliances\nContact: (555) 123-4567\n\nThe technician will call you 15 minutes before arrival. Based on your description and photo, this appears to be a door latch sensor issue which should be straightforward to fix.\n\nI've also applied a $25 credit to your account for the inconvenience. Is there anything else you need?",
        isUser: false,
        timestamp: new Date(Date.now() - 60000),
      },
      {
        id: '5',
        text: "Thank you, that was very quick. I appreciate the response and the credit.",
        isUser: true,
        timestamp: new Date(Date.now() - 30000),
        userName: "Emily Rodriguez",
        userImage: "https://i.pravatar.cc/150?img=5"
      },
      {
        id: '6',
        text: "You're welcome, Emily. The technician will be there this afternoon. If you need anything else, please don't hesitate to reach out.",
        isUser: false,
        timestamp: new Date(Date.now() - 10000),
      },
    ];
    
    setMessages(exampleConversation);
  }, []);

  const sendMessage = async () => {
    if (!inputText.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('session_token');
      
      // Get user context (properties, stats, statements)
      const [propertiesRes, statsRes, statementsRes, expensesRes] = await Promise.all([
        axios.get(`${API_URL}/api/properties`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/api/dashboard/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/api/statements`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/api/expenses`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      // Create context for AI
      const context = {
        properties: propertiesRes.data,
        stats: statsRes.data,
        statements: statementsRes.data,
        expenses: expensesRes.data,
      };

      const response = await axios.post(
        `${API_URL}/api/ai/chat-assistant`,
        {
          message: inputText,
          context: context,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.data.response,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error: any) {
      console.error('AI Assistant error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm sorry, I encountered an error. Please try again.",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const renderSuggestion = (text: string) => (
    <TouchableOpacity
      style={styles.suggestionChip}
      onPress={() => {
        setInputText(text);
      }}
    >
      <Text style={styles.suggestionText}>{text}</Text>
    </TouchableOpacity>
  );

  const renderMessage = ({ item }: { item: Message }) => (
    <View
      style={[
        styles.messageContainer,
        item.isUser ? styles.userMessageContainer : styles.aiMessageContainer,
      ]}
    >
      {!item.isUser ? (
        <View style={styles.aiAvatar}>
          <Ionicons name="sparkles" size={16} color="#fff" />
        </View>
      ) : item.userImage ? (
        <Image source={{ uri: item.userImage }} style={styles.userAvatar} />
      ) : null}
      <View style={{ flex: 1 }}>
        {item.isUser && item.userName && (
          <Text style={styles.userName}>{item.userName}</Text>
        )}
        <View
          style={[
            styles.messageBubble,
            item.isUser ? styles.userMessageBubble : styles.aiMessageBubble,
          ]}
        >
          <Text style={styles.messageText}>{item.text}</Text>
          <Text style={styles.messageTime}>
            {item.timestamp.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <LinearGradient colors={['#0f0f1a', '#1a1a2e']} style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Ionicons name="sparkles" size={24} color="#cf97fc" />
          </View>
          <View>
            <Text style={styles.headerTitle}>AI Assistant</Text>
            <Text style={styles.headerSubtitle}>Your property insights expert</Text>
          </View>
        </View>
      </View>

      {messages.length === 1 && false && (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>Quick questions:</Text>
          <View style={styles.suggestionsGrid}>
            {renderSuggestion("Who's checking in today?")}
            {renderSuggestion("What repairs are scheduled?")}
            {renderSuggestion("Show my earnings this month")}
            {renderSuggestion("What's my occupancy rate?")}
          </View>
        </View>
      )}

      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        onLayout={() => flatListRef.current?.scrollToEnd()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ask me anything..."
            placeholderTextColor="#666"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, loading && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={loading || !inputText.trim()}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2a2a3e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 2,
  },
  suggestionsContainer: {
    padding: 16,
  },
  suggestionsTitle: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 12,
  },
  suggestionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: '#2a2a3e',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#cf97fc',
  },
  suggestionText: {
    color: '#cf97fc',
    fontSize: 13,
  },
  messagesList: {
    padding: 16,
    paddingBottom: 8,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  aiMessageContainer: {
    justifyContent: 'flex-start',
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#cf97fc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  userName: {
    fontSize: 12,
    color: '#aaa',
    marginBottom: 4,
    marginLeft: 40,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
  },
  userMessageBubble: {
    backgroundColor: '#cf97fc',
    borderBottomRightRadius: 4,
  },
  aiMessageBubble: {
    backgroundColor: '#2a2a3e',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    color: '#fff',
    fontSize: 15,
    lineHeight: 20,
  },
  messageTime: {
    color: '#999',
    fontSize: 11,
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#333',
    backgroundColor: '#1a1a2e',
  },
  input: {
    flex: 1,
    backgroundColor: '#2a2a3e',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 15,
    maxHeight: 100,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#cf97fc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});
