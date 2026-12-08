
import dotenv from "dotenv";

import {
    initializeApp,
    applicationDefault,
    getApps
} from "firebase-admin/app";

import { getFirestore } from "firebase-admin/firestore";

import {
    getFirestore,
    FieldValue
} from "firebase-admin/firestore";




dotenv.config();

// Initialize Firebase
const firebaseApp = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: applicationDefault(),
        projectId: process.env.FIREBASE_PROJECT_ID
    });

// Initialize Firestore
const firestore = getFirestore(firebaseApp);

console.log("Firebase Admin SDK Initialized Successfully!");

// Verify Firebase connection
export const verifyFirebase = async (): Promise<void> => {
    try {
        await firestore.listCollections();

        console.log("Firebase Firestore Connected Successfully!");
    } catch (error) {
        console.error("Firebase Connection Failed:", error);
        throw error;
    }
};

export { firebaseApp, firestore, FieldValue };
