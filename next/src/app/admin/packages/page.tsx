'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { formatRupiah } from '@/utils/formatters'
import { Plus, Pencil, Trash2 } from 'lucide-react'

interface Package { id: number; name: string; speed_up_mbps: number; speed_down_mbps: number; price: number; pppoe_profile_name: string; is_active: boolean }

export default function PackagesPage() {
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editPkg, setEditPkg] = useState<Package | null>(null)
  const [form, setForm] = useState({ name: '', speed_up_mbps: '', speed_down_mbps: '', price: '', pppoe_profile_name: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function load() { const d = await api.get('/api/packages'); setPackages(d); setLoading(false) }
  useEffect(() => { load() }, [])

  function openCreate() { setEditPkg(null); setForm({ name: '', speed_up_mbps: '', speed_down_mbps: '', price: '', pppoe_profile_name: '' }); setShowForm(true); setError('') }
  function openEdit(pkg: Package) { setEditPkg(pkg); setForm({ name: pkg.name, speed_up_mbps: String(pkg.speed_up_mbps), speed_down_mbps: String(pkg.speed_down_mbps), price: String(pkg.price), pppoe_profile_name: pkg.pppoe_profile_name || '' }); setShowForm(true); setError('') }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError('')
    try {
      if (editPkg) await api.put(`/api/packages/${editPkg.id}`, form)
      else await api.post('/api/packages', form)
      setShowForm(false); load()
    } catch (err: any) { setError(err.message) }
    finally { setSaving(false) }
  }

  async function handleDelete(id: number) {
    if (!confirm('Nonaktifkan paket ini?')) return
    await api.delete(`/api/packages/${id}`); load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Paket Internet</h1>
        <button onClick={openCreate} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          <Plus className="w-4 h-4" /> Tambah Paket
        </button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="font-semibold text-gray-800 mb-4">{editPkg ? 'Edit Paket' : 'Tambah Paket'}</h2>
          {error && <div className="mb-3 p-2.5 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
          <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Nama Paket</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Upload (Mbps)</label><input type="number" value={form.speed_up_mbps} onChange={e => setForm({...form, speed_up_mbps: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Download (Mbps)</label><input type="number" value={form.speed_down_mbps} onChange={e => setForm({...form, speed_down_mbps: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label><input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">PPPoE Profile</label><input value={form.pppoe_profile_name} onChange={e => setForm({...form, pppoe_profile_name: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="pln-10mbps" /></div>
            <div className="col-span-2 flex gap-3">
              <button type="submit" disabled={saving} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">{saving ? 'Menyimpan...' : 'Simpan'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="border border-gray-300 text-gray-700 px-5 py-2 rounded-lg text-sm hover:bg-gray-50">Batal</button>
            </div>
          </form>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-4 font-medium text-gray-600">Nama</th>
              <th className="text-left p-4 font-medium text-gray-600">Kecepatan</th>
              <th className="text-left p-4 font-medium text-gray-600">Harga</th>
              <th className="text-left p-4 font-medium text-gray-600">PPPoE Profile</th>
              <th className="text-left p-4 font-medium text-gray-600">Status</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={6} className="p-8 text-center text-gray-400">Memuat...</td></tr>
              : packages.map(pkg => (
              <tr key={pkg.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">{pkg.name}</td>
                <td className="p-4 text-gray-600">↑{pkg.speed_up_mbps} / ↓{pkg.speed_down_mbps} Mbps</td>
                <td className="p-4 text-gray-900">Rp {formatRupiah(pkg.price)}</td>
                <td className="p-4 text-gray-500">{pkg.pppoe_profile_name || '-'}</td>
                <td className="p-4"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${pkg.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>{pkg.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                <td className="p-4"><div className="flex gap-2 justify-end"><button onClick={() => openEdit(pkg)} className="text-gray-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button><button onClick={() => handleDelete(pkg.id)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
