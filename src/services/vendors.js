
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  getDocs,
} from 'firebase/firestore'

import { db } from '../firebase.js'

// Convert Firestore snapshot into an array
const list = (snapshot) =>
  snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }))

// ==========================================
// VENDOR SUBSCRIPTIONS
// ==========================================

// Listen to all approved vendors
export function subscribeToVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', true)
  )

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)),
    onError
  )
}

// Listen to one vendor
export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snap) =>
      onData(
        snap.exists()
          ? { id: snap.id, ...snap.data() }
          : null
      ),
    onError
  )
}

// Listen to all menu items belonging to one vendor
export function subscribeToMenu(vendorId, onData, onError) {
  const menuRef = collection(
    db,
    'vendors',
    vendorId,
    'menu'
  )

  return onSnapshot(
    menuRef,
    (snapshot) =>
      onData(
        snapshot.docs.map((d) => ({
          id: d.id,
          vendorId,
          ...d.data(),
        }))
      ),
    onError
  )
}

// Listen to the current user's vendor
export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('ownerUid', '==', uid)
  )

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)[0] ?? null),
    onError
  )
}

// Listen to pending vendor applications
export function subscribeToPendingVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', false)
  )

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)),
    onError
  )
}

// ==========================================
// VENDOR APPLICATIONS
// ==========================================

// Student applies to become a vendor
export function applyAsVendor(
  user,
  { name, location, openHours }
) {
  return addDoc(collection(db, 'vendors'), {
    name,
    location,
    openHours,
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  })
}

// Admin approves a vendor and changes owner's role
export async function approveVendor(vendor) {
  const batch = writeBatch(db)

  batch.update(
    doc(db, 'vendors', vendor.id),
    { approved: true }
  )

  batch.update(
    doc(db, 'users', vendor.ownerUid),
    { role: 'vendor' }
  )

  await batch.commit()
}

// ==========================================
// SHOP MANAGEMENT
// ==========================================

// Update shop information
export function updateVendor(vendorId, values) {
  return updateDoc(
    doc(db, 'vendors', vendorId),
    {
      name: values.name.trim(),
      location: values.location.trim(),
      openHours: values.openHours.trim(),
    }
  )
}

// Open or close a shop
export function setVendorOpen(vendorId, isOpen) {
  return updateDoc(
    doc(db, 'vendors', vendorId),
    { isOpen }
  )
}

// ==========================================
// MENU MANAGEMENT
// ==========================================

// Add a new menu item
export async function addMenuItem(vendorId, item) {
  const menuRef = doc(
    collection(db, 'vendors', vendorId, 'menu')
  )

  await setDoc(menuRef, {
    ...item,
    name: item.name.trim(),
    description: item.description?.trim() || '',
    price: Number(item.price),
    spiceLevel: Number(item.spiceLevel ?? 0),
    photoUrl: item.photoUrl?.trim() || null,
    available: true,
  })

  return menuRef.id
}

// Update an existing menu item
export function updateMenuItem(vendorId, itemId, values) {
  return updateDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId),
    {
      name: values.name.trim(),
      description: values.description?.trim() || '',
      price: Number(values.price),
      category: values.category.trim(),
      photoUrl: values.photoUrl?.trim() || null,
      spiceLevel: Number(values.spiceLevel),
    }
  )
}

// Update menu item availability
export function setItemAvailable(
  vendorId,
  itemId,
  available
) {
  return updateDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId),
    { available }
  )
}

// Delete a menu item
export function deleteMenuItem(vendorId, itemId) {
  return deleteDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId)
  )
}

// ==========================================
// PERMANENTLY DELETE VENDOR
// ==========================================

export async function deleteVendor(vendorId) {
  if (!vendorId) {
    throw new Error('Vendor ID is required.')
  }

  // Get all menu items belonging to this vendor
  const menuRef = collection(
    db,
    'vendors',
    vendorId,
    'menu'
  )

  const menuSnapshot = await getDocs(menuRef)
  const menuDocs = menuSnapshot.docs

  // Delete menu items in batches.
  // Firestore allows a maximum of 500 writes per batch.
  for (let i = 0; i < menuDocs.length; i += 450) {
    const batch = writeBatch(db)
    const chunk = menuDocs.slice(i, i + 450)

    chunk.forEach((menuDoc) => {
      batch.delete(menuDoc.ref)
    })

    await batch.commit()
  }

  // Delete vendor document after deleting menu items
  const vendorRef = doc(db, 'vendors', vendorId)

  await deleteDoc(vendorRef)

  return {
    vendorId,
    deletedMenuItems: menuDocs.length,
  }
}

// ==========================================
// SEED DEMO DATA
// ==========================================

export async function seedDemoData(vendors) {
  const batch = writeBatch(db)

  let menuCount = 0

  for (const { menu = [], id, ...vendor } of vendors) {
    if (!id) {
      throw new Error('A vendor is missing its ID')
    }

    batch.set(
      doc(db, 'vendors', id),
      {
        ...vendor,
        approved: true,
        ownerUid: null,
      }
    )

    for (const { id: itemId, ...item } of menu) {
      if (!itemId) {
        throw new Error(
          `A menu item in ${id} is missing its ID`
        )
      }

      if (
        !Number.isInteger(item.spiceLevel) ||
        item.spiceLevel < 0 ||
        item.spiceLevel > 3
      ) {
        throw new Error(
          `Invalid spiceLevel for menu item: ${item.name}`
        )
      }

      batch.set(
        doc(db, 'vendors', id, 'menu', itemId),
        item
      )

      menuCount++
    }
  }

  await batch.commit()

  return {
    vendorCount: vendors.length,
    menuCount,
  }
}
