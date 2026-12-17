// Sesión y perfil del usuario. El perfil se guarda en localStorage para poder abrir la app sin internet.
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface Perfil { id: string; nombre: string; rol: 'supervisor' | 'tecnico'; activo: boolean }
const CLAVE = 'mtto.perfil'

export function useSession() {
  const [perfil, setPerfil] = useState<Perfil | null>(() => {
    const g = localStorage.getItem(CLAVE); return g ? JSON.parse(g) : null
  })
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { localStorage.removeItem(CLAVE); setPerfil(null); return setCargando(false) }
      const { data } = await supabase.from('perfiles').select('*').eq('id', session.user.id).single()
      if (data) { localStorage.setItem(CLAVE, JSON.stringify(data)); setPerfil(data) }
      setCargando(false)
    }
    // Sin conexión se conserva el perfil guardado; con conexión se valida contra Supabase.
    if (navigator.onLine) cargar(); else setCargando(false)
    const { data: sub } = supabase.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') cargar() })
    return () => sub.subscription.unsubscribe()
  }, [])

  const salir = async () => { await supabase.auth.signOut(); localStorage.removeItem(CLAVE); setPerfil(null) }
  return { perfil, cargando, salir }
}
