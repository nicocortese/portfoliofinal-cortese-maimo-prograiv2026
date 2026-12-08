import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import HTMLFlipBook from "react-pageflip";
import { ArrowUpRight, ChevronLeft, ChevronRight, Code2, GraduationCap, Minus, Plus } from "lucide-react";
import { Figurita } from "../Figurita";
import ClimaWidget from "../ClimaWidget";
import ProyectoModal from "../ProyectoModal";
import LogoInteractivo from "../LogoInteractivo";
import { ALBUM_DISENO, ALBUM_REDES, ALBUM_UXUI, ALBUM_VIDEO, type AlbumSection } from "../../data/albumData";
import {
  CONTACTO,
  EDUCACION,
  EXPERIENCIAS,
  HOBBIES,
  PERFIL,
  PROXIMA_FORMACION,
  SKILLS,
  type Skill,
} from "../../data/portfolioData";
import { FRONTEND_PROJECTS, GITHUB_USER, type FrontendProject } from "../../data/projectsData";
import { obtenerProyecto } from "../../data/proyectosDetalle";

/* Datos que llegan desde la API de GitHub (los pide index.astro). */
export interface RepoData {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  pushed_at: string;
}

/* Métricas sobre todos los repos públicos (las calcula index.astro). */
export interface GithubResumen {
  totalRepos: number;
  conDeploy: number;
  ultimoPush: string;
  lenguajes: string[];
}

interface Props {
  repos: RepoData[];
  github: GithubResumen | null;
}

type IrA = (pagina: number) => void;
type AbrirProyecto = (slug: string) => void;

/* Cada página se diseña sobre un lienzo fijo de 500 x 700 y se escala. */
const BASE_W = 500;
const BASE_H = 700;

const NAVY = "#1E2A44";

/* ------------------------------------------------------------------ */
/* PIEZAS DE IDENTIDAD: solo cruces finas (+) y flechas (↗)            */
/* ------------------------------------------------------------------ */

function Cruz({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className={className}>
      <path d="M12 3v18M3 12h18" />
    </svg>
  );
}

function formatearFecha(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "";
  return new Intl.DateTimeFormat("es-AR", { month: "short", year: "numeric" }).format(fecha).replace(".", "");
}

/* ------------------------------------------------------------------ */
/* LIENZO ESCALABLE: el contenido nunca se recorta                     */
/* ------------------------------------------------------------------ */

