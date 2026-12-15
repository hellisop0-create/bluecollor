import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import { Review } from '../../types/marketplace';
import { markBookingReviewed } from '../bookings/bookingService';
import { sanitizeText, VALIDATION_LIMITS } from '../../utils/validation';

export async function submitBookingReview(params: {
  bookingId: string;
  jobId: string;
  customerId: string;
  customerName: string;
  professionalId: string;
  rating: number;
  comment?: string;
}): Promise<void> {
  const path = `reviews/${params.bookingId}`;
  try {
    const cleanRating = Math.min(5, Math.max(1, Math.round(params.rating)));
    // Deterministic document ID = bookingId enforces 1 review per booking at Firestore Rules level
    await setDoc(doc(db, 'reviews', params.bookingId), {
      bookingId: params.bookingId,
      jobId: params.jobId,
      customerId: params.customerId,
      customerName: sanitizeText(params.customerName, 100),
      professionalId: params.professionalId,
      rating: cleanRating,
      comment: sanitizeText(params.comment || '', VALIDATION_LIMITS.reviewCommentMax),
      status: 'approved',
      createdAt: serverTimestamp(),
    });
    await markBookingReviewed(params.bookingId);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listProfessionalReviews(professionalId: string): Promise<Review[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, path),
      where('professionalId', '==', professionalId),
      where('status', '==', 'approved'),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Review, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
