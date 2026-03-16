import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../components/Button';
import { useSalaryStore } from '../../store/salaryStore';
import { importData, shareExportFile } from '../../utils/exportImport';

const SettingsScreen: React.FC = () => {
 const [isImporting, setIsImporting] = useState(false);
 const setStoreState = useSalaryStore.setState;

  const handleExport = async () => {
    try {
      await shareExportFile();
      Alert.alert('Успешно', 'Резервная копия создана!');
    } catch (error: any) {
      Alert.alert('Ошибка', error.message || 'Не удалось создать копию');
    }
  };

  const handleImport = async () => {
    try {
      setIsImporting(true);
      
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        setIsImporting(false);
        return;
      }

      const file = result.assets[0];
      
      if (!file.name.endsWith('.json')) {
        Alert.alert('Ошибка', 'Выберите JSON файл');
        setIsImporting(false);
        return;
      }

      Alert.alert(
        'Внимание!',
        'При импорте текущие данные будут заменены. Продолжить?',
        [
          { text: 'Отмена', style: 'cancel', onPress: () => setIsImporting(false) },
          {
            text: 'Импортировать',
            style: 'destructive',
            onPress: async () => {
              try {
 const content = await FileSystem.readAsStringAsync(file.uri);
 const imported = await importData(content);

 // Обновляем Zustand в памяти сразу, без ручного reload
 setStoreState({
 organizations: imported.organizations,
 transactions: imported.transactions,
 });

 Alert.alert('Успешно', 'Данные импортированы!');
              } catch (error: any) {
                Alert.alert('Ошибка', error.message || 'Не удалось импортировать');
              }
              setIsImporting(false);
            },
          },
        ]
      );
    } catch (error: any) {
      setIsImporting(false);
      Alert.alert('Ошибка', error.message || 'Не удалось выбрать файл');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Настройки</Text>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Резервная копия</Text>
          
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Экспорт данных</Text>
            <Text style={styles.cardDescription}>
              Сохраните копию всех организаций и операций
            </Text>
            <Button
              title="Экспорт"
              onPress={handleExport}
            />
          </View>
          
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Импорт данных</Text>
            <Text style={styles.cardDescription}>
              Восстановите данные из резервной копии
            </Text>
            <Button
              title="Импорт"
              onPress={handleImport}
              disabled={isImporting}
            />
          </View>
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
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 10,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
  },
  card: {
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
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  appInfo: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default SettingsScreen;
