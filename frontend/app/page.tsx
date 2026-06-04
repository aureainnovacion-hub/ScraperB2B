'use client'

import { useEffect, useState, useCallback } from 'react'

const API = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
  ? ''
  : 'http://localhost:8000'

type Lead = {
  id: number
  nombre_empresa: string
  direccion: string
  telefono: string
  sitio_web: string
  email: string
  linkedin_empresa: string
  nif: string
  administrador: string
  estado_proceso: string
  actualizado_en: string
  subvenciones_count: number
  subvenciones_importe: number
  subvenciones_resumen: string
  facebook_url: string
  google_maps_url: string
  google_rating: number
  google_reviews_count: number
  trustpilot_url: string
  puntuacion: number
  puntuacion_detalle: string
  estado_contacto: string
  notas: string
}

type Stats = {
  total: number
  completados: number
  con_email: number
  pct_email: number
  con_nif: number
  pct_nif: number
  con_admin: number
  pct_admin: number
  puntuacion_media: number | null
  alta_relevancia: number
  subvenciones_count: number
  subvenciones_importe: number
  clientes: number
  interesados: number
}

type PageData = {
  leads: Lead[]
  stats: Stats | null
  total_filtrado: number
  total_pages: number
  page: number
  historial: [string, string, number, string, number][]
  sin_nif: number
}

const ESTADOS = [
  { val: 'sin_contactar', icon: '·', label: 'Sin contactar', active: 'bg-slate-100 text-slate-500',   idle: 'text-slate-400 hover:bg-slate-50' },
  { val: 'contactado',    icon: '✉', label: 'Contactado',    active: 'bg-blue-100 text-blue-500',     idle: 'text-blue-400 hover:bg-blue-50' },
  { val: 'interesado',    icon: '★', label: 'Interesado',    active: 'bg-green-100 text-green-600',   idle: 'text-green-500 hover:bg-green-50' },
  { val: 'descartado',    icon: '✕', label: 'Descartado',    active: 'bg-red-100 text-red-500',       idle: 'text-red-400 hover:bg-red-50' },
  { val: 'cliente',       icon: '✓', label: 'Cliente',       active: 'bg-purple-100 text-purple-600', idle: 'text-purple-500 hover:bg-purple-50' },
]

function ScoreBar({ score }: { score: number }) {
  const color = score >= 8 ? 'bg-green-400' : score >= 5 ? 'bg-amber-400' : 'bg-red-400'
  const textColor = score >= 8 ? 'text-green-600' : score >= 5 ? 'text-amber-600' : 'text-red-500'
  return (
    <div className="flex items-center gap-1 mt-1.5">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className={`h-1.5 rounded-full w-4 ${i < score ? color : 'bg-slate-100'}`} />
      ))}
      <span className={`text-[10px] font-bold ml-1 ${textColor}`}>{score}/10</span>
    </div>
  )
}

function Spinner() {
  return <span className="inline-block w-2.5 h-2.5 border-2 border-orange-200 border-t-orange-400 rounded-full animate-spin" />
}

