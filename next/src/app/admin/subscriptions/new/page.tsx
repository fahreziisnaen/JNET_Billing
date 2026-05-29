'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

export default function NewSubscriptionPage() {
  const router = useRouter()
  const [packages, setPackages] = useState<any[]>([])
  const [pppoeSecrets, setPppoeSecrets] = useState<any[]>([])
  const [deviceId, setDeviceId] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSecret, setSelectedSecret] = useState<any>(null)
  const [loadingSecrets, setLoadingSecrets] = useState(false)
  const [jnetError, setJnetError] = useState('')
  const [form, setForm] = useState({ customer_name: '', customer_address: '', wa_number: '', package_id: '', due_day: '1', start_date: new Date().toISOString().split('T')[0], notes: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { api.get('/api/packages').then(d => setPackages(d.filter((p: any) => p.is_active))) }, [])

  async function loadSecrets() {
    if (!deviceId) return setJnetError('Masukkan Device ID')
    setLoadingSecrets(true); setJnetError('')
    try { const d = await api.get(`/api/jnet/pppoe-secrets?deviceId=${deviceId}`); setPppoeSecrets(Array.isArray(d) ? d : []) }
    catch (err: any) { setJnetError(err.message) }
    finally { setLoadingSecrets(false) }
  }

  function selectSecret(secret: any) {
    setSelectedSecret(secret)
    setForm(f => ({ ...f, customer_name: secret.client_name || '', wa_number: secret.whatsapp_number || '' }))
  }

  const filteredSecrets = pppoeSecrets.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedSecret) return setError('Pilih user PPPoE terlebih dahulu')
    setSaving(true); setError('')
    try {
      await api.post('/api/subscriptions', { ...form, package_id: parseInt(form.package_id), due_day: parseInt(form.due_day), pppoe_username: selectedSecret.name, jnet_pppoe_secret_id: selectedSecret['.id'] || null, jnet_device_id: parseInt(deviceId), jnet_client_id: null })
      router.push('/admin/subscriptions')
    } catch (err: any) { setError(err.message) }
    finally { setSaving(false) }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900">Tambah Pelanggan Baru</h1>
      <div className="bg-white rounded-xl shadow-sm p-5">
        <h2 className="font-semibold text-gray-800 mb-4">1. Pilih User PPPoE dari JNET</h2>
        <div className="flex gap-3 mb-3">
          <div><label className="block text-xs font-medium text-gray-600 mb-1">MikroTik Device ID</label><input value={deviceId} onChange={e => setDeviceId(e.target.value)} placeholder="Contoh: 1" className="border rounded-lg px-3 py-2 text-sm w-32" /></div>
          <div className="flex items-end"><button onClick={loadSecrets} disabled={loadingSecrets} className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-700 disabled:opacity-50">{loadingSecrets ? 'Memuat...' : 'Load PPPoE'}</button></div>
        </div>
        {jnetError && <p className="text-red-600 text-sm mb-3">{jnetError}</p>}
        {pppoeSecrets.length > 0 && (
          <>
            <div className="relative mb-2"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Cari username..." className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm" /></div>
            <div className="max-h-52 overflow-y-auto border rounded-lg divide-y">
              {filteredSecrets.map((s: any) => (
                <button key={s.name} type="button" onClick={() => selectSecret(s)} className={`w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 transition ${selectedSecret?.name === s.name ? 'bg-blue-50 border-l-2 border-blue-500' : ''}`}>
                  <span className="font-medium text-gray-900">{s.name}</span>
                  <span className="text-gray-500 ml-2 text-xs">{s.profile}</span>
                  {s.disabled === 'true' && <span className="ml-2 text-xs text-red-500">Disabled</span>}
                  {s.client_name && <span className="text-gray-400 ml-2 text-xs">({s.client_name})</span>}
                </button>
              ))}
            </div>
          </>
        )}
        {selectedSecret && <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm"><strong>Dipilih:</strong> {selectedSecret.name} — {selectedSecret.profile} {selectedSecret['.id'] && <span className="text-gray-500">(ID: {selectedSecret['.id']})</span>}</div>}
      </div>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-5 space-y-4">
        <h2 className="font-semibold text-gray-800 mb-2">2. Data Pelanggan</h2>
        {error && <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Nama Pelanggan *</label><input value={form.customer_name} onChange={e => setForm({...form, customer_name: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Nomor WhatsApp *</label><input value={form.wa_number} onChange={e => setForm({...form, wa_number: e.target.value})} placeholder="08xxxxxxxx" className="w-full border rounded-lg px-3 py-2 text-sm" required /></div>
          <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label><textarea value={form.customer_address} onChange={e => setForm({...form, customer_address: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Paket *</label><select value={form.package_id} onChange={e => setForm({...form, package_id: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required><option value="">-- Pilih Paket --</option>{packages.map((p: any) => <option key={p.id} value={p.id}>{p.name} — Rp {new Intl.NumberFormat('id-ID').format(p.price)}</option>)}</select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Tagihan *</label><input type="number" min="1" max="28" value={form.due_day} onChange={e => setForm({...form, due_day: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Mulai *</label><input type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label><input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving} className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">{saving ? 'Menyimpan...' : 'Simpan Pelanggan'}</button>
          <button type="button" onClick={() => router.push('/admin/subscriptions')} className="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-lg text-sm hover:bg-gray-50">Batal</button>
        </div>
      </form>
    </div>
  )
}
