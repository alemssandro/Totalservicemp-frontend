// exportExcel.js — Genera un archivo .xlsx real (dos hojas) a partir de los
// datos ya cargados desde el backend. Se arma en el navegador con SheetJS,
// no requiere nada del servidor.

import * as XLSX from "xlsx";

function hoy() {
  return new Date().toISOString().slice(0, 10);
}

// trabajadores: lista actual (con pago calculado por el servidor)
// historial: últimos pagos guardados (todas las semanas calculadas)
export function exportarPlanillaExcel(trabajadores = [], historial = [], nombreArchivo) {
  const wb = XLSX.utils.book_new();

  // --- Hoja 1: Trabajadores actuales ---
  const filasTrabajadores = trabajadores.map((w) => ({
    DNI: w.dni,
    Nombre: w.nombre,
    Puesto: w.puesto,
    Hijos: w.hijos,
    Entrada: w.entrada,
    Salida: w.salida,
    "Días trabajados": `${w.diasTrabajados}/6`,
    "Tarifa semanal (S/)": w.tarifaSemanal,
    "Monto especial (S/)": w.montoManual ?? "",
    "Pago semanal (S/)": w.pago,
  }));
  const wsTrabajadores = XLSX.utils.json_to_sheet(filasTrabajadores);
  wsTrabajadores["!cols"] = [
    { wch: 12 }, { wch: 28 }, { wch: 14 }, { wch: 8 }, { wch: 9 }, { wch: 9 },
    { wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsTrabajadores, "Trabajadores");

  // --- Hoja 2: Historial de pagos ---
  const filasHistorial = historial.map((h) => ({
    Trabajador: h.nombre_completo,
    DNI: h.dni,
    Semana: h.semana,
    "Monto calculado (S/)": h.monto_calculado,
    "Fecha de cálculo": h.fecha_calculo,
  }));
  const wsHistorial = XLSX.utils.json_to_sheet(filasHistorial);
  wsHistorial["!cols"] = [{ wch: 28 }, { wch: 12 }, { wch: 12 }, { wch: 18 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsHistorial, "Historial de pagos");

  XLSX.writeFile(wb, nombreArchivo || `planilla_total_service_${hoy()}.xlsx`);
}
