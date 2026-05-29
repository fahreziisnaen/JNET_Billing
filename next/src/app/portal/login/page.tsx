'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { portalApi } from '@/lib/portalApi'

export default function PortalLoginPage() {
  const router = useRouter()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRequestOTP(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await portalApi.post('/api/client/request-otp', { wa_number: phone })
      setStep('otp')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim OTP')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOTP(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await portalApi.post('/api/client/verify-otp', { wa_number: phone, otp_code: otp })
      router.push('/portal/dashboard')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'OTP tidak valid')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pt-8">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Masuk ke Portal</h2>
        <p className="text-gray-500 text-sm mb-5">
          {step === 'phone' ? 'Masukkan nomor WhatsApp terdaftar Anda' : `OTP dikirim ke ${phone}`}
        </p>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
        {step === 'phone' ? (
          <form onSubmit={handleRequestOTP} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nomor WhatsApp</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="08xxxxxxxx atau 62xxxxxxxx"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium text-sm hover:bg-blue-700 disabled:opacity-50 transition">
              {loading ? 'Mengirim OTP...' : 'Kirim Kode OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kode OTP (6 digit)</label>
              <input
                type="text"
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-center text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                maxLength={6}
              />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium text-sm hover:bg-blue-700 disabled:opacity-50 transition">
              {loading ? 'Memverifikasi...' : 'Verifikasi OTP'}
            </button>
            <button type="button" onClick={() => { setStep('phone'); setOtp(''); setError('') }} className="w-full text-gray-500 text-sm hover:text-gray-700">
              Ubah nomor WhatsApp
            </button>
          </form>
        )}
      </div>
      <div className="mt-4 text-center">
        <a href="/login" className="text-sm text-gray-500 hover:underline">← Login Admin</a>
      </div>
    </div>
  )
}
