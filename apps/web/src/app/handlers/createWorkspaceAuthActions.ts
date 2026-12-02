import type { FormEvent } from 'react';
import { request } from '../../lib/api';

/** Authentication and session lifecycle actions. */
export function createWorkspaceAuthActions(deps: Record<string, any>) {
  const {
    setError, setAuthMessage, setAuthSubmitting, authMode, authEmail, resetToken,
    authPassword, setAuthPassword, setResetToken, setAuthMode, setAuthState,
    setShowAuth, setUserEmail, setAccountRole, displayName, loadCases, setCases,
    setCaseId, setEvidence, setEntities, setRelationships, setTab,
  } = deps;

  const submitAuth = async (event: FormEvent) => {
    event.preventDefault();
    if (deps.authSubmitting) return;

    setAuthSubmitting(true);
    setError('');
    setAuthMessage('');

    try {
      if (authMode === 'forgot') {
        const response = await request<{ data: { message: string } }>('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email: authEmail }),
        });
        setAuthMessage(response.data.message);
        return;
      }

      if (authMode === 'reset') {
        const response = await request<{ data: { message: string } }>('/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({ token: resetToken, password: authPassword }),
        });
        setAuthMessage(response.data.message);
        setAuthPassword('');
        setResetToken('');
        setAuthMode('login');
        await request('/auth/logout', { method: 'POST' }).catch(() => undefined);
        setAuthState('anonymous');
        setShowAuth(true);
        window.history.replaceState({}, '', window.location.pathname);
        return;
      }

      await request<{ data: { email: string } }>('/auth/' + authMode, {
        method: 'POST',
        body: JSON.stringify({
          email: authEmail,
          password: authPassword,
          ...(authMode === 'register' ? { displayName } : {}),
        }),
      });

      // Verify that the server accepted the session cookie before entering the workspace.
      const session = await request<{ data: { email: string; role?: string } }>('/auth/me');
      setUserEmail(session.data.email);
      setAccountRole(session.data.role || 'user');
      setAuthPassword('');
      setAuthState('authenticated');

      // A collection-loading problem should not undo a successful sign-in.
      await loadCases().catch(() => undefined);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Authentication failed. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const logout = async () => {
    try {
      await request('/auth/logout', { method: 'POST' });
    } finally {
      setAuthState('anonymous');
      setAccountRole('user');
      setShowAuth(false);
      setCases([]);
      setCaseId('');
      setEvidence([]);
      setEntities([]);
      setRelationships([]);
      setTab('Intelligence Desk');
    }
  };

  return { submitAuth, logout };
}
