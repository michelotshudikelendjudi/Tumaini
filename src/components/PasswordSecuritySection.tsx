import {useState} from 'react';
import {Check, Eye, EyeOff, KeyRound, Mail, RefreshCw, ShieldCheck} from 'lucide-react';
import type {User as FirebaseUser} from 'firebase/auth';
import {
  changeOrSetUserPassword,
  hasPasswordProvider,
  mapAuthErrorToFrench,
  reloadCurrentUser,
  resendVerificationEmail,
  sendPasswordReset,
} from '../lib/firebase';

interface AuthLoginCardProps {
  busy: boolean;
  authLoading: boolean;
  onGoogleSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
}

export function AuthLoginCard({
  busy,
  authLoading,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onResetPassword,
}: AuthLoginCardProps) {
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [localBusy, setLocalBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const disabled = busy || authLoading || localBusy;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (mode === 'reset') {
      setLocalBusy(true);
      try {
        await onResetPassword(email);
        setInfoMsg(
          'Un lien de réinitialisation a été envoyé à votre adresse e-mail. Vérifiez aussi vos spams.',
        );
      } catch (err) {
        setErrorMsg(mapAuthErrorToFrench(err));
      } finally {
        setLocalBusy(false);
      }
      return;
    }

    if (mode === 'signup') {
      if (password.length < 8) {
        setErrorMsg('Votre mot de passe doit contenir au moins 8 caractères.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Les deux mots de passe ne correspondent pas.');
        return;
      }
      setLocalBusy(true);
      try {
        await onEmailSignUp(email, password);
        setInfoMsg(
          'Compte créé ! Ouvrez l’e-mail de vérification reçu dans votre boîte de réception pour activer toutes les fonctions.',
        );
      } catch (err) {
        setErrorMsg(mapAuthErrorToFrench(err));
      } finally {
        setLocalBusy(false);
      }
      return;
    }

    setLocalBusy(true);
    try {
      await onEmailSignIn(email, password);
    } catch (err) {
      setErrorMsg(mapAuthErrorToFrench(err));
    } finally {
      setLocalBusy(false);
    }
  }

  return (
    <section className="rounded-3xl border border-[#0B7A3E]/25 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#10243E]">
            {mode === 'signin'
              ? 'Connexion sécurisée'
              : mode === 'signup'
                ? 'Créer un compte avec mot de passe'
                : 'Mot de passe oublié ?'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Protégez votre compte client ou travailleur (fundi) avec un mot de passe personnel.
          </p>
        </div>
        <ShieldCheck size={24} className="shrink-0 text-[#0B7A3E]" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F4F7F5] p-1">
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setErrorMsg(null);
            setInfoMsg(null);
          }}
          className={`min-h-[40px] rounded-xl text-xs font-bold transition ${
            mode === 'signin' || mode === 'reset'
              ? 'bg-white text-[#0B7A3E] shadow-xs'
              : 'text-slate-600 hover:text-[#10243E]'
          }`}
        >
          Se connecter
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setErrorMsg(null);
            setInfoMsg(null);
          }}
          className={`min-h-[40px] rounded-xl text-xs font-bold transition ${
            mode === 'signup'
              ? 'bg-white text-[#0B7A3E] shadow-xs'
              : 'text-slate-600 hover:text-[#10243E]'
          }`}
        >
          Créer un compte
        </button>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3">
        <div className="space-y-1">
          <label htmlFor="auth-email" className="text-xs font-bold text-slate-600">
            Adresse e-mail
          </label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="exemple@domaine.com"
            className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-sm font-medium text-[#10243E] focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
          />
        </div>

        {mode !== 'reset' && (
          <div className="space-y-1">
            <label htmlFor="auth-password" className="text-xs font-bold text-slate-600">
              Mot de passe {mode === 'signup' ? '(minimum 8 caractères)' : ''}
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPwd ? 'text' : 'password'}
                required
                minLength={mode === 'signup' ? 8 : 1}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 pr-11 text-sm font-medium text-[#10243E] focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                onClick={() => setShowPwd((v) => !v)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-500 hover:text-[#10243E]"
              >
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        )}

        {mode === 'signup' && (
          <div className="space-y-1">
            <label htmlFor="auth-confirm-password" className="text-xs font-bold text-slate-600">
              Confirmer le mot de passe
            </label>
            <input
              id="auth-confirm-password"
              type={showPwd ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-sm font-medium text-[#10243E] focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
            />
          </div>
        )}

        {mode === 'signin' && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className="text-xs font-bold text-[#0B7A3E] underline-offset-2 hover:underline"
            >
              Mot de passe oublié ?
            </button>
          </div>
        )}

        {errorMsg && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {errorMsg}
          </p>
        )}

        {infoMsg && (
          <p role="status" className="rounded-xl bg-[#EEF9F3] px-3.5 py-2.5 text-xs font-semibold text-[#0B7A3E]">
            {infoMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={disabled}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0B7A3E] px-4 text-sm font-extrabold text-white transition hover:bg-[#096432] disabled:opacity-60"
        >
          <KeyRound size={17} />
          {mode === 'signin'
            ? localBusy
              ? 'Connexion...'
              : 'Se connecter'
            : mode === 'signup'
              ? localBusy
                ? 'Création...'
                : 'Créer mon compte'
              : localBusy
                ? 'Envoi du lien...'
                : 'Envoyer le lien de réinitialisation'}
        </button>

        {mode === 'reset' && (
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className="w-full text-center text-xs font-bold text-slate-600 hover:text-[#10243E]"
          >
            Retour à la connexion
          </button>
        )}
      </form>

      <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        <span>ou</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setErrorMsg(null);
          void onGoogleSignIn();
        }}
        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-[#10243E] px-5 text-sm font-bold text-white transition hover:bg-[#193458] disabled:opacity-60"
      >
        Continuer avec Google
      </button>
    </section>
  );
}

interface PasswordSecurityCardProps {
  authUser: FirebaseUser;
  onUserReloaded: (user: FirebaseUser | null) => void;
}

export function PasswordSecurityCard({authUser, onUserReloaded}: PasswordSecurityCardProps) {
  const hasPassword = hasPasswordProvider(authUser);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (newPwd.length < 8) {
      setErrorMsg('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (newPwd !== confirmPwd) {
      setErrorMsg('Les deux nouveaux mots de passe ne correspondent pas.');
      return;
    }

    setBusy(true);
    try {
      const outcome = await changeOrSetUserPassword({
        currentPassword: currentPwd,
        newPassword: newPwd,
      });
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setSuccessMsg(
        outcome === 'updated'
          ? 'Votre mot de passe a été modifié avec succès.'
          : 'Un mot de passe sécurisé a été ajouté à votre compte.',
      );
      const updated = await reloadCurrentUser();
      onUserReloaded(updated);
    } catch (err) {
      setErrorMsg(mapAuthErrorToFrench(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSendResetEmail() {
    if (!authUser.email) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      await sendPasswordReset(authUser.email);
      setSuccessMsg(
        `Un lien de réinitialisation a été envoyé à ${authUser.email}.`,
      );
    } catch (err) {
      setErrorMsg(mapAuthErrorToFrench(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleResendVerification() {
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      await resendVerificationEmail();
      setSuccessMsg('E-mail de vérification renvoyé. Ouvrez votre boîte de réception.');
    } catch (err) {
      setErrorMsg(mapAuthErrorToFrench(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckVerified() {
    setBusy(true);
    try {
      const reloaded = await reloadCurrentUser();
      onUserReloaded(reloaded);
      if (reloaded?.emailVerified) {
        setSuccessMsg('Votre adresse e-mail est bien vérifiée.');
      } else {
        setErrorMsg('Pas encore vérifié. Cliquez d’abord sur le lien reçu par e-mail.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-[#10243E]">
            <KeyRound size={18} className="text-[#0B7A3E]" />
            {hasPassword ? 'Modifier mon mot de passe' : 'Ajouter un mot de passe à mon compte'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Compte : <strong>{authUser.email}</strong>
          </p>
        </div>
        <span
          className={`shrink-0 text-[11px] font-bold ${
            hasPassword ? 'text-[#0B7A3E]' : 'text-amber-700'
          }`}
        >
          {hasPassword ? 'Mot de passe actif' : 'À définir'}
        </span>
      </div>

      {!authUser.emailVerified && (
        <div className="space-y-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <p className="font-semibold">
            Vérifiez votre adresse e-mail pour activer la sauvegarde sécurisée et la publication de votre fiche.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleResendVerification()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-amber-600 px-3 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-60"
            >
              <Mail size={14} />
              Renvoyer le lien
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCheckVerified()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 text-xs font-bold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
            >
              <RefreshCw size={14} />
              J’ai vérifié
            </button>
          </div>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
        {hasPassword && (
          <div className="space-y-1">
            <label htmlFor="sec-current-pwd" className="text-xs font-bold text-slate-600">
              Mot de passe actuel
            </label>
            <input
              id="sec-current-pwd"
              type={showPwd ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              placeholder="••••••••"
              className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-sm font-medium text-[#10243E] focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="sec-new-pwd" className="text-xs font-bold text-slate-600">
              Nouveau mot de passe (min. 8)
            </label>
            <div className="relative">
              <input
                id="sec-new-pwd"
                type={showPwd ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="••••••••"
                className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 pr-11 text-sm font-medium text-[#10243E] focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPwd ? 'Masquer' : 'Afficher'}
                onClick={() => setShowPwd((v) => !v)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-500 hover:text-[#10243E]"
              >
                {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="sec-confirm-pwd" className="text-xs font-bold text-slate-600">
              Confirmer
            </label>
            <input
              id="sec-confirm-pwd"
              type={showPwd ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder="••••••••"
              className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-sm font-medium text-[#10243E] focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {errorMsg && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {errorMsg}
          </p>
        )}

        {successMsg && (
          <p role="status" className="flex items-center gap-1.5 rounded-xl bg-[#EEF9F3] px-3.5 py-2.5 text-xs font-semibold text-[#0B7A3E]">
            <Check size={15} className="shrink-0" />
            {successMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0B7A3E] px-5 text-sm font-extrabold text-white transition hover:bg-[#096432] disabled:opacity-60"
          >
            <KeyRound size={16} />
            {hasPassword ? 'Modifier mon mot de passe' : 'Définir mon mot de passe'}
          </button>

          {hasPassword && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSendResetEmail()}
              className="min-h-[46px] rounded-2xl border border-slate-200 bg-white px-4 text-xs font-bold text-[#10243E] transition hover:bg-slate-50 disabled:opacity-60"
            >
              Mot de passe oublié ?
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
