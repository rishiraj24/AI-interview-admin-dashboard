// lib/uploadVideo.ts
import { storage } from "./firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

/**
 * Uploads a candidate's interview video to Firebase Storage.
 * Replaces special characters in email to ensure safe path usage.
 *
 * @param file - The video file to upload
 * @param candidateEmail - Candidate's email address
 * @param jobId - Job ID the candidate is applying for
 * @param questionNumber - The question number of the video
 * @returns A Promise that resolves to the download URL of the uploaded video
 */
export async function uploadCandidateVideo(
  file: File,
  candidateEmail: string,
  jobId: string,
  questionNumber: number
): Promise<string> {
  // Sanitize email for safe use in Firebase Storage path
  const safeEmail = candidateEmail.replace(/[@.]/g, "_");

  // Add timestamp to avoid overwriting videos with same question number
  const timestamp = Date.now();
  const path = `videos/${safeEmail}/${jobId}/question_${questionNumber}_${timestamp}.mp4`;

  const videoRef = ref(storage, path);
  await uploadBytes(videoRef, file);
  const downloadURL = await getDownloadURL(videoRef);

  return downloadURL;
}
