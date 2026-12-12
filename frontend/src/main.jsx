import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Leaf,
  Sprout,
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  ScanLine,
  MapPin,
  LogOut,
  Bell,
  BellOff,
  ChevronRight,
  Camera,
  CheckCircle2,
  Clock3,
  CircleAlert,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Phone,
  CalendarDays,
  Building2,
  UserRound,
  ShieldCheck,
  Sparkles,
  Menu,
  X,
  Search,
  IdCard,
  Lock,
  Mail,
  Save,
  UserCog,
  Inbox,
  CheckCheck,
  Send,
  Recycle,
  Eye,
  EyeOff,
  Info,
  Trash2,
} from "lucide-react";
import "./styles.css";

const API = "/api";

const NAV = {
  ciudadano: [
    { key: "inicio", label: "Inicio", icon: LayoutDashboard },
    { key: "nueva", label: "Registrar contaminación", icon: FilePlus2 },
    { key: "denuncias", label: "Mis denuncias", icon: ClipboardList },
    { key: "analizar", label: "Analizar residuo", icon: ScanLine },
    { key: "centros", label: "Centros ambientales", icon: MapPin },
  ],
  inspector: [
    { key: "inicio", label: "Inicio", icon: LayoutDashboard },
    { key: "gestion", label: "Gestionar reportes", icon: ClipboardList },
    { key: "perfil", label: "Mis datos", icon: UserCog },
    { key: "notificaciones", label: "Notificaciones", icon: Bell },
  ],
};

const STATUS = {
  recibido: { label: "Recibido", tone: "received" },
  "en proceso": { label: "En proceso", tone: "progress" },
  resuelto: { label: "Resuelto", tone: "resolved" },
};

function initials(user) {
  const name = (user.nombre || "").trim();
  const last = (user.apellido || "").trim();
  const value = `${name.charAt(0)}${last.charAt(0)}`.toUpperCase();
  return value || "EC";
}

function titleCase(text) {
  return (text || "")
    .trim()
    .replace(/(^|\s)(\p{L})/gu, (match, space, letter) => space + letter.toUpperCase());
}

function firstName(user) {
  return titleCase(user.nombre) || "vecino";
}

function fullName(user) {
  const name = titleCase(`${user.nombre || ""} ${user.apellido || ""}`);
  return name || user.correo;
}

