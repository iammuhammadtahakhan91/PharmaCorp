import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { db } from './firebase';
import {
  Order,
  Customer,
  Vendor,
  Medicine,
  Employee,
  Invoice,
  Receipt,
  AIAlert,
  FleetVehicle,
  FleetRoute,
  FleetDriver
} from '../types';
import {
  initialOrders,
  initialCustomers,
  initialVendors,
  initialWarehouse,
  initialEmployees,
  initialInvoices,
  initialReceipts,
  initialAIAlerts,
  initialFleetVehicles,
  initialFleetRoutes,
  initialFleetDrivers
} from '../data/initialData';

// Generic seed function if collection is empty
async function seedCollectionIfEmpty<T extends { id?: string; code?: string }>(
  collectionName: string,
  initialData: T[],
  idKey: keyof T = 'id' as keyof T
) {
  try {
    const colRef = collection(db, collectionName);
    const getDocsPromise = getDocs(colRef);
    const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000));
    
    const snapshot = await Promise.race([getDocsPromise, timeoutPromise]);
    if (snapshot && 'empty' in snapshot && snapshot.empty) {
      console.log(`Seeding empty collection: ${collectionName} with ${initialData.length} items`);
      const batch = writeBatch(db);
      initialData.forEach((item) => {
        const idVal = String(item[idKey] || item.id || item.code || Math.random().toString());
        const docRef = doc(db, collectionName, idVal);
        batch.set(docRef, item);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn(`Firestore seed notice for ${collectionName}:`, err);
  }
}

export async function seedAllCollections() {
  try {
    await Promise.all([
      seedCollectionIfEmpty('orders', initialOrders, 'id'),
      seedCollectionIfEmpty('customers', initialCustomers, 'id'),
      seedCollectionIfEmpty('vendors', initialVendors, 'id'),
      seedCollectionIfEmpty('medicines', initialWarehouse, 'code'),
      seedCollectionIfEmpty('employees', initialEmployees, 'id'),
      seedCollectionIfEmpty('invoices', initialInvoices, 'id'),
      seedCollectionIfEmpty('receipts', initialReceipts, 'id'),
      seedCollectionIfEmpty('aiAlerts', initialAIAlerts, 'id'),
      seedCollectionIfEmpty('fleetVehicles', initialFleetVehicles, 'id'),
      seedCollectionIfEmpty('fleetRoutes', initialFleetRoutes, 'id'),
      seedCollectionIfEmpty('fleetDrivers', initialFleetDrivers, 'id'),
    ]);
  } catch (err) {
    console.warn('Database seed skipped or completed with warnings:', err);
  }
}

// Subscriptions
export function subscribeCollection<T>(
  collectionName: string,
  callback: (data: T[]) => void,
  fallbackData?: T[]
) {
  const colRef = collection(db, collectionName);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items: T[] = [];
      snapshot.forEach((doc) => {
        items.push(doc.data() as T);
      });
      if (items.length > 0) {
        callback(items);
      } else if (fallbackData) {
        callback(fallbackData);
      }
    },
    (error) => {
      console.warn(`Subscription notice for ${collectionName}:`, error);
      if (fallbackData) {
        callback(fallbackData);
      }
    }
  );
}

// Database helper operations
export async function saveDocument<T extends Record<string, any>>(
  collectionName: string,
  docId: string,
  data: T
) {
  try {
    const docRef = doc(db, collectionName, docId);
    await setDoc(docRef, data, { merge: true });
  } catch (err) {
    console.error(`Error saving document ${docId} in ${collectionName}:`, err);
  }
}

export async function removeDocument(collectionName: string, docId: string) {
  try {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
  } catch (err) {
    console.error(`Error removing document ${docId} in ${collectionName}:`, err);
  }
}
