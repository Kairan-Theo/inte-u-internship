// lib/firebase.ts
"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, getDoc, setDoc } from "firebase/firestore";
// import { getAnalytics } from "firebase/analytics"; // optional
import { collection, addDoc, getDocs, serverTimestamp } from "firebase/firestore"
import { query, where, orderBy } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAfXq08GqU7WtVZomtpKHLVOHIwzZZKmTA",
  authDomain: "inteu-c1dbc.firebaseapp.com",
  projectId: "inteu-c1dbc",
  storageBucket: "inteu-c1dbc.firebasestorage.app",
  messagingSenderId: "751678541",
  appId: "1:751678541:web:6bbc70b38e53a26f1f9804",
  measurementId: "G-0C8KQSW1T7"
};

// Avoid reinitializing Firebase during hot reloads
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// If you want analytics (browser only):
// export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;


/**
 * Fetches a user's profile from Firestore.
 * @param userId Firebase Auth UID
 */
export async function getUserProfile(userId: string) {
  try {
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      return null; // no profile yet
    }
  } catch (err) {
    console.error("Error fetching user profile:", err);
    throw err;
  }
}

/**
 * Saves or updates a user's profile in Firestore.
 * @param userId Firebase Auth UID
 * @param data Profile data object
 */
export async function saveUserProfile(userId: string, data: any) {
  try {
    const docRef = doc(db, "users", userId);
    await setDoc(docRef, data, { merge: true });
  } catch (err) {
    console.error("Error saving user profile:", err);
    throw err;
  }
}

/**
 * Uploads an avatar image to Firebase Storage and returns its URL.
 * @param userId Firebase Auth UID
 * @param file Image file
 */
export async function uploadAvatar(userId: string, file: File): Promise<string> {
  try {
    const storageRef = ref(storage, `avatars/${userId}/${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const url = await getDownloadURL(snapshot.ref);
    return url;
  } catch (err) {
    console.error("Error uploading avatar:", err);
    throw err;
  }
}

// Add a new job posting
export async function postJob(jobData: any, user: any) {
  try {
    const docRef = await addDoc(collection(db, "jobs"), {
      title: jobData.title || "Untitled Position",
      category: jobData.category || "other",
      type: jobData.type || "full-time",
      location: jobData.location || "Unknown",
      salary: jobData.salary || "Not specified",
      visaSupport: jobData.visaSupport ?? false,
      description: jobData.description || "",
      requirements: jobData.requirements || [],
      responsibilities: jobData.responsibilities || [],
      skills: jobData.skills || [],
      companyId: user.id || "Unknown",
      company: user.name || "Unknown",  // This should work if user.name = "r"
      postedAt: serverTimestamp(),
    })
    return docRef.id
  } catch (err) {
    console.error("Error posting job:", err)
    throw err
  }
}

// Fetch all jobs
export async function getJobs() {
  try {
    const querySnapshot = await getDocs(collection(db, "jobs"))
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (err) {
    console.error("Error fetching jobs:", err)
    throw err
  }
}

export const getJobsByCompany = async (companyId: string) => {
  const q = query(
    collection(db, "jobs"),
    where("companyId", "==", companyId),
    orderBy("postedAt", "desc") // assuming you store a timestamp
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};