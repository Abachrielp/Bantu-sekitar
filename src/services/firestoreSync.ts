import {
  collection,
  doc,
  setDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { TaskItem, RegisteredResident, DisputeReport, ChatMessage } from '../types';
import { INITIAL_TASKS } from '../data/initialData';
import { INITIAL_RESIDENTS } from '../data/residentData';
import { INITIAL_DISPUTES } from '../data/disputesStorage';

const TASKS_COLLECTION = 'tasks';
const RESIDENTS_COLLECTION = 'residents';
const DISPUTES_COLLECTION = 'disputes';

/**
 * Inisialisasi awal database Firestore:
 * Jika koleksi masih kosong, otomatis seed data awal warga dan tugas lingkungan
 */
export async function initializeCloudDatabase(): Promise<void> {
  try {
    const tasksSnapshot = await getDocs(collection(db, TASKS_COLLECTION));
    if (tasksSnapshot.empty) {
      console.log('Seeding initial tasks into Cloud Firestore...');
      for (const task of INITIAL_TASKS) {
        await setDoc(doc(db, TASKS_COLLECTION, task.id), task);
      }
    }

    const residentsSnapshot = await getDocs(collection(db, RESIDENTS_COLLECTION));
    if (residentsSnapshot.empty) {
      console.log('Seeding initial residents into Cloud Firestore...');
      for (const resident of INITIAL_RESIDENTS) {
        await setDoc(doc(db, RESIDENTS_COLLECTION, resident.id), resident);
      }
    }

    const disputesSnapshot = await getDocs(collection(db, DISPUTES_COLLECTION));
    if (disputesSnapshot.empty) {
      console.log('Seeding initial disputes into Cloud Firestore...');
      for (const dispute of INITIAL_DISPUTES) {
        await setDoc(doc(db, DISPUTES_COLLECTION, dispute.id), dispute);
      }
    }
  } catch (error) {
    console.warn('Notice during cloud database seeding (offline or read-only fallback):', error);
  }
}

/**
 * Subscribe real-time listener ke seluruh Task di Cloud Firestore
 */
export function subscribeToCloudTasks(
  onUpdate: (tasks: TaskItem[]) => void,
  onError?: (err: any) => void
): () => void {
  const colRef = collection(db, TASKS_COLLECTION);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const cloudTasks: TaskItem[] = [];
        snapshot.forEach((docSnap) => {
          cloudTasks.push(docSnap.data() as TaskItem);
        });
        onUpdate(cloudTasks);
      }
    },
    (error) => {
      console.error('Error listening to cloud tasks:', error);
      onError?.(error);
    }
  );
}

/**
 * Subscribe real-time listener ke seluruh Warga di Cloud Firestore
 */
export function subscribeToCloudResidents(
  onUpdate: (residents: RegisteredResident[]) => void,
  onError?: (err: any) => void
): () => void {
  const colRef = collection(db, RESIDENTS_COLLECTION);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const cloudResidents: RegisteredResident[] = [];
        snapshot.forEach((docSnap) => {
          cloudResidents.push(docSnap.data() as RegisteredResident);
        });
        onUpdate(cloudResidents);
      }
    },
    (error) => {
      console.error('Error listening to cloud residents:', error);
      onError?.(error);
    }
  );
}

/**
 * Subscribe real-time listener ke seluruh Sengketa / Dispute di Cloud Firestore
 */
export function subscribeToCloudDisputes(
  onUpdate: (disputes: DisputeReport[]) => void,
  onError?: (err: any) => void
): () => void {
  const colRef = collection(db, DISPUTES_COLLECTION);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const cloudDisputes: DisputeReport[] = [];
        snapshot.forEach((docSnap) => {
          cloudDisputes.push(docSnap.data() as DisputeReport);
        });
        onUpdate(cloudDisputes);
      }
    },
    (error) => {
      console.error('Error listening to cloud disputes:', error);
      onError?.(error);
    }
  );
}

/**
 * Sinkronisasi satu Task ke Cloud Firestore
 */
export async function syncTaskToCloud(task: TaskItem): Promise<void> {
  const docRef = doc(db, TASKS_COLLECTION, task.id);
  try {
    await setDoc(docRef, task, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${TASKS_COLLECTION}/${task.id}`);
  }
}

/**
 * Sinkronisasi data warga ke Cloud Firestore
 */
export async function syncResidentToCloud(resident: RegisteredResident): Promise<void> {
  const docRef = doc(db, RESIDENTS_COLLECTION, resident.id);
  try {
    await setDoc(docRef, resident, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${RESIDENTS_COLLECTION}/${resident.id}`);
  }
}

/**
 * Sinkronisasi laporan dispute ke Cloud Firestore
 */
export async function syncDisputeToCloud(dispute: DisputeReport): Promise<void> {
  const docRef = doc(db, DISPUTES_COLLECTION, dispute.id);
  try {
    await setDoc(docRef, dispute, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${DISPUTES_COLLECTION}/${dispute.id}`);
  }
}

/**
 * Kirim pesan chat realtime ke subkoleksi task
 */
export async function sendChatMessageToCloud(taskId: string, message: ChatMessage): Promise<void> {
  const msgPath = `${TASKS_COLLECTION}/${taskId}/messages/${message.id}`;
  const docRef = doc(db, TASKS_COLLECTION, taskId, 'messages', message.id);
  try {
    await setDoc(docRef, {
      ...message,
      createdAtServer: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, msgPath);
  }
}

/**
 * Subscribe pesan chat realtime untuk sebuah tugas
 */
export function subscribeToTaskMessages(
  taskId: string,
  onUpdate: (messages: ChatMessage[]) => void
): () => void {
  const messagesCol = collection(db, TASKS_COLLECTION, taskId, 'messages');
  const q = query(messagesCol, limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const msgs: ChatMessage[] = [];
      snapshot.forEach((snap) => {
        msgs.push(snap.data() as ChatMessage);
      });
      if (msgs.length > 0) {
        onUpdate(msgs);
      }
    },
    (err) => {
      console.warn('Realtime chat subscription notice:', err);
    }
  );
}
