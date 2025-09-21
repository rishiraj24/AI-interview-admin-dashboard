import { db } from "./firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";

export interface VideoMeta {
  questionNumber: number;
  questionText: string;
  videoUrl: string;
}

export interface CandidateData {
  name: string;
  email: string;
  parsedText: string;
  matchedSkills: string[];
  score: number;
  jobId: string;
  videos: VideoMeta[];
  status: string;
  createdAt: number;
}

export async function saveCandidate(candidate: CandidateData) {
  const candidatesRef = collection(db, "candidates");
  await addDoc(candidatesRef, {
    ...candidate,
    createdAt: Timestamp.now(),
  });
}
