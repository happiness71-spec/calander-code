import { db } from "./firebase"
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
} from "firebase/firestore"
import type { Todo } from "@/components/calendar-grid"

const COLLECTION = "todos"

/**
 * Firestore 구조:
 *   /todos/{dateStr}  →  { items: Todo[] }
 */

export async function loadAllTodos(): Promise<Record<string, Todo[]>> {
  const snapshot = await getDocs(collection(db, COLLECTION))
  const result: Record<string, Todo[]> = {}
  snapshot.forEach((docSnap) => {
    const data = docSnap.data()
    result[docSnap.id] = (data.items as Todo[]) ?? []
  })
  return result
}

export async function saveTodosForDate(dateStr: string, items: Todo[]): Promise<void> {
  if (items.length === 0) {
    await deleteDoc(doc(db, COLLECTION, dateStr))
  } else {
    await setDoc(doc(db, COLLECTION, dateStr), { items })
  }
}
