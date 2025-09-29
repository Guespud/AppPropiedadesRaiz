import React from "react";
import BackButton from "../ui/BackButton";

export type Experiencia = {
  rol: string;
  empresa: string;
  periodo: string;
  puntos: string[];
};
export type Educacion = {
  titulo: string;
  institucion: string;
  periodo: string;
};

const HV = {
  nombre: "ALEJANDRO GUESPUD DÍAZ",
  titulo: "Desarrollador Full Stack",
  ubicacion: "Palmira, Valle, Colombia",
  email: "alejo.habbacuc@gmail.com",
  telefono: "(+57) 317 540 4432",
  linkedin: "https://linkedin.com/in/alejandro-guespud",
  github: "https://github.com/",
  resumen:
    "Desarrollador Full Stack con más de 5 años de experiencia en el diseño e implementación de soluciones escalables, seguras y de alto rendimiento. Experto en desarrollo frontend y backend, arquitecturas basadas en la nube y metodologías ágiles. Trayectoria comprobada liderando equipos técnicos, optimizando plataformas y desarrollando integraciones para el sector financiero y gubernamental. Foco en usabilidad, escalabilidad y mejora continua.",
  habilidades: [
    "Lenguajes: JavaScript (ES6+), Java, PHP, C#, SQL, .NET",
    "Frontend: React.js, React Native, Angular, Vue.js, Redux",
    "Backend: Node.js, Spring Boot, .NET, PHP",
    "Bases de datos: PostgreSQL, SQL Server",
    "Herramientas: Docker, Git, Figma",
    "Metodologías: Ágil, Scrum",
  ],
  idiomas: ["Español: Nativo", "Inglés: Intermedio (B1–B2)"],
  experiencia: [
    {
      rol: "Desarrollador Full Stack",
      empresa: "Bitrus Exchange (Ciudad de México, México)",
      periodo: "Jun 2022 – Presente",
      puntos: [
        "Mantuve y optimicé una plataforma fintech que procesa +50,000 transacciones mensuales con 99.9% de disponibilidad.",
        "Mejoré la tasa de éxito de transacciones en 15% al integrar pasarelas de pago (Mastercard y propias).",
        "Reduje en 30% las quejas de usuarios móviles con rediseño mobile-first.",
        "Desplegué 10+ microservicios críticos, reduciendo el tiempo de procesamiento de transacciones en 25%.",
      ],
    },
    {
      rol: "Desarrollador Full Stack Senior",
      empresa: "ICA – Instituto Colombiano Agropecuario (Bogotá, Colombia)",
      periodo: "Ago 2023 – Dic 2024",
      puntos: [
        "Lideré un equipo de 6 desarrolladores en la construcción de una plataforma nacional de catalogación de plagas utilizada por +5,000 profesionales.",
        "Incrementé la escalabilidad y estabilidad del sistema en 40% mediante microservicios y contenedores con Docker.",
        "Reduje el tiempo de inactividad de 8h/mes a menos de 1h/mes con monitoreo avanzado e infraestructura optimizada.",
        "Aceleré la entrega de funcionalidades en 30% al definir arquitectura técnica y aplicar metodologías ágiles.",
      ],
    },
    {
      rol: "Desarrollador Front-End",
      empresa: "EstraDigital (Cali, Colombia)",
      periodo: "Nov 2020 – Jun 2022",
      puntos: [
        "Desarrollé un generador de tiendas virtuales gubernamental usado por +200 emprendedores, habilitando ventas digitales.",
        "Diseñé e implementé 15+ landing pages responsivas en React, aumentando la interacción de clientes en 20%.",
        "Integré plataformas de pago seguras, reduciendo fallos en transacciones en 18%.",
        "Implementé funcionalidades de gestión de rutas en tiempo real, aumentando la eficiencia operativa en 25%.",
      ],
    },
    {
      rol: "Instructor de Desarrollo de Software",
      empresa: "SENA – Servicio Nacional de Aprendizaje (Palmira, Colombia)",
      periodo: "Ago 2021 – Sep 2023",
      puntos: [
        "Formé a 200+ estudiantes en programación, bases de datos y metodologías ágiles.",
        "Diseñé y ejecuté 10+ programas de formación, incrementando la inserción laboral en 15%.",
        "Guié proyectos académicos alineados con estándares de la industria, mejorando la competencia técnica.",
      ],
    },
    {
      rol: "Desarrollador Web",
      empresa: "Play Technologies (Cali, Colombia)",
      periodo: "Oct 2019 – Oct 2020",
      puntos: [
        "Desarrollé una aplicación de apuestas con transacciones seguras, usada por +1,000 usuarios diarios.",
        "Construí servicios backend para resultados en tiempo real y pagos automáticos, reduciendo errores en 20%.",
        "Implementé un panel administrativo que redujo tareas manuales en 30%.",
      ],
    },
    {
      rol: "Profesor de Informática",
      empresa: "Universidad Santiago de Cali (Cali, Colombia)",
      periodo: "Ago 2020 – Abr 2021",
      puntos: [
        "Dicté fundamentos de programación y herramientas ofimáticas a 100+ estudiantes.",
        "Implementé planes de aprendizaje estructurados, mejorando la tasa de aprobación en 12%.",
      ],
    },
  ] as Experiencia[],
  educacion: [
    {
      titulo: "Ingeniería de Sistemas (Pregrado)",
      institucion: "CUN – Corporación Unificada Nacional (Bogotá, Colombia)",
      periodo: "",
    },
    {
      titulo: "Tecnología en Análisis y Desarrollo de Sistemas de Información",
      institucion: "SENA – Caldas, Antioquia",
      periodo: "2018 – 2020",
    },
    {
      titulo: "Certificación Scrum Master",
      institucion: "Certiprof",
      periodo: "Mayo 2024",
    },
  ] as Educacion[],
};

