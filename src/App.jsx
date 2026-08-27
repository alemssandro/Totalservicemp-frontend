import React, { useState, useEffect } from "react";
import {
  LayoutDashboard, Users, UserPlus, Calculator, FileBarChart,
  LogOut, Search, Pencil, Trash2, X, Check, ShieldCheck,
  ChevronRight, AlertTriangle, Lock, Loader2, RotateCcw, CalendarX,
  Briefcase, Plus, FileDown, Sparkles
} from "lucide-react";
import {
  login, getTrabajadores, crearTrabajador, editarTrabajador, eliminarTrabajador,
  getReporte, getHistorial, getPuestos, crearPuesto, editarPuesto,
} from "./api";
import { exportarPlanillaExcel } from "./exportExcel";

/* ---------------------------------------------------------
   TOKENS
   Paleta industrial (amarillo/negro de la empresa) inspirada
   en señalética de obra: alto contraste, franjas de alerta
   usadas como firma visual, no como decoración.
--------------------------------------------------------- */
const YELLOW = "#F5B700";
const YELLOW_DARK = "#C99200";
const INK = "#171512";
const INK_SOFT = "#2B2722";
const PAPER = "#FAF8F4";
const LINE = "#E7E2D8";
const GRAY = "#7A7466";
const GREEN = "#2F6B3A";
const RED = "#B3401F";

// Nota: los puestos y sus tarifas ya NO están fijos en el código — se cargan
// desde el backend (tabla "puestos") y el usuario puede crear puestos nuevos
// o editar la tarifa de los existentes desde la pantalla "Puestos".
// Estas funciones se usan solo para mostrar una vista previa del pago
// mientras se llena un formulario (antes de guardar). El monto real y
// autoritativo siempre viene calculado desde el backend (campo "pago").
const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function tarifaDe(puestos, nombrePuesto) {
  const p = puestos.find((p) => p.nombre === nombrePuesto);
  return p ? p.tarifa_semanal : 0;
}

// Si el trabajador tiene un monto especial (montoManual) ese manda siempre,
// sin importar los días marcados — igual que hace el backend.
function calcPago(trabajador, puestos) {
  if (trabajador.montoManual !== undefined && trabajador.montoManual !== null && trabajador.montoManual !== "") {
    return +Number(trabajador.montoManual).toFixed(2);
  }
  const semanal = tarifaDe(puestos, trabajador.puesto);
  const diario = semanal / 6;
  const diasTrabajados = trabajador.dias.filter(Boolean).length;
  return +(diario * diasTrabajados).toFixed(2);
}

