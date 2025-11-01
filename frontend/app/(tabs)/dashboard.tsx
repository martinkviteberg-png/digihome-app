import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart } from 'react-native-gifted-charts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;
const screenWidth = Dimensions.get('window').width;

interface DashboardStats {
  total_properties: number;
  occupied_properties: number;
  vacant_properties: number;
  total_rent_collected: number;
  total_revenue: number;
  total_expenses: number;
  net_income: number;
  occupancy_rate: number;
  avg_occupancy_rate: number;
  adr: number;
  total_nights_booked: number;
  revenue_trend: Array<{
    month: number;
    year: number;
    revenue: number;
    nights_booked: number;
    occupancy_rate: number;
  }>;
}

export default function DashboardScreen() {
  const [stats, setStats] = useState<DashboardStats>({
    total_properties: 0,
    occupied_properties: 0,
    vacant_properties: 0,
    total_rent_collected: 0,
    total_revenue: 0,
    total_expenses: 0,
    net_income: 0,
    occupancy_rate: 0,
    avg_occupancy_rate: 0,
    adr: 0,
    total_nights_booked: 0,
    revenue_trend: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('session_token');
      const response = await axios.get(`${API_URL}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMonthLabel = (month: number) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[month - 1];
  };

  const rentData = stats.revenue_trend.length > 0
    ? stats.revenue_trend.map((trend) => ({
        value: trend.revenue,
        label: getMonthLabel(trend.month),
        frontColor: '#cf97fc',
      }))
    : [
        { value: 1200, label: 'Jan' },
        { value: 1500, label: 'Feb' },
        { value: 1800, label: 'Mar' },
        { value: 2100, label: 'Apr' },
        { value: 2400, label: 'May' },
        { value: 2000, label: 'Jun', frontColor: '#cf97fc' },
      ];

  const expenseData = [
    { value: 400, label: 'Repairs', frontColor: '#f87171' },
    { value: 200, label: 'Utilities', frontColor: '#facc15' },
    { value: 150, label: 'Insurance', frontColor: '#60a5fa' },
    { value: 250, label: 'Other', frontColor: '#a78bfa' },
  ];

  return (
    <LinearGradient colors={['#0f0f1a', '#1a1a2e']} style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <Text style={styles.headerSubtitle}>Performance Overview</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchDashboardStats}
            tintColor="#cf97fc"
          />
        }
      >
        {/* Key Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Metrics</Text>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <View style={styles.metricIcon}>
                <Ionicons name="home" size={24} color="#cf97fc" />
              </View>
              <Text style={styles.metricValue}>{stats.total_properties}</Text>
              <Text style={styles.metricLabel}>Total Properties</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricIcon}>
                <Ionicons name="calendar" size={24} color="#4ade80" />
              </View>
              <Text style={styles.metricValue}>{stats.avg_occupancy_rate.toFixed(1)}%</Text>
              <Text style={styles.metricLabel}>Avg Occupancy</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricIcon}>
                <Ionicons name="cash" size={24} color="#facc15" />
              </View>
              <Text style={styles.metricValue}>${stats.adr.toFixed(0)}</Text>
              <Text style={styles.metricLabel}>ADR (Nightly)</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricIcon}>
                <Ionicons name="moon" size={24} color="#60a5fa" />
              </View>
              <Text style={styles.metricValue}>{stats.total_nights_booked}</Text>
              <Text style={styles.metricLabel}>Nights Booked</Text>
            </View>
          </View>
        </View>

        {/* Financial Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Financial Summary</Text>
          <View style={styles.financialCard}>
            <View style={styles.financialRow}>
              <View>
                <Text style={styles.financialLabel}>Total Booking Revenue</Text>
                <Text style={styles.financialValue}>
                  ${stats.total_revenue.toFixed(2)}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: '#4ade80' }]}>
                <Ionicons name="trending-up" size={16} color="#000" />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.financialRow}>
              <View>
                <Text style={styles.financialLabel}>Operating Expenses</Text>
                <Text style={[styles.financialValue, { color: '#f87171' }]}>
                  ${stats.total_expenses.toFixed(2)}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: '#f87171' }]}>
                <Ionicons name="trending-down" size={16} color="#000" />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.financialRow}>
              <View>
                <Text style={styles.financialLabel}>Net Owner Income</Text>
                <Text style={[styles.financialValue, { color: '#cf97fc', fontSize: 28 }]}>
                  ${stats.net_income.toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Revenue Trend */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Revenue Trend</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={rentData}
              barWidth={32}
              noOfSections={4}
              barBorderRadius={4}
              frontColor="#cf97fc"
              yAxisThickness={0}
              xAxisThickness={0}
              yAxisTextStyle={{ color: '#666' }}
              xAxisLabelTextStyle={{ color: '#666', fontSize: 10 }}
              width={screenWidth - 80}
              height={180}
              isAnimated
            />
          </View>
        </View>

        {/* Expense Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Expense Breakdown</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={expenseData}
              barWidth={48}
              noOfSections={4}
              barBorderRadius={4}
              yAxisThickness={0}
              xAxisThickness={0}
              yAxisTextStyle={{ color: '#666' }}
              xAxisLabelTextStyle={{ color: '#666', fontSize: 10 }}
              width={screenWidth - 80}
              height={180}
              isAnimated
            />
          </View>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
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
  headerSubtitle: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingTop: 0,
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
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#1f1f2e',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
  },
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2a2a3e',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#aaa',
    textAlign: 'center',
  },
  financialCard: {
    backgroundColor: '#1f1f2e',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  financialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  financialLabel: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 4,
  },
  financialValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#333',
    marginVertical: 16,
  },
  chartCard: {
    backgroundColor: '#1f1f2e',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
  },
});