export const Prueba = () => {
  const [hv, setHv] = React.useState(HV);

  React.useEffect(() => {
    fetch("/AlejandroGuespud-ES.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("No JSON"))))
      .then((data) => {
        setHv((prev) => ({ ...prev, ...data }));
      })
      .catch(() => void 0);
  }, []);

  const pdfUrl = "/AlejandroGuespud-ES.pdf";

  return (
    <div className="mx-auto max-w-6xl p-4 space-y-4">
      <div className="mb-2">
        <BackButton className="w-40 sm:w-48" />
      </div>
      <section className="bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-slate-800">
          App de Propiedades — Presentación
        </h1>
        <p className="text-gray-600 mt-2">
          Esta aplicación permite gestionar inmuebles: crear, listar, filtrar,
          ver detalle, actualizar y eliminar propiedades. Construida con React +
          TypeScript + Vite y TailwindCSS v4, integra formularios con React Hook
          Form y un hook de red reutilizable para comunicarse con el backend.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div className="rounded-xl border border-gray-200 p-4">
            <h2 className="text-lg font-semibold text-slate-800">
              Características principales
            </h2>
            <ul className="mt-2 list-disc pl-5 text-gray-700 space-y-1">
              <li>Listado con filtros (nombre, dirección, rango de precio).</li>
              <li>
                Detalle de inmueble con acciones de Actualizar y Eliminar.
              </li>
              <li>
                Creación y edición con validación, subida de imagen y
                confirmación mediante modal reutilizable.
              </li>
              <li>
                UX con loaders: inline y overlay al volver a /properties tras
                actualizar/eliminar.
              </li>
            </ul>
          </div>
          <div className="rounded-xl border border-gray-200 p-4">
            <h2 className="text-lg font-semibold text-slate-800">
              Tecnologías
            </h2>
            <ul className="mt-2 list-disc pl-5 text-gray-700 space-y-1">
              <li>React 18 + TypeScript estricto</li>
              <li>Vite 7, TailwindCSS v4</li>
              <li>
                React Hook Form, componentes reutilizables (ConfirmModal,
                BackButton)
              </li>
              <li>
                Hook de red genérico useFetch con soporte a multipart/form-data
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{hv.nombre}</h2>
            <p className="text-slate-700">{hv.titulo}</p>
            <p className="text-gray-500 text-sm mt-1">
              {hv.ubicacion} • {hv.telefono}
            </p>
            <div className="flex flex-wrap gap-3 text-sm mt-2">
              <a
                href={`mailto:${hv.email}`}
                className="text-slate-700 hover:text-slate-900 underline"
              >
                {hv.email}
              </a>
              <a
                href={hv.linkedin}
                target="_blank"
                rel="noreferrer"
                className="text-slate-700 hover:text-slate-900 underline"
              >
                LinkedIn
              </a>
              <a
                href={hv.github}
                target="_blank"
                rel="noreferrer"
                className="text-slate-700 hover:text-slate-900 underline"
              >
                GitHub
              </a>
            </div>
          </div>
          <div className="shrink-0">
            <a
              href={pdfUrl}
              className="px-4 py-2 rounded-lg bg-slate-800 text-white font-semibold shadow-md hover:bg-slate-700"
              download
            >
              Descargar PDF
            </a>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <h3 className="text-lg font-semibold text-slate-800">Resumen</h3>
            <p className="mt-2 text-gray-700 leading-relaxed">{hv.resumen}</p>

            <h3 className="text-lg font-semibold text-slate-800 mt-6">
              Experiencia
            </h3>
            <div className="mt-2 space-y-4">
              {hv.experiencia.map((exp: Experiencia, idx: number) => (
                <div
                  key={idx}
                  className="border border-gray-200 rounded-xl p-4"
                >
                  <span className="text-sm text-gray-500">{exp.periodo}</span>
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-900">
                      {exp.rol} — {exp.empresa}
                    </p>
                  </div>
                  <ul className="mt-2 list-disc pl-5 text-gray-700 space-y-1">
                    {exp.puntos.map((p: string, i: number) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="md:col-span-1">
            <h3 className="text-lg font-semibold text-slate-800">
              Habilidades
            </h3>
            <ul className="mt-2 text-gray-700 space-y-1 list-disc pl-5">
              {hv.habilidades.map((h: string, i: number) => (
                <li key={i}>{h}</li>
              ))}
            </ul>

            <h3 className="text-lg font-semibold text-slate-800 mt-6">
              Educación
            </h3>
            <ul className="mt-2 text-gray-700 space-y-2">
              {hv.educacion.map((e: Educacion, i: number) => (
                <li key={i}>
                  <p className="font-medium text-slate-900">{e.titulo}</p>
                  <p className="text-sm text-gray-600">
                    {e.institucion}
                    {e.periodo ? " • " + e.periodo : ""}
                  </p>
                </li>
              ))}
            </ul>

            <h3 className="text-lg font-semibold text-slate-800 mt-6">
              Idiomas
            </h3>
            <ul className="mt-2 text-gray-700 space-y-1 list-disc pl-5">
              {hv.idiomas?.map((idioma: string, i: number) => (
                <li key={i}>{idioma}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
