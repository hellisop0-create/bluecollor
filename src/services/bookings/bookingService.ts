import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import { Booking, BookingStatus, PaymentStatus, Quote } from '../../types/marketplace';
import { getJobExactAddress, updateJobStatus } from '../jobs/jobService';
import { updateQuoteStatus } from '../quotes/quoteService';
import { sanitizeText, toEuroCents } from '../../utils/validation';

export async function createBookingFromQuote(params: {
  quote: Quote;
  customerName: string;
  categoryName: string;
  appointmentDate: string;
  paymentProviderConfigured: boolean;
}): Promise<string> {
  const path = 'bookings';
  try {
    await updateQuoteStatus(params.quote.id, 'accepted');
    await updateJobStatus(params.quote.jobId, 'booked');
    const exactAddress = await getJobExactAddress(params.quote.jobId);

    const paymentStatus: PaymentStatus = params.paymentProviderConfigured
      ? 'pending_completion'
      : 'provider_not_configured';

    const docRef = await addDoc(collection(db, path), {
      jobId: params.quote.jobId,
      quoteId: params.quote.id,
      customerId: params.quote.customerId,
      customerName: sanitizeText(params.customerName, 100),
      professionalId: params.quote.professionalId,
      professionalName: sanitizeText(params.quote.professionalName, 100),
      title: sanitizeText(params.quote.jobTitle, 140),
      categoryName: sanitizeText(params.categoryName, 80),
      exactAddress: sanitizeText(exactAddress || 'Confirmed via chat', 240),
      appointmentDate: sanitizeText(params.appointmentDate, 60),
      agreedPrice: params.quote.price,
      agreedPriceCents: params.quote.priceCents ?? toEuroCents(params.quote.price),
      currency: 'EUR',
      status: 'confirmed' as BookingStatus,
      paymentStatus,
      reviewed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listBookingsForUser(
  userId: string,
  roleField: 'customerId' | 'professionalId'
): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(
      collection(db, path),
      where(roleField, '==', userId),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Booking, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus,
  jobId?: string
): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status,
      updatedAt: serverTimestamp(),
    });
    if (jobId && status === 'completed') {
      await updateJobStatus(jobId, 'completed');
    } else if (jobId && status === 'cancelled') {
      await updateJobStatus(jobId, 'cancelled');
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markBookingReviewed(bookingId: string): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      reviewed: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
