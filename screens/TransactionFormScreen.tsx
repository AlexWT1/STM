import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import { useSalaryStore } from '../store/salaryStore';

const TransactionFormScreen: React.FC = () => {
  const { id, organizationId } = useLocalSearchParams<{ id?: string; organizationId?: string }>();
  const router = useRouter();
  const { transactions, addTransaction, updateTransaction } = useSalaryStore();
  
  const isEditing = !!id;
  const transaction = isEditing ? transactions.find(t => t.id === id) : null;
  
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'salary' | 'advance' | 'other'>('salary');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  useEffect(() => {
    if (isEditing && transaction) {
      // Parse the stored date string
      const dateObj = new Date(transaction.date);
      const dateString = dateObj.toISOString().split('T')[0];
      const timeString = dateObj.toTimeString().substring(0, 5);
      
      setDate(dateString);
      setTime(timeString);
      setAmount(transaction.amount.toString());
      setType(transaction.type);
    } else if (organizationId) {
      // Set default date to today
      const today = new Date();
      const dateString = today.toISOString().split('T')[0];
      setDate(dateString);
    }
  }, [isEditing, transaction, organizationId]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!date) newErrors.date = 'Дата обязательна';
    if (!amount) newErrors.amount = 'Сумма обязательна';
    if (isNaN(parseFloat(amount))) newErrors.amount = 'Введите корректную сумму';
    if (parseFloat(amount) <= 0) newErrors.amount = 'Сумма должна быть больше 0';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    
    const dateTime = time ? `${date}T${time}:00` : `${date}T00:00:00`;
    const transactionData = {
      organizationId: organizationId || (transaction?.organizationId as string),
      date: dateTime,
      amount: parseFloat(amount),
      type,
    };
    
    if (isEditing) {
      updateTransaction(id, transactionData);
    } else {
      addTransaction(transactionData);
    }
    
    router.back();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.title}>
          {isEditing ? 'Редактировать операцию' : 'Добавить операцию'}
        </Text>
        
        <Input
          label="Дата"
          value={date}
          onChangeText={setDate}
          placeholder="ГГГГ-ММ-ДД"
          error={errors.date}
        />
        
        <Input
          label="Время (необязательно)"
          value={time}
          onChangeText={setTime}
          placeholder="ЧЧ:ММ"
        />
        
        <Input
          label="Сумма"
          value={amount}
          onChangeText={setAmount}
          placeholder="0"
          keyboardType="numeric"
          error={errors.amount}
        />
        
        <Select
          label="Тип операции"
          value={type}
          options={[
            { label: 'Зарплата', value: 'salary' },
            { label: 'Аванс', value: 'advance' },
            { label: 'Прочее', value: 'other' },
          ]}
          onSelect={(value) => setType(value as 'salary' | 'advance' | 'other')}
        />
        
        <View style={styles.buttonContainer}>
          <Button title="Сохранить" onPress={handleSubmit} />
        </View>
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
  form: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  buttonContainer: {
    marginTop: 20,
  },
});

export default TransactionFormScreen;