import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { useSalaryStore } from '../../store/salaryStore';

const OrganizationFormScreen: React.FC = () => {
  const { id, edit } = useLocalSearchParams<{ id?: string; edit?: string }>();
  const router = useRouter();
  const { organizations, addOrganization, updateOrganization } = useSalaryStore();
  
  const isEditing = edit === 'true';
  const organization = isEditing && id ? organizations.find(org => org.id === id) : null;
  
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  useEffect(() => {
    if (isEditing && organization) {
      setName(organization.name);
      setStartDate(organization.startDate);
      if (organization.endDate) {
        setEndDate(organization.endDate);
      }
    } else {
      // Set default start date to today
      const today = new Date();
      const dateString = today.toISOString().split('T')[0];
      setStartDate(dateString);
    }
  }, [isEditing, organization]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!name) newErrors.name = 'Название обязательно';
    if (!startDate) newErrors.startDate = 'Дата начала обязательна';
    if (endDate && startDate && new Date(endDate) < new Date(startDate)) {
      newErrors.endDate = 'Дата окончания не может быть раньше даты начала';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    
    const orgData = {
      name,
      startDate,
      endDate: endDate || null,
    };
    
    if (isEditing && id) {
      updateOrganization(id, orgData);
    } else {
      addOrganization(orgData);
    }
    
    router.back();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.title}>
          {isEditing ? 'Редактировать организацию' : 'Добавить организацию'}
        </Text>
        
        <Input
          label="Название"
          value={name}
          onChangeText={setName}
          placeholder="Введите название"
          error={errors.name}
        />
        
        <Input
          label="Дата начала работы"
          value={startDate}
          onChangeText={setStartDate}
          placeholder="ГГГГ-ММ-ДД"
          error={errors.startDate}
        />
        
        <Input
          label="Дата окончания работы (оставьте пустым, если работаете до сих пор)"
          value={endDate}
          onChangeText={setEndDate}
          placeholder="ГГГГ-ММ-ДД"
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

export default OrganizationFormScreen;