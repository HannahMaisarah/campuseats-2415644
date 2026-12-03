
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
} from 'firebase/firestore'

import { db } from '../firebase.js'

// Convert Firestore snapshot into an array
const list = (snapshot) =>
  snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }))

// B2: Listen to approved vendors only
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

// Listen to one vendor's menu filtered by spice level
export function subscribeToMenu(
  vendorId,
  onData,
  onError,
  maxSpiceLevel = 3
) {
  const menuRef = collection(
    db,
    'vendors',
    vendorId,
    'menu'
  )

  const menuQuery = query(
    menuRef,
    where('spiceLevel', '<=', maxSpiceLevel)
  )

  return onSnapshot(
    menuQuery,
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

// B2: Listen to the current user's vendor application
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

// B2: Listen to applications waiting for admin approval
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

// B2: Student applies to become a vendor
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

// B2: Admin approves the shop and changes the owner's role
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

// B3: Vendor opens or closes their shop
export const setVendorOpen = (vendorId, isOpen) =>
  updateDoc(
    doc(db, 'vendors', vendorId),
    { isOpen }
  )

// B3: Add a new menu item
export async function addMenuItem(vendorId, item) {
  const menuRef = doc(
    collection(db, 'vendors', vendorId, 'menu')
  )

  await setDoc(menuRef, {
    ...item,
    price: Number(item.price),
    spiceLevel: Number(item.spiceLevel ?? 0),
    photoUrl: item.photoUrl || null,
    available: true,
  })

  return menuRef.id
}

// B3: Update menu availability
export const setItemAvailable = (
  vendorId,
  itemId,
  available
) =>
  updateDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId),
    { available }
  )

// B3: Delete a menu item
export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId)
  )

// Seed demo vendors and menu items
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)

  let menuCount = 0

  for (const { menu = [], id, ...vendor } of vendors) {
    if (!id) {
      throw new Error('A vendor is missing its ID')
    }

    // Seeded demo shops are approved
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
