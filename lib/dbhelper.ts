// lib/dbHelpers.ts
import { ref, set, onValue } from "firebase/database";
import { database } from "./firebase";
import { db } from "./firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  Timestamp,
  DocumentData,
  QuerySnapshot,
} from "firebase/firestore";

// Write user data
export const writeUserData = (uid: string, name: string, email: string) => {
  if (!database) {
    throw new Error("Firebase Realtime Database is not initialized");
  }
  return set(ref(database, "users/" + uid), {
    name,
    email,
    createdAt: Date.now(),
  });
};

// Read user data (real-time listener)
export const listenToUserData = (
  uid: string,
  callback: (data: any) => void
) => {
  if (!database) {
    throw new Error("Firebase Realtime Database is not initialized");
  }
  const userRef = ref(database, "users/" + uid);
  onValue(userRef, (snapshot) => {
    const data = snapshot.val();
    callback(data);
  });
};

export type CandidateStatus =
  | "applied"
  | "shortlisted"
  | "interviewed"
  | "rejected"
  | "hired";

export type AnalysisData = {
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  topOverlappingSkills: string[];
  candidateSummary: string;
  scoreBreakdown: {
    technical_skills_score?: number;
    experience_relevance_score?: number;
    career_progression_score?: number;
    additional_skills_score?: number;
    innovation_score?: number;
  };
  recommendations: string;
  location: string;
};

export type CandidateInput = {
  fullName: string;
  email: string;
  phone?: string;
  appliedRole: string;
  skills: string[]; // e.g. ["React", "Node.js"]
  experienceYears?: number;
  education?: {
    degree?: string;
    institute?: string;
    graduationYear?: number | null; // Make it explicitly nullable
  };
  resumeUrl?: string;
  status?: CandidateStatus; // default: "applied"
  analysisData?: AnalysisData; // AI analysis results
};

export type Candidate = CandidateInput & {
  id: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

const candidatesCol = collection(db, "candidates");

/**
 * Add a candidate (with duplicate checking)
 */
export async function addCandidate(candidate: CandidateInput): Promise<string> {
  try {
    // Check for existing candidate with same email and applied role
    const existingQuery = query(
      candidatesCol,
      where("email", "==", candidate.email),
      where("appliedRole", "==", candidate.appliedRole)
    );

    const existingSnap = await getDocs(existingQuery);

    if (!existingSnap.empty) {
      // Update existing candidate instead of creating duplicate
      const existingDoc = existingSnap.docs[0];
      await updateDoc(existingDoc.ref, {
        ...candidate,
        status: candidate.status ?? "applied",
        updatedAt: serverTimestamp(),
      });
      console.log("Updated existing candidate:", existingDoc.id);
      return existingDoc.id;
    }

    // Create new candidate if no duplicate found
    const docRef = await addDoc(candidatesCol, {
      ...candidate,
      status: candidate.status ?? "applied",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log("Created new candidate:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error in addCandidate:", error);
    // Fallback: create new candidate anyway
    const docRef = await addDoc(candidatesCol, {
      ...candidate,
      status: candidate.status ?? "applied",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  }
}

/**
 * Fetch all candidates (optionally filter by status/role and order by createdAt desc)
 */
export async function fetchCandidates(opts?: {
  status?: CandidateStatus;
  appliedRole?: string;
}): Promise<Candidate[]> {
  try {
    let q;

    // Simplify query to avoid index requirements
    if (opts?.appliedRole && opts?.status) {
      // When both filters are needed, query by appliedRole first, then filter status in memory
      q = query(candidatesCol, where("appliedRole", "==", opts.appliedRole));
    } else if (opts?.appliedRole) {
      q = query(candidatesCol, where("appliedRole", "==", opts.appliedRole));
    } else if (opts?.status) {
      q = query(candidatesCol, where("status", "==", opts.status));
    } else {
      // No filters, just get all
      q = query(candidatesCol);
    }

    const snap = await getDocs(q);
    let candidates = snap.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        ...data,
        createdAt:
          data?.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
        updatedAt:
          data?.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null,
      } as Candidate;
    });

    // Apply status filter in memory if both filters were requested
    if (opts?.appliedRole && opts?.status) {
      candidates = candidates.filter((c) => c.status === opts.status);
    }

    // Sort by createdAt in memory
    candidates.sort((a, b) => {
      const aTime = a.createdAt?.getTime() || 0;
      const bTime = b.createdAt?.getTime() || 0;
      return bTime - aTime; // desc order
    });

    return candidates;
  } catch (error) {
    console.error("Error in fetchCandidates:", error);
    // Return empty array as fallback
    return [];
  }
}

/**
 * Realtime list listener (use in client components)
 */
export function listenToCandidates(
  opts: { status?: CandidateStatus; appliedRole?: string } | undefined,
  cb: (list: Candidate[]) => void
): () => void {
  const clauses = [];
  if (opts?.status) clauses.push(where("status", "==", opts.status));
  if (opts?.appliedRole)
    clauses.push(where("appliedRole", "==", opts.appliedRole));

  const q = query(candidatesCol, ...clauses, orderBy("createdAt", "desc"));

  const unsub = onSnapshot(q, (snap: QuerySnapshot<DocumentData>) => {
    const list: Candidate[] = snap.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        ...data,
        createdAt:
          data?.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
        updatedAt:
          data?.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null,
      };
    });
    cb(list);
  });

  return unsub;
}

/**
 * Get single candidate
 */
export async function getCandidate(id: string): Promise<Candidate | null> {
  const ref = doc(db, "candidates", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data() as any;
  return {
    id: snap.id,
    ...data,
    createdAt:
      data?.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
    updatedAt:
      data?.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null,
  };
}

/**
 * Update candidate (partial)
 */
export async function updateCandidate(
  id: string,
  patch: Partial<Omit<CandidateInput, "email">> // usually email stays immutable
): Promise<void> {
  const ref = doc(db, "candidates", id);
  await updateDoc(ref, {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Update only status
 */
export async function updateCandidateStatus(
  id: string,
  status: CandidateStatus
): Promise<void> {
  await updateCandidate(id, { status });
}

/**
 * Delete candidate
 */
export async function deleteCandidate(id: string): Promise<void> {
  const ref = doc(db, "candidates", id);
  await deleteDoc(ref);
}
