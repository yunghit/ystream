import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const app = initializeApp({
  apiKey: 'AIzaSyDb1Pe1oQwCoFs2Fl_ZbGXmjhm3TDR-DZY',
  authDomain: 'ystream-c01d1.firebaseapp.com',
  projectId: 'ystream-c01d1',
  storageBucket: 'ystream-c01d1.firebasestorage.app',
  messagingSenderId: '450088981019',
  appId: '1:450088981019:web:2aa85ec69bf7b42b091ebe'
});

export const viewerAuth = getAuth(app);
