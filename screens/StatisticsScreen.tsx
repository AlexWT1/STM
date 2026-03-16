import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSalaryStore } from '../store/salaryStore';
import { formatCurrency, formatMonthYear } from '../utils/dateUtils';

const StatisticsScreen: React.FC = () => {
  const { 
    getMonthlyEarnings, 
    getOrganizationEarnings, 
    getTotalEarnings 
  } = useSalaryStore();
  
  const monthlyEarnings = getMonthlyEarnings();
  const organizationEarnings = getOrganizationEarnings();
  const totalEarnings = getTotalEarnings();

  // Получаем уникальные годы
  const years = useMemo(() => {
    const uniqueYears = [...new Set(monthlyEarnings.map(e => e.year))];
    return uniqueYears.sort((a, b) => b - a);
  }, [monthlyEarnings]);

  const [selectedYear, setSelectedYear] = useState<number | null>(years[0] || null);

  // Фильтруем по выбранному году
  const filteredMonthlyEarnings = useMemo(() => {
    if (!selectedYear) return monthlyEarnings;
    return monthlyEarnings.filter(e => e.year === selectedYear);
  }, [monthlyEarnings, selectedYear]);

  const renderMonthlyEarning = ({ item }: { item: any }) => (
    <View style={styles.statCard}>
      <Text style={styles.monthText}>
        {formatMonthYear(item.year, item.month)}
      </Text>
      <Text style={styles.amountText}>
        {formatCurrency(item.total)}
      </Text>
    </View>
  );

  const renderOrganizationEarning = ({ item }: { item: any }) => (
    <View style={styles.statCard}>
      <Text style={styles.orgText}>{item.organizationName}</Text>
      <Text style={styles.amountText}>
        {formatCurrency(item.total)}
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.totalEarnings}>
          Общий заработок: {formatCurrency(totalEarnings)}
        </Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Заработок по месяцам</Text>
        
        {/* Вкладки для годов */}
        {years.length > 1 && (
          <View style={styles.tabsContainer}>
            {years.map(year => (
              <TouchableOpacity
                key={year}
                style={[styles.tab, selectedYear === year && styles.tabActive]}
                onPress={() => setSelectedYear(year)}
              >
                <Text style={[styles.tabText, selectedYear === year && styles.tabTextActive]}>
                  {year}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        
        {filteredMonthlyEarnings.length > 0 ? (
          <View>
            {filteredMonthlyEarnings.map((item, index) => (
              <View key={`${item.year}-${item.month}-${index}`}>
                {renderMonthlyEarning({ item })}
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>Нет данных</Text>
        )}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Заработок по организациям</Text>
        {organizationEarnings.length > 0 ? (
          <View>
            {organizationEarnings.map((item, index) => (
              <View key={`org-${item.organizationId}-${index}`}>
                {renderOrganizationEarning({ item })}
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>Нет данных</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  header: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  totalEarnings: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  // Стили для вкладок
  tabsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  tabActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  tabText: {
    fontSize: 16,
    color: '#333',
  },
  tabTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  monthText: {
    fontSize: 16,
    fontWeight: '600',
  },
  orgText: {
    fontSize: 16,
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
});

export default StatisticsScreen;