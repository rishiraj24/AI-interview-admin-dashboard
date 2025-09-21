import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
} from "firebase/firestore";

export async function POST(req: Request) {
  try {
    const { confirm } = await req.json();

    if (!confirm) {
      return NextResponse.json(
        {
          error: "Please confirm deletion by sending { confirm: true }",
        },
        { status: 400 }
      );
    }

    const candidatesCol = collection(db, "candidates");
    const candidatesSnapshot = await getDocs(candidatesCol);

    // Group candidates by email + appliedRole to find duplicates
    const candidateGroups: { [key: string]: any[] } = {};

    candidatesSnapshot.docs.forEach((doc) => {
      const data = doc.data();
      const key = `${data.email}-${data.appliedRole}`;

      if (!candidateGroups[key]) {
        candidateGroups[key] = [];
      }

      candidateGroups[key].push({ id: doc.id, data, ref: doc.ref });
    });

    let deletedCount = 0;

    // For each group, keep the latest and delete the rest
    for (const [key, candidates] of Object.entries(candidateGroups)) {
      if (candidates.length > 1) {
        // Sort by createdAt, keep the latest
        candidates.sort((a, b) => {
          const aTime = a.data.createdAt?.toDate?.()?.getTime() || 0;
          const bTime = b.data.createdAt?.toDate?.()?.getTime() || 0;
          return bTime - aTime; // Latest first
        });

        // Delete all but the first (latest)
        for (let i = 1; i < candidates.length; i++) {
          await deleteDoc(candidates[i].ref);
          deletedCount++;
        }
      }
    }

    return NextResponse.json({
      message: `Cleanup completed. Deleted ${deletedCount} duplicate candidates.`,
      totalGroups: Object.keys(candidateGroups).length,
      duplicateGroups: Object.values(candidateGroups).filter(
        (g) => g.length > 1
      ).length,
    });
  } catch (error) {
    console.error("Error cleaning up candidates:", error);
    return NextResponse.json(
      { error: "Failed to cleanup candidates" },
      { status: 500 }
    );
  }
}
