import { initializeApp, getApps } from "firebase/app"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyAiwTPupbhzZnDygJWS2zPelXAecXPOiII",
  authDomain: "calander-code.firebaseapp.com",
  projectId: "calander-code",
  storageBucket: "calander-code.firebasestorage.app",
  messagingSenderId: "32777628330",
  appId: "1:32777628330:web:81be29f1598fb8772efed3",
  measurementId: "G-JY3CC5VT1L",
}

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

export const db = getFirestore(app)
