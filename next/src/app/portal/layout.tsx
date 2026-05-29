export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm py-4 px-4 border-b">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-bold text-gray-900">JNET Internet</h1>
            <p className="text-xs text-gray-500">Portal Pelanggan</p>
          </div>
        </div>
      </header>
      <main className="max-w-md mx-auto p-4 space-y-4">
        {children}
      </main>
    </div>
  )
}
