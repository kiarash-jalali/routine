export default function DashboardLoading() {
  return (
    <main id="main-content" className="page-shell" aria-busy="true">
      <div className="page-inner">
        <div className="mb-7 space-y-3">
          <div className="skeleton h-4 w-40" />
          <div className="skeleton h-10 w-56" />
        </div>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <div className="hero-card h-80">
              <div className="flex items-center gap-6">
                <div className="skeleton h-32 w-32 rounded-full" />
                <div className="flex-1 space-y-3">
                  <div className="skeleton h-7 w-48" />
                  <div className="skeleton h-8 w-64 max-w-full" />
                </div>
              </div>
            </div>
            <div className="card h-56" />
            <div className="card h-72" />
          </div>
          <div className="space-y-5">
            <div className="card h-52" />
          </div>
        </div>
      </div>
    </main>
  );
}
