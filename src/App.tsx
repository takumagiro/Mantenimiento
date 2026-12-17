// Estructura principal: inicio de sesión, indicador de sincronización y módulos.
import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { supabase } from './lib/supabase'
import { db } from './db/local'
import { useSession } from './auth/useSession'
import { descargarCatalogos, enviarPendientes, iniciarSyncAutomatica } from './sync/sync'
import Checklist from './modules/generadores/Checklist'
import Combustible from './modules/combustible/Combustible'

const LOGO = (n: number) => `${import.meta.env.BASE_URL}logo-${n}.png`

function Login() {
  const [email, setEmail] = useState(''); const [clave, setClave] = useState(''); const [error, setError] = useState('')
  const entrar = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password: clave })
    if (error) setError('Usuario o contraseña incorrectos, o sin conexión.')
  }
  return (
    <form className="login" onSubmit={entrar}>
      <img src={LOGO(192)} alt="" width={96} height={96} />
      <h1>Mantenimiento Avícola</h1>
      <label>Correo<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
      <label>Contraseña<input type="password" value={clave} onChange={e => setClave(e.target.value)} required /></label>
      <button className="primario">Iniciar sesión</button>
      {error && <p className="aviso">{error}</p>}
    </form>
  )
}

function EstadoSync() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const a = () => setOnline(true), b = () => setOnline(false)
    window.addEventListener('online', a); window.addEventListener('offline', b)
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b) }
  }, [])
  const contar = (e: string) => Promise.all([db.inspecciones, db.mediciones].map(t => t.where('estado_sync').equals(e).count())).then(r => r[0] + r[1])
  const pend = useLiveQuery(() => contar('pendiente'), [], 0)
  const err = useLiveQuery(() => contar('error'), [], 0)
  const texto = !online ? 'Sin conexión' : err ? 'Error de sincronización' : pend ? 'Pendiente' : 'Sincronizado'
  const clase = !online ? 'off' : err ? 'err' : pend ? 'pen' : 'ok'
  return (
    <button className={`sync ${clase}`} onClick={() => enviarPendientes()} title="Sincronizar ahora">
      {texto}{pend + err > 0 && ` (${pend + err})`}
    </button>
  )
}

export default function App() {
  const { perfil, cargando, salir } = useSession()
  const [modulo, setModulo] = useState<'generadores' | 'combustible'>('generadores')
  useEffect(() => {
    if (!perfil) return
    if (navigator.onLine) descargarCatalogos().catch(() => {})
    iniciarSyncAutomatica()
  }, [perfil?.id])

  if (cargando) return <p className="vacio">Cargando…</p>
  if (!perfil || !perfil.activo) return <Login />
  return (
    <>
      <header>
        <img src={LOGO(96)} alt="" width={36} height={36} />
        <strong>Mantenimiento Avícola</strong>
        <span>{perfil.nombre} · {perfil.rol === 'supervisor' ? 'Supervisor' : 'Técnico'}</span>
        <EstadoSync />
        <button onClick={salir}>Salir</button>
      </header>
      <nav>
        <button className={modulo === 'generadores' ? 'activa' : ''} onClick={() => setModulo('generadores')}>Generadores</button>
        <button className={modulo === 'combustible' ? 'activa' : ''} onClick={() => setModulo('combustible')}>Combustible</button>
      </nav>
      <main>{modulo === 'generadores' ? <Checklist perfil={perfil} /> : <Combustible perfil={perfil} />}</main>
    </>
  )
}
