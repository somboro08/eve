export default function Loading() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      <span className="global-navigation-loader__ring" aria-hidden="true">
        <img src="/eventflow6.svg" alt="" width="27" height="27" />
      </span>
      <span className="sr-only">Chargement…</span>
    </div>
  );
}