function Lienzo({ children }: { children: ReactNode }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const [medida, setMedida] = useState({ escala: 0.8, dx: 0, dy: 0 });

  useEffect(() => {
    const el = contenedor.current;
    if (!el) return;

    const medir = () => {
      const ancho = el.clientWidth;
      const alto = el.clientHeight;
      if (ancho === 0 || alto === 0) return;
      const escala = Math.min(ancho / BASE_W, alto / BASE_H);
      setMedida({ escala, dx: (ancho - BASE_W * escala) / 2, dy: (alto - BASE_H * escala) / 2 });
    };

    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const estilo: CSSProperties = {
    width: BASE_W,
    height: BASE_H,
    transform: `translate(${medida.dx}px, ${medida.dy}px) scale(${medida.escala})`,
    transformOrigin: "top left",
  };

  return (
    <div ref={contenedor} className="absolute inset-0 overflow-hidden">
      <div className="relative" style={estilo}>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* HOJA BASE (#F2EFE7) + FOLIO + ENCABEZADO                            */
/* ------------------------------------------------------------------ */

function Hoja({ children, lado, folio }: { children: ReactNode; lado: "izq" | "der"; folio: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F2EFE7] text-[#1E2A44]">
      <Lienzo>
        <div className="relative flex h-full w-full flex-col px-9 pb-14 pt-9">
          {children}
          <span
            className={`absolute bottom-5 flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#1E2A44]/45 ${
              lado === "izq" ? "left-9" : "right-9 flex-row-reverse"
            }`}
          >
            {folio}
            {lado === "der" && (
              <>
                <Cruz className="h-2.5 w-2.5 text-[#FF704A]" />
                <span>Álbum 2026</span>
              </>
            )}
          </span>
        </div>
      </Lienzo>
      {/* sombra suave del lomo */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 w-10 ${
          lado === "izq" ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"
        } from-black/12 to-transparent`}
      />
    </div>
  );
}

function Encabezado({ eyebrow, titulo, bajada }: { eyebrow: string; titulo: string; bajada?: string }) {
  return (
    <header className="flex shrink-0 flex-col gap-2">
      <span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#FF704A]">
        <Cruz className="h-2.5 w-2.5" />
        {eyebrow}
      </span>
      <h2 className="font-display text-[40px] font-black uppercase leading-[0.9] tracking-[-0.02em]">{titulo}</h2>
      {bajada && <p className="line-clamp-2 max-w-[42ch] text-[13px] font-light leading-snug text-[#1E2A44]/65">{bajada}</p>}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* 00 · TAPA                                                           */
/* ------------------------------------------------------------------ */

function PaginaTapa() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#FF704A] text-[#1E2A44]">
      <Lienzo>
        <div className="relative flex h-full w-full flex-col">
          {/* marco grabado de la tapa */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-[18px] border border-[#1E2A44]/25" />
          <Cruz className="absolute left-7 top-7 h-3.5 w-3.5 text-[#1E2A44]/60" />
          <Cruz className="absolute right-7 top-7 h-3.5 w-3.5 text-[#1E2A44]/60" />

          <div className="relative flex flex-1 flex-col px-11 pt-14">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#1E2A44] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#F2EFE7]">
                Álbum oficial
              </span>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.22em]">Ed. 2026</span>
            </div>

            <h1 className="mt-7 font-display text-[94px] font-black uppercase leading-[0.8] tracking-[-0.05em]">
              Nicolás
              <br />
              Cortese
            </h1>

            <p className="mt-4 max-w-[17ch] font-display text-[22px] font-bold leading-[1.05]">
              Apasionado por construir lo que quieren comunicar las personas.
            </p>

            {/* figurita de la tapa */}
            <div className="absolute bottom-6 right-10 w-[178px] rotate-[6deg] rounded-2xl bg-[#F2EFE7] p-2 shadow-[0_18px_40px_rgba(30,42,68,0.35)]">
              <div className="flex items-center justify-between px-0.5 pb-1.5">
                <span className="font-display text-sm leading-none text-[#FF704A]">+</span>
              </div>
              <img
                src={PERFIL.foto}
                alt={PERFIL.nombre}
                className="aspect-[4/5] w-full rounded-xl object-cover"
              />
              <div className="px-0.5 pt-1.5">
                <span className="block font-display text-[13px] font-bold leading-tight">{PERFIL.nombre}</span>
                <span className="block font-mono text-[7px] uppercase tracking-[0.2em] text-[#1E2A44]/55">
                  {PERFIL.rol}
                </span>
              </div>
            </div>

            <ul className="mt-auto mb-8 flex flex-col gap-1.5">
              {["UX / UI", "Diseño gráfico", "Video", "Redes", "Frontend"].map((disciplina) => (
                <li key={disciplina} className="flex items-center gap-2 font-display text-[15px] font-bold uppercase tracking-tight">
                  <Cruz className="h-3 w-3" />
                  {disciplina}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative flex h-14 shrink-0 items-center justify-between bg-[#1E2A44] px-11 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#F2EFE7]">
            <span>Portfolio final · Programación IV</span>
            <span className="text-[#FF704A]">19 figuritas</span>
          </div>
        </div>
      </Lienzo>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/20 to-transparent" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 01 · ÍNDICE + CLIMA                                                 */
/* ------------------------------------------------------------------ */

const INDICE = [
  { pagina: 2, titulo: "Perfil" },
  { pagina: 3, titulo: "Experiencia" },
  { pagina: 4, titulo: "Educación" },
  { pagina: 5, titulo: "UX / UI" },
  { pagina: 7, titulo: "Diseño gráfico" },
  { pagina: 9, titulo: "Video" },
  { pagina: 11, titulo: "Redes" },
  { pagina: 13, titulo: "Frontend" },
  { pagina: 15, titulo: "Contacto" },
];

function PaginaIndice({ irA }: { irA: IrA }) {
  return (
    <Hoja lado="izq" folio="01">
      <Encabezado eyebrow="01 · Contenido" titulo="Índice" />

      <ol className="mt-4 flex flex-col border-t border-[#1E2A44]/15">
        {INDICE.map((item) => (
          <li key={item.titulo}>
            <button
              type="button"
              onClick={() => irA(item.pagina)}
              className="group flex w-full items-baseline gap-3 border-b border-[#1E2A44]/15 py-[7px] text-left transition-colors hover:text-[#FF704A]"
            >
              <span className="w-6 font-mono text-[11px] font-bold text-[#FF704A]">
                {String(item.pagina).padStart(2, "0")}
              </span>
              <span className="font-display text-[17px] font-bold uppercase leading-none tracking-tight">{item.titulo}</span>
              <span aria-hidden="true" className="flex-1 translate-y-[-3px] border-b border-dotted border-[#1E2A44]/30" />
              <ArrowUpRight size={15} className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-auto pt-4">
        <ClimaWidget />
      </div>
    </Hoja>
  );
}

/* ------------------------------------------------------------------ */
/* 02 · PERFIL                                                         */
/* ------------------------------------------------------------------ */

function ChipSkill({ skill }: { skill: Skill }) {
  return (
    <li className="flex items-center gap-1.5 rounded-full border border-[#1E2A44]/15 bg-white px-2.5 py-1 text-[11px] font-medium">
      {skill.logo && <img src={skill.logo} alt="" className="h-3.5 w-3.5 object-contain" />}
      {skill.nombre}
    </li>
  );
}

function PaginaPerfil() {
  return (
    <Hoja lado="der" folio="02">
      <div className="flex shrink-0 items-center gap-4">
        <img src={PERFIL.foto} alt={PERFIL.nombre} className="h-[84px] w-[84px] shrink-0 rounded-2xl object-cover" />
        <div className="min-w-0">
          <span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#FF704A]">
            <Cruz className="h-2.5 w-2.5" /> 02 · Perfil
          </span>
          <h2 className="mt-1 font-display text-[32px] font-black uppercase leading-[0.9] tracking-[-0.02em]">
            {PERFIL.nombre}
          </h2>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#1E2A44]/60">
            {PERFIL.rol} · {PERFIL.ubicacion}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 text-[13px] font-light leading-snug text-[#1E2A44]/80">
        {PERFIL.bio.map((parrafo) => (
          <p key={parrafo.slice(0, 30)}>{parrafo}</p>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        <div>
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#1E2A44]/50">Diseño</span>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {SKILLS.diseno.map((skill) => (
              <ChipSkill key={skill.nombre} skill={skill} />
            ))}
          </ul>
        </div>
        <div>
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#1E2A44]/50">Código</span>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {SKILLS.codigo.map((skill) => (
              <ChipSkill key={skill.nombre} skill={skill} />
            ))}
          </ul>
        </div>
      </div>

      <span className="mt-4 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#1E2A44]/50">
        Fuera de la pantalla
      </span>
      <div className="mt-1.5 grid min-h-0 flex-1 grid-cols-4 gap-2">
        {HOBBIES.map((hobby) => (
          <Figurita
            key={hobby.numero}
            compacta
            numero={hobby.numero}
            titulo={hobby.titulo}
            descripcion={hobby.descripcion}
            stats={[hobby.stat]}
            imagen={hobby.imagen}
            formaFija
          />
        ))}
      </div>
    </Hoja>
  );
}

/* ------------------------------------------------------------------ */
/* 03 · EXPERIENCIA  |  04 · EDUCACIÓN                                 */
/* ------------------------------------------------------------------ */

function PaginaExperiencia() {
  return (
    <Hoja lado="izq" folio="03">
      <Encabezado eyebrow="03 · Trayectoria" titulo="Experiencia" />

      <ol className="mt-4 flex min-h-0 flex-1 flex-col justify-between">
        {EXPERIENCIAS.map((item) => (
          <li key={item.company + item.role} className="grid grid-cols-[74px_1fr] gap-3 border-t border-[#1E2A44]/15 pt-2">
            <span className="pt-0.5 font-mono text-[10px] font-bold uppercase leading-tight text-[#FF704A]">
              {item.period || "—"}
            </span>
            <div className="min-w-0">
              <h3 className="truncate font-display text-[16px] font-black uppercase leading-tight tracking-tight">
                {item.company}
              </h3>
              <p className="line-clamp-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#1E2A44]/55">
                {item.role}
                {item.location ? ` · ${item.location}` : ""}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[11px] font-light leading-snug text-[#1E2A44]/75">
                {item.achievements[0]}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Hoja>
  );
}

/* Logo de una institución: si no hay imagen, un birrete. */
function LogoInstitucion({ logo, destacado = false }: { logo?: string; destacado?: boolean }) {
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl ${
        destacado ? "bg-white text-[#1E2A44]" : "bg-[#F2EFE7] text-[#FF704A]"
      }`}
    >
      {logo ? (
        <img src={logo} alt="" className="h-full w-full object-contain p-1.5" />
      ) : (
        <GraduationCap size={20} strokeWidth={1.6} />
      )}
    </span>
  );
}

function PaginaEducacion() {
  return (
    <Hoja lado="der" folio="04">
      <Encabezado eyebrow="04 · Formación" titulo="Educación" bajada="Dónde aprendí lo que aplico en cada proyecto." />

      {/* Línea de tiempo: secundario → universidad → lo que viene */}
      <ol className="relative mt-5 flex min-h-0 flex-1 flex-col gap-3">
        {EDUCACION.map((item) => (
          <li
            key={item.titulo + item.institucion}
            className={`flex gap-3 rounded-2xl p-3.5 ${item.enCurso ? "bg-[#1E2A44] text-[#F2EFE7]" : "bg-white"}`}
          >
            <LogoInstitucion logo={item.logo} destacado={item.enCurso} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="line-clamp-2 font-display text-[16px] font-black uppercase leading-tight tracking-tight">
                  {item.titulo}
                </h3>
                {item.period && (
                  <span className="shrink-0 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#FF704A]">
                    {item.period}
                  </span>
                )}
              </div>
              <p className={`font-mono text-[9px] uppercase tracking-[0.12em] ${item.enCurso ? "text-[#F2EFE7]/70" : "text-[#1E2A44]/60"}`}>
                {item.institucion}
              </p>
              {item.detalle && (
                <p className={`mt-1 line-clamp-2 text-[11px] leading-snug ${item.enCurso ? "text-[#F2EFE7]/85" : "text-[#1E2A44]/75"}`}>
                  {item.detalle}
                </p>
              )}
            </div>
          </li>
        ))}

        {/* Figurita vacía para cursos, carreras o posgrados futuros */}
        <li className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-[#1E2A44]/25 p-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#1E2A44]/25 text-[#1E2A44]/35">
            {PROXIMA_FORMACION.logo ? (
              <img src={PROXIMA_FORMACION.logo} alt="Universidad Maimónides" className="h-full w-full object-contain p-1.5 opacity-60" />
            ) : (
              <Cruz className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#FF704A]">Próximamente</span>
            <h3 className="font-display text-[16px] font-black uppercase leading-tight tracking-tight text-[#1E2A44]/55">
              {PROXIMA_FORMACION.titulo}
            </h3>
            <p className="text-[11px] leading-snug text-[#1E2A44]/55">{PROXIMA_FORMACION.detalle}</p>
          </div>
        </li>
      </ol>
    </Hoja>
  );
}

/* ------------------------------------------------------------------ */
/* 05–12 · INTRO DE SECCIÓN (izq) + FIGURITAS (der)                    */
/* ------------------------------------------------------------------ */

function PaginaIntro({ seccion, folio }: { seccion: AlbumSection; folio: string }) {
  const cantidad = seccion.figures.length;

  return (
    <Hoja lado="izq" folio={folio}>
      <div className="flex shrink-0 items-start justify-between">
        <span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#FF704A]">
          <Cruz className="h-2.5 w-2.5" /> Sección {seccion.indice}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#1E2A44]/55">
          {cantidad} {cantidad === 1 ? "figurita" : "figuritas"}
        </span>
      </div>

      <div className="mt-3 flex shrink-0 items-end gap-3">
        <span className="font-display text-[120px] font-black leading-[0.78] tracking-[-0.06em] text-[#FF704A]">
          {seccion.indice}
        </span>
        <h2 className="pb-1 font-display text-[44px] font-black uppercase leading-[0.88] tracking-[-0.03em]">
          {seccion.titulo}
        </h2>
      </div>

      <p className="mt-3 max-w-[38ch] shrink-0 text-[14px] font-light leading-snug text-[#1E2A44]/70">{seccion.bajada}</p>

      {/* Portada más chica: deja lugar para el índice de la sección */}
      <div className="relative mt-4 h-[200px] shrink-0">
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src={seccion.portada}
            alt={`Portada de ${seccion.titulo}`}
            className="block h-auto max-h-full w-auto max-w-full -rotate-2 rounded-xl border-[5px] border-white object-contain shadow-[0_12px_26px_rgba(30,42,68,0.2)]"
          />
        </div>
      </div>

      <ul className="mt-5 flex shrink-0 flex-col border-t border-[#1E2A44]/15">
        {seccion.enfoques.map((enfoque) => (
          <li
            key={enfoque}
            className="flex items-center gap-3 border-b border-[#1E2A44]/15 py-1.5 font-display text-[13px] font-bold uppercase tracking-tight"
          >
            <Cruz className="h-3 w-3 shrink-0 text-[#FF704A]" />
            {enfoque}
          </li>
        ))}
      </ul>

      {/* Qué figuritas trae la sección */}
      <div className="mt-auto pt-4">
        <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#1E2A44]/50">En esta sección</span>
      </div>
    </Hoja>
  );
}

function SlotVacio() {
  return (
    <div className="flex h-full min-h-0 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#1E2A44]/25">
      <Cruz className="h-8 w-8 text-[#1E2A44]/25" />
      <span className="font-mono text-[8px] font-bold uppercase tracking-[0.2em] text-[#1E2A44]/45">Próximamente</span>
    </div>
  );
}

function PaginaFiguritas({
  seccion,
  folio,
  abrirProyecto,
}: {
  seccion: AlbumSection;
  folio: string;
  abrirProyecto: AbrirProyecto;
}) {
  const figuras = seccion.figures;
  // Siempre una grilla de 2 columnas (2 x 2, o 2 x 3 si hay más de 4):
  // los lugares libres quedan como figuritas "Próximamente".
  const celdas = figuras.length <= 4 ? 4 : 6;
  const vacios = celdas - Math.min(figuras.length, celdas);

  return (
    <Hoja lado="der" folio={folio}>
      <Encabezado
        eyebrow={`${folio} · ${seccion.titulo}`}
        titulo="Figuritas"
        bajada="Tocá una figurita para darla vuelta y abrir el proyecto."
      />

      <div
        className="mt-5 grid min-h-0 w-full flex-1 grid-cols-2 gap-3"
        style={{ gridTemplateRows: `repeat(${celdas / 2}, minmax(0, 1fr))` }}
      >
        {figuras.slice(0, celdas).map((figura) => (
          <Figurita key={figura.numero} compacta {...figura} onVerProyecto={abrirProyecto} />
        ))}
        {Array.from({ length: vacios }, (_, i) => (
          <SlotVacio key={i} />
        ))}
      </div>
    </Hoja>
  );
}

/* ------------------------------------------------------------------ */
/* 13 · 14 · FRONTEND                                                  */
/* ------------------------------------------------------------------ */

const PRINCIPIOS = ["Componentes reutilizables", "Performance y carga liviana", "Accesibilidad desde el boceto"];

/* --- Contador de GitHub --- */
function Contador({ valor }: { valor: number }) {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(valor);
      return;
    }

    let frame = 0;
    const inicio = performance.now();
    const duracion = 900;

    const paso = (ahora: number) => {
      const progreso = Math.min(1, (ahora - inicio) / duracion);
      setVisible(Math.round(valor * (1 - Math.pow(1 - progreso, 3))));
      if (progreso < 1) frame = requestAnimationFrame(paso);
    };

    frame = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(frame);
  }, [valor]);

  return <>{String(visible).padStart(2, "0")}</>;
}

function PaginaFrontendIntro({ github }: { github: GithubResumen | null }) {
  // HTML siempre aparece: es la base de todos los proyectos web.
  const lenguajes = github ? ["HTML", ...github.lenguajes.filter((l) => l !== "HTML")].slice(0, 6) : [];
  const [replay, setReplay] = useState(0);

  return (
    <Hoja lado="izq" folio="13">
      <div className="flex shrink-0 items-start justify-between">
        <span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#FF704A]">
          <Cruz className="h-2.5 w-2.5" /> Sección 05
        </span>
        <Code2 size={22} className="text-[#FF704A]" />
      </div>

      <div className="mt-3 flex shrink-0 items-end gap-3">
        <span className="font-display text-[120px] font-black leading-[0.78] tracking-[-0.06em] text-[#FF704A]">05</span>
        <h2 className="pb-1 font-display text-[44px] font-black uppercase leading-[0.88] tracking-[-0.03em]">Frontend</h2>
      </div>

      <p className="mt-3 max-w-[38ch] text-[14px] font-light leading-snug text-[#1E2A44]/70">
        Del diseño al navegador: interfaces reales, componentes reutilizables y deploy en Vercel.
      </p>

      <ul className="mt-4 flex flex-wrap gap-1.5">
        {SKILLS.codigo.map((skill) => (
          <ChipSkill key={skill.nombre} skill={skill} />
        ))}
      </ul>

      <ul className="mt-5 flex flex-col border-t border-[#1E2A44]/15">
        {PRINCIPIOS.map((principio) => (
          <li
            key={principio}
            className="flex items-center gap-3 border-b border-[#1E2A44]/15 py-2 font-display text-[13px] font-bold uppercase tracking-tight"
          >
            <Cruz className="h-3 w-3 shrink-0 text-[#FF704A]" />
            {principio}
          </li>
        ))}
      </ul>

      
      <div className="github-panel group/github relative mt-auto overflow-hidden rounded-2xl bg-[#1E2A44] p-4 text-[#F2EFE7] transition-shadow duration-300 hover:shadow-[0_16px_36px_rgba(30,42,68,0.4)]">
        <div className="relative flex items-center justify-between gap-2">
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#FF704A]">
            + Desde la API de GitHub
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-[#F2EFE7]/55">
            <span className="github-sync h-1.5 w-9 overflow-hidden rounded-full bg-white/10">
              <span className="github-sync-barra block h-full w-1/2 rounded-full bg-[#4ADE80]/80" />
            </span>
            sync
          </span>
        </div>
        {github ? (
          <>
            <dl
              className="relative mt-3 grid grid-cols-3 gap-2"
              onMouseEnter={() => setReplay((n) => n + 1)}
            >
              <div>
                <dt className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#F2EFE7]/65">Repos</dt>
                <dd className="origin-left font-display text-[22px] font-black leading-tight tabular-nums transition-transform duration-300 hover:scale-105">
                  <Contador key={`repos-${replay}`} valor={github.totalRepos} />
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#F2EFE7]/65">Con deploy</dt>
                <dd className="origin-left font-display text-[22px] font-black leading-tight tabular-nums transition-transform duration-300 hover:scale-105">
                  <Contador key={`deploy-${replay}`} valor={github.conDeploy} />
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#F2EFE7]/65">Último push</dt>
                <dd className="pt-1 font-display text-[12px] font-black leading-tight tabular-nums">
                  {github.ultimoPush ? formatearFecha(github.ultimoPush) : "—"}
                </dd>
              </div>
            </dl>

            <div className="relative mt-3 flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.07] px-2 py-1.5 transition-colors duration-300 hover:border-[#4ADE80]/35 hover:bg-white/[0.11]">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="github-pulso absolute inline-flex h-full w-full rounded-full bg-[#4ADE80]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4ADE80] shadow-[0_0_7px_rgba(74,222,128,0.85)]" />
              </span>
              <span className="font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-[#F2EFE7]/85">
                Deploy en vivo · Vercel
              </span>
              <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.12em] text-[#F2EFE7]/55">
                Astro + islas React
              </span>
            </div>

            <ul className="relative mt-3 flex flex-wrap gap-1.5">
              {lenguajes.map((lenguaje, i) => (
                <li
                  key={lenguaje}
                  style={{ animationDelay: `${120 + i * 70}ms` }}
                  className="github-tag rounded-full bg-white/10 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FF704A] hover:text-[#1E2A44] hover:shadow-[0_4px_10px_rgba(255,112,74,0.35)]"
                >
                  {lenguaje}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="relative mt-2 text-[12px] text-[#F2EFE7]/75">
            No se pudieron cargar los datos de GitHub en este build.
          </p>
        )}
        <a
          href={`https://github.com/${GITHUB_USER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative mt-3 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF704A] hover:text-[#F2EFE7]"
        >
          github.com/{GITHUB_USER}
          <ArrowUpRight size={13} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>
    </Hoja>
  );
}

/* Portada de un proyecto frontend: logo completo (object-contain), logo dibujado o número. */
function PortadaFrontend({ proyecto, numero }: { proyecto: FrontendProject; numero: number }) {
  if (proyecto.logoInteractivo) {
    return (
      <div className="flex w-[116px] shrink-0 items-center justify-center rounded-xl bg-[#F2EFE7]">
        <LogoInteractivo logo={proyecto.logoInteractivo} tamano={52} />
      </div>
    );
  }
  if (proyecto.cover) {
    return (
      <div
        className={`flex w-[116px] shrink-0 items-center justify-center rounded-xl p-3 ${
          proyecto.fondoOscuro ? "bg-[#0A1128]" : "bg-[#F2EFE7]"
        }`}
      >
        <img src={proyecto.cover} alt={`Logo de ${proyecto.title}`} className="max-h-full max-w-full object-contain" />
      </div>
    );
  }
  return (
    <div className="flex w-[116px] shrink-0 items-center justify-center rounded-xl bg-[#1E2A44]">
      <span className="font-display text-[30px] font-black text-[#FF704A]">{String(numero).padStart(2, "0")}</span>
    </div>
  );
}

function PaginaFrontendProyectos({ repos, abrirProyecto }: { repos: RepoData[]; abrirProyecto: AbrirProyecto }) {
  // Se reservan 5 lugares: los que sobran quedan como "Próximamente".
  const vacios = Math.max(0, 5 - FRONTEND_PROJECTS.length);

  return (
    <Hoja lado="der" folio="14">
      <Encabezado eyebrow="14 · Frontend" titulo="Proyectos" />

      <ol className="mt-4 flex min-h-0 flex-1 flex-col gap-2">
        {FRONTEND_PROJECTS.map((proyecto, i) => {
          // Se combinan los datos locales con los de GitHub: el "homepage" del repo es el link de Vercel.
          const repo = repos.find((r) => r.name === proyecto.repo);
          const vercel = repo?.homepage || proyecto.vercelUrl;
          const resumen = proyecto.summary || repo?.description || "";

          return (
            <li key={proyecto.slug} className="flex min-h-0 flex-1 gap-3 rounded-2xl bg-white p-2">
              <PortadaFrontend proyecto={proyecto} numero={i + 1} />

              <div className="flex min-w-0 flex-1 flex-col justify-center">
                <h3 className="truncate font-display text-[15px] font-black uppercase leading-tight tracking-tight">
                  {proyecto.title}
                </h3>
                <p className="line-clamp-2 text-[10px] leading-snug text-[#1E2A44]/75">{resumen}</p>
                <ul className="mt-1 flex gap-1 overflow-hidden">
                  {proyecto.technologies.slice(0, 3).map((tec) => (
                    <li
                      key={tec}
                      className="shrink-0 rounded-full bg-[#F2EFE7] px-1.5 py-0.5 font-mono text-[7px] font-bold uppercase tracking-[0.1em] text-[#1E2A44]/70"
                    >
                      {tec}
                    </li>
                  ))}
                </ul>

                <div className="mt-1 flex items-center gap-3 font-mono text-[9px] font-bold uppercase tracking-[0.14em]">
                  {vercel && (
                    <a
                      href={vercel}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#FF704A] hover:text-[#1E2A44]"
                    >
                      Vercel <ArrowUpRight size={11} />
                    </a>
                  )}
                  <a
                    href={repo?.html_url ?? proyecto.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-[#1E2A44]/65 hover:text-[#FF704A]"
                  >
                    Código <ArrowUpRight size={11} />
                  </a>
                  <button
                    type="button"
                    onClick={() => abrirProyecto(proyecto.slug)}
                    className="ml-auto inline-flex items-center gap-0.5 rounded-full bg-[#1E2A44] px-2 py-1 text-[#F2EFE7] hover:bg-[#FF704A] hover:text-[#1E2A44]"
                  >
                    Detalle +
                  </button>
                </div>
              </div>
            </li>
          );
        })}
        {Array.from({ length: vacios }, (_, i) => (
          <li key={i} className="min-h-0 flex-1">
            <SlotVacio />
          </li>
        ))}
      </ol>
    </Hoja>
  );
}

/* ------------------------------------------------------------------ */
/* 15 · CONTRATAPA                                                     */
/* ------------------------------------------------------------------ */

/* Código de barras decorativo, como el de cualquier álbum de figuritas. */
const BARRAS = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 1, 3, 2, 1, 2];

function PaginaContratapa() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#FF704A] text-[#1E2A44]">
      <Lienzo>
        <div className="relative flex h-full w-full flex-col px-11 pb-10 pt-14">
          <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-[18px] border border-[#1E2A44]/25" />
          <Cruz className="absolute left-7 top-7 h-3.5 w-3.5 text-[#1E2A44]/60" />
          <Cruz className="absolute right-7 top-7 h-3.5 w-3.5 text-[#1E2A44]/60" />

          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em]">15 · Contacto</span>
          <h2 className="mt-3 font-display text-[70px] font-black uppercase leading-[0.82] tracking-[-0.04em]">
            ¿Hacemos
            <br />
            algo
            <br />
            juntos<span className="text-[#F2EFE7]">?</span>
          </h2>

          <p className="mt-4 max-w-[30ch] text-[15px] font-light leading-snug">
            Escribime y lo vemos: diseño, video, redes o código.
          </p>

          <ul className="mt-6 flex flex-col overflow-hidden rounded-2xl bg-[#F2EFE7]">
            {CONTACTO.map((contacto) => (
              <li key={contacto.label} className="border-b border-[#1E2A44]/10 last:border-b-0">
                <a
                  href={contacto.href}
                  target={contacto.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-[#1E2A44] hover:text-[#F2EFE7]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#FF704A]">
                      {contacto.label}
                    </span>
                    <span className="mt-0.5 block truncate font-display text-[19px] font-bold leading-tight">
                      {contacto.valor}
                    </span>
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF704A] text-[#1E2A44] transition-transform group-hover:rotate-45">
                    <ArrowUpRight size={18} />
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-auto flex items-end justify-between">
            <div>
              <span className="block font-display text-[15px] font-black uppercase">{PERFIL.nombre}</span>
              <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#1E2A44]/70">
                {PERFIL.ubicacion} · Álbum 2026
              </span>
            </div>
            <div aria-hidden="true" className="flex flex-col items-center rounded-md bg-[#F2EFE7] px-2.5 pb-1 pt-2">
              <div className="flex h-9 items-stretch gap-[2px]">
                {BARRAS.map((ancho, i) => (
                  <span key={i} style={{ width: ancho, background: NAVY }} />
                ))}
              </div>
              <span className="mt-1 font-mono text-[7px] tracking-[0.2em]">7 791 2026 0019</span>
            </div>
          </div>
        </div>
      </Lienzo>
      <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-black/20 to-transparent" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* LIBRO                                                               */
/* ------------------------------------------------------------------ */

interface FlipBookRef {
  pageFlip: () => {
    flipNext: () => void;
    flipPrev: () => void;
    flip: (pagina: number) => void;
    update: () => void;
  } | null;
}

/* ------------------------------------------------------------------ */
/* ESCALA RESPONSIVE DEL LIBRO                                         */
/* ------------------------------------------------------------------ */

const PROPORCION_SPREAD = (BASE_W * 2) / BASE_H;

interface Medidas {
  escenarioW: number;
  escenarioH: number;
  libroW: number;
  libroH: number;
}

function calcularMedidas(escenarioW: number, escenarioH: number): Medidas {
  const margenX = escenarioW >= 1024 ? 112 : escenarioW >= 768 ? 84 : 10;
  const margenY = escenarioH < 500 ? 40 : 52;

  const dispW = Math.max(0, escenarioW - margenX * 2);
  const dispH = Math.max(0, escenarioH - margenY * 2);

  const libroW = Math.floor(Math.min(dispW, dispH * PROPORCION_SPREAD));
  const libroH = Math.floor(libroW / PROPORCION_SPREAD);

  return { escenarioW, escenarioH, libroW, libroH };
}

/* ------------------------------------------------------------------ */
/* ZOOM                                                                */
/* ------------------------------------------------------------------ */

const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const ZOOM_PASO = 0.25;
const MARGEN_PAN = 24;

interface Vista {
  zoom: number;
  x: number;
  y: number;
}

const VISTA_INICIAL: Vista = { zoom: 1, x: 0, y: 0 };

function limitarVista(vista: Vista, medidas: Medidas): Vista {
  const zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, vista.zoom));
  if (zoom <= ZOOM_MIN) return VISTA_INICIAL;
  const sobraX = medidas.libroW * zoom - medidas.escenarioW;
  const sobraY = medidas.libroH * zoom - medidas.escenarioH;
  const maxX = sobraX > 0 ? sobraX / 2 + MARGEN_PAN : 0;
  const maxY = sobraY > 0 ? sobraY / 2 + MARGEN_PAN : 0;
  return {
    zoom,
    x: Math.min(maxX, Math.max(-maxX, vista.x)),
    y: Math.min(maxY, Math.max(-maxY, vista.y)),
  };
}

function zoomEnPunto(vista: Vista, nuevoZoom: number, px: number, py: number): Vista {
  const zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, nuevoZoom));
  const k = zoom / vista.zoom;
  return { zoom, x: px - (px - vista.x) * k, y: py - (py - vista.y) * k };
}

function etiquetaPagina(pagina: number, total: number) {
  if (pagina === 0) return "Tapa";
  if (pagina >= total - 1) return "Contratapa";
  const izquierda = pagina % 2 === 1 ? pagina : pagina - 1;
  return `${String(izquierda).padStart(2, "0")} – ${String(izquierda + 1).padStart(2, "0")}`;
}

export default function LibroInteractivo({ repos, github }: Props) {
  const libro = useRef<FlipBookRef | null>(null);
  const [pagina, setPagina] = useState(0);
  const [slugAbierto, setSlugAbierto] = useState<string | null>(null);
  const total = 16;

  /* --- Escala responsive --- */
  const escenario = useRef<HTMLDivElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const [medidas, setMedidas] = useState<Medidas>(() => calcularMedidas(window.innerWidth, window.innerHeight));

  useEffect(() => {
    const el = escenario.current;
    if (!el) return;
    const medir = () => {
      if (el.clientWidth === 0 || el.clientHeight === 0) return;
      setMedidas(calcularMedidas(el.clientWidth, el.clientHeight));
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    window.addEventListener("resize", medir);
    window.addEventListener("orientationchange", medir);
    return () => {
      observador.disconnect();
      window.removeEventListener("resize", medir);
      window.removeEventListener("orientationchange", medir);
    };
  }, []);

  useEffect(() => {
    libro.current?.pageFlip()?.update();
  }, [medidas.libroW, medidas.libroH]);

  /* --- Zoom --- */
  const [vista, setVistaCruda] = useState<Vista>(VISTA_INICIAL);
  const [arrastrando, setArrastrando] = useState(false);
  const medidasRef = useRef(medidas);
  medidasRef.current = medidas;
  const vistaRef = useRef(vista);
  vistaRef.current = vista;

  const setVista = useCallback((siguienteVista: Vista | ((v: Vista) => Vista)) => {
    setVistaCruda((v) => {
      const nueva = typeof siguienteVista === "function" ? siguienteVista(v) : siguienteVista;
      return limitarVista(nueva, medidasRef.current);
    });
  }, []);

  const resetZoom = useCallback(() => setVistaCruda(VISTA_INICIAL), []);
  const acercar = () => setVista((v) => zoomEnPunto(v, v.zoom + ZOOM_PASO, 0, 0));
  const alejar = () => setVista((v) => zoomEnPunto(v, v.zoom - ZOOM_PASO, 0, 0));
  const ampliado = vista.zoom > ZOOM_MIN;

  useEffect(() => {
    setVista((v) => v);
  }, [medidas, setVista]);

  const desdeCentro = (clientX: number, clientY: number) => {
    const rect = caja.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: clientX - (rect.left + rect.width / 2), y: clientY - (rect.top + rect.height / 2) };
  };

  /* --- Navegación --- */
  const anterior = () => {
    resetZoom();
    libro.current?.pageFlip()?.flipPrev();
  };
  const siguiente = () => {
    resetZoom();
    libro.current?.pageFlip()?.flipNext();
  };
  const irA = (destino: number) => {
    resetZoom();
    libro.current?.pageFlip()?.flip(destino);
  };

  const proyectoAbierto = slugAbierto ? obtenerProyecto(slugAbierto) : null;

  // Flechas del teclado: solo cuando no hay un modal abierto.
  useEffect(() => {
    if (slugAbierto) return;
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") siguiente();
      if (e.key === "ArrowLeft") anterior();
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "+" || e.key === "=") acercar();
      if (e.key === "-" || e.key === "_") alejar();
      if (e.key === "0") resetZoom();
    };
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [slugAbierto]);

  /* --- Zoom con rueda --- */
  useEffect(() => {
    const el = escenario.current;
    if (!el || slugAbierto) return;
    const alGirar = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const p = desdeCentro(e.clientX, e.clientY);
        const factor = Math.exp(-e.deltaY * 0.0025);
        setVista((v) => zoomEnPunto(v, v.zoom * factor, p.x, p.y));
      } else if (vistaRef.current.zoom > ZOOM_MIN) {
        e.preventDefault();
        setVista((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
      }
    };
    el.addEventListener("wheel", alGirar, { passive: false });
    return () => el.removeEventListener("wheel", alGirar);
  }, [slugAbierto, setVista]);

  /* --- Capa de desplazamiento --- */
  const capa = useRef<HTMLDivElement>(null);
  const punteros = useRef(new Map<number, { x: number; y: number }>());
  const gesto = useRef({ movido: 0, pellizco: 0 });

  useEffect(() => {
    const el = capa.current;
    if (!el) return;
    const cortar = (e: Event) => e.stopPropagation();
    const tipos = ["mousedown", "mousemove", "mouseup", "touchstart", "touchmove", "touchend"];
    for (const tipo of tipos) el.addEventListener(tipo, cortar);
    return () => {
      for (const tipo of tipos) el.removeEventListener(tipo, cortar);
    };
  }, [ampliado]);

  const distancia = () => {
    const [a, b] = [...punteros.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  const alBajarPuntero = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.current.size === 1) gesto.current = { movido: 0, pellizco: 0 };
    if (punteros.current.size === 2) gesto.current.pellizco = distancia();
    setArrastrando(true);
  };

  const alMoverPuntero = (e: ReactPointerEvent<HTMLDivElement>) => {
    const previo = punteros.current.get(e.pointerId);
    if (!previo) return;
    const actual = { x: e.clientX, y: e.clientY };
    punteros.current.set(e.pointerId, actual);

    if (punteros.current.size >= 2) {
      const d = distancia();
      const [a, b] = [...punteros.current.values()];
      const medio = desdeCentro((a.x + b.x) / 2, (a.y + b.y) / 2);
      if (gesto.current.pellizco > 0) {
        const factor = d / gesto.current.pellizco;
        setVista((v) => zoomEnPunto(v, v.zoom * factor, medio.x, medio.y));
      }
      gesto.current.pellizco = d;
      gesto.current.movido += 100;
      return;
    }

    const dx = actual.x - previo.x;
    const dy = actual.y - previo.y;
    gesto.current.movido += Math.abs(dx) + Math.abs(dy);
    setVista((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  };

  const alSoltarPuntero = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!punteros.current.has(e.pointerId)) return;
    punteros.current.delete(e.pointerId);
    if (punteros.current.size === 1) gesto.current.pellizco = 0;
    if (punteros.current.size > 0) return;
    setArrastrando(false);

    if (e.type === "pointerup" && gesto.current.movido < 6 && capa.current) {
      capa.current.style.pointerEvents = "none";
      const destino = document.elementFromPoint(e.clientX, e.clientY);
      capa.current.style.pointerEvents = "";
      if (destino && caja.current?.contains(destino)) {
        destino.dispatchEvent(
          new MouseEvent("click", { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY }),
        );
      }
    }
  };

  const estiloZoom: CSSProperties = ampliado
    ? {
        transform: `translate3d(${vista.x}px, ${vista.y}px, 0) scale(${vista.zoom})`,
        transformOrigin: "center center",
        transition: arrastrando ? "none" : "transform 220ms ease-out",
      }
    : { transition: "transform 220ms ease-out" };

  // Con el libro cerrado, la tapa queda centrada en pantalla.
  const desplazamiento = pagina === 0 ? "-translate-x-1/4" : pagina >= total - 1 ? "translate-x-1/4" : "translate-x-0";
  const enSpread = pagina > 0 && pagina < total - 1;
  const botonLateral =
    "absolute top-1/2 z-50 hidden -translate-y-1/2 rounded-full border border-white/20 p-3.5 text-[#F2EFE7] transition-colors hover:border-[#FF704A] hover:bg-[#FF704A] hover:text-[#1E2A44] disabled:pointer-events-none disabled:opacity-0 md:block";

  return (
    <div
      ref={escenario}
      className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#1E2A44]"
      style={{ height: "100dvh" }}
    >
      <Cruz className="pointer-events-none absolute left-6 top-6 h-4 w-4 text-white/25" />
      <Cruz className="pointer-events-none absolute bottom-6 right-6 h-4 w-4 text-white/25" />

      {/* Flechas laterales, pegadas a los bordes de la pantalla y lejos del álbum */}
      <button type="button" onClick={anterior} disabled={pagina === 0} aria-label="Página anterior" className={`${botonLateral} left-4 lg:left-8`}>
        <ChevronLeft size={24} />
      </button>
      <button type="button" onClick={siguiente} disabled={pagina >= total - 1} aria-label="Página siguiente" className={`${botonLateral} right-4 lg:right-8`}>
        <ChevronRight size={24} />
      </button>

      {/* Caja del libro */}
      <div
        ref={caja}
        className="relative z-10 flex shrink-0 items-center justify-center"
        style={{ width: medidas.libroW, height: medidas.libroH }}
      >
        <div className="relative h-full w-full" style={{ ...estiloZoom, aspectRatio: "1000 / 700" }}>
          <div className={`relative flex h-full w-full items-center justify-center transition-transform duration-700 ease-in-out ${desplazamiento}`}>
            {/* @ts-expect-error: los tipos de react-pageflip exigen todas las props opcionales */}
            <HTMLFlipBook
              ref={libro}
              className="libro"
              width={500}
              height={700}
              size="stretch"
              minWidth={100}
              maxWidth={2000}
              minHeight={140}
              maxHeight={2800}
              showCover
              usePortrait={false}
              mobileScrollSupport={false}
              drawShadow
              maxShadowOpacity={0.35}
              flippingTime={800}
              showPageCorners
              useMouseEvents
              disableFlipByClick
              onFlip={(e: { data: number }) => {
                setPagina(e.data);
                resetZoom();
              }}
            >
              <div className="pagina" data-density="hard">
                <PaginaTapa />
              </div>

              <div className="pagina">
                <PaginaIndice irA={irA} />
              </div>
              <div className="pagina">
                <PaginaPerfil />
              </div>

              <div className="pagina">
                <PaginaExperiencia />
              </div>
              <div className="pagina">
                <PaginaEducacion />
              </div>

              <div className="pagina">
                <PaginaIntro seccion={ALBUM_UXUI} folio="05" />
              </div>
              <div className="pagina">
                <PaginaFiguritas seccion={ALBUM_UXUI} folio="06" abrirProyecto={setSlugAbierto} />
              </div>

              <div className="pagina">
                <PaginaIntro seccion={ALBUM_DISENO} folio="07" />
              </div>
              <div className="pagina">
                <PaginaFiguritas seccion={ALBUM_DISENO} folio="08" abrirProyecto={setSlugAbierto} />
              </div>

              <div className="pagina">
                <PaginaIntro seccion={ALBUM_VIDEO} folio="09" />
              </div>
              <div className="pagina">
                <PaginaFiguritas seccion={ALBUM_VIDEO} folio="10" abrirProyecto={setSlugAbierto} />
              </div>

              <div className="pagina">
                <PaginaIntro seccion={ALBUM_REDES} folio="11" />
              </div>
              <div className="pagina">
                <PaginaFiguritas seccion={ALBUM_REDES} folio="12" abrirProyecto={setSlugAbierto} />
              </div>

              <div className="pagina">
                <PaginaFrontendIntro github={github} />
              </div>
              <div className="pagina">
                <PaginaFrontendProyectos repos={repos} abrirProyecto={setSlugAbierto} />
              </div>

              <div className="pagina" data-density="hard">
                <PaginaContratapa />
              </div>
            </HTMLFlipBook>

            {enSpread && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/15 to-transparent"
              />
            )}
          </div>
        </div>
      </div>

      {/* Capa de desplazamiento */}
      {ampliado && (
        <div
          ref={capa}
          aria-hidden="true"
          className="absolute inset-0 z-[15]"
          style={{ cursor: arrastrando ? "grabbing" : "grab", touchAction: "none" }}
          onPointerDown={alBajarPuntero}
          onPointerMove={alMoverPuntero}
          onPointerUp={alSoltarPuntero}
          onPointerCancel={alSoltarPuntero}
          onDoubleClick={resetZoom}
        />
      )}

      {/* Control de zoom */}
      <div
        role="group"
        aria-label="Zoom del álbum"
        className="absolute right-3 top-3 z-50 flex items-center rounded-full border border-white/20 bg-[#1E2A44]/80 text-[#F2EFE7]/80 backdrop-blur-sm md:right-6 md:top-4"
      >
        <button
          type="button"
          onClick={alejar}
          disabled={vista.zoom <= ZOOM_MIN}
          aria-label="Alejar"
          className="rounded-full p-2 transition-colors hover:text-[#FF704A] disabled:opacity-30"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          onClick={resetZoom}
          aria-label="Restablecer zoom al 100%"
          title="Restablecer al 100%"
          className="min-w-[44px] px-1 text-center font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors hover:text-[#FF704A]"
        >
          {Math.round(vista.zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={acercar}
          disabled={vista.zoom >= ZOOM_MAX}
          aria-label="Acercar"
          className="rounded-full p-2 transition-colors hover:text-[#FF704A] disabled:opacity-30"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Barra inferior: número de página y, en celulares, los botones */}
      <nav aria-label="Navegación del álbum" className="absolute bottom-3 z-20 flex items-center gap-3">
        <button
          type="button"
          onClick={anterior}
          disabled={pagina === 0}
          aria-label="Página anterior"
          className="rounded-full border border-white/20 p-2 text-[#F2EFE7] disabled:opacity-30 md:hidden"
        >
          <ChevronLeft size={18} />
        </button>
        <span aria-live="polite" className="min-w-[96px] text-center font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#F2EFE7]/70">
          {etiquetaPagina(pagina, total)}
        </span>
        <button
          type="button"
          onClick={siguiente}
          disabled={pagina >= total - 1}
          aria-label="Página siguiente"
          className="rounded-full border border-white/20 p-2 text-[#F2EFE7] disabled:opacity-30 md:hidden"
        >
          <ChevronRight size={18} />
        </button>
      </nav>

      {proyectoAbierto && (
        <ProyectoModal key={proyectoAbierto.slug} proyecto={proyectoAbierto} onClose={() => setSlugAbierto(null)} />
      )}
    </div>
  );
}
