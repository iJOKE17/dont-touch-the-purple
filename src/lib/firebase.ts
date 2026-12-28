import { initializeApp, getApps } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  where,
  getDocs,
} from "firebase/firestore";
import {
  getAuth,
  GoogleAuthProvider,
  FacebookAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
  User,
  AuthError,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();
const githubProvider = new GithubAuthProvider();

const SCORES_COLLECTION = "scores";

export interface LeaderboardEntry {
  name: string;
  score: number;
  userId: string;
  timestamp: number;
}

export async function submitScore(
  name: string,
  score: number,
  userId: string,
): Promise<void> {
  await addDoc(collection(db, SCORES_COLLECTION), {
    name,
    score,
    userId,
    timestamp: Date.now(),
  });
}

// Firestore doesn't support GROUP BY, so we fetch a large batch and deduplicate
// on the client — keeping only each user's personal best before slicing to `count`.
export async function getTopScores(count = 10): Promise<LeaderboardEntry[]> {
  const q = query(
    collection(db, SCORES_COLLECTION),
    orderBy("score", "desc"),
    limit(count * 20),
  );
  const snapshot = await getDocs(q);
  const all = snapshot.docs.map((doc) => doc.data() as LeaderboardEntry);

  const best = new Map<string, LeaderboardEntry>();
  for (const entry of all) {
    const key = entry.userId ?? entry.name;
    if (!best.has(key)) {
      best.set(key, entry);
    }
  }

  return Array.from(best.values()).slice(0, count);
}

export async function getHighScore(userId: string): Promise<number> {
  const q = query(
    collection(db, SCORES_COLLECTION),
    where("userId", "==", userId),
    orderBy("score", "desc"),
    limit(1),
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return 0;
  return (snapshot.docs[0].data() as LeaderboardEntry).score;
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInWithFacebook(): Promise<User> {
  const result = await signInWithPopup(auth, facebookProvider);
  return result.user;
}

export async function signInWithGithub(): Promise<User> {
  const result = await signInWithPopup(auth, githubProvider);
  return result.user;
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName?: string,
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName?.trim()) {
    await updateProfile(result.user, { displayName: displayName.trim() });
  }
  return result.user;
}

/** Map Firebase Auth error codes to short user-facing messages. */
export function getAuthErrorMessage(err: unknown): string {
  const code = (err as AuthError)?.code;
  switch (code) {
    case "auth/email-already-in-use":
      return "This email is already registered. Try signing in instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    case "auth/popup-closed-by-user":
      return "Sign-in popup was closed.";
    case "auth/account-exists-with-different-credential":
      return "An account already exists with the same email using a different sign-in method.";
    case "auth/cancelled-popup-request":
      return "Sign-in was cancelled.";
    default:
      return "Sign in failed. Please try again.";
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export { db, auth, onAuthStateChanged };
export type { User };
