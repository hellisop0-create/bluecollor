import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './config';

export async function uploadFileToStorage(
  path: string,
  file: File
): Promise<string> {
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `${path}/${Date.now()}_${safeName}`);
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type || 'application/octet-stream',
    });
    return await getDownloadURL(snapshot.ref);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('storage/unauthorized') || msg.includes('storage/unknown') || msg.includes('404')) {
      throw new Error(
        'Firebase Storage upload failed. Ensure Firebase Storage is enabled in your Firebase Console and storage.rules are deployed.'
      );
    }
    throw new Error(`File upload failed: ${msg}`);
  }
}
