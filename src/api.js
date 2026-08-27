// api.js — Cliente de la API real. Todas las funciones devuelven datos ya
// parseados o lanzan un Error con un mensaje legible para mostrar en la UI.

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

async function toError(res) {
  try {
    const body = await res.json();
    return new Error(body.error || `Error ${res.status}`);
  } catch {
    return new Error(`Error ${res.status} al conectar con el servidor`);
  }
}

function authHeaders(token) {
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

export async function login(usuario, password) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, password }),
  });
  if (!res.ok) throw await toError(res);
  return res.json(); // { token, usuario }
}

export async function getTrabajadores(token) {
  const res = await fetch(`${API_URL}/api/trabajadores`, { headers: authHeaders(token) });
  if (!res.ok) throw await toError(res);
  return res.json();
}

export async function crearTrabajador(token, datos) {
  const res = await fetch(`${API_URL}/api/trabajadores`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(datos),
  });
  if (!res.ok) throw await toError(res);
  return res.json();
}

export async function editarTrabajador(token, id, datos) {
  const res = await fetch(`${API_URL}/api/trabajadores/${id}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(datos),
  });
  if (!res.ok) throw await toError(res);
  return res.json();
}

export async function eliminarTrabajador(token, id) {
  const res = await fetch(`${API_URL}/api/trabajadores/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  if (!res.ok) throw await toError(res);
  return res.json();
}

export async function getReporte(token) {
  const res = await fetch(`${API_URL}/api/reporte`, { headers: authHeaders(token) });
  if (!res.ok) throw await toError(res);
  return res.json(); // { trabajadores, total, semana, cantidadTrabajadores }
}

export async function getHistorial(token) {
  const res = await fetch(`${API_URL}/api/pagos/historial`, { headers: authHeaders(token) });
  if (!res.ok) throw await toError(res);
  return res.json();
}

export async function getPuestos(token) {
  const res = await fetch(`${API_URL}/api/puestos`, { headers: authHeaders(token) });
  if (!res.ok) throw await toError(res);
  return res.json(); // [{ id, nombre, tarifa_semanal }]
}

export async function crearPuesto(token, datos) {
  const res = await fetch(`${API_URL}/api/puestos`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(datos), // { nombre, tarifaSemanal }
  });
  if (!res.ok) throw await toError(res);
  return res.json();
}

export async function editarPuesto(token, id, datos) {
  const res = await fetch(`${API_URL}/api/puestos/${id}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(datos), // { nombre?, tarifaSemanal? }
  });
  if (!res.ok) throw await toError(res);
  return res.json();
}