/* ------------------------------------------------------------------ */
/*  Aplicación                                                         */
/* ------------------------------------------------------------------ */

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("inicio");
  const [reports, setReports] = useState([]);
  const [centers, setCenters] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notifSeen, setNotifSeen] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    loadReports();
    loadNotifications();
    fetch(`${API}/centers`)
      .then((r) => r.json())
      .then(setCenters);
  }, [user]);

  useEffect(() => {
    if (page === "notificaciones") setNotifSeen(notifications.length);
  }, [page, notifications.length]);

  function loadReports() {
    fetch(`${API}/reports?role=${user.rol}&ciudadano_id=${user.idUsuario || 0}`)
      .then((r) => r.json())
      .then(setReports);
  }

  function loadNotifications() {
    fetch(`${API}/notifications?role=${user.rol}&user_id=${user.idUsuario || 0}`)
      .then((r) => r.json())
      .then(setNotifications);
  }

  function flash(message) {
    setNotice(message);
    setTimeout(() => setNotice(""), 4500);
  }

  function go(next) {
    setPage(next);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function login(account) {
    setUser(account);
    setPage("inicio");
    setNotifSeen(0);
  }

  function logout() {
    setUser(null);
    setPage("inicio");
    setReports([]);
    setNotifications([]);
    setProfileOpen(false);
  }

  if (!user) return <AuthScreen onLogin={login} flash={flash} />;

  const role = user.rol;
  const navItems = NAV[role];
  const section =
    page === "notificaciones"
      ? "Notificaciones"
      : navItems.find((item) => item.key === page)?.label || "Inicio";
  const unseen = notifications.length > notifSeen;

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        role={role}
        page={page}
        items={navItems}
        go={go}
        open={mobileOpen}
        close={() => setMobileOpen(false)}
        openProfile={() => setProfileOpen(true)}
        logout={logout}
      />

      <main className="main">
        <Topbar
          section={section}
          role={role}
          user={user}
          unseen={unseen}
          onBell={() => go("notificaciones")}
          onAvatar={() => setProfileOpen(true)}
          onMenu={() => setMobileOpen(true)}
        />

        {notice && (
          <div className="toast" role="status">
            <CheckCircle2 size={18} />
            {notice}
          </div>
        )}

        <div className={page === "inicio" ? "page home-page" : "page"} key={page}>
          {role === "ciudadano" ? (
            <Citizen
              page={page}
              user={user}
              reports={reports}
              centers={centers}
              notifications={notifications}
              go={go}
              flash={flash}
              reload={() => {
                loadReports();
                loadNotifications();
              }}
            />
          ) : page === "gestion" ? (
            <ReportsManager
              reports={reports}
              flash={flash}
              reload={() => {
                loadReports();
                loadNotifications();
              }}
            />
          ) : page === "perfil" ? (
            <ProfilePage
              user={user}
              onSaved={(data) => {
                setUser(data);
                setPage("inicio");
              }}
              flash={flash}
            />
          ) : page === "notificaciones" ? (
            <NotificationsPage
              items={notifications}
              role={role}
              userId={user.idUsuario || 0}
              onBack={() => go("inicio")}
              go={go}
              reload={() => {
                loadReports();
                loadNotifications();
              }}
            />
          ) : (
            <InspectorHome user={user} reports={reports} notifications={notifications} go={go} />
          )}
        </div>
      </main>

      {profileOpen && (
        <ProfileModal
          user={user}
          onClose={() => setProfileOpen(false)}
          onSaved={(data) => {
            setUser(data);
          }}
          flash={flash}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Estructura                                                         */
/* ------------------------------------------------------------------ */

function Sidebar({ user, role, page, items, go, open, close, openProfile, logout }) {
  return (
    <>
      {open && <div className="sidebar-scrim" onClick={close} />}
      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <div className="brand-mark">
            <Leaf size={21} />
          </div>
          <div className="brand-text">
            <strong>ECOCICLO</strong>
            <span>Gestión ambiental</span>
          </div>
          <button className="close-mobile" onClick={close} aria-label="Cerrar menú">
            <X size={18} />
          </button>
        </div>

        <div className="role-badge">
          <span className="role-dot" />
          <div>
            <span>Sesión iniciada como</span>
            <b>{role === "ciudadano" ? "Ciudadano" : "Inspector"}</b>
          </div>
        </div>

        <nav className="nav">
          <span className="nav-label">Menú</span>
          {items.map((item) => (
            <button
              key={item.key}
              className={page === item.key ? "nav-item active" : "nav-item"}
              onClick={() => go(item.key)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {page === item.key && <ChevronRight size={15} className="nav-chevron" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="profile-mini" onClick={openProfile}>
            <div className="avatar">{initials(user)}</div>
            <div className="profile-mini-text">
              <b>{fullName(user)}</b>
              <span>{role === "ciudadano" ? "Ciudadano" : "Inspector"}</span>
            </div>
            <UserCog size={15} className="profile-mini-icon" />
          </button>
          <button className="logout" onClick={logout}>
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ section, role, user, unseen, onBell, onAvatar, onMenu }) {
  return (
    <header className="topbar">
      <button className="menu-mobile" onClick={onMenu} aria-label="Abrir menú">
        <Menu size={20} />
      </button>
      <div className="crumb">
        <span className="crumb-root">ECOCICLO</span>
        <span className="crumb-sep">/</span>
        <span className="crumb-current">{section}</span>
      </div>
      <div className="top-actions">
        <span className="role-pill">{role === "ciudadano" ? "Ciudadano" : "Inspector"}</span>
        <button className="icon-button bell" onClick={onBell} aria-label="Ver notificaciones">
          <Bell size={18} />
          {unseen && <i className="bell-dot" />}
        </button>
        <button className="top-avatar" onClick={onAvatar} aria-label="Mi perfil">
          {initials(user)}
        </button>
      </div>
    </header>
  );
}

function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-header">
      <div className="page-header-text">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          {eyebrow}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function Status({ value }) {
  const meta = STATUS[value] || STATUS.recibido;
  return (
    <span className={`status ${meta.tone}`}>
      <span className="status-dot" />
      {meta.label}
    </span>
  );
}

function Stat({ label, value, icon: Icon, tone = "green" }) {
  return (
    <div className={`stat ${tone}`}>
      <div className="stat-icon">
        <Icon size={19} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon = Inbox, title, text, children }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={30} />
      </div>
      <b>{title}</b>
      <span>{text}</span>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Acceso y registro                                                  */
/* ------------------------------------------------------------------ */

function AuthScreen({ onLogin, flash }) {
  const [mode, setMode] = useState("login");
  return (
    <div className="auth-shell">
      <section className="auth-visual">
        <div className="auth-visual-inner">
          <div className="auth-brand">
            <div className="brand-mark">
              <Leaf size={22} />
            </div>
            <div>
              <strong>ECOCICLO</strong>
              <span>Gestión ambiental</span>
            </div>
          </div>

          <div className="auth-visual-copy">
            <span className="eyebrow light">
              <span className="eyebrow-dot" />
              CIUDAD + AMBIENTE
            </span>
            <h2>
              Cuidá tu barrio,
              <br />
              un reporte a la vez.
            </h2>
            <p>
              Registrá situaciones ambientales, seguí su estado y encontrá el centro
              de reciclaje más cercano en un solo lugar.
            </p>
          </div>

          <div className="auth-features">
            <div className="auth-feature">
              <ClipboardList size={17} />
              <div>
                <b>Denuncias claras</b>
                <span>Con ubicación, foto y número de seguimiento.</span>
              </div>
            </div>
            <div className="auth-feature">
              <ShieldCheck size={17} />
              <div>
                <b>Seguimiento real</b>
                <span>Los inspectores gestionan cada caso.</span>
              </div>
            </div>
            <div className="auth-feature">
              <Recycle size={17} />
              <div>
                <b>Reciclaje cercano</b>
                <span>Centros, horarios y materiales que reciben.</span>
              </div>
            </div>
          </div>

          <div className="auth-art" aria-hidden="true">
            <span className="art-blob blob-1" />
            <span className="art-blob blob-2" />
            <span className="art-ring" />
            <Leaf className="art-leaf leaf-1" size={120} />
            <Sprout className="art-leaf leaf-2" size={74} />
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-mobile-brand">
          <div className="brand-mark">
            <Leaf size={19} />
          </div>
          <strong>ECOCICLO</strong>
        </div>
        {mode === "login" ? (
          <Login onLogin={onLogin} goRegister={() => setMode("register")} />
        ) : (
          <Register flash={flash} go={() => setMode("login")} />
        )}
      </section>
    </div>
  );
}

function Login({ onLogin, goRegister }) {
  const [form, setForm] = useState({ correo: "", password: "", documento: "" });
  const [inspector, setInspector] = useState(false);
  const [dniOpen, setDniOpen] = useState(false);
  const [dniSaved, setDniSaved] = useState(false);
  const [draft, setDraft] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  function toggleInspector(event) {
    const checked = event.target.checked;
    setError("");
    setInspector(checked);
    if (checked) {
      setDniOpen(true);
    } else {
      setForm((current) => ({ ...current, documento: "" }));
      setDniSaved(false);
      setDniOpen(false);
      setDraft("");
    }
  }

  function confirmDni() {
    const value = draft.trim();
    if (!value) return;
    setForm((current) => ({ ...current, documento: value }));
    setDniSaved(true);
    setDniOpen(false);
  }

  function editDni() {
    setDraft(form.documento);
    setDniSaved(false);
    setDniOpen(true);
  }

  function submit(event) {
    event.preventDefault();
    setError("");
    if (inspector && !form.documento.trim()) {
      setError("Ingresá tu DNI de inspector para continuar.");
      setDniOpen(true);
      return;
    }
    fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, es_inspector: inspector }),
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        return;
      }
      onLogin(data);
    });
  }

  return (
    <div className="auth-card">
      <div className="auth-card-head">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          ACCESO A ECOCICLO
        </div>
        <h1>Iniciar sesión</h1>
        <p className="auth-copy">Ingresá con tu cuenta para continuar.</p>
      </div>

      <form onSubmit={submit} className="auth-form">
        <label className="field">
          <span>Correo electrónico</span>
          <div className="input-icon">
            <Mail size={16} />
            <input
              type="email"
              value={form.correo}
              onChange={(e) => setForm({ ...form, correo: e.target.value })}
              placeholder="nombre@correo.com"
              required
            />
          </div>
        </label>

        <label className="field">
          <span>Contraseña</span>
          <div className="input-icon">
            <Lock size={16} />
            <input
              type={showPass ? "text" : "password"}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Tu contraseña"
              required
            />
            <button
              type="button"
              className="pass-toggle"
              onClick={() => setShowPass(!showPass)}
              aria-label={showPass ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>

        <label className={inspector ? "inspector-toggle checked" : "inspector-toggle"}>
          <input type="checkbox" checked={inspector} onChange={toggleInspector} />
          <span className="check-box">
            <CheckCheck size={13} />
          </span>
          <span className="inspector-toggle-text">
            <b>Soy inspector</b>
            <small>Acceso con DNI de acreditación</small>
          </span>
          <IdCard size={18} className="inspector-toggle-icon" />
        </label>

        {/* Ventanita que se abre debajo del tilde, sin tapar el botón */}
        <div className={inspector && (dniOpen || dniSaved) ? "dni-drawer open" : "dni-drawer"}>
          <div className="dni-drawer-inner">
            {inspector && dniOpen && (
              <div className="dni-window">
                <div className="dni-window-head">
                  <span className="dni-window-icon">
                    <IdCard size={16} />
                  </span>
                  <div>
                    <b>DNI de inspector</b>
                    <small>Validamos tu acreditación interna.</small>
                  </div>
                </div>
                <div className="dni-window-row">
                  <input
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        confirmDni();
                      }
                    }}
                    placeholder="Ej.: 30.123.456"
                    inputMode="numeric"
                  />
                  <button className="btn primary small" type="button" onClick={confirmDni}>
                    Listo
                    <CheckCircle2 size={15} />
                  </button>
                </div>
              </div>
            )}

            {inspector && dniSaved && !dniOpen && (
              <div className="dni-chip">
                <IdCard size={16} />
                <div>
                  <span>DNI cargado</span>
                  <b>{form.documento}</b>
                </div>
                <button type="button" onClick={editDni}>
                  Cambiar
                </button>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="error-box">
            <CircleAlert size={15} />
            {error}
          </div>
        )}

        <button className="btn primary full" type="submit">
          Ingresar
          <ArrowRight size={17} />
        </button>
      </form>

      <div className="auth-switch">
        ¿Todavía no tenés una cuenta?{" "}
        <button type="button" onClick={goRegister}>
          Registrate acá
        </button>
      </div>
    </div>
  );
}

function Register({ flash, go }) {
  const [form, setForm] = useState({ correo: "", password: "" });
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        return;
      }
      flash("Registro completado. Ya podés iniciar sesión.");
      go();
    });
  }

  return (
    <div className="auth-card">
      <div className="auth-card-head">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          REGISTRO
        </div>
        <h1>Crear una cuenta</h1>
        <p className="auth-copy">Solo necesitás un correo electrónico y una contraseña.</p>
      </div>

      <form onSubmit={submit} className="auth-form">
        <label className="field">
          <span>Correo electrónico</span>
          <div className="input-icon">
            <Mail size={16} />
            <input
              type="email"
              value={form.correo}
              onChange={(e) => setForm({ ...form, correo: e.target.value })}
              placeholder="nombre@correo.com"
              required
            />
          </div>
        </label>

        <label className="field">
          <span>Contraseña</span>
          <div className="input-icon">
            <Lock size={16} />
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Elegí una contraseña"
              required
            />
          </div>
        </label>

        {error && (
          <div className="error-box">
            <CircleAlert size={15} />
            {error}
          </div>
        )}

        <button className="btn primary full" type="submit">
          Registrarme
          <ArrowRight size={17} />
        </button>
      </form>

      <div className="auth-switch">
        ¿Ya tenés una cuenta?{" "}
        <button type="button" onClick={go}>
          Iniciá sesión
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Perfil                                                             */
/* ------------------------------------------------------------------ */

function ProfileFields({ form, setForm, role }) {
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  return (
    <div className="form-grid">
      <label className="field">
        <span>Nombre</span>
        <input value={form.nombre || ""} onChange={set("nombre")} placeholder="Nombre" />
      </label>
      <label className="field">
        <span>Apellido</span>
        <input value={form.apellido || ""} onChange={set("apellido")} placeholder="Apellido" />
      </label>
      <label className="field">
        <span>Correo electrónico</span>
        <input value={form.correo || ""} disabled />
      </label>
      <label className="field">
        <span>DNI / Documento</span>
        <input value={form.documento || ""} onChange={set("documento")} placeholder="Documento" />
      </label>
      <label className="field">
        <span>Teléfono</span>
        <input value={form.telefono || ""} onChange={set("telefono")} placeholder="Teléfono" />
      </label>
      <label className="field">
        <span>Dirección</span>
        <input
          value={form.direccion || ""}
          onChange={set("direccion")}
          placeholder="Calle y número"
        />
      </label>

      {role === "inspector" && (
        <>
          <label className="field">
            <span>Zona asignada</span>
            <input
              value={form.zonaAsignada || ""}
              onChange={set("zonaAsignada")}
              placeholder="Zona"
            />
          </label>
          <label className="field">
            <span>Organismo</span>
            <input
              value={form.organismo || ""}
              onChange={set("organismo")}
              placeholder="Organismo"
            />
          </label>
          <label className="field">
            <span>Matrícula</span>
            <input
              value={form.matricula || ""}
              onChange={set("matricula")}
              placeholder="Matrícula"
            />
          </label>
        </>
      )}
    </div>
  );
}

function useProfileSave(user, onSaved, flash, close) {
  const [form, setForm] = useState({ ...user });
  const [error, setError] = useState("");

  function save(event) {
    if (event) event.preventDefault();
    fetch(`${API}/profile`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        return;
      }
      setError("");
      onSaved(data);
      flash("Datos guardados correctamente.");
      close();
    });
  }

  return { form, setForm, error, save };
}

