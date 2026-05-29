'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { formatDate, statusBadgeClass } from '@/utils/formatters'
import { Plus, Search } from 'lucide-react'
import Link from 'next/link'

export default function SubscriptionsPage() {
  const [subs, setSubs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => { api.get('/api/subscriptions').then(setSubs).finally(() => setLoading(false)) }, [])

  const filtered = subs.filter(s =>
    s.customer_name.toLowerCase().includes(search.toLowerCase()) ||
    s.pppoe_username.toLowerCase().includes(search.toLowerCase()) ||
    s.wa_number.includes(search)
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Pelanggan</h1>
        <Link href="/admin/subscriptions/new" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          <Plus className="w-4 h-4" /> Tambah Pelanggan
        </Link>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama, PPPoE, nomor WA..." className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-4 font-medium text-gray-600">Pelanggan</th>
              <th className="text-left p-4 font-medium text-gray-600">PPPoE</th>
              <th className="text-left p-4 font-medium text-gray-600">WhatsApp</th>
              <th className="text-left p-4 font-medium text-gray-600">Paket</th>
              <th className="text-left p-4 font-medium text-gray-600">Tgl. Tagihan</th>
              <th className="text-left p-4 font-medium text-gray-600">Status</th>
              <th className="text-left p-4 font-medium text-gray-600">Unpaid</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={8} className="p-8 text-center text-gray-400">Memuat...</td></tr>
              : filtered.length === 0 ? <tr><td colSpan={8} className="p-8 text-center text-gray-400">Tidak ada data</td></tr>
              : filtered.map((s: any) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="p-4"><p className="font-medium text-gray-900">{s.customer_name}</p><p className="text-xs text-gray-400">Sejak {formatDate(s.start_date)}</p></td>
                <td className="p-4 text-gray-600 font-mono text-xs">{s.pppoe_username}</td>
                <td className="p-4 text-gray-600">{s.wa_number}</td>
                <td className="p-4 text-gray-600">{s.package_name}</td>
                <td className="p-4 text-gray-600">Tgl {s.due_day}</td>
                <td className="p-4"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadgeClass(s.status)}`}>{s.status}</span></td>
                <td className="p-4">{s.unpaid_count > 0 && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">{s.unpaid_count} unpaid</span>}</td>
                <td className="p-4"><Link href={`/admin/subscriptions/${s.id}`} className="text-blue-600 hover:underline text-xs">Detail</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
