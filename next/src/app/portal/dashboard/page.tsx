'use client'
import { useEffect, useState } from 'react'
import { portalApi } from '@/lib/portalApi'
import { formatRupiah, formatDate, statusBadgeClass } from '@/utils/formatters'
import Link from 'next/link'
import { Wifi, WifiOff, Download, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'

export default function PortalDashboardPage() {
  const router = useRouter()
  const [sub, setSub] = useState<any>(null)
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      portalApi.get('/api/client/me'),
      portalApi.get('/api/client/invoices'),
    ]).then(([s, i]) => { setSub(s); setInvoices(i) }).finally(() => setLoading(false))
  }, [])

  async function handleLogout() {
    try { await portalApi.post('/api/client/logout', {}) } catch {}
    router.push('/portal/login')
  }

  if (loading) return <div className="pt-8 text-center text-gray-400">Memuat...</div>
  if (!sub) return <div className="pt-8 text-center text-red-500">Gagal memuat data</div>

  const activeInvoice = invoices.find((i: any) => i.status === 'UNPAID' || i.status === 'OVERDUE')
  const isActive = sub.status === 'ACTIVE'

  return (
    <div className="space-y-4 pt-2">
      <div className={`rounded-xl p-5 text-white ${isActive ? 'bg-gradient-to-br from-blue-500 to-blue-700' : 'bg-gradient-to-br from-red-400 to-red-600'}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-blue-100 text-sm">Halo,</p>
            <h2 className="text-xl font-bold">{sub.customer_name}</h2>
          </div>
          {isActive ? <Wifi className="w-8 h-8 opacity-80" /> : <WifiOff className="w-8 h-8 opacity-80" />}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="bg-white/20 rounded-lg p-3">
            <p className="text-xs text-blue-100">Paket</p>
            <p className="font-bold text-sm mt-0.5">{sub.package_name}</p>
          </div>
          <div className="bg-white/20 rounded-lg p-3">
            <p className="text-xs text-blue-100">Kecepatan</p>
            <p className="font-bold text-sm mt-0.5">↑{sub.speed_up_mbps} / ↓{sub.speed_down_mbps} Mbps</p>
          </div>
          <div className="bg-white/20 rounded-lg p-3">
            <p className="text-xs text-blue-100">Status</p>
            <p className="font-bold text-sm mt-0.5">{isActive ? '✅ Aktif' : '🚫 Terisolir'}</p>
          </div>
          <div className="bg-white/20 rounded-lg p-3">
            <p className="text-xs text-blue-100">PPPoE</p>
            <p className="font-bold text-sm mt-0.5 font-mono">{sub.pppoe_username}</p>
          </div>
        </div>
      </div>

      {activeInvoice && (
        <div className={`bg-white rounded-xl shadow-sm p-5 border-l-4 ${activeInvoice.status === 'OVERDUE' ? 'border-red-500' : 'border-yellow-400'}`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-gray-500 font-mono">{activeInvoice.invoice_number}</p>
              <p className="font-bold text-2xl text-gray-900 mt-0.5">Rp {formatRupiah(activeInvoice.amount)}</p>
              <p className="text-sm text-gray-500 mt-1">Periode: {formatDate(activeInvoice.period_start)} – {formatDate(activeInvoice.period_end)}</p>
              <p className="text-sm text-gray-500">Jatuh Tempo: {formatDate(activeInvoice.due_date)}</p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusBadgeClass(activeInvoice.status)}`}>{activeInvoice.status}</span>
          </div>
          <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm">
            <p className="font-medium text-gray-700 mb-1">Cara Pembayaran:</p>
            <p className="text-gray-600">Transfer ke rekening admin atau hubungi admin untuk konfirmasi pembayaran.</p>
          </div>
          <a href={`${BASE_URL}/api/client/invoices/${activeInvoice.id}/pdf`} target="_blank" className="mt-3 flex items-center gap-2 text-blue-600 text-sm hover:underline">
            <Download className="w-4 h-4" /> Download Invoice PDF
          </a>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-800">Riwayat Tagihan</h2>
          <Link href="/portal/invoices" className="text-blue-600 text-xs hover:underline">Lihat semua</Link>
        </div>
        {invoices.length === 0 ? (
          <p className="text-gray-400 text-sm">Belum ada tagihan</p>
        ) : (
          <div className="space-y-2">
            {invoices.slice(0, 4).map((inv: any) => (
              <Link key={inv.id} href={`/portal/invoices/${inv.id}`} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-50 transition">
                <div>
                  <p className="text-sm font-medium text-gray-800">{inv.invoice_number}</p>
                  <p className="text-xs text-gray-400">{formatDate(inv.period_start)} – {formatDate(inv.period_end)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">Rp {formatRupiah(inv.amount)}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${statusBadgeClass(inv.status)}`}>{inv.status}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 border border-gray-300 text-gray-600 py-2.5 rounded-xl text-sm hover:bg-gray-50 transition">
        <LogOut className="w-4 h-4" /> Keluar
      </button>
    </div>
  )
}
