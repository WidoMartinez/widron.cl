import { motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";

const packs = [
  {
    name: "Pack Básico",
    price: "Desde $80.000",
    description: "Ideal para propiedades pequeñas o registros rápidos.",
    features: [
      "1 Vuelo de 20 minutos",
      "10 Fotografías aéreas editadas",
      "1 Video corto (1 min) sin editar",
      "Entrega digital en 48 hrs",
      "Piloto certificado",
    ],
    popular: false,
    cta: "Cotizar Básico",
  },
  {
    name: "Pack Pro",
    price: "Desde $150.000",
    description: "Perfecto para marketing inmobiliario y eventos medianos.",
    features: [
      "2 Vuelos (40 min total)",
      "20 Fotografías aéreas editadas",
      "Video editado (2-3 min) con música",
      "Tomas en 4K",
      "Entrega digital en 72 hrs",
      "Piloto certificado",
    ],
    popular: true,
    cta: "Cotizar Pro",
  },
  {
    name: "Pack Premium",
    price: "Cotizar",
    description:
      "Cobertura completa para grandes obras, corporativos o eventos masivos.",
    features: [
      "Media jornada o jornada completa",
      "Fotografías ilimitadas editadas",
      "Video cinemático editado a medida",
      "Inclusión de tomas terrestres (opcional)",
      "Levantamiento fotogramétrico (opcional)",
      "Entrega prioritaria",
    ],
    popular: false,
    cta: "Cotizar Premium",
  },
];

export function Pricing() {
  return (
    <section id="packs" className="py-24 bg-neutral-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-bold tracking-widest text-orange-500 uppercase mb-3">
            Packs de Vuelo
          </h2>
          <h3 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Planes diseñados para cada necesidad
          </h3>
          <p className="text-neutral-400 text-lg">
            Elige el pack que mejor se adapte a tu proyecto. Operamos
            principalmente en Temuco, Padre Las Casas, Villarrica, Pucón y
            alrededores.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {packs.map((pack, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative p-8 rounded-3xl border flex flex-col h-full ${
                pack.popular
                  ? "bg-neutral-950 border-orange-500 shadow-[0_0_30px_rgba(249,115,22,0.15)]"
                  : "bg-neutral-950/50 border-white/10"
              }`}
            >
              {pack.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-orange-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  Más Solicitado
                </div>
              )}

              <div className="mb-8">
                <h4 className="text-2xl font-bold text-white mb-2">
                  {pack.name}
                </h4>
                <p className="text-neutral-400 text-sm h-10">
                  {pack.description}
                </p>
                <div className="mt-6">
                  <span className="text-4xl font-bold text-white">
                    {pack.price}
                  </span>
                  {pack.price !== "Cotizar" && (
                    <span className="text-neutral-500 ml-2">CLP</span>
                  )}
                </div>
              </div>

              <ul className="space-y-4 mb-8 flex-grow">
                {pack.features.map((feature, fIndex) => (
                  <li
                    key={fIndex}
                    className="flex items-start gap-3 text-neutral-300"
                  >
                    <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <a
                href="#contacto"
                className={`w-full py-4 rounded-xl text-center font-bold transition-all ${
                  pack.popular
                    ? "bg-orange-500 hover:bg-orange-600 text-white shadow-lg"
                    : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
                }`}
              >
                {pack.cta}
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
