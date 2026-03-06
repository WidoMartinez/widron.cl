import { motion } from "motion/react";
import { Camera, Video, Map, Building, ShieldCheck, Zap } from "lucide-react";

const features = [
  {
    icon: <Video className="w-8 h-8 text-orange-500" />,
    title: "Filmación 4K y 5K",
    description:
      "Calidad cinematográfica para tus proyectos inmobiliarios, eventos o corporativos.",
  },
  {
    icon: <Camera className="w-8 h-8 text-orange-500" />,
    title: "Fotografía Aérea de Alta Resolución",
    description:
      "Capturas nítidas y detalladas para marketing, inspección o recuerdos inolvidables.",
  },
  {
    icon: <Building className="w-8 h-8 text-orange-500" />,
    title: "Inspección de Obras",
    description:
      "Monitoreo de avances de construcción con precisión y seguridad desde el aire.",
  },
  {
    icon: <Map className="w-8 h-8 text-orange-500" />,
    title: "Medición de Terrenos",
    description:
      "Levantamientos topográficos y fotogrametría para análisis detallado de propiedades.",
  },
  {
    icon: <ShieldCheck className="w-8 h-8 text-orange-500" />,
    title: "Pilotos Certificados DGAC",
    description:
      "Operaciones seguras y legales bajo la normativa aeronáutica chilena vigente.",
  },
  {
    icon: <Zap className="w-8 h-8 text-orange-500" />,
    title: "Entrega Rápida",
    description:
      "Edición profesional y entrega de material en tiempos récord para tus campañas.",
  },
];

export function Features() {
  return (
    <section
      id="servicios"
      className="py-24 bg-neutral-950 relative overflow-hidden"
    >
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
      <div className="absolute -left-40 top-40 w-80 h-80 bg-orange-500/10 rounded-full blur-[100px]"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-bold tracking-widest text-orange-500 uppercase mb-3">
            Nuestros Servicios
          </h2>
          <h3 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Tecnología aérea al servicio de tu proyecto
          </h3>
          <p className="text-neutral-400 text-lg">
            En Drontec combinamos equipos de última generación con experiencia
            técnica para entregar resultados excepcionales en Temuco y toda la
            Araucanía.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="p-8 rounded-2xl bg-neutral-900/50 border border-white/5 hover:border-orange-500/30 transition-colors group"
            >
              <div className="mb-6 p-4 bg-neutral-950 rounded-xl inline-block border border-white/5 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h4 className="text-xl font-bold text-white mb-3">
                {feature.title}
              </h4>
              <p className="text-neutral-400 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
