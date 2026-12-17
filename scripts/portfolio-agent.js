import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const agentRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const portfolioRoot = path.resolve(process.env.PORTFOLIO_DIR || path.join(agentRoot, "portfolio"));
const designs = ["soft-bento", "terminal-console", "developer-dashboard", "neon-dev-showcase", "3d-world"];
const designFile = path.join(portfolioRoot, "src/datos/diseno.js");
const projectsFile = path.join(portfolioRoot, "src/datos/proyectos.json");

function field(body, heading) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = body.match(new RegExp(`^### ${escaped}\\s*\\r?\\n([\\s\\S]*?)(?=^### |$)`, "m"));
  return (match?.[1] ?? "").trim();
}

function clean(value) {
  const result = value.trim();
  return ["_Sin respuesta_", "_No response_", "No response", "(sin respuesta)"].includes(result) ? "" : result;
}

function normalizeSlug(value) {
  return value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function validUrl(value, label) {
  if (!value) return null;
  let parsed;
  try { parsed = new URL(value); } catch { throw new Error(`${label}: introduce una URL completa (https://...).`); }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error(`${label}: solo se admiten URLs http o https.`);
  return value;
}

async function updateDesign() {
  const monday = new Date();
  const day = monday.getUTCDay() || 7;
  monday.setUTCDate(monday.getUTCDate() - day + 1);
  monday.setUTCHours(0, 0, 0, 0);
  const rotationStart = Date.UTC(2026, 11, 14); // lunes; mantiene la secuencia entre años
  const week = Math.floor((monday.getTime() - rotationStart) / 604800000);
  const chosen = designs[((week % designs.length) + designs.length) % designs.length];
  const previous = await readFile(designFile, "utf8");
  if (previous.includes(`"${chosen}"`)) {
    console.log(`El diseño de esta semana ya está aplicado: ${chosen}`);
    return;
  }
  await writeFile(designFile, `// El agente semanal actualiza este valor y abre un PR para revisar el nuevo diseño.\nexport const disenoActivo = "${chosen}";\n`);
  console.log(`Propuesta semanal preparada: ${chosen}`);
}

async function updateProjects() {
  const body = process.env.AGENT_ISSUE_BODY;
  if (!body) throw new Error("Falta el cuerpo de la solicitud de GitHub.");
  const action = clean(field(body, "Acción"));
  const slugInput = clean(field(body, "Slug del proyecto"));
  const slug = normalizeSlug(slugInput);
  const projects = JSON.parse(await readFile(projectsFile, "utf8"));

  if (action === "Quitar proyecto") {
    if (!slug) throw new Error("Indica el slug del proyecto que quieres quitar.");
    const index = projects.findIndex((project) => project.slug === slug);
    if (index < 0) throw new Error(`No existe ningún proyecto con slug «${slug}».`);
    projects.splice(index, 1);
  } else if (action === "Añadir proyecto") {
    const nombre = clean(field(body, "Nombre"));
    const resumen = clean(field(body, "Resumen"));
    const tecnologias = clean(field(body, "Tecnologías")).split(",").map((item) => item.trim()).filter(Boolean);
    if (!nombre || !resumen || !tecnologias.length) throw new Error("Para añadir un proyecto, completa Nombre, Resumen y Tecnologías.");
    const chosenSlug = slug || normalizeSlug(nombre);
    if (!chosenSlug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(chosenSlug)) throw new Error("El slug solo puede contener letras sin tilde, números y guiones.");
    if (projects.some((project) => project.slug === chosenSlug)) throw new Error(`Ya existe el proyecto «${chosenSlug}».`);
    projects.push({
      slug: chosenSlug,
      nombre,
      resumen,
      tecnologias,
      repositorio: validUrl(clean(field(body, "Repositorio")), "Repositorio"),
      demo: validUrl(clean(field(body, "Demo")), "Demo"),
      capturas: [],
      problema: clean(field(body, "Problema")),
      solucion: clean(field(body, "Solución")),
      responsabilidad: clean(field(body, "Mi responsabilidad")),
      arquitectura: clean(field(body, "Arquitectura")),
      retos: clean(field(body, "Retos")),
      resultado: clean(field(body, "Resultado")),
    });
  } else if (action === "Reordenar proyectos") {
    const order = clean(field(body, "Orden de slugs")).split(",").map((item) => normalizeSlug(item)).filter(Boolean);
    const current = new Set(projects.map((project) => project.slug));
    if (order.length !== projects.length || new Set(order).size !== current.size || order.some((item) => !current.has(item))) {
      throw new Error(`El orden debe incluir una sola vez todos los slugs actuales: ${[...current].join(", ")}.`);
    }
    const bySlug = new Map(projects.map((project) => [project.slug, project]));
    projects.splice(0, projects.length, ...order.map((item) => bySlug.get(item)));
  } else {
    throw new Error("Selecciona Añadir proyecto, Quitar proyecto o Reordenar proyectos en el formulario.");
  }

  await writeFile(projectsFile, `${JSON.stringify(projects, null, 2)}\n`);
  console.log(`Solicitud aplicada localmente: ${action}.`);
}

const command = process.argv[2];
try {
  if (command === "weekly") await updateDesign();
  else if (command === "request") await updateProjects();
  else throw new Error("Uso: node scripts/portfolio-agent.js weekly|request");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
