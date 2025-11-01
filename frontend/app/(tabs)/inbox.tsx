import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface Communication {
  id: string;
  guestName: string;
  guestImage: string;
  property: string;
  lastMessage: string;
  timestamp: Date;
  unread: boolean;
  type: 'message' | 'maintenance' | 'checkin' | 'checkout';
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'resolved';
}

export default function InboxScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'messages' | 'tasks'>('all');

  // Sample data
  const communications: Communication[] = [
    {
      id: '1',
      guestName: 'Emily Rodriguez',
      guestImage: 'https://i.pravatar.cc/150?img=5',
      property: '123 Oak Street',
      lastMessage: 'The dishwasher is broken in my unit.',
      timestamp: new Date(Date.now() - 180000),
      unread: true,
      type: 'maintenance',
      priority: 'high',
      status: 'in_progress',
    },
    {
      id: '2',
      guestName: 'David & Lisa Chen',
      guestImage: 'https://i.pravatar.cc/150?img=8',
      property: '456 Maple Ave',
      lastMessage: 'Checking in at 3 PM today. Will the parking pass be ready?',
      timestamp: new Date(Date.now() - 3600000),
      unread: true,
      type: 'checkin',
      priority: 'medium',
      status: 'pending',
    },
    {
      id: '3',
      guestName: 'Marcus Williams',
      guestImage: 'https://i.pravatar.cc/150?img=12',
      property: '789 Pine Road',
      lastMessage: 'Thank you for the quick response! Everything is working now.',
      timestamp: new Date(Date.now() - 7200000),
      unread: false,
      type: 'maintenance',
      priority: 'low',
      status: 'resolved',
    },
    {
      id: '4',
      guestName: 'Sarah Johnson',
      guestImage: 'https://i.pravatar.cc/150?img=9',
      property: '321 Elm Street',
      lastMessage: 'The WiFi password is not working. Can you help?',
      timestamp: new Date(Date.now() - 10800000),
      unread: true,
      type: 'message',
      priority: 'medium',
      status: 'pending',
    },
    {
      id: '5',
      guestName: 'Jennifer Taylor',
      guestImage: 'https://i.pravatar.cc/150?img=10',
      property: '654 Birch Lane',
      lastMessage: 'Checkout completed. Keys left on counter. Thank you!',
      timestamp: new Date(Date.now() - 86400000),
      unread: false,
      type: 'checkout',
      priority: 'low',
      status: 'resolved',
    },
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'maintenance':
        return 'construct';
      case 'checkin':
        return 'log-in';
      case 'checkout':
        return 'log-out';
      default:
        return 'chatbubble';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'maintenance':
        return '#f87171';
      case 'checkin':
        return '#4ade80';
      case 'checkout':
        return '#facc15';
      default:
        return '#60a5fa';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return { color: '#f87171', text: 'Urgent' };
      case 'medium':
        return { color: '#facc15', text: 'Normal' };
      default:
        return { color: '#4ade80', text: 'Low' };
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return { color: '#facc15', text: 'Pending' };
      case 'in_progress':
        return { color: '#60a5fa', text: 'In Progress' };
      default:
        return { color: '#4ade80', text: 'Resolved' };
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return 'Yesterday';
    return `${days}d ago`;
  };

  const filteredCommunications = communications.filter((comm) => {
    if (filter === 'messages') return comm.type === 'message';
    if (filter === 'tasks') return comm.type === 'maintenance' || comm.type === 'checkin' || comm.type === 'checkout';
    return true;
  });

  const renderCommunication = ({ item }: { item: Communication }) => {
    const priorityBadge = getPriorityBadge(item.priority);
    const statusBadge = getStatusBadge(item.status);

    return (
      <TouchableOpacity
        style={[styles.communicationCard, item.unread && styles.unreadCard]}
        onPress={() => router.push('/ai-assistant')}
      >
        <Image source={{ uri: item.guestImage }} style={styles.guestImage} />
        
        <View style={styles.communicationContent}>
          <View style={styles.communicationHeader}>
            <Text style={styles.guestName}>{item.guestName}</Text>
            <Text style={styles.timestamp}>{formatTimestamp(item.timestamp)}</Text>
          </View>

          <Text style={styles.propertyText}>{item.property}</Text>

          <Text style={styles.lastMessage} numberOfLines={2}>
            {item.lastMessage}
          </Text>

          <View style={styles.badges}>
            <View style={[styles.typeBadge, { backgroundColor: getTypeColor(item.type) }]}>
              <Ionicons name={getTypeIcon(item.type) as any} size={12} color="#000" />
              <Text style={styles.typeBadgeText}>{item.type}</Text>
            </View>

            <View style={[styles.statusBadge, { backgroundColor: statusBadge.color }]}>
              <Text style={styles.statusBadgeText}>{statusBadge.text}</Text>
            </View>

            {item.priority === 'high' && (
              <View style={[styles.priorityBadge, { backgroundColor: priorityBadge.color }]}>
                <Text style={styles.priorityBadgeText}>{priorityBadge.text}</Text>
              </View>
            )}
          </View>
        </View>

        {item.unread && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient colors={['#0f0f1a', '#1a1a2e']} style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Inbox</Text>
          <Text style={styles.headerSubtitle}>
            {communications.filter((c) => c.unread).length} unread
          </Text>
        </View>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, filter === 'messages' && styles.filterButtonActive]}
          onPress={() => setFilter('messages')}
        >
          <Text style={[styles.filterText, filter === 'messages' && styles.filterTextActive]}>
            Messages
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, filter === 'tasks' && styles.filterButtonActive]}
          onPress={() => setFilter('tasks')}
        >
          <Text style={[styles.filterText, filter === 'tasks' && styles.filterTextActive]}>
            Tasks
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredCommunications}
        renderItem={renderCommunication}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
      />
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
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 4,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1f1f2e',
    borderWidth: 1,
    borderColor: '#333',
  },
  filterButtonActive: {
    backgroundColor: '#cf97fc',
    borderColor: '#cf97fc',
  },
  filterText: {
    color: '#aaa',
    fontSize: 14,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
  },
  communicationCard: {
    flexDirection: 'row',
    backgroundColor: '#1f1f2e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  unreadCard: {
    borderColor: '#cf97fc',
    borderWidth: 2,
  },
  guestImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  communicationContent: {
    flex: 1,
  },
  communicationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  guestName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  timestamp: {
    fontSize: 12,
    color: '#888',
  },
  propertyText: {
    fontSize: 13,
    color: '#aaa',
    marginBottom: 8,
  },
  lastMessage: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
    marginBottom: 12,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#000',
    textTransform: 'capitalize',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#000',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#000',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#cf97fc',
    position: 'absolute',
    top: 16,
    right: 16,
  },
});