function ProfileModal({ user, onClose, onSaved, flash }) {
  const { form, setForm, error, save } = useProfileSave(user, onSaved, flash, onClose);
  const bodyRef = useRef(null);
  const [moreBelow, setMoreBelow] = useState(false);

  useEffect(() => {
    const element = bodyRef.current;
    if (!element) return;
    const update = () =>
      setMoreBelow(element.scrollHeight - element.scrollTop - element.clientHeight > 6);
    update();
    element.addEventListener("scroll", update);
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.classList.add("no-scroll");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("no-scroll");
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="profile-panel" onSubmit={save} onClick={(e) => e.stopPropagation()}>
        <div className="profile-panel-head">
          <div className="profile-panel-title">
            <div className="avatar large">{initials(user)}</div>
            <div>
              <div className="eyebrow">
                <span className="eyebrow-dot" />
                MI PERFIL
              </div>
              <h2>{user.rol === "inspector" ? "Datos del inspector" : "Mis datos"}</h2>
              <p>Completá tu información para que los reportes lleguen mejor.</p>
            </div>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className={moreBelow ? "profile-panel-body has-more" : "profile-panel-body"} ref={bodyRef}>
          <ProfileFields form={form} setForm={setForm} role={user.rol} />
          {error && (
            <div className="error-box">
              <CircleAlert size={15} />
              {error}
            </div>
          )}
        </div>

        <div className="profile-panel-foot">
          <span className="scroll-note">
            <Info size={14} /> Deslizá dentro del panel para ver todos los campos.
          </span>
          <div className="foot-actions">
            <button type="button" className="btn ghost" onClick={onClose}>
              Cancelar
            </button>
            <button className="btn primary" type="submit">
              <Save size={16} />
              Guardar datos
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function ProfilePage({ user, onSaved, flash }) {
  const { form, setForm, error, save } = useProfileSave(user, onSaved, flash, () => {});

  return (
    <>
      <PageHeader
        eyebrow="MI PERFIL"
        title="Mis datos"
        description="Actualizá tu información personal y profesional cuando lo necesites."
      />

      <div className="profile-page">
        <aside className="profile-card">
          <div className="avatar huge">{initials(user)}</div>
          <h3>{fullName(user)}</h3>
          <span className="profile-role">
            {user.rol === "inspector" ? "Inspector ambiental" : "Ciudadano"}
          </span>
          <p>{user.correo}</p>
          {user.rol === "inspector" && (
            <div className="profile-tags">
              {user.zonaAsignada && <em>{user.zonaAsignada}</em>}
              {user.organismo && <em>{user.organismo}</em>}
            </div>
          )}
        </aside>

        <form className="form-card" onSubmit={save}>
          <div className="form-intro">
            <div className="soft-icon">
              <UserCog size={20} />
            </div>
            <div>
              <b>Información personal</b>
              <p>Los datos se guardan en tu cuenta y se actualizan al instante.</p>
            </div>
          </div>

          <ProfileFields form={form} setForm={setForm} role={user.rol} />

          {error && (
            <div className="error-box">
              <CircleAlert size={15} />
              {error}
            </div>
          )}

          <div className="form-actions">
            <button className="btn primary" type="submit">
              <Save size={16} />
              Guardar datos
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Ciudadano                                                          */
/* ------------------------------------------------------------------ */

function Citizen({ page, user, reports, centers, notifications, go, flash, reload }) {
  if (page === "nueva") return <ReportForm flash={flash} reload={reload} go={go} user={user} />;
  if (page === "denuncias") return <CitizenReports reports={reports} go={go} flash={flash} user={user} reload={reload} />;
  if (page === "analizar") return <Analyzer flash={flash} user={user} />;
  if (page === "centros") return <Centers centers={centers} />;
  if (page === "notificaciones")
    return (
      <NotificationsPage
        items={notifications}
        role="ciudadano"
        userId={user.idUsuario || 0}
        onBack={() => go("inicio")}
        go={go}
        reload={reload}
      />
    );

  return (
    <>
      <PageHeader
        eyebrow="ESPACIO CIUDADANO"
        title={`Hola, ${firstName(user)}`}
        description="Tu participación ayuda a cuidar los lugares que compartimos."
      />

      <section className="hero citizen-hero">
        <div className="hero-copy">
          <span className="eyebrow light">
            <span className="eyebrow-dot" />
            BIENVENIDO A ECOCICLO
          </span>
          <h2>Pequeñas acciones, grandes cambios.</h2>
          <p>
            Registrá una situación ambiental, seguí su estado o encontrá el punto de
            reciclaje más cercano. Todo en un mismo lugar.
          </p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-circle" />
          <Leaf className="hero-leaf" size={150} />
          <Recycle className="hero-recycle" size={44} />
        </div>
      </section>

      <div className="stats-row">
        <Stat label="Denuncias realizadas" value={reports.length} icon={ClipboardList} />
        <Stat
          label="En proceso"
          value={reports.filter((r) => r.estado === "en proceso").length}
          icon={Clock3}
          tone="gold"
        />
        <Stat
          label="Puntos de reciclaje"
          value={centers.length}
          icon={Recycle}
          tone="clay"
        />
      </div>

    </>
  );
}

function ReportCard({ report, onClick }) {
  return (
    <button className="report-card" onClick={onClick}>
      <div className="report-card-top">
        <span className="tracking">{report.numeroSeguimiento}</span>
        <Status value={report.estado} />
      </div>
      <h3>{report.descripcion}</h3>
      <div className="report-meta">
        <span>
          <MapPin size={14} />
          {report.ubicacion}
        </span>
        <span>
          <CalendarDays size={14} />
          {report.fechaCreacion}
        </span>
      </div>
      <div className="report-card-bottom">
        <span>{report.tipoProblema}</span>
        <span className="go-link">
          Seguir seguimiento
          <ChevronRight size={16} />
        </span>
      </div>
    </button>
  );
}

function CitizenReports({ reports, go, flash, user, reload }) {
  const [selectedId, setSelectedId] = useState(null);
  const [consulting, setConsulting] = useState(false);
  const [consultMessage, setConsultMessage] = useState("");

  function consult(event) {
    event.preventDefault();
    fetch(`${API}/consultations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ciudadanoId: user.idUsuario, reportId: selectedId, message: consultMessage }),
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        flash(data.error || "No se pudo enviar la consulta.");
        return;
      }
      setConsultMessage("");
      setConsulting(false);
      flash("Tu consulta fue enviada al inspector.");
      reload();
    });
  }

  return (
    <>
      <PageHeader
        eyebrow="SEGUIMIENTO"
        title="Mis denuncias"
        description="Visualizá tus reportes y conocé cómo avanzan."
        action={
          <div className="page-actions">
            <button className="btn secondary" onClick={() => setConsulting(!consulting)}>
              <Search size={17} />
              Consultar reporte
            </button>
            <button className="btn primary" onClick={() => go("nueva")}>
              <FilePlus2 size={17} />
              Nueva denuncia
            </button>
          </div>
        }
      />

      {consulting && (
        <form className="tracking-consult" onSubmit={consult}>
          <div>
            <b>Consultar reporte</b>
            <span>Escribile una consulta al inspector. Si seleccionás un reporte, recibirá también su número de seguimiento.</span>
          </div>
          <div className="tracking-consult-form">
            <input
              value={consultMessage}
              onChange={(event) => setConsultMessage(event.target.value)}
              placeholder="Escribí tu consulta..."
              required
            />
            <button className="btn primary small" type="submit">Enviar consulta</button>
          </div>
        </form>
      )}

      <div className="notice-box">
        <span className="notice-icon">
          <Bell size={18} />
        </span>
        <div>
          <b>Seguimiento actualizado</b>
          <span>Recibís una notificación cuando una denuncia es resuelta.</span>
        </div>
      </div>

      <div className="report-list large">
        {reports.map((report) => (
          <div key={report.idDenuncia} className={selectedId === report.idDenuncia ? "report-detail selected" : "report-detail"}>
            <ReportCard report={report} onClick={() => setSelectedId(report.idDenuncia)} />
            {selectedId === report.idDenuncia && <div className="timeline">
              <b>Seguimiento del reporte</b>
              {report.seguimiento.map((step, index) => (
                <div className="timeline-item" key={index}>
                  <span className="timeline-dot" />
                  <div>
                    <strong>{step.fecha}</strong>
                    <p>{step.texto}</p>
                  </div>
                </div>
              ))}
            </div>}
            {selectedId === report.idDenuncia && report.estado === "resuelto" && (
              <div className="resolved-note">
                <CheckCircle2 size={17} />
                <span>
                  Esta denuncia fue resuelta. Gracias por contribuir al cuidado ambiental.
                </span>
              </div>
            )}
          </div>
        ))}

        {!reports.length && (
          <EmptyState
            icon={ClipboardList}
            title="No tenés denuncias todavía"
            text="Cuando registres una situación ambiental vas a poder seguir su estado desde acá."
          >
            <button className="btn primary small" onClick={() => go("nueva")}>
              Crear denuncia
              <ArrowRight size={15} />
            </button>
          </EmptyState>
        )}
      </div>
    </>
  );
}

function ReportForm({ flash, reload, go, user }) {
  const [form, setForm] = useState({ descripcion: "", ubicacion: "", fotografia: "" });
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    fetch(`${API}/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, ciudadanoId: user.idUsuario }),
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        return;
      }
      setError("");
      flash(`Denuncia enviada. Número de seguimiento: ${data.numeroSeguimiento}`);
      reload();
      go("denuncias");
    });
  }

  return (
    <>
      <PageHeader
        eyebrow="NUEVA DENUNCIA"
        title="Registrar contaminación"
        description="Contanos qué sucede para que los organismos responsables puedan actuar."
      />

      <form className="form-card" onSubmit={submit}>
        <div className="form-intro">
          <div className="soft-icon">
            <CircleAlert size={20} />
          </div>
          <div>
            <b>Completá la información del lugar</b>
            <p>Los campos son obligatorios para poder derivar el reporte.</p>
          </div>
        </div>

        <label className="field">
          <span>Descripción de la situación</span>
          <textarea
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            placeholder="Describí brevemente qué está sucediendo..."
            rows="4"
            required
          />
        </label>

        <div className="two-col">
          <label className="field">
            <span>Ubicación</span>
            <div className="input-icon">
              <MapPin size={16} />
              <input
                value={form.ubicacion}
                onChange={(e) => setForm({ ...form, ubicacion: e.target.value })}
                placeholder="Calle, número o referencia"
                required
              />
            </div>
          </label>

          <label className="field">
            <span>Fotografía</span>
            <div className="upload-box">
              <span className="upload-icon">
                <Camera size={19} />
              </span>
              <span className="upload-text">{form.fotografia ? "Fotografía adjunta" : "Adjuntá una fotografía"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => setForm({ ...form, fotografia: reader.result });
                  reader.readAsDataURL(file);
                }}
                required
              />
            </div>
          </label>
        </div>

        {error && (
          <div className="error-box">
            <CircleAlert size={15} />
            {error}
          </div>
        )}

        <div className="form-actions">
          <button type="button" className="btn ghost" onClick={() => go("inicio")}>
            Cancelar
          </button>
          <button className="btn primary" type="submit">
            Enviar denuncia
            <Send size={16} />
          </button>
        </div>
      </form>
    </>
  );
}

