import { collection, getDocs, addDoc, doc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { deleteDoc } from 'firebase/firestore';

export const deleteItem = async (itemId) => {
  const itemRef = doc(db, "inventory", itemId);
  await deleteDoc(itemRef);
};

const inventoryCol = collection(db, "inventory");

// Fetch all items
export const getInventory = async () => {
  try {
    const querySnapshot = await getDocs(inventoryCol);
    return querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data(),
      quantity: Number(doc.data().quantity || 0),
      threshold: Number(doc.data().threshold || 0),
      sales: Number(doc.data().sales || 0)
    }));
    // eslint-disable-next-line no-unused-vars
  } catch (error) {
    throw new Error("Failed to fetch inventory");
  }
};

// Add or update if exists
export const addItemToInventory = async (name, qty, threshold) => {
  try {
    const newItem = {
      name: name.trim(),
      quantity: Number(qty),
      threshold: Number(threshold),
      sales: 0,
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(inventoryCol, newItem);
    return { id: docRef.id, ...newItem };
    // eslint-disable-next-line no-unused-vars
  } catch (error) {
    throw new Error("Failed to add item");
  }
};

// Generic update function for any field
export const updateItemField = async (itemId, field, value, isIncrement = false) => {
  try {
    const itemRef = doc(db, "inventory", itemId);
    await updateDoc(itemRef, {
      [field]: isIncrement ? increment(value) : value
    });
    return true;
    // eslint-disable-next-line no-unused-vars
  } catch (error) {
    throw new Error(`Failed to update ${field}`);
  }
};