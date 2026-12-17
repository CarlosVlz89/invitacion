import type { FirebaseOptions } from 'firebase/app';
import type { Firestore } from 'firebase/firestore/lite';

function readEnvValue(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim() : '';
}

const firebaseConfig: FirebaseOptions = {
  apiKey: readEnvValue(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: readEnvValue(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: readEnvValue(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  storageBucket: readEnvValue(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: readEnvValue(
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  ),
  appId: readEnvValue(import.meta.env.VITE_FIREBASE_APP_ID),
};

export const isFirebaseConfigured: boolean = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.storageBucket &&
    firebaseConfig.messagingSenderId &&
    firebaseConfig.appId,
);

let firestorePromise: Promise<Firestore | null> | null = null;

/**
 * Inicializa Firebase App y Cloud Firestore de forma perezosa (bajo demanda)
 * para no bloquear el primer pintado (LCP) ni fallar en entornos locales sin .env.local.
 */
export async function getFirestoreDb(): Promise<Firestore | null> {
  if (!isFirebaseConfigured) {
    return null;
  }

  if (!firestorePromise) {
    firestorePromise = (async () => {
      const [{ getApps, initializeApp }, { getFirestore }] = await Promise.all([
        import('firebase/app'),
        import('firebase/firestore/lite'),
      ]);

      const app =
        getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
      return getFirestore(app);
    })().catch((error: unknown) => {
      firestorePromise = null;
      throw error;
    });
  }

  return firestorePromise;
}
