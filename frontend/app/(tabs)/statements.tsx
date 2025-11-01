import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

interface Statement {
  id: string;
  property_id: string;
  month: number;
  year: number;
  rent_collected: number;
  expenses: Array<{
    category: string;
    amount: number;
  }>;
  balance: number;
  payments: Array<{
    amount: number;
    date: string;
    tenant_name: string;
  }>;
}

export default function StatementsScreen() {
  const [statements, setStatements] = useState<Statement[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedStatement, setSelectedStatement] = useState<Statement | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchStatements();
  }, []);

  const fetchStatements = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('session_token');
      const response = await axios.get(`${API_URL}/api/statements`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStatements(response.data);
    } catch (error) {
      console.error('Error fetching statements:', error);
      Alert.alert('Error', 'Failed to load statements');
    } finally {
      setLoading(false);
    }
  };

  const generateSampleStatement = async () => {
    setGenerating(true);
    try {
      const token = await AsyncStorage.getItem('session_token');
      const response = await axios.post(
        `${API_URL}/api/statements/generate-sample`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Alert.alert('Success', 'Sample statement generated!');
      fetchStatements(); // Refresh the list
    } catch (error: any) {
      console.error('Error generating statement:', error);
      Alert.alert('Error', error.response?.data?.detail || 'Failed to generate statement. Make sure you have at least one property.');
    } finally {
      setGenerating(false);
    }
  };

  const getMonthName = (month: number) => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return months[month - 1];
  };

  const renderStatement = ({ item }: { item: Statement }) => (
    <TouchableOpacity
      style={styles.statementCard}
      onPress={() => setSelectedStatement(selectedStatement?.id === item.id ? null : item)}
    >
      <View style={styles.statementHeader}>
        <View>
          <Text style={styles.statementPeriod}>
            {getMonthName(item.month)} {item.year}
          </Text>
          <Text style={styles.statementProperty}>
            {item.property_address || `Property ID: ${item.property_id.substring(0, 8)}...`}
          </Text>
        </View>
        <View style={styles.statementAmount}>
          <Text style={styles.amountLabel}>Net to Owner</Text>
          <Text
            style={[
              styles.amountValue,
              { color: item.balance >= 0 ? '#4ade80' : '#f87171' },
            ]}
          >
            ${item.balance.toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Short-term rental metrics */}
      {item.nightly_rate && item.nights_booked && (
        <View style={styles.metricsRow}>
          <View style={styles.metricBadge}>
            <Text style={styles.metricLabel}>Nightly Rate</Text>
            <Text style={styles.metricValue}>${item.nightly_rate}</Text>
          </View>
          <View style={styles.metricBadge}>
            <Text style={styles.metricLabel}>Nights Booked</Text>
            <Text style={styles.metricValue}>{item.nights_booked}</Text>
          </View>
          <View style={styles.metricBadge}>
            <Text style={styles.metricLabel}>Occupancy</Text>
            <Text style={styles.metricValue}>{item.occupancy_rate}%</Text>
          </View>
        </View>
      )}

      {selectedStatement?.id === item.id && (
        <View style={styles.statementDetails}>
          <View style={styles.divider} />

          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>Total Revenue</Text>
            <Text style={styles.detailValue}>${item.rent_collected.toFixed(2)}</Text>
          </View>

          {item.expenses.length > 0 && (
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>Expenses</Text>
              {item.expenses.map((expense, index) => (
                <View key={index} style={styles.expenseRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.expenseCategory}>{expense.category}</Text>
                    <Text style={styles.expenseDescription}>{expense.description}</Text>
                  </View>
                  <Text style={styles.expenseAmount}>-${expense.amount.toFixed(2)}</Text>
                </View>
              ))}
            </View>
          )}

          {item.payments.length > 0 && (
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>Booking History</Text>
              {item.payments.map((payment, index) => (
                <View key={index} style={styles.paymentRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.paymentTenant}>{payment.tenant_name}</Text>
                    <View style={styles.paymentMeta}>
                      <Text style={styles.paymentDate}>
                        {format(new Date(payment.date), 'MMM dd, yyyy')}
                      </Text>
                      {payment.nights && (
                        <Text style={styles.paymentNights}> • {payment.nights} nights</Text>
                      )}
                      <Text style={styles.paymentMethod}> • {payment.payment_method}</Text>
                    </View>
                  </View>
                  <Text style={styles.paymentAmount}>${payment.amount.toFixed(2)}</Text>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity style={styles.exportButton}>
            <Ionicons name="download-outline" size={20} color="#cf97fc" />
            <Text style={styles.exportButtonText}>Export PDF</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#0f0f1a', '#1a1a2e']} style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Statements</Text>
          <Text style={styles.headerSubtitle}>{statements.length} statements</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.generateButton}
            onPress={generateSampleStatement}
            disabled={generating}
          >
            {generating ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="add-circle" size={20} color="#fff" />
                <Text style={styles.generateButtonText}>Sample</Text>
              </>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Ionicons name="filter" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {statements.length === 0 && !loading ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={80} color="#666" />
          <Text style={styles.emptyTitle}>No Statements Yet</Text>
          <Text style={styles.emptyText}>Statements will appear here once generated</Text>
        </View>
      ) : (
        <FlatList
          data={statements}
          renderItem={renderStatement}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={fetchStatements}
              tintColor="#cf97fc"
            />
          }
        />
      )}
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
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#cf97fc',
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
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
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1f1f2e',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  listContent: {
    padding: 24,
    paddingTop: 0,
  },
  statementCard: {
    backgroundColor: '#1f1f2e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  statementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statementPeriod: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  statementProperty: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  metricBadge: {
    flex: 1,
    minWidth: 90,
    backgroundColor: '#2a2a3e',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 10,
    color: '#aaa',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#cf97fc',
  },
  statementAmount: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: 12,
    color: '#aaa',
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statementDetails: {
    marginTop: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#333',
    marginBottom: 16,
  },
  detailSection: {
    marginBottom: 16,
  },
  detailTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#aaa',
    marginBottom: 8,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4ade80',
  },
  expenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  expenseCategory: {
    fontSize: 14,
    color: '#fff',
    textTransform: 'capitalize',
  },
  expenseDescription: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  expenseAmount: {
    fontSize: 14,
    color: '#f87171',
    fontWeight: '600',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  paymentTenant: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  paymentDate: {
    fontSize: 12,
    color: '#aaa',
  },
  paymentMeta: {
    flexDirection: 'row',
    marginTop: 2,
  },
  paymentNights: {
    fontSize: 12,
    color: '#aaa',
  },
  paymentMethod: {
    fontSize: 12,
    color: '#aaa',
  },
  paymentAmount: {
    fontSize: 14,
    color: '#4ade80',
    fontWeight: '600',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cf97fc',
    marginTop: 8,
  },
  exportButtonText: {
    color: '#cf97fc',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 48,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    marginTop: 8,
  },
});