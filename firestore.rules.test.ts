/**
 * Firestore Security Rules Verification Spec for BLUE COLLOR.
 * Validates the Dirty Dozen adversarial payloads against firestore.rules
 * when executed with @firebase/rules-unit-testing in an emulator environment.
 */

export interface DirtyDozenCase {
  id: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list';
  expected: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects self-assigned role: "admin" on user registration',
  },
  {
    id: 'DD-02',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects shadow/ghost fields via strict hasOnly key allowlist',
  },
  {
    id: 'DD-03',
    collection: 'professionals',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects professional setting own status to approved',
  },
  {
    id: 'DD-04',
    collection: 'professionals',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects professional incrementing own level from client',
  },
  {
    id: 'DD-05',
    collection: 'quotes',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects quote creation from unapproved/pending professionals',
  },
  {
    id: 'DD-06',
    collection: 'users',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects cross-user PII reads on /users/{otherUid}',
  },
  {
    id: 'DD-07',
    collection: 'jobs/private',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects reading exact street address from job discovery',
  },
  {
    id: 'DD-08',
    collection: 'reviews',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects review submission before booking reaches completed status',
  },
  {
    id: 'DD-09',
    collection: 'conversations/messages',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects message reads by non-participants via Master Gate',
  },
  {
    id: 'DD-10',
    collection: 'jobs',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects oversized or malformed document IDs (>128 chars)',
  },
  {
    id: 'DD-11',
    collection: 'jobs',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects forged createdAt timestamps not equal to request.time',
  },
  {
    id: 'DD-12',
    collection: 'bookings',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects unscoped booking list queries without participant ownership',
  },
];
