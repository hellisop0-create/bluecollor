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
import { ProfessionalProfile, Quote, QuoteStatus } from '../../types/marketplace';
import { sanitizeText, toEuroCents, VALIDATION_LIMITS } from '../../utils/validation';

export async function submitQuote(params: {
  jobId: string;
  jobTitle: string;
  customerId: string;
  professional: ProfessionalProfile;
  price: number;
  estimatedDuration: string;
  description: string;
}): Promise<string> {
  const path = 'quotes';
  try {
    const numericPrice = Number(params.price);
    const docRef = await addDoc(collection(db, path), {
      jobId: params.jobId,
      jobTitle: sanitizeText(params.jobTitle, VALIDATION_LIMITS.jobTitleMax),
      customerId: params.customerId,
      professionalId: params.professional.userId,
      professionalName: params.professional.fullName,
      professionalPhoto: params.professional.photoUrl || '',
      professionalLevel: params.professional.level,
      professionalRating: params.professional.averageRating,
      price: numericPrice,
      priceCents: toEuroCents(numericPrice),
      currency: 'EUR',
      estimatedDuration: sanitizeText(params.estimatedDuration, VALIDATION_LIMITS.quoteDurationMax),
      description: sanitizeText(params.description, VALIDATION_LIMITS.quoteDescriptionMax),
      status: 'pending' as QuoteStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listCustomerQuotes(customerId: string): Promise<Quote[]> {
  const path = 'quotes';
  try {
    const q = query(
      collection(db, path),
      where('customerId', '==', customerId),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Quote, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listProfessionalQuotes(professionalId: string): Promise<Quote[]> {
  const path = 'quotes';
  try {
    const q = query(
      collection(db, path),
      where('professionalId', '==', professionalId),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Quote, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateQuoteStatus(quoteId: string, status: QuoteStatus): Promise<void> {
  const path = `quotes/${quoteId}`;
  try {
    await updateDoc(doc(db, 'quotes', quoteId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
