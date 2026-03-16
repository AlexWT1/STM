import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import { useSalaryStore } from '../store/salaryStore';
import { formatCurrency, formatDate } from '../utils/dateUtils';

const OrganizationDetailScreen: React.FC = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { 
    organizations, 
    deleteOrganization, 
    getTransactionsByOrganization,
    deleteTransaction
  } = useSalaryStore();
  
  const organization = organizations.find(org => org.id === id);
  const orgTransactions = getTransactionsByOrganization(id);
  
  if (!organization) {
    return (
      <View style={styles.container}>
        <Text>Организация не найдена</Text>
      </View>
    );
  }
  
  const totalEarnings = orgTransactions.reduce((sum, t) => sum + t.amount, 0);
  
  const handleDeleteOrg = () => {
    Alert.alert(
      'Удалить организацию',
      `Вы уверены, что хотите удалить "${organization.name}"? Все связанные операции также будут удалены.`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => {
            deleteOrganization(id);
            router.back();
          },
        },
      ]
    );
  };
  
  const handleDeleteTransaction = (transactionId: string) => {
    Alert.alert(
      'Удалить операцию',
      'Вы уверены, что хотите удалить эту операцию?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => deleteTransaction(transactionId),
        },
      ]
    );
  };

  const renderTransaction = ({ item }: { item: any }) => (
    <View style={styles.transactionCard}>
      <View style={styles.transactionHeader}>
        <Text style={styles.transactionDate}>{formatDate(new Date(item.date))}</Text>
        <Text style={[styles.transactionAmount, { color: '#007AFF' }]}>
          {formatCurrency(item.amount)}
        </Text>
      </View>
      <View style={styles.transactionFooter}>
        <Text style={styles.transactionType}>
          {item.type === 'salary' ? 'Зарплата' : 
           item.type === 'advance' ? 'Аванс' : 'Прочее'}
        </Text>
        <View style={styles.transactionActions}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push(`/transaction/${item.id}?organizationId=${id}`)}
          >
            <Text style={styles.editButtonText}>Редакт.</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteTransaction(item.id)}
          >
            <Text style={styles.deleteButtonText}>Удалить</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.orgName}>{organization.name}</Text>
        <Text style={styles.totalEarnings}>
          Всего заработано: {formatCurrency(totalEarnings)}
        </Text>
      </View>
      
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Период работы:</Text>
        <Text style={styles.infoValue}>
          {formatDate(new Date(organization.startDate))} —{' '}
          {organization.endDate 
            ? formatDate(new Date(organization.endDate)) 
            : 'по настоящее время'}
        </Text>
      </View>
      
      <View style={styles.actionsContainer}>
        <Button
          title="Редактировать"
          onPress={() => router.push(`/organization/edit/${id}`)}
          style={{ marginRight: 10 }}
        />
        <Button
          title="Удалить"
          variant="danger"
          onPress={handleDeleteOrg}
        />
      </View>
      
      <View style={styles.transactionsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Операции</Text>
          <Button
            title="Добавить"
            onPress={() => router.push(`/transaction?organizationId=${id}`)}
          />
        </View>
        
        {orgTransactions.length > 0 ? (
          <View>
            {orgTransactions.map((item) => (
              <View key={item.id}>
                {renderTransaction({ item })}
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>Нет операций</Text>
        )}
      </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  header: {
    marginBottom: 20
  },
  orgName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  totalEarnings: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#333',
  },
  infoValue: {
    fontSize: 16,
    color: '#666',
  },
  actionsContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  transactionsSection: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  transactionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  transactionDate: {
    fontSize: 16,
    fontWeight: '600',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  transactionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transactionType: {
    fontSize: 14,
    color: '#666',
  },
  transactionActions: {
    flexDirection: 'row',
  },
  editButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
});

export default OrganizationDetailScreen;