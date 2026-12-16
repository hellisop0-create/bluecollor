import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';

export function usePostAuthRedirect(disabled = false) {
  const { firebaseUser, userProfile, professionalProfile, effectiveRole, isAdmin, loadingProfile } = useAuth();
  const { consumePendingAuthIntent, openChatWithParticipant } = useMarketplace();
  const navigate = useNavigate();
  const location = useLocation();
  const handledRef = useRef(false);

  useEffect(() => {
    if (disabled || !firebaseUser || !firebaseUser.emailVerified || loadingProfile || (!userProfile && !isAdmin) || handledRef.current) return;
    handledRef.current = true;

    const intent = consumePendingAuthIntent();
    const stateFrom = (location.state as { from?: string } | null)?.from;

    const run = async () => {
      if (intent?.type === 'open_chat') {
        if (intent.professionalId && firebaseUser.uid !== intent.professionalId) {
          const conv = await openChatWithParticipant({
            customerId: firebaseUser.uid,
            customerName: userProfile?.fullName || firebaseUser.displayName || 'Customer',
            customerPhoto: userProfile?.photoUrl || firebaseUser.photoURL || '',
            professionalId: intent.professionalId,
            professionalName: intent.professionalName || 'Professional',
            professionalPhoto: intent.professionalPhoto || '',
            jobId: intent.jobId,
          }).catch(() => null);
          if (conv) {
            navigate('/chats', { replace: true });
            return;
          }
        } else if (
          intent.customerId &&
          firebaseUser.uid !== intent.customerId &&
          professionalProfile?.status === 'approved'
        ) {
          const conv = await openChatWithParticipant({
            customerId: intent.customerId,
            customerName: intent.customerName || 'Customer',
            customerPhoto: intent.customerPhoto || '',
            professionalId: firebaseUser.uid,
            professionalName: professionalProfile.fullName,
            professionalPhoto: professionalProfile.photoUrl || '',
            jobId: intent.jobId,
          }).catch(() => null);
          if (conv) {
            navigate('/chats', { replace: true });
            return;
          }
        }

        navigate(intent.fallbackPath || '/', { replace: true });
        return;
      }

      if (intent?.type === 'navigate') {
        navigate(intent.path, { replace: true });
        return;
      }

      if (stateFrom && stateFrom !== '/login' && stateFrom !== '/register') {
        navigate(stateFrom, { replace: true });
        return;
      }

      if (effectiveRole === 'admin') navigate('/admin', { replace: true });
      else if (effectiveRole === 'professional') navigate('/professional', { replace: true });
      else navigate('/', { replace: true });
    };

    void run();
  }, [
    disabled,
    firebaseUser,
    loadingProfile,
    userProfile,
    professionalProfile,
    effectiveRole,
    isAdmin,
    consumePendingAuthIntent,
    openChatWithParticipant,
    navigate,
    location.state,
  ]);
}
