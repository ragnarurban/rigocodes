// Mock blog content for `pnpm dev`: posts in every section, a three-part
// series, showcase posts with project details, and interaction numbers.

import type { ProjectStatus } from "../../src/generated/prisma/client";

type MockProject = {
  status: ProjectStatus;
  role?: string;
  year?: number;
  stack: string;
  highlights: string;
  esHighlights?: string;
  demoUrl?: string;
  repoUrl?: string;
};

export type MockPost = {
  slug: string;
  category: string;
  daysAgo: number;
  readingTime: string;
  tags: string[];
  views: number;
  shares: number;
  likes: number;
  title: string;
  description: string;
  content: string;
  esTitle: string;
  esDesc: string;
  esBody: string;
  series?: { slug: string; order: number };
  project?: MockProject;
};

export const mockSeries = [
  {
    slug: "type-safe-apis",
    title: "Type-safe APIs with Next.js",
    esTitle: "APIs con tipos seguros en Next.js",
  },
];

const body = (...sections: [heading: string, text: string][]) =>
  sections.map(([heading, text]) => `${heading}\n\n${text}`).join("\n\n");

export const mockPosts: MockPost[] = [
  {
    slug: "type-safe-apis-1-schema",
    category: "web-development",
    daysAgo: 3,
    readingTime: "6 min",
    tags: ["typescript", "zod", "nextjs"],
    views: 412,
    shares: 18,
    likes: 7,
    series: { slug: "type-safe-apis", order: 1 },
    title: "Type-safe APIs, part 1: start from the schema",
    description:
      "One zod schema as the single source of truth for validation, types and forms.",
    esTitle: "APIs con tipos seguros, parte 1: empezá por el esquema",
    esDesc:
      "Un esquema de zod como única fuente de verdad para validación, tipos y formularios.",
    content: body(
      [
        "## Why a schema first",
        "Types disappear at runtime. A schema doesn't, so it can check the data that actually arrives.",
      ],
      [
        "## Defining the schema",
        '```ts\nimport * as z from "zod";\n\nexport const postSchema = z.object({\n  title: z.string().min(3),\n  tags: z.array(z.string()).max(5),\n});\n\nexport type PostInput = z.infer<typeof postSchema>;\n```',
      ],
      [
        "### Deriving the type",
        "`z.infer` turns the schema into a TypeScript type, so the two can never drift apart.",
      ],
      [
        "## What's next",
        "In part 2 we use this schema inside a server action.",
      ],
    ),
    esBody: body(
      [
        "## Por qué primero el esquema",
        "Los tipos desaparecen en tiempo de ejecución. Un esquema no, así que puede validar los datos que llegan de verdad.",
      ],
      [
        "## Definiendo el esquema",
        '```ts\nimport * as z from "zod";\n\nexport const postSchema = z.object({\n  title: z.string().min(3),\n  tags: z.array(z.string()).max(5),\n});\n```',
      ],
      [
        "### Derivando el tipo",
        "`z.infer` convierte el esquema en un tipo de TypeScript, así nunca se desincronizan.",
      ],
      [
        "## Lo que sigue",
        "En la parte 2 usamos este esquema en una server action.",
      ],
    ),
  },
  {
    slug: "type-safe-apis-2-server-actions",
    category: "web-development",
    daysAgo: 10,
    readingTime: "8 min",
    tags: ["typescript", "nextjs", "react"],
    views: 288,
    shares: 9,
    likes: 4,
    series: { slug: "type-safe-apis", order: 2 },
    title: "Type-safe APIs, part 2: server actions that can't lie",
    description:
      "Validate FormData with the same schema and return typed results instead of throwing.",
    esTitle: "APIs con tipos seguros, parte 2: server actions que no mienten",
    esDesc:
      "Validá FormData con el mismo esquema y devolvé resultados tipados en lugar de lanzar errores.",
    content: body(
      [
        "## The action",
        '```ts\n"use server";\n\nexport async function createPost(_prev: unknown, formData: FormData) {\n  const parsed = postSchema.safeParse(Object.fromEntries(formData));\n  if (!parsed.success) return { error: parsed.error.issues[0].message };\n  return { success: true };\n}\n```',
      ],
      [
        "## Using it from a form",
        "`useActionState` gives you the returned object and a pending flag for free.",
      ],
      [
        "### Never trust the client",
        "Every exported function in a `use server` file is a public endpoint. Validate and authorize inside it.",
      ],
    ),
    esBody: body(
      [
        "## La action",
        '```ts\n"use server";\n\nexport async function createPost(_prev: unknown, formData: FormData) {\n  const parsed = postSchema.safeParse(Object.fromEntries(formData));\n  if (!parsed.success) return { error: parsed.error.issues[0].message };\n  return { success: true };\n}\n```',
      ],
      [
        "## Usándola desde un formulario",
        "`useActionState` te da el objeto devuelto y un estado de carga gratis.",
      ],
      [
        "### Nunca confíes en el cliente",
        "Cada función exportada en un archivo `use server` es un endpoint público. Validá y autorizá adentro.",
      ],
    ),
  },
  {
    slug: "type-safe-apis-3-errors",
    category: "web-development",
    daysAgo: 17,
    readingTime: "5 min",
    tags: ["typescript", "nextjs"],
    views: 196,
    shares: 4,
    likes: 3,
    series: { slug: "type-safe-apis", order: 3 },
    title: "Type-safe APIs, part 3: errors as values",
    description:
      "Expected failures are data. Reserve exceptions for the truly unexpected and let error.tsx catch them.",
    esTitle: "APIs con tipos seguros, parte 3: errores como valores",
    esDesc:
      "Los fallos esperados son datos. Dejá las excepciones para lo inesperado y que error.tsx las atrape.",
    content: body(
      [
        "## Two kinds of failure",
        "A duplicate email is expected. A dropped database connection is not. Treat them differently.",
      ],
      [
        "## A result type",
        "```ts\ntype Result<T> = { ok: true; data: T } | { ok: false; error: string };\n```",
      ],
    ),
    esBody: body(
      [
        "## Dos tipos de fallo",
        "Un email duplicado es esperable. Una conexión caída a la base de datos no. Tratalos distinto.",
      ],
      [
        "## Un tipo resultado",
        "```ts\ntype Result<T> = { ok: true; data: T } | { ok: false; error: string };\n```",
      ],
    ),
  },
  {
    slug: "css-is-finally-good",
    category: "web-development",
    daysAgo: 24,
    readingTime: "6 min",
    tags: ["css", "design-systems"],
    views: 530,
    shares: 22,
    likes: 11,
    title: "CSS is finally good",
    description:
      "Container queries, cascade layers, color-mix and :has() — the language we wished for is here.",
    esTitle: "CSS por fin es bueno",
    esDesc:
      "Container queries, cascade layers, color-mix y :has() — el lenguaje que queríamos ya llegó.",
    content: body(
      [
        "## The shift",
        "For years CSS was something we patched around. Quietly, the platform caught up.",
      ],
      [
        "## Container queries",
        "```css\n.card-list { container-type: inline-size; }\n\n@container (min-width: 40rem) {\n  .card { display: grid; grid-template-columns: 1fr 2fr; }\n}\n```",
      ],
      [
        "### Color, properly",
        "`oklch` and `color-mix` give us perceptually uniform palettes. Theming becomes trivial.",
      ],
    ),
    esBody: body(
      [
        "## El cambio",
        "Durante años CSS fue algo que parchábamos. En silencio, la plataforma se puso al día.",
      ],
      [
        "## Container queries",
        "```css\n.card-list { container-type: inline-size; }\n```",
      ],
      [
        "### Color, como corresponde",
        "`oklch` y `color-mix` nos dan paletas perceptualmente uniformes.",
      ],
    ),
  },
  {
    slug: "the-quiet-power-of-server-components",
    category: "web-development",
    daysAgo: 38,
    readingTime: "8 min",
    tags: ["react", "nextjs", "performance"],
    views: 871,
    shares: 35,
    likes: 19,
    title: "The quiet power of Server Components",
    description:
      "Why moving rendering back to the server is the most interesting shift in frontend in a decade.",
    esTitle: "El poder silencioso de los Server Components",
    esDesc:
      "Por qué volver a renderizar en el servidor es el cambio más interesante del frontend en una década.",
    content: body(
      [
        "## A new old idea",
        "We spent ten years moving everything to the client. Now the pendulum is swinging back.",
      ],
      [
        "## Why this works now",
        "Streaming and granular hydration changed the math. Less JavaScript reaches the browser.",
      ],
      [
        "### The trade-offs",
        "You give up some interactivity at the page boundary in exchange for a much lighter bundle.",
      ],
    ),
    esBody: body(
      [
        "## Una idea vieja y nueva",
        "Pasamos diez años moviendo todo al cliente. Ahora el péndulo vuelve.",
      ],
      [
        "## Por qué funciona ahora",
        "El streaming y la hidratación granular cambiaron las cuentas. Llega menos JavaScript al navegador.",
      ],
      [
        "### Las concesiones",
        "Perdés algo de interactividad a cambio de un bundle mucho más liviano.",
      ],
    ),
  },
  {
    slug: "godot-state-machines",
    category: "game-development",
    daysAgo: 12,
    readingTime: "7 min",
    tags: ["godot", "gdscript"],
    views: 344,
    shares: 12,
    likes: 9,
    title: "State machines for Godot characters",
    description:
      "Replace a growing tangle of booleans with a small, testable state machine in GDScript.",
    esTitle: "Máquinas de estado para personajes en Godot",
    esDesc:
      "Reemplazá una maraña de booleanos con una máquina de estados chica y testeable en GDScript.",
    content: body(
      [
        "## The boolean trap",
        "`is_jumping`, `is_attacking`, `is_hurt`… every new flag doubles the number of combinations.",
      ],
      [
        "## A minimal state machine",
        "```gdscript\nextends Node\n\nvar state: State\n\nfunc change_to(next: State) -> void:\n\tstate.exit()\n\tstate = next\n\tstate.enter()\n```",
      ],
      [
        "### One script per state",
        "Each state owns its input handling and animation, so adding one never touches the others.",
      ],
    ),
    esBody: body(
      [
        "## La trampa de los booleanos",
        "`is_jumping`, `is_attacking`, `is_hurt`… cada bandera nueva duplica las combinaciones.",
      ],
      [
        "## Una máquina de estados mínima",
        "```gdscript\nextends Node\n\nvar state: State\n```",
      ],
      [
        "### Un script por estado",
        "Cada estado maneja su input y su animación, así agregar uno nunca toca a los demás.",
      ],
    ),
  },
  {
    slug: "rigodev-this-site",
    category: "showcase",
    daysAgo: 6,
    readingTime: "4 min",
    tags: ["nextjs", "prisma", "react"],
    views: 158,
    shares: 6,
    likes: 5,
    title: "RigoDev: this site",
    description:
      "A bilingual blog with MDX in the database, a news feed from official sources and a tiny admin.",
    esTitle: "RigoDev: este sitio",
    esDesc:
      "Un blog bilingüe con MDX en la base de datos, noticias de fuentes oficiales y un admin chiquito.",
    project: {
      status: "LIVE",
      role: "Solo developer",
      year: 2026,
      stack: "Next.js, React, Prisma, PostgreSQL, Tailwind CSS",
      highlights:
        "MDX compiled per request\nEnglish and Spanish content\nNews from official feeds\nSQLite for local development",
      esHighlights:
        "MDX compilado por request\nContenido en inglés y español\nNoticias de feeds oficiales\nSQLite para desarrollo local",
      repoUrl: "https://github.com/ragnarurban/rigocodes",
    },
    content: body(
      [
        "## Goals",
        "Write about the craft, show side projects and keep up with releases and security advisories in one place.",
      ],
      [
        "## Architecture",
        "Server components read through Prisma; forms post to server actions validated with zod.",
      ],
    ),
    esBody: body(
      [
        "## Objetivos",
        "Escribir sobre el oficio, mostrar proyectos y seguir lanzamientos y avisos de seguridad en un solo lugar.",
      ],
      [
        "## Arquitectura",
        "Los server components leen con Prisma; los formularios usan server actions validadas con zod.",
      ],
    ),
  },
  {
    slug: "tiny-dungeon-prototype",
    category: "showcase",
    daysAgo: 30,
    readingTime: "5 min",
    tags: ["godot", "gdscript"],
    views: 97,
    shares: 2,
    likes: 2,
    title: "Tiny Dungeon: a roguelike prototype",
    description:
      "A weekend roguelike in Godot: procedural rooms, turn-based combat and one very angry slime.",
    esTitle: "Tiny Dungeon: un prototipo roguelike",
    esDesc:
      "Un roguelike de fin de semana en Godot: salas procedurales, combate por turnos y un slime muy enojado.",
    project: {
      status: "IN_PROGRESS",
      role: "Design and code",
      year: 2026,
      stack: "Godot 4, GDScript, Aseprite",
      highlights: "Procedural room generation\nTurn-based combat\nWeb export",
      esHighlights:
        "Generación procedural de salas\nCombate por turnos\nExportación web",
    },
    content: body(
      [
        "## The idea",
        "Keep the scope tiny: one dungeon, three enemies, a single upgrade path.",
      ],
      [
        "## Room generation",
        "Rooms are stamped from hand-made templates and connected with a random walk.",
      ],
    ),
    esBody: body(
      [
        "## La idea",
        "Mantener el alcance chico: un calabozo, tres enemigos, un solo camino de mejoras.",
      ],
      [
        "## Generación de salas",
        "Las salas salen de plantillas hechas a mano y se conectan con una caminata aleatoria.",
      ],
    ),
  },
];
