import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDDN4wIMwPsKKL-G7HLoH5JC534MxZLS8Y",
  authDomain: "movies-review-6e7e8.firebaseapp.com",
  projectId: "movies-review-6e7e8",
  storageBucket: "movies-review-6e7e8.firebasestorage.app",
  messagingSenderId: "700070646933",
  appId: "1:700070646933:web:cc607a5534512b99d7779c",
  measurementId: "G-9GWC190E0R"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore
export const db = getFirestore(app);
export default app;