import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const raw = readFileSync(new URL("../data/avisos.json", import.meta.url), "utf8");
const avisos = JSON.parse(raw);
assert(Array.isArray(avisos), "Avisos precisam ser uma lista");
const ids = new Set();
const categorias = new Set(["Avisos", "Matrículas", "Reuniões", "Eventos", "Serviços"]);
for (const a of avisos) {
  for (const chave of ["id", "titulo", "categoria", "dataPublicacao", "resumo", "texto", "fonte"])
    assert(typeof a[chave] === "string" && a[chave].trim(), "Campo inválido: " + chave);
  assert(!ids.has(a.id), "ID duplicado: " + a.id);
  ids.add(a.id);
  assert(categorias.has(a.categoria), "Categoria desconhecida: " + a.categoria);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(a.dataPublicacao), "Data inválida: " + a.id);
  assert(a.dataEvento === null || /^\d{4}-\d{2}-\d{2}$/.test(a.dataEvento), "Data de evento inválida: " + a.id);
}
console.log("Validação OK: " + avisos.length + " comunicados, IDs únicos e campos obrigatórios.");
