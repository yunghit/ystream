import { cert, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

export function createSourceStore({ getStore, save, environment = process.env }) {
  if (environment.STREAM_STORAGE !== 'firestore') {
    return {
      async get(mediaId) { return getStore().media.find(item => item.id === mediaId)?.servers; },
      async put(mediaId, servers) { const media = getStore().media.find(item => item.id === mediaId); media.servers = servers; save(); }
    };
  }
  if (!environment.FIREBASE_SERVICE_ACCOUNT_JSON) throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is required when STREAM_STORAGE=firestore.');
  let credentials;
  try { credentials = JSON.parse(environment.FIREBASE_SERVICE_ACCOUNT_JSON); } catch { throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON must be valid JSON.'); }
  const firebase = initializeApp({ credential: cert(credentials) }, 'ystream-server');
  const collection = getFirestore(firebase).collection('stream_sources');
  return {
    async get(mediaId) { const document = await collection.doc(mediaId).get(); return document.exists ? document.data().servers : undefined; },
    async put(mediaId, servers) { await collection.doc(mediaId).set({ servers: JSON.parse(JSON.stringify(servers)), updatedAt: new Date() }); }
  };
}
