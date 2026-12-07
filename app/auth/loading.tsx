export default function AuthLoading() {
  return (
    <main className="auth-page" aria-busy="true" aria-label="Chargement de l’authentification">
      <div className="auth-card auth-loading-card">
        <span className="global-navigation-loader__ring" aria-hidden="true">
          <img src="/eventflow6.svg" alt="" width="27" height="27" />
        </span>
        <p className="auth-sub">Chargement de votre espace…</p>
      </div>
    </main>
  );
}
