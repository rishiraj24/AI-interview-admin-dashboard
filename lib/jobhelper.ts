// lib/jobHelpers.ts
import { db } from "./firebase";
import { addDoc, collection, getDocs, query, where, serverTimestamp } from "firebase/firestore";

const jobPostingsCol = collection(db, "jobPostings");

// Add a new job posting
export async function addJobPosting(hrEmail: string, jobRole: string, jobDescription: string) {
  const docRef = await addDoc(jobPostingsCol, {
    hrEmail,
    jobRole,
    jobDescription,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

// Get all job postings for an HR
export async function getJobPostingsByHR(hrEmail: string) {
  const q = query(jobPostingsCol, where("hrEmail", "==", hrEmail));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}