function LeadCard({ lead, onDelete, onContacto }: {
  lead: Lead
  onDelete: (id: number) => void
  onContacto: (id: number, estado: string, notas: string) => void
}) {
  const [notas, setNotas] = useState(lead.notas || '')
  const [estado, setEstado] = useState(lead.estado_contacto || 'sin_contactar')
  const [modalSubv, setModalSubv] = useState(false)

  const procesando = ['PENDIENTE_F2', 'PENDIENTE_F3', 'PENDIENTE_F4'].includes(lead.estado_proceso)
  const completo = lead.estado_proceso === 'COMPLETADO_F4'
  const sinDatos = completo && !lead.email && !lead.nif && !lead.administrador
  const tieneSubv = (lead.subvenciones_count || 0) > 0
  const nifs = lead.nif ? lead.nif.split(',').map(n => n.trim()) : []

  const borderColor = procesando ? 'border-orange-300' : sinDatos ? 'border-red-200' : 'border-green-200'
  const barColor = procesando ? 'bg-orange-400' : sinDatos ? 'bg-red-400' : 'bg-green-400'

  const handleEstado = async (val: string) => {
    setEstado(val)
    onContacto(lead.id, val, notas)
    await fetch(`${API}/lead/${lead.id}/contacto`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado_contacto: val, notas })
    })
  }

  const handleNotas = async () => {
    onContacto(lead.id, estado, notas)
    await fetch(`${API}/lead/${lead.id}/contacto`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado_contacto: estado, notas })
    })
  }

  const concesiones: Array<{
    descripcion?: string; importe?: number; fecha?: string;
    organismo?: string; instrumento?: string; codigo?: string; url_boe?: string
  }> = (() => {
    try { return JSON.parse(lead.subvenciones_resumen || '[]') } catch { return [] }
  })()

  return (
    <div className={`bg-white rounded-xl border ${borderColor} shadow-sm hover:shadow-md transition-shadow flex flex-col`}>
      <div className={`h-1 rounded-t-xl ${barColor}`} />
      <div className="p-5 flex flex-col flex-1">

        <div className="flex justify-between items-start gap-2 mb-4">
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2">{lead.nombre_empresa}</h4>
            {lead.puntuacion != null && completo && <ScoreBar score={lead.puntuacion} />}
          </div>
          <div className="flex-shrink-0 mt-0.5 text-sm">
            {procesando
              ? <span className="inline-block w-3 h-3 border-2 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
              : sinDatos ? <span className="text-red-400">✗</span>
              : <span className="text-green-400">✓</span>
            }
          </div>
        </div>

        {lead.sitio_web && (
          <a href={lead.sitio_web} target="_blank" rel="noreferrer"
            className="flex items-center gap-1.5 text-xs text-indigo-500 hover:text-indigo-700 font-mono truncate mb-4 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100 hover:border-indigo-200 transition-colors">
            <span className="truncate">{lead.sitio_web.replace(/https?:\/\/(www\.)?/, '')}</span>
          </a>
        )}

        <div className="space-y-2.5 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="w-3.5 text-center text-slate-300 text-xs">✉</span>
            {lead.email ? <p className="text-xs text-slate-700 truncate">{lead.email}</p>
              : procesando ? <p className="flex items-center gap-1.5 text-xs text-orange-400"><Spinner /> Buscando...</p>
              : <p className="text-xs text-slate-300 italic">No encontrado</p>}
          </div>

          <div className="flex items-start gap-2.5">
            <span className="w-3.5 text-center text-slate-300 text-xs mt-0.5">🪪</span>
            <div className="flex flex-wrap gap-1">
              {nifs.length > 0
                ? nifs.map(n => <span key={n} className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">{n}</span>)
                : procesando ? <p className="flex items-center gap-1.5 text-xs text-orange-400"><Spinner /> Buscando NIF...</p>
                : <p className="text-xs text-slate-300 italic">No detectado</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="w-3.5 text-center text-slate-300 text-xs">👤</span>
            {lead.administrador
              ? <div><p className="text-xs font-medium text-slate-700 truncate">{lead.administrador}</p><p className="text-[9px] text-slate-300">Reg. Mercantil</p></div>
              : procesando ? <p className="flex items-center gap-1.5 text-xs text-orange-400"><Spinner /> Buscando...</p>
              : <p className="text-xs text-slate-300 italic">No encontrado</p>}
          </div>

          {lead.telefono && (
            <div className="flex items-center gap-2.5">
              <span className="w-3.5 text-center text-slate-300 text-xs">📞</span>
              <p className="text-xs font-mono text-slate-600">{lead.telefono}</p>
            </div>
          )}

          {lead.direccion && (
            <div className="flex items-start gap-2.5">
              <span className="w-3.5 text-center text-slate-300 text-xs mt-0.5">📍</span>
              <p className="text-xs text-slate-400 line-clamp-2 leading-snug">{lead.direccion}</p>
            </div>
          )}
        </div>

        {tieneSubv && (
          <button onClick={() => setModalSubv(true)}
            className="mt-3 w-full bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2 transition-colors">
            <div className="flex items-center gap-1.5">
              <span className="text-amber-500 text-xs">🏛</span>
              <span className="text-xs font-semibold text-amber-700">{lead.subvenciones_count} subvención{lead.subvenciones_count !== 1 ? 'es' : ''}</span>
            </div>
            {lead.subvenciones_importe > 0 && (
              <span className="text-xs font-bold text-amber-600">{lead.subvenciones_importe.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €</span>
            )}
          </button>
        )}
        {completo && lead.nif && !tieneSubv && (
          <div className="mt-3 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 text-xs text-slate-300 italic">Sin subvenciones registradas</div>
        )}

        {lead.google_rating && (
          <div className="mt-3 flex items-center gap-0.5">
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className={`text-[10px] ${i < Math.round(lead.google_rating) ? 'text-amber-400' : 'text-slate-200'}`}>★</span>
            ))}
            <span className="text-xs font-semibold text-slate-600 ml-1">{lead.google_rating.toFixed(1)}</span>
            {lead.google_reviews_count && <span className="text-[10px] text-slate-400">({lead.google_reviews_count})</span>}
          </div>
        )}

        <div className="mt-3 border border-slate-100 rounded-xl overflow-hidden">
          <div className="flex">
            {ESTADOS.map(e => (
              <button key={e.val} onClick={() => handleEstado(e.val)} title={e.label}
                className={`flex-1 py-1.5 text-xs font-semibold transition-colors ${estado === e.val ? e.active : e.idle}`}>
                {e.icon}
              </button>
            ))}
          </div>
          <textarea value={notas} onChange={e => setNotas(e.target.value)} onBlur={handleNotas}
            placeholder="Notas sobre este lead..." rows={1}
            className="w-full px-3 py-2 text-xs text-slate-500 placeholder-slate-300 border-t border-slate-100 outline-none resize-none focus:bg-slate-50 transition-colors" />
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-100 flex justify-between items-center">
          <button onClick={() => { if (confirm('¿Eliminar este lead?')) onDelete(lead.id) }}
            className="text-slate-300 hover:text-red-400 transition-colors text-xs">🗑</button>
          <div className="flex items-center gap-1.5">
            {lead.google_maps_url && <a href={lead.google_maps_url} target="_blank" rel="noreferrer" className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 border border-slate-100 transition-colors text-xs">🗺</a>}
            {lead.facebook_url && <a href={lead.facebook_url} target="_blank" rel="noreferrer" className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-400 hover:text-blue-600 border border-slate-100 transition-colors text-xs">f</a>}
            {lead.trustpilot_url && <a href={lead.trustpilot_url} target="_blank" rel="noreferrer" className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-50 hover:bg-green-50 text-slate-400 hover:text-green-600 border border-slate-100 transition-colors text-xs">★</a>}
            {lead.linkedin_empresa && <a href={lead.linkedin_empresa} target="_blank" rel="noreferrer" className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-400 hover:text-blue-700 border border-slate-100 transition-colors text-xs">in</a>}
          </div>
        </div>
      </div>

      {modalSubv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.45)' }} onClick={() => setModalSubv(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">Subvenciones BDNS</p>
                <h3 className="font-bold text-slate-800 text-base">{lead.nombre_empresa}</h3>
              </div>
              <button onClick={() => setModalSubv(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">✕</button>
            </div>
            <div className="px-6 py-3 bg-amber-50 border-b border-amber-100 flex items-center gap-4 text-sm text-amber-700">
              <span className="font-semibold">🏛 {concesiones.length} concesión{concesiones.length !== 1 ? 'es' : ''}</span>
              <span className="font-bold">€ {concesiones.reduce((s, c) => s + (c.importe || 0), 0).toLocaleString('es-ES', { maximumFractionDigits: 0 })} € total</span>
            </div>
            <div className="overflow-y-auto flex-1 px-6 py-4 space-y-3">
              {concesiones.map((c, i) => (
                <div key={i} className="border border-slate-100 rounded-xl p-4 hover:border-amber-200 hover:bg-amber-50/40 transition-colors">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <p className="text-sm font-medium text-slate-800 leading-snug flex-1">{c.descripcion || 'Sin descripción'}</p>
                    {c.importe && c.importe > 0 && <span className="text-sm font-bold text-amber-600 whitespace-nowrap">{c.importe.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €</span>}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                    {c.fecha && <span>📅 {c.fecha}</span>}
                    {c.organismo && <span>🏛 {c.organismo}</span>}
                    {c.instrumento && <span>🏷 {c.instrumento}</span>}
                    {c.codigo && <span className="font-mono text-slate-300">{c.codigo}</span>}
                  </div>
                  {c.url_boe && <a href={c.url_boe} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 mt-2 text-[10px] text-indigo-400 hover:text-indigo-600 hover:underline">↗ Ver en BOE</a>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Home() {
  const [data, setData] = useState<PageData | null>(null)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({ email: 0, nif: 0, subv: 0, alta: 0, q: '' })
  const [mensaje, setMensaje] = useState('')
  const [loading, setLoading] = useState(false)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [emailDest, setEmailDest] = useState('')
  const [emailScope, setEmailScope] = useState('todos')
  const [emailSending, setEmailSending] = useState(false)

  const fetchData = useCallback(async () => {
    const params = new URLSearchParams()
    params.set('page', String(page))
    if (filters.email) params.set('email', '1')
    if (filters.nif) params.set('nif', '1')
    if (filters.subv) params.set('subv', '1')
    if (filters.alta) params.set('alta', '1')
    if (filters.q) params.set('q', filters.q)
    const res = await fetch(`${API}/api/leads?${params}`)
    const data = await res.json()
    setData(data)
  }, [page, filters])

  useEffect(() => { fetchData() }, [fetchData])

  useEffect(() => {
    if (!data) return
    const hayProcesando = data.leads.some(l => ['PENDIENTE_F2', 'PENDIENTE_F3', 'PENDIENTE_F4'].includes(l.estado_proceso))
    if (!hayProcesando) return
    const t = setTimeout(fetchData, 4000)
    return () => clearTimeout(t)
  }, [data, fetchData])

  const handleBuscar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const fd = new FormData(e.currentTarget)
    const res = await fetch(`${API}/buscar`, { method: 'POST', body: fd })
    const result = await res.json()
    setMensaje(result.mensaje || '')
    setPage(1)
    await fetchData()
    setLoading(false)
  }

  const handleDelete = async (id: number) => {
    await fetch(`${API}/eliminar/${id}`)
    await fetchData()
  }

  const handleContacto = (id: number, estado: string, notas: string) => {
    setData(prev => prev ? { ...prev, leads: prev.leads.map(l => l.id === id ? { ...l, estado_contacto: estado, notas } : l) } : null)
  }

  const handleVaciar = async () => {
    if (!confirm('¿Borrar todos los leads? No se puede deshacer.')) return
    await fetch(`${API}/eliminar_todo`)
    await fetchData()
  }

  const handleEnviarEmail = async () => {
    if (!emailDest) return alert('Introduce un email de destino.')
    setEmailSending(true)
    try {
      const res = await fetch(`${API}/enviar-email`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailDest, scope: emailScope, filtros: filters })
      })
      const result = await res.json()
      if (result.ok) { setShowEmailModal(false); alert(`Email enviado con ${result.enviados} leads.`) }
      else alert(`Error: ${result.error}`)
    } finally { setEmailSending(false) }
  }

  const toggleFilter = (key: 'email' | 'nif' | 'subv' | 'alta') => {
    setFilters(f => ({ ...f, [key]: f[key] ? 0 : 1 }))
    setPage(1)
  }

  if (!data) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-slate-400">Cargando...</div>

  const { leads, stats, total_filtrado, total_pages, historial, sin_nif } = data

  return (
    <div className="bg-gray-50 text-slate-800 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto px-5 py-8">

        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Scraper Aurea Innovación</h1>
            <p className="text-sm text-slate-400 mt-0.5">Prospección · Enriquecimiento · Registro Mercantil</p>
          </div>
          <div className="flex items-center gap-3">
            {leads.length > 0 && <>
              <a href={`${API}/exportar`} className="text-xs bg-white hover:bg-emerald-50 text-slate-500 hover:text-emerald-600 border border-slate-200 hover:border-emerald-200 font-medium py-1.5 px-3 rounded-lg transition-all">📄 Exportar CSV</a>
              <button onClick={() => setShowEmailModal(true)} className="text-xs bg-white hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 font-medium py-1.5 px-3 rounded-lg transition-all">✉ Enviar por email</button>
              <button onClick={handleVaciar} className="text-xs bg-white hover:bg-red-50 text-slate-400 hover:text-red-500 border border-slate-200 hover:border-red-200 font-medium py-1.5 px-3 rounded-lg transition-all">🗑 Vaciar</button>
            </>}
          </div>
        </header>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0 text-white text-xs">🔍</div>
            <h2 className="font-semibold text-slate-700">Nueva búsqueda</h2>
          </div>
          <form onSubmit={handleBuscar} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Sector o actividad</label>
              <input name="sector" type="text" placeholder="Ej: Clínicas dentales, Talleres" required
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition bg-slate-50 focus:bg-white" />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Ciudad o provincia</label>
              <input name="ubicacion" type="text" placeholder="Ej: Sevilla, Madrid" required
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition bg-slate-50 focus:bg-white" />
            </div>
            <div className="flex items-end">
              <button type="submit" disabled={loading}
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-sm font-semibold py-2.5 px-6 rounded-lg transition-all shadow-sm whitespace-nowrap disabled:opacity-60">
                {loading ? 'Buscando...' : 'Buscar empresas'}
              </button>
            </div>
          </form>
        </div>

        {historial.length > 0 && (
          <div className="mb-6">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Búsquedas anteriores</p>
            <div className="flex flex-wrap gap-2">
              {historial.map(([sector, ubicacion, total, , veces], i) => (
                <button key={i} onClick={async () => {
                  if (!confirm(`¿Repetir búsqueda: ${sector} en ${ubicacion}?`)) return
                  setLoading(true)
                  await fetch(`${API}/buscar-rapido?sector=${encodeURIComponent(sector)}&ubicacion=${encodeURIComponent(ubicacion)}`)
                  await fetchData(); setLoading(false)
                }} className="group flex items-center gap-2 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 rounded-lg px-3 py-1.5 transition-all">
                  <span className="text-xs font-medium text-slate-600 group-hover:text-indigo-700">{sector}</span>
                  <span className="text-[10px] text-slate-400">·</span>
                  <span className="text-xs text-slate-400">{ubicacion}</span>
                  {total && <span className="text-[10px] font-semibold bg-slate-100 group-hover:bg-indigo-100 text-slate-500 group-hover:text-indigo-600 px-1.5 py-0.5 rounded-full">{total}</span>}
                  <span className="text-[10px] text-slate-300">×{veces}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {mensaje && (
          <div className="mb-6 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm flex items-center gap-2">
            ✓ {mensaje}
          </div>
        )}

        {stats && (
          <div className="grid gap-3 mb-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
            <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total leads</span>
              <span className="text-2xl font-bold text-slate-800">{stats.total}</span>
              {stats.completados < stats.total
                ? <span className="text-[10px] text-orange-400 font-medium">{stats.total - stats.completados} procesando</span>
                : <span className="text-[10px] text-green-500 font-medium">Todos completados</span>}
            </div>
            {[
              { key: 'email', label: 'Con email', pct: stats.pct_email, n: stats.con_email },
              { key: 'nif',   label: 'Con NIF',   pct: stats.pct_nif,   n: stats.con_nif },
            ].map(({ key, label, pct, n }) => (
              <div key={key} className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-col gap-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-slate-800">{pct}%</span>
                  <span className="text-xs text-slate-400">{n}/{stats.total}</span>
                </div>
                <div className="h-1 bg-slate-100 rounded-full mt-1"><div className="h-1 bg-indigo-400 rounded-full" style={{ width: `${pct}%` }} /></div>
                {key === 'nif' && sin_nif > 0 && (
                  <button onClick={async () => { await fetch(`${API}/reintentar-nif`); await fetchData() }}
                    className="mt-1.5 text-[10px] font-semibold text-orange-500 hover:text-orange-700 flex items-center gap-1 transition-colors">
                    ↺ Reintentar {sin_nif} sin NIF
                  </button>
                )}
              </div>
            ))}
            {stats.puntuacion_media != null && (
              <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-col gap-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Puntuación media</span>
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-2xl font-bold ${stats.puntuacion_media >= 7 ? 'text-green-600' : stats.puntuacion_media >= 4 ? 'text-amber-600' : 'text-red-500'}`}>{stats.puntuacion_media}</span>
                  <span className="text-xs text-slate-400">/ 10</span>
                </div>
                <span className="text-[10px] text-green-600 font-medium">{stats.alta_relevancia} de alta relevancia</span>
              </div>
            )}
            {stats.subvenciones_count > 0 && (
              <div className="bg-amber-50 rounded-xl border border-amber-200 px-4 py-3 flex flex-col gap-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-500">Subvenciones</span>
                <span className="text-2xl font-bold text-amber-700">{stats.subvenciones_count}</span>
                {stats.subvenciones_importe > 0 && <span className="text-[10px] text-amber-600 font-medium">{stats.subvenciones_importe.toLocaleString('es-ES', { maximumFractionDigits: 0 })} € total</span>}
              </div>
            )}
            {(stats.clientes > 0 || stats.interesados > 0) && (
              <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-col gap-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">CRM</span>
                {stats.clientes > 0 && <span className="text-2xl font-bold text-purple-600">{stats.clientes} <span className="text-sm font-semibold">cliente{stats.clientes !== 1 ? 's' : ''}</span></span>}
                {stats.interesados > 0 && <span className="text-[10px] text-green-600 font-medium">{stats.interesados} interesado{stats.interesados !== 1 ? 's' : ''}</span>}
              </div>
            )}
          </div>
        )}

        {stats && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <div className="relative flex-1" style={{ minWidth: 180, maxWidth: 280 }}>
              <input type="text" value={filters.q} onChange={e => { setFilters(f => ({ ...f, q: e.target.value })); setPage(1) }}
                placeholder="Buscar empresa..."
                className="w-full pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-400 bg-white" />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 text-xs pointer-events-none">🔍</span>
            </div>
            {(['email', 'subv', 'nif', 'alta'] as const).map(key => (
              <button key={key} onClick={() => toggleFilter(key)}
                className={`text-xs font-medium px-3 py-2 rounded-lg border transition-all ${filters[key] ? 'border-indigo-400 bg-indigo-50 text-indigo-600' : 'border-slate-200 bg-white text-slate-500 hover:border-indigo-300 hover:text-indigo-600'}`}>
                {key === 'email' ? '✉ Con email' : key === 'subv' ? '🏛 Con subvenciones' : key === 'nif' ? '🪪 Con NIF' : '★ Alta relevancia'}
              </button>
            ))}
            {(filters.email || filters.nif || filters.subv || filters.alta || filters.q) && (
              <button onClick={() => { setFilters({ email: 0, nif: 0, subv: 0, alta: 0, q: '' }); setPage(1) }}
                className="text-xs text-slate-400 hover:text-slate-600 ml-1 transition-colors">✕ Limpiar</button>
            )}
            <span className="text-xs text-slate-400 ml-auto">
              {(filters.email || filters.nif || filters.subv || filters.alta || filters.q) ? `${total_filtrado} resultado${total_filtrado !== 1 ? 's' : ''}` : ''}
            </span>
          </div>
        )}

        <div className="leads-grid">
          {leads.length === 0
            ? <div className="col-span-3 bg-white rounded-xl border border-dashed border-slate-200 p-16 text-center">
                <p className="text-slate-400 text-sm">La base de datos está vacía.</p>
                <p className="text-slate-300 text-xs mt-1">Introduce un sector y ciudad arriba para empezar.</p>
              </div>
            : leads.map(lead => <LeadCard key={lead.id} lead={lead} onDelete={handleDelete} onContacto={handleContacto} />)
          }
        </div>

        {total_pages > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-8 flex-wrap">
            {page > 1 && <button onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-indigo-300 hover:text-indigo-600 transition-all">← Anterior</button>}
            {Array.from({ length: total_pages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === total_pages || Math.abs(p - page) <= 2)
              .reduce<(number | string)[]>((acc, p, idx, arr) => {
                if (idx > 0 && (arr[idx - 1] as number) < p - 1) acc.push('…')
                acc.push(p); return acc
              }, [])
              .map((p, i) => typeof p === 'string'
                ? <span key={`gap-${i}`} className="text-slate-300 text-xs px-1">…</span>
                : <button key={p} onClick={() => setPage(p as number)}
                    className={`w-8 h-8 flex items-center justify-center text-xs font-medium rounded-lg border transition-all ${p === page ? 'border-indigo-400 bg-indigo-50 text-indigo-600' : 'border-slate-200 bg-white text-slate-500 hover:border-indigo-300'}`}>
                    {p}
                  </button>
              )
            }
            {page < total_pages && <button onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-indigo-300 hover:text-indigo-600 transition-all">Siguiente →</button>}
            <span className="text-xs text-slate-400 ml-2">Pág. {page} / {total_pages}</span>
          </div>
        )}
      </div>

      {showEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.45)' }} onClick={() => setShowEmailModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">Enviar leads</p>
                <h3 className="font-bold text-slate-800 text-base">Por email</h3>
              </div>
              <button onClick={() => setShowEmailModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">✕</button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Destinatario</label>
                <input type="email" value={emailDest} onChange={e => setEmailDest(e.target.value)} placeholder="correo@ejemplo.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition bg-slate-50 focus:bg-white" />
              </div>
              <div className="flex gap-2">
                {['todos', 'filtrados'].map(s => (
                  <label key={s} className={`flex-1 flex items-center gap-2 border rounded-lg px-3 py-2.5 cursor-pointer transition-colors ${emailScope === s ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300'}`}>
                    <input type="radio" name="scope" value={s} checked={emailScope === s} onChange={() => setEmailScope(s)} className="accent-indigo-600" />
                    <span className="text-sm text-slate-600">{s === 'todos' ? 'Todos los leads' : 'Filtro activo'}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="px-6 pb-5 flex gap-2">
              <button onClick={() => setShowEmailModal(false)} className="flex-1 py-2.5 text-sm border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors">Cancelar</button>
              <button onClick={handleEnviarEmail} disabled={emailSending}
                className="flex-1 py-2.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                {emailSending ? 'Enviando...' : '✉ Enviar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .leads-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
        }
        @media (max-width: 1024px) { .leads-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 640px) { .leads-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  )
}
