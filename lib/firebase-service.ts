// Firebase service functions for farmer profiles
import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
} from "firebase/firestore"
import { db } from "./firebase"
import type { FarmerProfile } from "./types"

const COLLECTION_NAME = "farmers"

export class FirebaseService {
  // Create a new farmer profile
  static async createFarmer(farmerData: Omit<FarmerProfile, "id" | "createdAt" | "updatedAt">): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        ...farmerData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      })
      return docRef.id
    } catch (error) {
      console.error("Error creating farmer profile:", error)
      throw error
    }
  }

  // Get all farmer profiles
  static async getAllFarmers(): Promise<FarmerProfile[]> {
    try {
      const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"))
      const querySnapshot = await getDocs(q)

      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt.toDate(),
        updatedAt: doc.data().updatedAt.toDate(),
      })) as FarmerProfile[]
    } catch (error) {
      console.error("Error fetching farmers:", error)
      throw error
    }
  }

  // Get a specific farmer profile
  static async getFarmer(id: string): Promise<FarmerProfile | null> {
    try {
      const docRef = doc(db, COLLECTION_NAME, id)
      const docSnap = await getDoc(docRef)

      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...docSnap.data(),
          createdAt: docSnap.data().createdAt.toDate(),
          updatedAt: docSnap.data().updatedAt.toDate(),
        } as FarmerProfile
      }
      return null
    } catch (error) {
      console.error("Error fetching farmer:", error)
      throw error
    }
  }

  // Update farmer profile with enriched data
  static async updateFarmerData(id: string, updateData: Partial<FarmerProfile>): Promise<void> {
    try {
      const docRef = doc(db, COLLECTION_NAME, id)
      await updateDoc(docRef, {
        ...updateData,
        updatedAt: Timestamp.now(),
      })
    } catch (error) {
      console.error("Error updating farmer profile:", error)
      throw error
    }
  }

  // Delete farmer profile
  static async deleteFarmer(id: string): Promise<void> {
    try {
      const docRef = doc(db, COLLECTION_NAME, id)
      await deleteDoc(docRef)
    } catch (error) {
      console.error("Error deleting farmer profile:", error)
      throw error
    }
  }
}
