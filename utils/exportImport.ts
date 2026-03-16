import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

const STORAGE_KEY = 'salary-tracker-storage';

export interface ExportData {
  version: number;
  exportDate: string;
  organizations: any[];
  transactions: any[];
}

export const getExportJson = async (): Promise<string> => {
  const data = await AsyncStorage.getItem(STORAGE_KEY);
  if (!data) {
    throw new Error('Нет данных для экспорта');
  }

  const parsed = JSON.parse(data);
  const exportData: ExportData = {
    version: 1,
    exportDate: new Date().toISOString(),
    organizations: parsed.state?.organizations || [],
    transactions: parsed.state?.transactions || [],
  };

  return JSON.stringify(exportData, null, 2);
};

export const shareExportFile = async (): Promise<void> => {
  const jsonString = await getExportJson();
  
  const fileName = `salary_backup_${new Date().toISOString().split('T')[0]}.json`;
  // @ts-ignore - cacheDirectory существует в expo-file-system
  const cacheDir = FileSystem.cacheDirectory;
  if (!cacheDir) {
    throw new Error('Кэш-директория недоступна');
  }
  const fileUri = cacheDir + fileName;
  
  // @ts-ignore - writeAsStringAsync существует
  await FileSystem.writeAsStringAsync(fileUri, jsonString);
  
  // @ts-ignore - isAvailableAsync существует
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    // @ts-ignore - shareAsync существует
    await Sharing.shareAsync(fileUri, {
      mimeType: 'application/json',
      dialogTitle: 'Сохранить резервную копию',
    });
  } else {
    throw new Error('Sharing недоступен на этом устройстве');
  }
};

export const importData = async (
 jsonString: string
): Promise<{ organizations: any[]; transactions: any[] }> => {
 try {
 const data: ExportData = JSON.parse(jsonString);
 
 if (!data.version || !data.organizations || !data.transactions) {
 throw new Error('Неверный формат файла');
 }

 const storageData = {
 state: {
 organizations: data.organizations,
 transactions: data.transactions,
 },
 version:1,
 };

 await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(storageData));

 return {
 organizations: data.organizations,
 transactions: data.transactions,
 };
 } catch (error) {
 console.error('Ошибка импорта:', error);
 throw error;
 }
};

