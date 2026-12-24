import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore/lite';

const firebaseConfig = {
  apiKey: "AIzaSyD4VEku0lVLu02KbPW3fdy5eh0B_tdXLqg",
  authDomain: "testing-45614.firebaseapp.com",
  projectId: "testing-45614",
  storageBucket: "testing-45614.firebasestorage.app",
  messagingSenderId: "174725768584",
  appId: "1:174725768584:web:9943a896805d7fe21d863d",
};

export const db = getFirestore(initializeApp(firebaseConfig));