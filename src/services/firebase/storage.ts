import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { httpsCallable, getFunctions } from 'firebase/functions';
import { auth, storage } from './config';

const PUBLIC_BUCKET = 'marketplace-public';
const PRIVATE_MEDIA_BUCKET = 'marketplace-private-media';
const PRIVATE_CREDENTIALS_BUCKET = 'marketplace-private-credentials';
const PRIVATE_FILE_PREFIX = 'supabase-private://';
const DEFAULT_CLOUDINARY_CLOUD_NAME = 'sozmj3tw';
const DEFAULT_CLOUDINARY_UPLOAD_PRESET = 'sozmj3tw';

let claimsReadyForUid: string | null = null;
// Keep signed/public URL resolution stable across cards and rerenders. This is
// especially useful for private media, where each resolution otherwise creates
// another signed-URL request.
const resolvedFileUrls = new Map<string, Promise<string>>();

function getCloudinaryConfig() {
  const cloudName = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || DEFAULT_CLOUDINARY_CLOUD_NAME).trim();
  const uploadPreset = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || DEFAULT_CLOUDINARY_UPLOAD_PRESET).trim();
  return cloudName && uploadPreset ? { cloudName, uploadPreset } : null;
}

async function uploadImageToCloudinary(file: File, uid: string): Promise<string> {
  const config = getCloudinaryConfig();
  if (!config) throw new Error('Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.');

  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', config.uploadPreset);
  form.append('folder', `bluecollor/${uid}`);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`, {
    method: 'POST',
    body: form,
  });
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Cloudinary image upload failed (${response.status}): ${details}`);
  }
  const result = (await response.json()) as { secure_url?: string };
  if (!result.secure_url) throw new Error('Cloudinary did not return a secure image URL.');
  return result.secure_url;
}
function getSupabaseConfig() {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/$/, '');
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  return url && key ? { url, key } : null;
}

function encodeObjectPath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/');
}

async function getSupabaseHeaders(): Promise<Record<string, string>> {
  const config = getSupabaseConfig();
  const user = auth.currentUser;
  if (!config || !user) throw new Error('Supabase Storage needs a signed-in Firebase user and project configuration.');

  if (claimsReadyForUid !== user.uid) {
    const ensureRole = httpsCallable(getFunctions(), 'ensureSupabaseStorageRole');
    await ensureRole();
    await user.getIdToken(true);
    claimsReadyForUid = user.uid;
  }

  return {
    apikey: config.key,
    Authorization: `Bearer ${await user.getIdToken()}`,
  };
}

export async function uploadFileToStorage(path: string, file: File): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in before uploading files.');
  if (!user.emailVerified) throw new Error('Please verify your email before uploading files.');
  if (file.type.startsWith('image/')) return uploadImageToCloudinary(file, user.uid);

  const config = getSupabaseConfig();
  if (!config) return uploadFileToFirebase(path, file);

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const objectPath = `${path}/${Date.now()}_${safeName}`;
  const isPublic = path.startsWith('avatars/');
  const isCredential = path.startsWith('credentials/');
  const bucket = isPublic
    ? PUBLIC_BUCKET
    : isCredential
      ? PRIVATE_CREDENTIALS_BUCKET
      : PRIVATE_MEDIA_BUCKET;
  const headers = await getSupabaseHeaders();
  const response = await fetch(
    `${config.url}/storage/v1/object/${bucket}/${encodeObjectPath(objectPath)}`,
    {
      method: 'POST',
      headers: { ...headers, 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    }
  );

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Supabase Storage upload failed (${response.status}): ${details}`);
  }

  if (!isPublic) return `${PRIVATE_FILE_PREFIX}${bucket}/${objectPath}`;
  return `${config.url}/storage/v1/object/public/${bucket}/${encodeObjectPath(objectPath)}`;
}

export async function resolveStorageFileUrl(value: string): Promise<string> {
  if (!value.startsWith(PRIVATE_FILE_PREFIX)) return value;
  const cached = resolvedFileUrls.get(value);
  if (cached) return cached;

  const resolution = resolvePrivateStorageFileUrl(value);
  resolvedFileUrls.set(value, resolution);
  try {
    return await resolution;
  } catch (error) {
    // Do not permanently cache transient/auth failures.
    resolvedFileUrls.delete(value);
    throw error;
  }
}

async function resolvePrivateStorageFileUrl(value: string): Promise<string> {
  const config = getSupabaseConfig();
  if (!config) throw new Error('Supabase Storage is not configured.');

  const privatePath = value.slice(PRIVATE_FILE_PREFIX.length);
  const separator = privatePath.indexOf('/');
  if (separator < 1) throw new Error('Invalid private Supabase Storage reference.');
  const bucket = privatePath.slice(0, separator);
  const objectPath = privatePath.slice(separator + 1);
  const response = await fetch(
    `${config.url}/storage/v1/object/sign/${bucket}/${encodeObjectPath(objectPath)}`,
    {
      method: 'POST',
      headers: { ...await getSupabaseHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ expiresIn: 3600 }),
    }
  );
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Could not create a private file link (${response.status}): ${details}`);
  }
  const result = (await response.json()) as { signedURL: string };
  if (result.signedURL.startsWith('http')) return result.signedURL;
  if (result.signedURL.startsWith('/storage/v1/')) return `${config.url}${result.signedURL}`;
  const signedPath = result.signedURL.startsWith('/') ? result.signedURL : `/${result.signedURL}`;
  return `${config.url}/storage/v1${signedPath}`;
}

async function uploadFileToFirebase(path: string, file: File): Promise<string> {
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `${path}/${Date.now()}_${safeName}`);
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type || 'application/octet-stream',
    });
    return await getDownloadURL(snapshot.ref);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    const code = (error as { code?: string })?.code || '';
    if (code === 'storage/unauthorized') {
      throw new Error(
        'Firebase Storage denied this upload (storage/unauthorized). Check that email verification, Storage rules, file type, and size are allowed.'
      );
    }
    if (code === 'storage/quota-exceeded') {
      throw new Error('Firebase Storage is unavailable on the current project plan or quota.');
    }
    throw new Error(`Firebase Storage upload failed${code ? ` (${code})` : ''}: ${msg}`);
  }
}
