import { ArrowLeft, LockKeyhole, Package, Settings2, Tags } from "lucide-react";
import { Link } from "wouter";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";

export default function AdminPage() {
  const { user, loading } = useAuth();

  return <main className="admin-page">
    <div className="admin-topbar"><Link href="/" className="admin-back"><ArrowLeft size={16} /> Volver a la tienda</Link><span className="admin-mark">NBS<span>.</span> / ADMIN</span></div>
    <section className="admin-shell">
      <span className="eyebrow">Área privada</span>
      <h1>Panel<br /><em>administrativo.</em></h1>
      {loading ? <div className="admin-card"><p>Verificando acceso...</p></div> : user ? <div className="admin-card admin-welcome"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Hola, {user.name || "administrador"}</strong><p>El acceso está activo. Desde aquí podrás gestionar la tienda NBS.</p></div></div> : <div className="admin-card"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Acceso privado</strong><p>Inicia sesión para entrar al área administrativa de Mochilas NBS.</p><button className="button button-dark" onClick={() => startLogin()}>Iniciar sesión</button></div></div>}
      <div className="admin-modules"><div><Package size={18} /><span>Productos</span></div><div><Tags size={18} /><span>Categorías</span></div><div><Settings2 size={18} /><span>Configuración</span></div></div>
    </section>
  </main>;
}