function Analyzer({ flash, user }) {
  const [photo, setPhoto] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef(null);
  const chatKey = `ecociclo-chat-${user?.idUsuario || "visitante"}`;
  const [chat, setChat] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(chatKey) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(chatKey, JSON.stringify(chat));
  }, [chat, chatKey]);

  useEffect(() => {
    const box = chatEndRef.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [chat, sending]);

  function clearChat() {
    setChat([]);
    localStorage.removeItem(chatKey);
  }

  function analyze() {
    fetch(`${API}/ai/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fotografia: photo }),
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        flash(data.error);
        return;
      }
      setResult(data);
    });
  }

  function ask(event) {
    event.preventDefault();
    const question = message.trim();
    if (!question || sending) return;
    const history = chat.slice(-12).map(({ from, text }) => ({ from, text }));
    setChat((items) => [...items, { from: "user", text: question }]);
    setMessage("");
    setSending(true);
    fetch(`${API}/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: question,
        history,
        rol: user?.rol,
        ciudadanoId: user?.idUsuario,
      }),
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Error del servidor");
        return data;
      })
      .then((data) =>
        setChat((items) => [
          ...items,
          { from: "assistant", text: data.answer, note: data.source === "local" ? data.note : "" },
        ]),
      )
      .catch(() =>
        setChat((items) => [
          ...items,
          {
            from: "assistant",
            text: "No pude comunicarme con el servidor. Verificá que ECOCICLO siga abierto e intentá de nuevo.",
          },
        ]),
      )
      .finally(() => setSending(false));
  }

  return (
    <>
      <PageHeader
        eyebrow="ASISTENTE IA"
        title="Analizar residuo"
        description="Tomá una foto para identificar un material y conversá con el asistente sobre su disposición."
      />

      <div className="ai-layout">
        <div className="ai-upload">
          <div className="ai-orb">
            <ScanLine size={32} />
          </div>
          <h2>¿Qué residuo querés identificar?</h2>
          <p>
            La imagen se analiza para sugerirte cómo separarlo, reciclarlo o desecharlo
            correctamente.
          </p>
          <div className="upload-box big">
            <Camera size={22} />
            <span className="upload-text">{photo || "Tomá o adjuntá una foto"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files[0]?.name || "")}
            />
          </div>
          <button className="btn primary full" onClick={analyze}>
            <Sparkles size={17} />
            Analizar imagen
          </button>
        </div>

        {result ? (
          <div className="ai-result">
            <div className="result-heading">
              <div>
                <span className="eyebrow">
                  <span className="eyebrow-dot" />
                  IDENTIFICACIÓN PROBABLE
                </span>
                <h2>{result.material}</h2>
              </div>
              <span className="confidence">{result.confidence}</span>
            </div>
            <div className="result-block">
              <b>Recomendaciones</b>
              {result.recomendaciones.map((item) => (
                <p key={item}>
                  <CheckCircle2 size={16} />
                  {item}
                </p>
              ))}
            </div>
            <div className="result-block tips">
              <b>Consejos para cuidar el ambiente</b>
              {result.consejos.map((item) => (
                <p key={item}>
                  <Leaf size={16} />
                  {item}
                </p>
              ))}
            </div>
          </div>
        ) : (
          <div className="ai-empty">
            <div className="empty-icon">
              <Leaf size={28} />
            </div>
            <b>Tu resultado va a aparecer acá</b>
            <span>Subí una foto para comenzar el análisis.</span>
          </div>
        )}
      </div>

      <div className="chat-card">
        <div className="chat-heading">
          <div className="soft-icon">
            <Sparkles size={18} />
          </div>
          <div>
            <b>Consultar consejos</b>
            <span>Preguntale al asistente sobre la app, residuos y reciclaje, o sobre cualquier otro tema.</span>
          </div>
          {chat.length > 0 && (
            <button type="button" className="chat-clear" onClick={clearChat}>
              Borrar chat
            </button>
          )}
        </div>

        <div className="chat-messages">
          <span ref={chatEndRef} hidden />
          {chat.length === 0 && (
            <div className="chat-placeholder">Por ejemplo: “¿Cómo separo el plástico?”, “¿Cómo hago una denuncia?” o cualquier otra pregunta.</div>
          )}
          {chat.map((item, index) => (
            <div className="chat-message-row" key={index}>
              <div className={item.from === "user" ? "chat-bubble user" : "chat-bubble"}>
                {item.text}
                {item.note && <small className="chat-note">{item.note}</small>}
              </div>
              <button
                type="button"
                className="message-delete"
                onClick={() => setChat((items) => items.filter((_, messageIndex) => messageIndex !== index))}
                aria-label="Borrar mensaje"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
          {sending && <div className="chat-bubble chat-typing">Escribiendo…</div>}
        </div>

        <form className="chat-form" onSubmit={ask}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Escribí tu consulta..."
            maxLength={2000}
          />
          <button className="btn primary" type="submit" aria-label="Enviar consulta" disabled={sending}>
            <Send size={16} />
          </button>
        </form>
      </div>
    </>
  );
}

function Centers({ centers }) {
  return (
    <>
      <PageHeader
        eyebrow="DIRECTORIO"
        title="Centros ambientales"
        description="Encontrá dónde llevar tus materiales recuperables."
      />

      <div className="center-list">
        {centers.map((center) => (
          <div className="center-card" key={center.idCentro}>
            <div className="center-top">
              <div className="center-icon">
                <Building2 size={22} />
              </div>
              <div>
                <h3>{center.nombre}</h3>
                <span className="location">
                  <MapPin size={14} />
                  {center.ubicacion}
                </span>
              </div>
            </div>

            <div className="center-info">
              <div>
                <span>
                  <CalendarDays size={15} />
                  Días y horarios
                </span>
                <b>{center.diasHorariosAtencion}</b>
              </div>
              <div>
                <span>
                  <Phone size={15} />
                  Teléfono
                </span>
                <b>{center.telefono}</b>
              </div>
            </div>

            <div className="materials">
              <span>Materiales que recibe</span>
              <div>
                {center.materialesRecibidos.map((material) => (
                  <em key={material}>{material}</em>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Inspector                                                          */
/* ------------------------------------------------------------------ */

function InspectorHome({ user, reports, notifications, go }) {
  const pending = reports.filter((r) => r.estado !== "resuelto").length;
  const resolved = reports.filter((r) => r.estado === "resuelto").length;

  return (
    <>
      <PageHeader
        eyebrow="PANEL DE INSPECCIÓN"
        title={`Hola, ${firstName(user)}`}
        description="Este es tu espacio de trabajo para gestionar los reportes ambientales."
      />

      <section className="hero inspector-hero">
        <div className="hero-copy">
          <span className="eyebrow light">
            <span className="eyebrow-dot" />
            ESPACIO DE INSPECCIÓN
          </span>
          <h2>Tu trabajo ayuda a que cada reporte avance.</h2>
          <p>
            Revisá las denuncias, clasificalas y actualizá su estado para que los vecinos
            sepan qué está pasando con su barrio.
          </p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-circle" />
          <ShieldCheck className="hero-leaf" size={140} />
        </div>
      </section>

      <div className="stats-row">
        <Stat label="Denuncias recibidas" value={reports.length} icon={Inbox} />
        <Stat label="Pendientes de atención" value={pending} icon={Clock3} tone="gold" />
        <Stat label="Resueltas" value={resolved} icon={CheckCircle2} tone="clay" />
      </div>

    </>
  );
}

function ReportsManager({ reports, flash, reload }) {
  const [status, setStatus] = useState("todos");
  const [query, setQuery] = useState("");

  const filters = [
    { key: "todos", label: "Todas", count: reports.length },
    {
      key: "recibido",
      label: "Recibidas",
      count: reports.filter((r) => r.estado === "recibido").length,
    },
    {
      key: "en proceso",
      label: "En proceso",
      count: reports.filter((r) => r.estado === "en proceso").length,
    },
    {
      key: "resuelto",
      label: "Resueltas",
      count: reports.filter((r) => r.estado === "resuelto").length,
    },
  ];

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return reports.filter((report) => {
      const matchStatus = status === "todos" || report.estado === status;
      const matchQuery =
        !term ||
        [report.numeroSeguimiento, report.descripcion, report.ubicacion, report.ciudadano]
          .join(" ")
          .toLowerCase()
          .includes(term);
      return matchStatus && matchQuery;
    });
  }, [reports, status, query]);

  return (
    <>
      <PageHeader
        eyebrow="GESTIÓN"
        title="Gestionar reportes"
        description="Revisá la información de cada denuncia, clasificala y actualizá su estado."
      />

      <div className="manager-toolbar">
        <div className="search-field">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por número, lugar o ciudadano"
          />
          {query && (
            <button
              type="button"
              className="clear-search"
              onClick={() => setQuery("")}
              aria-label="Limpiar búsqueda"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="filter-chips">
          {filters.map((filter) => (
            <button
              key={filter.key}
              className={status === filter.key ? "chip active" : "chip"}
              onClick={() => setStatus(filter.key)}
            >
              {filter.label}
              <em>{filter.count}</em>
            </button>
          ))}
        </div>
      </div>

      <div className="inspector-list">
        {filtered.map((report) => (
          <InspectorCard key={report.idDenuncia} report={report} flash={flash} reload={reload} />
        ))}

        {!filtered.length && (
          <EmptyState
            icon={ClipboardList}
            title={reports.length ? "No hay denuncias con ese filtro" : "No tenés denuncias"}
            text={
              reports.length
                ? "Probá con otro estado o limpiá la búsqueda."
                : "Cuando un ciudadano envíe una denuncia, va a aparecer en esta sección."
            }
          >
            {reports.length > 0 && (
              <button
                className="btn ghost small"
                onClick={() => {
                  setStatus("todos");
                  setQuery("");
                }}
              >
                Ver todos los reportes
              </button>
            )}
          </EmptyState>
        )}
      </div>
    </>
  );
}

function InspectorCard({ report, flash, reload }) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({
    tipoProblema: report.tipoProblema,
    areaDerivada: report.areaDerivada,
    medidas: report.medidas,
    estado: report.estado,
  });

  function save() {
    fetch(`${API}/reports/${report.idDenuncia}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) {
        flash(result.error);
        return;
      }
      flash("Reporte actualizado correctamente.");
      setOpen(false);
      reload();
    });
  }

  return (
    <div className={open ? "inspector-card open" : "inspector-card"}>
      <button className="inspector-summary-row" onClick={() => setOpen(!open)}>
        <span className={`row-icon ${STATUS[report.estado]?.tone || "received"}`}>
          {report.estado === "resuelto" ? (
            <CheckCircle2 size={18} />
          ) : report.estado === "en proceso" ? (
            <Clock3 size={18} />
          ) : (
            <CircleAlert size={18} />
          )}
        </span>
        <div className="inspector-summary-text">
          <span className="tracking">{report.numeroSeguimiento}</span>
          <h3>{report.descripcion}</h3>
          <span className="reporter">
            <UserRound size={14} />
            {report.ciudadano} · {report.ubicacion}
          </span>
        </div>
        <div className="row-right">
          <Status value={report.estado} />
          <ChevronRight className={open ? "rotate" : ""} size={18} />
        </div>
      </button>

      {open && (
        <div className="inspector-editor">
          <div className="review-grid">
            <div>
              <span className="field-title">Información del reporte</span>
              <p>{report.descripcion}</p>
              <p>
                <MapPin size={14} />
                {report.ubicacion}
              </p>
              <p>
                <Camera size={14} />
                Fotografía: {report.fotografia?.startsWith("data:image/") ? "Imagen adjunta" : report.fotografia}
              </p>
              {report.fotografia?.startsWith("data:image/") && (
                <img className="report-photo-preview" src={report.fotografia} alt="Fotografía de la denuncia" />
              )}
            </div>
            <div>
              <span className="field-title">Datos del ciudadano</span>
              <p>
                <UserRound size={14} />
                {report.ciudadano}
              </p>
              {(report.ciudadanoNombre || report.ciudadanoApellido) && (
                <p>
                  <IdCard size={14} />
                  {`${report.ciudadanoNombre || ""} ${report.ciudadanoApellido || ""}`.trim()}
                </p>
              )}
              <p>
                <Mail size={14} />
                {report.ciudadanoCorreo || report.ciudadano}
              </p>
              {report.ciudadanoTelefono && (
                <p>
                  <Phone size={14} />
                  {report.ciudadanoTelefono}
                </p>
              )}
              {report.ciudadanoDireccion && (
                <p>
                  <MapPin size={14} />
                  {report.ciudadanoDireccion}
                </p>
              )}
              <p>
                <CalendarDays size={14} />
                {report.fechaCreacion}
              </p>
            </div>
          </div>

          <div className="two-col">
            <label className="field">
              <span>Clasificar reporte</span>
              <select
                value={data.tipoProblema}
                onChange={(e) => setData({ ...data, tipoProblema: e.target.value })}
              >
                <option>Sin clasificar</option>
                <option>Acumulación de residuos</option>
                <option>Residuos voluminosos</option>
                <option>Contaminación de agua</option>
                <option>Basural clandestino</option>
              </select>
            </label>

            <label className="field">
              <span>Derivar a organismo o área</span>
              <input
                value={data.areaDerivada}
                onChange={(e) => setData({ ...data, areaDerivada: e.target.value })}
              />
            </label>
          </div>

          <label className="field">
            <span>Medidas tomadas</span>
            <textarea
              rows="3"
              value={data.medidas}
              onChange={(e) => setData({ ...data, medidas: e.target.value })}
            />
          </label>

          <div className="editor-footer">
            <label className="field status-select">
              <span>Actualizar estado</span>
              <select
                value={data.estado}
                onChange={(e) => setData({ ...data, estado: e.target.value })}
              >
                <option value="recibido">Recibido</option>
                <option value="en proceso">En proceso</option>
                <option value="resuelto">Resuelto</option>
              </select>
            </label>
            <button className="btn primary" onClick={save}>
              <Save size={16} />
              Guardar gestión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Notificaciones                                                     */
/* ------------------------------------------------------------------ */

function NotificationsPage({ items, role, userId, onBack, go, reload }) {
  const [openConsultation, setOpenConsultation] = useState(null);
  const [reply, setReply] = useState("");

  function sendReply(item, event) {
    event.preventDefault();
    fetch(`${API}/consultations/${item.consultationId}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: reply }),
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) return;
      setReply("");
      setOpenConsultation(null);
      reload?.();
    });
  }

  function deleteConversation(item, event) {
    event.stopPropagation();
    fetch(`${API}/consultations/${item.consultationId}`, { method: "DELETE" }).then(() => {
      setOpenConsultation(null);
      reload?.();
    });
  }

  function deleteMessage(item, message, event) {
    event.stopPropagation();
    fetch(`${API}/consultations/${item.consultationId}/messages/${message.messageIndex}`, { method: "DELETE" }).then(() => reload?.());
  }

  function deleteNotification(item, event) {
    event.stopPropagation();
    const url = item.consultationId
      ? `${API}/consultations/${item.consultationId}`
      : `${API}/notifications/${encodeURIComponent(item.id)}?role=${role}&user_id=${userId}`;
    fetch(url, { method: "DELETE" }).then(() => {
      if (openConsultation === item.id) setOpenConsultation(null);
      reload?.();
    });
  }

  return (
    <>
      <div className="page-head-row">
        <button className="back-button" onClick={onBack}>
          <ArrowLeft size={18} />
          Volver al inicio
        </button>
      </div>

      <PageHeader
        eyebrow="CENTRO DE AVISOS"
        title="Notificaciones"
        description={
          role === "inspector"
            ? "Avisos sobre las denuncias que esperan tu gestión."
            : "Novedades sobre el estado de tus denuncias ambientales."
        }
        action={
          items.length ? (
            <span className="notif-count">
              <Bell size={16} />
              {items.length} {items.length === 1 ? "aviso" : "avisos"}
            </span>
          ) : null
        }
      />

      {items.length ? (
        <div className="notif-list">
          {items.map((item) => (
            <div
              className={openConsultation === item.id ? `notif-card ${item.kind || ""} open` : `notif-card ${item.kind || ""}`}
              key={item.id}
              onClick={() => item.consultationId && setOpenConsultation(openConsultation === item.id ? null : item.id)}
            >
              <span className="notif-icon">
                {item.kind === "resuelto" ? (
                  <CheckCircle2 size={20} />
                ) : item.kind === "proceso" ? (
                  <Clock3 size={20} />
                ) : (
                  <Bell size={20} />
                )}
              </span>
              <div className="notif-body">
                <b>{item.title}</b>
                <p>{item.text}</p>
                <span className="notif-date">
                  <CalendarDays size={13} />
                  {item.date}
                </span>
              </div>
              {openConsultation === item.id && item.conversation && (
                <div className="conversation-thread">
                  {item.conversation.map((message, index) => (
                    <div className={message.from === "inspector" ? "conversation-message inspector" : "conversation-message citizen"} key={`${item.id}-${index}`}>
                      <div className="conversation-message-head">
                        <b>{message.from === "inspector" ? "Inspector" : "Ciudadano"}</b>
                        <button type="button" className="message-delete" onClick={(event) => deleteMessage(item, message, event)} aria-label="Borrar mensaje">
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <p>{message.text}</p>
                      <small>{message.date}</small>
                    </div>
                  ))}
                </div>
              )}
              {role === "inspector" && item.consultationId ? (
                <>
                  <button className="notif-action" type="button">
                    {openConsultation === item.id ? "Cerrar" : "Leer y responder"}
                    <ChevronRight size={16} />
                  </button>
                </>
              ) : role === "inspector" && (
                <button className="notif-action" onClick={() => go("gestion")}>
                  Gestionar
                  <ChevronRight size={16} />
                </button>
              )}
              <button className="notif-delete" type="button" onClick={(event) => deleteNotification(item, event)} aria-label={item.consultationId ? "Borrar conversación" : "Borrar notificación"} title={item.consultationId ? "Borrar conversación completa" : "Borrar notificación"}>
                <Trash2 size={15} />
              </button>
              {openConsultation === item.id && item.consultationId && (
                <form className="consultation-reply" onSubmit={(event) => sendReply(item, event)} onClick={(event) => event.stopPropagation()}>
                  {role === "inspector" && (
                    <>
                      <b>Responder al ciudadano</b>
                      <textarea
                        value={reply}
                        onChange={(event) => setReply(event.target.value)}
                        placeholder="Escribí una respuesta..."
                        rows="3"
                        required
                      />
                      <button className="btn primary small" type="submit">Enviar respuesta</button>
                    </>
                  )}
                </form>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="notif-empty">
          <div className="notif-empty-icon">
            <BellOff size={36} />
          </div>
          <h2>No tenés notificaciones</h2>
          <p>
            {role === "inspector"
              ? "Cuando un ciudadano envíe una denuncia, te va a llegar un aviso acá."
              : "Cuando una de tus denuncias cambie de estado o sea resuelta, vas a verlo acá."}
          </p>
          <button className="btn primary small" onClick={onBack}>
            <ArrowLeft size={16} />
            Volver al inicio
          </button>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