function soles(n) {
  return "S/ " + n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ---------------------------------------------------------
   FRANJA DE ALERTA — elemento firma
--------------------------------------------------------- */
function HazardStrip({ className = "" }) {
  return (
    <div
      className={`h-2 w-full ${className}`}
      style={{
        backgroundImage: `repeating-linear-gradient(135deg, ${INK} 0 14px, ${YELLOW} 14px 28px)`,
      }}
    />
  );
}

/* ---------------------------------------------------------
   LOGIN
--------------------------------------------------------- */
function Login({ onEnter }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, usuario } = await login(user, pass);
      onEnter(token, usuario);
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center" style={{ background: INK }}>
      <div className="w-full max-w-sm">
        <div className="rounded-md overflow-hidden shadow-2xl" style={{ background: PAPER }}>
          <HazardStrip />
          <div className="px-8 pt-8 pb-9">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-sm flex items-center justify-center font-black text-lg" style={{ background: YELLOW, color: INK }}>
                TS
              </div>
              <div>
                <p className="text-[11px] tracking-[0.18em] font-semibold" style={{ color: GRAY }}>TOTAL SERVICE M&P</p>
                <p className="text-sm font-bold" style={{ color: INK }}>Panel de Planilla</p>
              </div>
            </div>

            <h1 className="mt-7 text-2xl font-black leading-tight" style={{ color: INK, fontFamily: "'Archivo Black', sans-serif" }}>
              Ingreso de<br />administrador
            </h1>
            <p className="mt-2 text-sm" style={{ color: GRAY }}>Conectado a la API real — usa tu usuario y contraseña del backend.</p>

            <form className="mt-7 space-y-4" onSubmit={submit}>
              <div>
                <label className="text-xs font-bold uppercase tracking-wide" style={{ color: INK_SOFT }}>Usuario</label>
                <input
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                  placeholder="admin"
                  className="mt-1.5 w-full border-2 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2"
                  style={{ borderColor: LINE, background: "#fff" }}
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wide" style={{ color: INK_SOFT }}>Contraseña</label>
                <div className="mt-1.5 relative">
                  <input
                    type="password"
                    value={pass}
                    onChange={(e) => setPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full border-2 rounded-sm px-3 py-2.5 text-sm outline-none pr-9"
                    style={{ borderColor: LINE, background: "#fff" }}
                  />
                  <Lock size={15} className="absolute right-3 top-3" style={{ color: GRAY }} />
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold flex items-center gap-1.5" style={{ color: RED }}>
                  <AlertTriangle size={14} /> {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 rounded-sm font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-transform active:scale-[0.98] disabled:opacity-60"
                style={{ background: YELLOW, color: INK }}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <>Ingresar al panel <ChevronRight size={16} /></>}
              </button>
            </form>
          </div>
          <HazardStrip />
        </div>
        <p className="text-center text-xs mt-5" style={{ color: "#9c968a" }}>
          Conectado a: {import.meta.env.VITE_API_URL || "http://localhost:3001"}
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   SHELL / NAV
--------------------------------------------------------- */
function Shell({ view, setView, onLogout, usuario, children }) {
  const items = [
    { id: "dashboard", label: "Resumen", icon: LayoutDashboard },
    { id: "registro", label: "Registrar trabajador", icon: UserPlus },
    { id: "listado", label: "Trabajadores", icon: Users },
    { id: "puestos", label: "Puestos de trabajo", icon: Briefcase },
    { id: "planilla", label: "Cálculo de planilla", icon: Calculator },
    { id: "reporte", label: "Reporte semanal", icon: FileBarChart },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row" style={{ background: PAPER }}>
      {/* Sidebar — visible desde md hacia arriba */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col" style={{ background: INK }}>
        <div className="px-5 pt-6 pb-5 flex items-center gap-2.5" style={{ borderBottom: `1px solid #322d26` }}>
          <div className="w-8 h-8 rounded-sm flex items-center justify-center font-black text-sm shrink-0" style={{ background: YELLOW, color: INK }}>
            TS
          </div>
          <div>
            <p className="text-white text-[13px] font-bold leading-tight">TOTAL SERVICE</p>
            <p className="text-[10px] tracking-widest" style={{ color: YELLOW }}>M &amp; P</p>
          </div>
        </div>

        <nav className="flex-1 px-3 pt-5 space-y-1">
          {items.map((it) => {
            const Icon = it.icon;
            const active = view === it.id;
            return (
              <button
                key={it.id}
                onClick={() => setView(it.id)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-[13px] font-semibold transition-colors"
                style={{
                  background: active ? YELLOW : "transparent",
                  color: active ? INK : "#cfc9bd",
                }}
              >
                <Icon size={16} />
                {it.label}
              </button>
            );
          })}
        </nav>

        <div className="px-3 pb-5">
          {usuario && (
            <p className="px-3 pb-2 text-[11px]" style={{ color: "#8a8378" }}>
              Sesión: <span className="font-bold" style={{ color: "#cfc9bd" }}>{usuario}</span>
            </p>
          )}
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-[13px] font-semibold"
            style={{ color: "#cfc9bd" }}
          >
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Header + nav horizontal — solo en mobile */}
      <header className="md:hidden shrink-0" style={{ background: INK }}>
        <div className="px-4 pt-4 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-sm flex items-center justify-center font-black text-sm shrink-0" style={{ background: YELLOW, color: INK }}>
              TS
            </div>
            <div className="min-w-0">
              <p className="text-white text-[12px] font-bold leading-tight truncate">TOTAL SERVICE</p>
              <p className="text-[9px] tracking-widest" style={{ color: YELLOW }}>M &amp; P</p>
            </div>
          </div>
          <button onClick={onLogout} className="shrink-0 p-2 rounded-sm" style={{ color: "#cfc9bd" }}>
            <LogOut size={16} />
          </button>
        </div>
        <nav className="flex gap-1.5 px-4 pb-3 overflow-x-auto no-scrollbar">
          {items.map((it) => {
            const Icon = it.icon;
            const active = view === it.id;
            return (
              <button
                key={it.id}
                onClick={() => setView(it.id)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-sm text-[12px] font-semibold whitespace-nowrap shrink-0"
                style={{
                  background: active ? YELLOW : "#2B2722",
                  color: active ? INK : "#cfc9bd",
                }}
              >
                <Icon size={13} />
                {it.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 min-w-0">
        <HazardStrip />
        <div className="p-4 sm:p-6 md:p-8 max-w-5xl mx-auto">{children}</div>
      </main>
    </div>
  );
}

function PageHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-7">
      <p className="text-[11px] font-bold tracking-[0.18em] uppercase" style={{ color: YELLOW_DARK }}>{eyebrow}</p>
      <h1 className="text-[26px] font-black mt-1" style={{ color: INK, fontFamily: "'Archivo Black', sans-serif" }}>{title}</h1>
      {subtitle && <p className="text-sm mt-1.5" style={{ color: GRAY }}>{subtitle}</p>}
    </div>
  );
}

/* ---------------------------------------------------------
   DASHBOARD
--------------------------------------------------------- */
function Dashboard({ workers, puestos, setView }) {
  const total = workers.length;
  const totalPago = workers.reduce((s, w) => s + w.pago, 0);
  const porPuesto = puestos.map((p) => ({
    puesto: p.nombre,
    cantidad: workers.filter((w) => w.puesto === p.nombre).length,
  }));
  const conAusencias = workers.filter((w) => w.dias.filter(Boolean).length < 6).length;

  return (
    <div>
      <PageHeader eyebrow="Panel principal" title="Resumen de la semana" subtitle="Vista general del personal y la planilla calculada." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-md p-5" style={{ background: INK }}>
          <p className="text-[11px] font-bold tracking-wide uppercase" style={{ color: "#a49c8a" }}>Trabajadores activos</p>
          <p className="text-3xl font-black text-white mt-2">{total}</p>
        </div>
        <div className="rounded-md p-5" style={{ background: YELLOW }}>
          <p className="text-[11px] font-bold tracking-wide uppercase" style={{ color: INK_SOFT }}>Planilla semanal</p>
          <p className="text-3xl font-black mt-2" style={{ color: INK }}>{soles(totalPago)}</p>
        </div>
        <div className="rounded-md p-5 border-2" style={{ borderColor: LINE, background: "#fff" }}>
          <p className="text-[11px] font-bold tracking-wide uppercase" style={{ color: GRAY }}>Con inasistencias</p>
          <p className="text-3xl font-black mt-2" style={{ color: conAusencias ? RED : INK }}>{conAusencias}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-md border-2 p-5" style={{ borderColor: LINE, background: "#fff" }}>
          <h3 className="font-bold text-sm mb-4" style={{ color: INK }}>Personal por puesto</h3>
          <div className="space-y-3">
            {porPuesto.map((p) => (
              <div key={p.puesto} className="flex items-center gap-3">
                <span className="text-xs w-20 font-semibold" style={{ color: INK_SOFT }}>{p.puesto}</span>
                <div className="flex-1 h-2.5 rounded-full" style={{ background: LINE }}>
                  <div
                    className="h-2.5 rounded-full"
                    style={{ width: `${(p.cantidad / Math.max(total, 1)) * 100}%`, background: YELLOW }}
                  />
                </div>
                <span className="text-xs font-bold w-4" style={{ color: INK }}>{p.cantidad}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md p-5 flex flex-col justify-between" style={{ background: INK_SOFT }}>
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} style={{ color: YELLOW }} />
              <h3 className="font-bold text-sm text-white">Cálculo sin errores manuales</h3>
            </div>
            <p className="text-xs mt-2 leading-relaxed" style={{ color: "#c9c3b6" }}>
              El pago de cada trabajador se calcula automáticamente según su puesto y los días
              efectivamente marcados, eliminando el cálculo manual que generaba reclamos.
            </p>
          </div>
          <button
            onClick={() => setView("planilla")}
            className="mt-4 self-start text-xs font-bold flex items-center gap-1 px-3 py-2 rounded-sm"
            style={{ background: YELLOW, color: INK }}
          >
            Ver cálculo de planilla <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   REGISTRO
--------------------------------------------------------- */
function Registro({ onSave, puestos, onCrearPuesto }) {
  const primerPuesto = puestos[0]?.nombre || "";
  const empty = { dni: "", nombre: "", hijos: 0, puesto: primerPuesto, entrada: "07:00", salida: "16:00", dias: [true, true, true, true, true, true], usarMontoManual: false, montoManual: "" };
  const [form, setForm] = useState(empty);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [nuevoPuestoOpen, setNuevoPuestoOpen] = useState(false);

  const toggleDia = (i) => {
    const dias = [...form.dias];
    dias[i] = !dias[i];
    setForm({ ...form, dias });
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.dni || form.dni.length !== 8) return setError("El DNI debe tener 8 dígitos.");
    if (!form.nombre.trim()) return setError("Ingresa el nombre completo.");
    if (!form.puesto) return setError("Selecciona o crea un puesto de trabajo.");
    if (form.usarMontoManual && (form.montoManual === "" || Number(form.montoManual) < 0)) {
      return setError("Ingresa un monto especial válido.");
    }
    setError("");
    onSave({
      ...form,
      hijos: Number(form.hijos),
      montoManual: form.usarMontoManual ? Number(form.montoManual) : null,
    });
    setForm({ ...empty, puesto: form.puesto });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <PageHeader eyebrow="Nuevo registro" title="Registrar trabajador" subtitle="Estos datos definen cómo se calculará su pago semanal." />

      <form onSubmit={submit} className="rounded-md border-2 p-4 sm:p-6 max-w-2xl" style={{ borderColor: LINE, background: "#fff" }}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="DNI">
            <input
              value={form.dni}
              onChange={(e) => setForm({ ...form, dni: e.target.value.replace(/\D/g, "").slice(0, 8) })}
              placeholder="8 dígitos"
              style={inputStyle}
            />
          </Field>
          <Field label="Número de hijos">
            <input
              type="number" min="0"
              value={form.hijos}
              onChange={(e) => setForm({ ...form, hijos: e.target.value })}
              style={inputStyle}
            />
          </Field>
        </div>

        <div className="mt-4">
          <Field label="Nombre completo">
            <input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Apellidos y nombres"
              style={inputStyle}
            />
          </Field>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Puesto de trabajo">
            {puestos.length === 0 ? (
              <p className="text-xs" style={{ color: GRAY }}>Aún no hay puestos. Crea el primero abajo.</p>
            ) : (
              <select value={form.puesto} onChange={(e) => setForm({ ...form, puesto: e.target.value })} style={inputStyle}>
                {puestos.map((p) => <option key={p.id}>{p.nombre}</option>)}
              </select>
            )}
          </Field>
          <Field label="Hora de entrada">
            <input type="time" value={form.entrada} onChange={(e) => setForm({ ...form, entrada: e.target.value })} style={inputStyle} />
          </Field>
          <Field label="Hora de salida">
            <input type="time" value={form.salida} onChange={(e) => setForm({ ...form, salida: e.target.value })} style={inputStyle} />
          </Field>
        </div>

        <div className="mt-3">
          {!nuevoPuestoOpen ? (
            <button
              type="button"
              onClick={() => setNuevoPuestoOpen(true)}
              className="text-xs font-bold flex items-center gap-1.5"
              style={{ color: YELLOW_DARK }}
            >
              <Plus size={14} /> Escribir un puesto nuevo (ej. Pintor, Electricista...)
            </button>
          ) : (
            <NuevoPuestoInline
              onCancel={() => setNuevoPuestoOpen(false)}
              onCreado={(p) => { setForm((f) => ({ ...f, puesto: p.nombre })); setNuevoPuestoOpen(false); }}
              onCrearPuesto={onCrearPuesto}
            />
          )}
        </div>

        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: INK_SOFT }}>Días que trabaja esta semana</p>
          <div className="flex gap-1.5 sm:gap-2 flex-wrap">
            {DIAS.map((d, i) => (
              <button
                type="button"
                key={d}
                onClick={() => toggleDia(i)}
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-sm text-xs font-bold border-2 shrink-0"
                style={{
                  background: form.dias[i] ? YELLOW : "#fff",
                  borderColor: form.dias[i] ? YELLOW : LINE,
                  color: INK,
                }}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <MontoManualField form={form} setForm={setForm} />

        <div className="mt-5 rounded-sm px-4 py-3 flex items-center justify-between flex-wrap gap-2" style={{ background: "#FFF6DC" }}>
          <span className="text-xs font-semibold" style={{ color: INK_SOFT }}>
            {form.usarMontoManual
              ? "Se usará el monto especial que ingresaste, sin importar los días marcados."
              : <>Tarifa semanal de {form.puesto || "—"} (6 días): <b>{soles(tarifaDe(puestos, form.puesto))}</b></>}
          </span>
          <span className="text-xs font-bold" style={{ color: YELLOW_DARK }}>
            Pago estimado: {soles(calcPago(form, puestos))}
          </span>
        </div>

        {error && (
          <p className="mt-3 text-xs font-semibold flex items-center gap-1.5" style={{ color: RED }}>
            <AlertTriangle size={14} /> {error}
          </p>
        )}

        <button
          type="submit"
          className="mt-5 px-5 py-2.5 rounded-sm font-bold text-sm flex items-center gap-2"
          style={{ background: INK, color: "#fff" }}
        >
          <UserPlus size={16} /> Guardar trabajador
        </button>

        {saved && (
          <p className="mt-3 text-xs font-bold flex items-center gap-1.5" style={{ color: GREEN }}>
            <Check size={14} /> Trabajador registrado correctamente.
          </p>
        )}
      </form>
    </div>
  );
}

// Campo reutilizable: activar/desactivar un monto especial que reemplaza
// el cálculo automático por puesto + días (para casos particulares).
function MontoManualField({ form, setForm }) {
  return (
    <div className="mt-5 rounded-sm border-2 p-3.5" style={{ borderColor: LINE }}>
      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={form.usarMontoManual}
          onChange={(e) => setForm({ ...form, usarMontoManual: e.target.checked })}
        />
        <span className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5" style={{ color: INK_SOFT }}>
          <Sparkles size={13} style={{ color: YELLOW_DARK }} /> Poner un monto especial (en vez del cálculo automático)
        </span>
      </label>
      {form.usarMontoManual && (
        <div className="mt-3 max-w-xs">
          <input
            type="number" min="0" step="0.01"
            value={form.montoManual}
            onChange={(e) => setForm({ ...form, montoManual: e.target.value })}
            placeholder="Monto semanal (S/)"
            style={inputStyle}
          />
        </div>
      )}
    </div>
  );
}

// Formulario compacto para crear un puesto de trabajo nuevo al vuelo,
// sin salir de la pantalla de registro.
function NuevoPuestoInline({ onCancel, onCreado, onCrearPuesto }) {
  const [nombre, setNombre] = useState("");
  const [tarifa, setTarifa] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const crear = async () => {
    if (!nombre.trim()) return setError("Escribe el nombre del puesto.");
    if (!tarifa || Number(tarifa) <= 0) return setError("Ingresa una tarifa semanal válida.");
    setError("");
    setLoading(true);
    try {
      const puesto = await onCrearPuesto({ nombre: nombre.trim(), tarifaSemanal: Number(tarifa) });
      onCreado(puesto);
    } catch (err) {
      setError(err.message || "No se pudo crear el puesto.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-sm border-2 p-3.5" style={{ borderColor: LINE, background: "#FAF8F4" }}>
      <div className="flex items-center justify-between mb-2.5">
        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: INK_SOFT }}>Nuevo puesto de trabajo</p>
        <button type="button" onClick={onCancel}><X size={15} style={{ color: GRAY }} /></button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej. Pintor"
          style={inputStyle}
        />
        <input
          type="number" min="0" step="0.01"
          value={tarifa}
          onChange={(e) => setTarifa(e.target.value)}
          placeholder="Tarifa semanal (S/)"
          style={inputStyle}
        />
      </div>
      {error && <p className="mt-2 text-xs font-semibold" style={{ color: RED }}>{error}</p>}
      <button
        type="button"
        onClick={crear}
        disabled={loading}
        className="mt-3 px-4 py-2 rounded-sm font-bold text-xs flex items-center gap-1.5 disabled:opacity-60"
        style={{ background: INK, color: "#fff" }}
      >
        {loading ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />} Crear y usar este puesto
      </button>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-wide" style={{ color: INK_SOFT }}>{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

const inputStyle = {
  width: "100%",
  border: `2px solid ${LINE}`,
  borderRadius: "2px",
  padding: "9px 11px",
  fontSize: "13.5px",
  color: INK,
  outline: "none",
  background: "#fff",
};

/* ---------------------------------------------------------
   LISTADO
--------------------------------------------------------- */
function Listado({ workers, puestos, onDelete, onEdit, onCrearPuesto }) {
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [markingAbsence, setMarkingAbsence] = useState(null);

  const filtered = workers.filter(
    (w) => w.nombre.toLowerCase().includes(q.toLowerCase()) || w.dni.includes(q)
  );

  return (
    <div>
      <PageHeader eyebrow="Personal" title="Trabajadores registrados" subtitle={`${workers.length} trabajadores en el sistema.`} />

      <div className="flex items-center gap-2 mb-4 max-w-sm">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-2.5" style={{ color: GRAY }} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre o DNI"
            className="w-full pl-9 pr-3 py-2 rounded-sm border-2 text-sm outline-none"
            style={{ borderColor: LINE }}
          />
        </div>
      </div>

      <div className="rounded-md border-2 overflow-x-auto" style={{ borderColor: LINE, background: "#fff" }}>
        <table className="w-full text-sm min-w-[720px]">
          <thead>
            <tr style={{ background: INK }}>
              {["DNI", "Nombre", "Hijos", "Puesto", "Horario", "Días/sem", "Pago", ""].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wide" style={{ color: "#cfc9bd" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((w, idx) => (
              <tr key={w.id} style={{ borderTop: idx === 0 ? "none" : `1px solid ${LINE}` }}>
                <td className="px-4 py-3 font-mono text-xs" style={{ color: GRAY }}>{w.dni}</td>
                <td className="px-4 py-3 font-semibold" style={{ color: INK }}>{w.nombre}</td>
                <td className="px-4 py-3" style={{ color: GRAY }}>{w.hijos}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={{ background: "#FFF6DC", color: YELLOW_DARK }}>{w.puesto}</span>
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: GRAY }}>{w.entrada} – {w.salida}</td>
                <td className="px-4 py-3 text-xs" style={{ color: GRAY }}>{w.dias.filter(Boolean).length}/6</td>
                <td className="px-4 py-3 font-bold" style={{ color: INK }}>
                  {soles(w.pago)}
                  {w.montoManual !== null && w.montoManual !== undefined && (
                    <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold align-middle" style={{ background: "#FFF6DC", color: YELLOW_DARK }} title="Monto especial, no calculado por puesto">especial</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => setMarkingAbsence(w)} title="Registrar inasistencia" className="p-1.5 rounded-sm" style={{ background: PAPER }}><CalendarX size={13} style={{ color: YELLOW_DARK }} /></button>
                    <button onClick={() => setEditing(w)} title="Editar trabajador" className="p-1.5 rounded-sm" style={{ background: PAPER }}><Pencil size={13} /></button>
                    <button onClick={() => onDelete(w.id)} title="Eliminar trabajador" className="p-1.5 rounded-sm" style={{ background: PAPER }}><Trash2 size={13} style={{ color: RED }} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-sm" style={{ color: GRAY }}>Sin resultados.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <EditModal
          worker={editing}
          puestos={puestos}
          onCrearPuesto={onCrearPuesto}
          onClose={() => setEditing(null)}
          onSave={(w) => { onEdit(w); setEditing(null); }}
        />
      )}

      {markingAbsence && (
        <AbsenceModal
          worker={markingAbsence}
          puestos={puestos}
          onClose={() => setMarkingAbsence(null)}
          onSave={(w) => { onEdit(w); setMarkingAbsence(null); }}
        />
      )}
    </div>
  );
}

function AbsenceModal({ worker, puestos, onClose, onSave }) {
  const [dias, setDias] = useState(worker.dias);
  const toggleDia = (i) => {
    const next = [...dias];
    next[i] = !next[i];
    setDias(next);
  };
  const tieneMontoManual = worker.montoManual !== null && worker.montoManual !== undefined;
  const pagoOriginal = worker.pago; // valor autoritativo ya calculado por el servidor
  const pagoNuevo = calcPago({ ...worker, dias }, puestos); // vista previa local antes de guardar
  const diferencia = pagoNuevo - pagoOriginal;

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4" style={{ background: "rgba(23,21,18,0.55)" }}>
      <div className="w-full max-w-sm rounded-md overflow-hidden" style={{ background: "#fff" }}>
        <HazardStrip />
        <div className="p-6">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <CalendarX size={18} style={{ color: YELLOW_DARK }} />
              <h3 className="font-black text-lg" style={{ color: INK }}>Registrar inasistencia</h3>
            </div>
            <button onClick={onClose}><X size={18} style={{ color: GRAY }} /></button>
          </div>
          <p className="text-xs mb-4" style={{ color: GRAY }}>{worker.nombre} · {worker.puesto}</p>

          {tieneMontoManual && (
            <p className="text-xs font-semibold mb-4 rounded-sm px-3 py-2" style={{ background: "#FFF6DC", color: YELLOW_DARK }}>
              Este trabajador tiene un monto especial fijo — marcar inasistencias no cambiará su pago.
            </p>
          )}

          <p className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: INK_SOFT }}>Destilda el día en que faltó</p>
          <div className="flex gap-1.5 mb-5">
            {DIAS.map((d, i) => (
              <button
                key={d}
                onClick={() => toggleDia(i)}
                className="w-10 h-10 rounded-sm text-xs font-bold border-2"
                style={{ background: dias[i] ? YELLOW : "#fff", borderColor: dias[i] ? YELLOW : LINE, color: INK }}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="rounded-sm px-4 py-3 space-y-1.5" style={{ background: "#F4F2EC" }}>
            <div className="flex justify-between text-xs" style={{ color: GRAY }}>
              <span>Pago original ({worker.dias.filter(Boolean).length}/6 días)</span>
              <span>{soles(pagoOriginal)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold" style={{ color: INK }}>
              <span>Pago actualizado ({dias.filter(Boolean).length}/6 días)</span>
              <span>{soles(pagoNuevo)}</span>
            </div>
            {diferencia !== 0 && (
              <div className="flex justify-between text-xs font-semibold" style={{ color: diferencia < 0 ? RED : GREEN }}>
                <span>Diferencia</span>
                <span>{diferencia > 0 ? "+" : ""}{soles(diferencia)}</span>
              </div>
            )}
          </div>

          <button
            onClick={() => onSave({ ...worker, dias })}
            className="mt-5 w-full py-2.5 rounded-sm font-bold text-sm"
            style={{ background: INK, color: "#fff" }}
          >
            Guardar cambio de asistencia
          </button>
        </div>
      </div>
    </div>
  );
}

function EditModal({ worker, puestos, onCrearPuesto, onClose, onSave }) {
  const tieneMontoInicial = worker.montoManual !== null && worker.montoManual !== undefined;
  const [form, setForm] = useState({
    ...worker,
    usarMontoManual: tieneMontoInicial,
    montoManual: tieneMontoInicial ? worker.montoManual : "",
  });
  const [nuevoPuestoOpen, setNuevoPuestoOpen] = useState(false);
  const [error, setError] = useState("");

  const toggleDia = (i) => {
    const dias = [...form.dias];
    dias[i] = !dias[i];
    setForm({ ...form, dias });
  };

  const guardar = () => {
    if (form.usarMontoManual && (form.montoManual === "" || Number(form.montoManual) < 0)) {
      return setError("Ingresa un monto especial válido.");
    }
    setError("");
    onSave({
      ...form,
      montoManual: form.usarMontoManual ? Number(form.montoManual) : null,
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4" style={{ background: "rgba(23,21,18,0.55)" }}>
      <div className="w-full max-w-md rounded-md overflow-hidden max-h-[90vh] overflow-y-auto" style={{ background: "#fff" }}>
        <HazardStrip />
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-lg" style={{ color: INK }}>Editar trabajador</h3>
            <button onClick={onClose}><X size={18} style={{ color: GRAY }} /></button>
          </div>

          <Field label="Nombre completo">
            <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} style={inputStyle} />
          </Field>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <Field label="Puesto">
              <select value={form.puesto} onChange={(e) => setForm({ ...form, puesto: e.target.value })} style={inputStyle}>
                {puestos.map((p) => <option key={p.id}>{p.nombre}</option>)}
              </select>
            </Field>
            <Field label="Hijos">
              <input type="number" min="0" value={form.hijos} onChange={(e) => setForm({ ...form, hijos: Number(e.target.value) })} style={inputStyle} />
            </Field>
          </div>

          <div className="mt-3">
            {!nuevoPuestoOpen ? (
              <button
                type="button"
                onClick={() => setNuevoPuestoOpen(true)}
                className="text-xs font-bold flex items-center gap-1.5"
                style={{ color: YELLOW_DARK }}
              >
                <Plus size={14} /> Escribir un puesto nuevo
              </button>
            ) : (
              <NuevoPuestoInline
                onCancel={() => setNuevoPuestoOpen(false)}
                onCreado={(p) => { setForm((f) => ({ ...f, puesto: p.nombre })); setNuevoPuestoOpen(false); }}
                onCrearPuesto={onCrearPuesto}
              />
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <Field label="Entrada">
              <input type="time" value={form.entrada} onChange={(e) => setForm({ ...form, entrada: e.target.value })} style={inputStyle} />
            </Field>
            <Field label="Salida">
              <input type="time" value={form.salida} onChange={(e) => setForm({ ...form, salida: e.target.value })} style={inputStyle} />
            </Field>
          </div>

          <div className="mt-4">
            <p className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: INK_SOFT }}>Días trabajados</p>
            <div className="flex gap-1.5">
              {DIAS.map((d, i) => (
                <button
                  key={d}
                  onClick={() => toggleDia(i)}
                  className="w-9 h-9 rounded-sm text-[11px] font-bold border-2"
                  style={{ background: form.dias[i] ? YELLOW : "#fff", borderColor: form.dias[i] ? YELLOW : LINE }}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <MontoManualField form={form} setForm={setForm} />

          {error && (
            <p className="mt-3 text-xs font-semibold flex items-center gap-1.5" style={{ color: RED }}>
              <AlertTriangle size={14} /> {error}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between text-sm">
            <span style={{ color: GRAY }}>Pago recalculado</span>
            <span className="font-black" style={{ color: INK }}>{soles(calcPago(form, puestos))}</span>
          </div>

          <button
            onClick={guardar}
            className="mt-5 w-full py-2.5 rounded-sm font-bold text-sm"
            style={{ background: INK, color: "#fff" }}
          >
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   PLANILLA (cálculo)
--------------------------------------------------------- */
function Planilla({ workers }) {
  const total = workers.reduce((s, w) => s + w.pago, 0);
  return (
    <div>
      <PageHeader eyebrow="Automático" title="Cálculo de planilla semanal" subtitle="El monto viene calculado directamente por el servidor." />

      <div className="rounded-md border-2 overflow-hidden" style={{ borderColor: LINE, background: "#fff" }}>
        {workers.map((w, i) => {
          const diario = w.tarifaSemanal / 6;
          return (
            <div key={w.id} className="px-4 sm:px-5 py-4 flex items-center justify-between gap-3" style={{ borderTop: i === 0 ? "none" : `1px solid ${LINE}` }}>
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate" style={{ color: INK }}>{w.nombre}</p>
                <p className="text-xs mt-0.5" style={{ color: GRAY }}>
                  {w.puesto} · {soles(w.tarifaSemanal)}/sem ÷ 6 = {soles(diario)}/día × {w.diasTrabajados}
                </p>
              </div>
              <p className="font-black text-base shrink-0" style={{ color: w.diasTrabajados < 6 ? RED : INK }}>{soles(w.pago)}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-md p-5 flex items-center justify-between" style={{ background: INK }}>
        <span className="text-sm font-bold text-white">Total a pagar esta semana</span>
        <span className="text-2xl font-black" style={{ color: YELLOW }}>{soles(total)}</span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   PUESTOS DE TRABAJO (gestión: crear y editar tarifa)
--------------------------------------------------------- */
function Puestos({ puestos, onCrearPuesto, onEditarPuesto }) {
  const [creando, setCreando] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [nombreEdit, setNombreEdit] = useState("");
  const [tarifaEdit, setTarifaEdit] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const empezarEdicion = (p) => {
    setEditandoId(p.id);
    setNombreEdit(p.nombre);
    setTarifaEdit(String(p.tarifa_semanal));
    setError("");
  };

  const guardarEdicion = async (id) => {
    if (!nombreEdit.trim()) return setError("El nombre no puede estar vacío.");
    if (!tarifaEdit || Number(tarifaEdit) <= 0) return setError("La tarifa debe ser mayor a 0.");
    setGuardando(true);
    setError("");
    try {
      await onEditarPuesto(id, { nombre: nombreEdit.trim(), tarifaSemanal: Number(tarifaEdit) });
      setEditandoId(null);
    } catch (err) {
      setError(err.message || "No se pudo guardar el cambio.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Configuración"
        title="Puestos de trabajo"
        subtitle="Crea puestos nuevos (ej. Pintor, Electricista) y edita la tarifa semanal de cualquiera. El cambio afecta a todos los trabajadores con ese puesto, salvo los que tengan un monto especial propio."
      />

      <div className="rounded-md border-2 overflow-hidden mb-6" style={{ borderColor: LINE, background: "#fff" }}>
        {puestos.map((p, i) => (
          <div key={p.id} className="px-4 sm:px-5 py-4" style={{ borderTop: i === 0 ? "none" : `1px solid ${LINE}` }}>
            {editandoId === p.id ? (
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <input value={nombreEdit} onChange={(e) => setNombreEdit(e.target.value)} style={{ ...inputStyle, maxWidth: 220 }} />
                <input type="number" min="0" step="0.01" value={tarifaEdit} onChange={(e) => setTarifaEdit(e.target.value)} style={{ ...inputStyle, maxWidth: 160 }} />
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => guardarEdicion(p.id)} disabled={guardando} className="p-2 rounded-sm disabled:opacity-60" style={{ background: INK }}>
                    {guardando ? <Loader2 size={14} className="animate-spin" style={{ color: "#fff" }} /> : <Check size={14} style={{ color: "#fff" }} />}
                  </button>
                  <button onClick={() => setEditandoId(null)} className="p-2 rounded-sm" style={{ background: PAPER }}>
                    <X size={14} style={{ color: GRAY }} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm" style={{ color: INK }}>{p.nombre}</p>
                  <p className="text-xs mt-0.5" style={{ color: GRAY }}>{soles(p.tarifa_semanal)} / semana (6 días)</p>
                </div>
                <button onClick={() => empezarEdicion(p)} className="p-1.5 rounded-sm shrink-0" style={{ background: PAPER }}>
                  <Pencil size={13} />
                </button>
              </div>
            )}
          </div>
        ))}
        {puestos.length === 0 && (
          <p className="px-5 py-8 text-center text-sm" style={{ color: GRAY }}>Aún no hay puestos registrados.</p>
        )}
      </div>

      {error && (
        <p className="mb-4 text-xs font-semibold flex items-center gap-1.5" style={{ color: RED }}>
          <AlertTriangle size={14} /> {error}
        </p>
      )}

      {!creando ? (
        <button
          onClick={() => setCreando(true)}
          className="px-4 py-2.5 rounded-sm font-bold text-sm flex items-center gap-2"
          style={{ background: INK, color: "#fff" }}
        >
          <Plus size={15} /> Nuevo puesto de trabajo
        </button>
      ) : (
        <div className="max-w-md">
          <NuevoPuestoInline
            onCancel={() => setCreando(false)}
            onCreado={() => setCreando(false)}
            onCrearPuesto={onCrearPuesto}
          />
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
   REPORTE
--------------------------------------------------------- */
function Reporte({ token, onRefresh }) {
  const [reporte, setReporte] = useState(null);
  const [historial, setHistorial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showHistorial, setShowHistorial] = useState(false);

  const calcular = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getReporte(token);
      setReporte(data);
    } catch (err) {
      setError(err.message || "No se pudo calcular el reporte.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { calcular(); /* eslint-disable-next-line */ }, []);

  const [exportando, setExportando] = useState(false);

  const verHistorial = async () => {
    setShowHistorial(true);
    if (historial) return;
    try {
      setHistorial(await getHistorial(token));
    } catch (err) {
      setError(err.message || "No se pudo cargar el historial.");
    }
  };

  // Descarga un .xlsx con dos hojas: trabajadores actuales + historial de pagos.
  // Si el historial aún no se cargó en esta vista, lo trae antes de exportar.
  const descargarExcel = async () => {
    setExportando(true);
    setError("");
    try {
      const datosHistorial = historial ?? (await getHistorial(token));
      if (!historial) setHistorial(datosHistorial);
      exportarPlanillaExcel(reporte.trabajadores, datosHistorial);
    } catch (err) {
      setError(err.message || "No se pudo generar el Excel.");
    } finally {
      setExportando(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm" style={{ color: GRAY }}>
        <Loader2 size={16} className="animate-spin" /> Calculando planilla con el servidor…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md p-4 text-sm font-semibold flex items-center gap-2" style={{ background: "#FDECE6", color: RED }}>
        <AlertTriangle size={16} /> {error}
      </div>
    );
  }

  return (
    <div>
      <PageHeader eyebrow="Calculado por el servidor" title="Reporte semanal de planilla" subtitle="Este cálculo queda registrado permanentemente en el historial de pagos." />

      <div className="rounded-md border-2 p-4 sm:p-6" style={{ borderColor: LINE, background: "#fff" }}>
        <div className="flex items-center justify-between pb-4 gap-2" style={{ borderBottom: `2px solid ${INK}` }}>
          <div>
            <p className="font-black text-sm" style={{ color: INK }}>TOTAL SERVICE M&P</p>
            <p className="text-xs" style={{ color: GRAY }}>Semana: {reporte.semana} · {reporte.cantidadTrabajadores} trabajadores</p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "#E4F3E6", color: GREEN }}>Dato real del servidor</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm mt-4 min-w-[480px]">
            <thead>
              <tr style={{ color: GRAY }}>
                <th className="text-left py-2 text-[11px] font-bold uppercase">Trabajador</th>
                <th className="text-left py-2 text-[11px] font-bold uppercase">Puesto</th>
                <th className="text-right py-2 text-[11px] font-bold uppercase">Días</th>
                <th className="text-right py-2 text-[11px] font-bold uppercase">Pago</th>
              </tr>
            </thead>
            <tbody>
              {reporte.trabajadores.map((w) => (
                <tr key={w.id} style={{ borderTop: `1px solid ${LINE}` }}>
                  <td className="py-2.5" style={{ color: INK }}>{w.nombre}</td>
                  <td className="py-2.5" style={{ color: GRAY }}>{w.puesto}</td>
                  <td className="py-2.5 text-right" style={{ color: GRAY }}>{w.diasTrabajados}/6</td>
                  <td className="py-2.5 text-right font-bold" style={{ color: INK }}>{soles(w.pago)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 pt-4 flex justify-end" style={{ borderTop: `2px solid ${INK}` }}>
          <div className="text-right">
            <p className="text-xs font-bold uppercase" style={{ color: GRAY }}>Total planilla</p>
            <p className="text-2xl font-black" style={{ color: INK }}>{soles(reporte.total)}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md p-4" style={{ background: "#F4F2EC" }}>
        <p className="text-xs" style={{ color: GRAY }}>
          Los datos vienen de la base de datos real; cada vez que abres esta pantalla se guarda un nuevo registro en el historial.
        </p>
        <div className="flex gap-2 shrink-0 flex-wrap">
          <button onClick={verHistorial} className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-bold" style={{ background: "#fff", border: `2px solid ${LINE}`, color: INK_SOFT }}>
            Ver historial
          </button>
          <button onClick={descargarExcel} disabled={exportando} className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-bold disabled:opacity-60" style={{ background: "#fff", border: `2px solid ${LINE}`, color: INK_SOFT }}>
            {exportando ? <Loader2 size={13} className="animate-spin" /> : <FileDown size={13} />} Descargar Excel
          </button>
          <button onClick={() => { calcular(); onRefresh?.(); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-bold" style={{ background: INK, color: "#fff" }}>
            <RotateCcw size={13} /> Recalcular
          </button>
        </div>
      </div>

      {showHistorial && (
        <div className="mt-4 rounded-md border-2 p-4" style={{ borderColor: LINE, background: "#fff" }}>
          <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <p className="font-bold text-sm" style={{ color: INK }}>Historial de pagos (últimos registros guardados)</p>
            <button onClick={descargarExcel} disabled={exportando} className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-bold disabled:opacity-60" style={{ background: PAPER, color: INK_SOFT }}>
              {exportando ? <Loader2 size={13} className="animate-spin" /> : <FileDown size={13} />} Descargar Excel
            </button>
          </div>
          {!historial ? (
            <Loader2 size={16} className="animate-spin" style={{ color: GRAY }} />
          ) : (
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {historial.map((h) => (
                <div key={h.id} className="flex justify-between text-xs py-1.5" style={{ borderTop: `1px solid ${LINE}` }}>
                  <span style={{ color: INK_SOFT }}>{h.nombre_completo}</span>
                  <span style={{ color: GRAY }}>{h.semana}</span>
                  <span className="font-bold" style={{ color: INK }}>{soles(h.monto_calculado)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
   APP
--------------------------------------------------------- */
export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("ts_token") || null);
  const [usuario, setUsuario] = useState(() => localStorage.getItem("ts_usuario") || "");
  const [view, setView] = useState("dashboard");
  const [workers, setWorkers] = useState([]);
  const [puestos, setPuestos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");

  const handleLogin = (newToken, newUsuario) => {
    localStorage.setItem("ts_token", newToken);
    localStorage.setItem("ts_usuario", newUsuario);
    setToken(newToken);
    setUsuario(newUsuario);
  };

  const handleLogout = () => {
    localStorage.removeItem("ts_token");
    localStorage.removeItem("ts_usuario");
    setToken(null);
    setWorkers([]);
  };

  // Cargar trabajadores y puestos reales desde el backend al iniciar sesión
  const cargarTrabajadores = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [data, listaPuestos] = await Promise.all([getTrabajadores(token), getPuestos(token)]);
      setWorkers(data);
      setPuestos(listaPuestos);
    } catch (err) {
      if (err.message?.includes("401") || err.message?.includes("No autenticado")) {
        handleLogout(); // token expirado o inválido: vuelve al login
      } else {
        setLoadError(err.message || "No se pudo conectar con el servidor.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) cargarTrabajadores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const addWorker = async (datos) => {
    setSaveError("");
    try {
      const nuevo = await crearTrabajador(token, datos);
      setWorkers((prev) => [nuevo, ...prev]);
    } catch (err) {
      setSaveError(err.message || "No se pudo registrar al trabajador.");
    }
  };

  const editWorker = async (worker) => {
    setSaveError("");
    try {
      const actualizado = await editarTrabajador(token, worker.id, worker);
      setWorkers((prev) => prev.map((w) => (w.id === actualizado.id ? actualizado : w)));
    } catch (err) {
      setSaveError(err.message || "No se pudo guardar el cambio.");
    }
  };

  const deleteWorker = async (id) => {
    setSaveError("");
    try {
      await eliminarTrabajador(token, id);
      setWorkers((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      setSaveError(err.message || "No se pudo dar de baja al trabajador.");
    }
  };

  // Crea un puesto de trabajo nuevo (ej. "Pintor"). Se llama tanto desde el
  // formulario de registro como desde la pantalla de gestión de puestos.
  // Devuelve el puesto creado (o lanza el error para que el formulario lo muestre).
  const addPuesto = async (datos) => {
    const nuevo = await crearPuesto(token, datos);
    setPuestos((prev) => [...prev, nuevo].sort((a, b) => a.nombre.localeCompare(b.nombre)));
    return nuevo;
  };

  // Edita el nombre y/o la tarifa semanal de un puesto existente.
  const editPuesto = async (id, datos) => {
    const actualizado = await editarPuesto(token, id, datos);
    setPuestos((prev) => prev.map((p) => (p.id === actualizado.id ? actualizado : p)).sort((a, b) => a.nombre.localeCompare(b.nombre)));
    // Refresca a los trabajadores (sin mostrar el spinner de pantalla completa)
    // para que sus pagos reflejen la nueva tarifa de inmediato.
    try {
      const data = await getTrabajadores(token);
      setWorkers(data);
    } catch {
      /* si falla, los datos se refrescarán en la próxima navegación */
    }
  };

  if (!token) return <Login onEnter={handleLogin} />;

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center" style={{ background: PAPER }}>
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={26} className="animate-spin" style={{ color: INK }} />
          <p className="text-sm font-semibold" style={{ color: GRAY }}>Conectando con el servidor…</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-6" style={{ background: PAPER }}>
        <div className="max-w-sm text-center">
          <AlertTriangle size={28} style={{ color: RED }} className="mx-auto mb-3" />
          <p className="font-bold mb-1" style={{ color: INK }}>No se pudo cargar la información</p>
          <p className="text-sm mb-4" style={{ color: GRAY }}>{loadError}</p>
          <button onClick={cargarTrabajadores} className="px-4 py-2 rounded-sm font-bold text-sm" style={{ background: INK, color: "#fff" }}>
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <Shell view={view} setView={setView} onLogout={handleLogout} usuario={usuario}>
      {saveError && (
        <div className="mb-4 px-4 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2" style={{ background: "#FDECE6", color: RED }}>
          <AlertTriangle size={14} /> {saveError}
        </div>
      )}
      {view === "dashboard" && <Dashboard workers={workers} puestos={puestos} setView={setView} />}
      {view === "registro" && <Registro onSave={addWorker} puestos={puestos} onCrearPuesto={addPuesto} />}
      {view === "listado" && <Listado workers={workers} puestos={puestos} onDelete={deleteWorker} onEdit={editWorker} onCrearPuesto={addPuesto} />}
      {view === "puestos" && <Puestos puestos={puestos} onCrearPuesto={addPuesto} onEditarPuesto={editPuesto} />}
      {view === "planilla" && <Planilla workers={workers} />}
      {view === "reporte" && <Reporte token={token} onRefresh={cargarTrabajadores} />}
    </Shell>
  );
}
