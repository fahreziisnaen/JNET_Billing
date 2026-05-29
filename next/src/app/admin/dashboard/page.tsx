'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import DashboardSummaryCards from '@/components/admin/DashboardSummaryCards'
import RevenueChart from '@/components/admin/RevenueChart'
import { formatRupiah, formatDate, statusBadgeClass } from '@/utils/formatters'
import Link from 'next/link'

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>(null)
  const [revenue, setRevenue] = useState<any[]>([])
  const [dueToday, setDueToday] = useState<any[]>([])
  const [overdue, setOverdue] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/dashboard/summary'),
      api.get('/api/dashboard/revenue'),
      api.get('/api/dashboard/due-today'),
      api.get('/api/dashboard/overdue'),
    ]).then(([s, r, d, o]) => {
      setSummary(s); setRevenue(r); setDueToday(d); setOverdue(o)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Memuat...</div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      {summary && <DashboardSummaryCards summary={summary} />}
      <RevenueChart data={revenue} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Jatuh Tempo Hari Ini ({dueToday.length})</h2>
          {dueToday.length === 0 ? <p className="text-gray-400 text-sm">Tidak ada tagihan jatuh tempo hari ini</p> : (
            <div className="space-y-2">
              {dueToday.slice(0, 8).map((inv: any) => (
                <Link key={inv.id} href={`/admin/invoices/${inv.id}`} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-50 transition">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{inv.customer_name}</p>
                    <p className="text-xs text-gray-500">{inv.invoice_number}</p>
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
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Overdue / Perlu Tindakan ({overdue.length})</h2>
          {overdue.length === 0 ? <p className="text-gray-400 text-sm">Tidak ada tagihan overdue</p> : (
            <div className="space-y-2">
              {overdue.slice(0, 8).map((inv: any) => (
                <Link key={inv.id} href={`/admin/invoices/${inv.id}`} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-50 transition">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{inv.customer_name}</p>
                    <p className="text-xs text-gray-500">Due: {formatDate(inv.due_date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-red-600">Rp {formatRupiah(inv.amount)}</p>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${statusBadgeClass('OVERDUE')}`}>OVERDUE</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
