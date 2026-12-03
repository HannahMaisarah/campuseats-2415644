
import { useEffect, useState } from 'react'

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'

import { auth } from '../firebase.js'
import { AuthContext } from './auth-context.js'

import {
  ensureUserProfile,
  subscribeToProfile,
} from '../services/users.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Listen to authentication and user profile changes
  useEffect(() => {
    let stopProfile = () => {}

    const stopAuth = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        // Stop previous profile listener
        stopProfile()
        stopProfile = () => {}

        setUser(firebaseUser)

        if (!firebaseUser) {
          setProfile(null)
          setLoading(false)
          return
        }

        // Wait for the user's role before showing protected pages
        setLoading(true)

        try {
          await ensureUserProfile(firebaseUser)
        } catch (err) {
          console.error('Could not create user profile:', err)
        }

        // Listen to the user's Firestore profile
        stopProfile = subscribeToProfile(
          firebaseUser.uid,
          (p) => {
            setProfile(p)
            setLoading(false)
          },
          (err) => {
            console.error('Profile subscription error:', err)
            setLoading(false)
          }
        )
      }
    )

    // Clean up both listeners
    return () => {
      stopAuth()
      stopProfile()
    }
  }, [])

  // Register a new user
  async function register(name, email, password) {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    )

    await updateProfile(credential.user, {
      displayName: name,
    })

    // Create the Firestore profile with the user's name
    await ensureUserProfile(credential.user, name)

    return credential
  }

  // Login using email and password
  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  // Login using Google
  function loginWithGoogle() {
    return signInWithPopup(auth, new GoogleAuthProvider())
  }

  // Logout the current user
  function logout() {
    return signOut(auth)
  }

  // Get the user's role from Firestore
  const role = profile?.role ?? null

  const value = {
    user,
    profile,
    role,
    loading,
    register,
    login,
    loginWithGoogle,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
