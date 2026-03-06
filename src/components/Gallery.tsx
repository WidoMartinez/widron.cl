import { motion } from "motion/react";
import { Play } from "lucide-react";

const images = [
  {
    src: "https://images.unsplash.com/photo-1506905925246-221c62810272?q=80&w=800&auto=format&fit=crop",
    alt: "Vista aérea de bosque",
    span: "col-span-1 row-span-2",
    type: "photo",
  },
  {
    src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=800&auto=format&fit=crop",
    alt: "Edificios corporativos",
    span: "col-span-2 row-span-1",
    type: "video",
  },
  {
    src: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop",
    alt: "Terreno agrícola",
    span: "col-span-1 row-span-1",
    type: "photo",
  },
  {
    src: "https://images.unsplash.com/photo-1473221326025-9183b464bb7e?q=80&w=800&auto=format&fit=crop",
    alt: "Carretera desde el aire",
    span: "col-span-1 row-span-1",
    type: "photo",
  },
  {
    src: "https://images.unsplash.com/photo-1503694978374-8a2fa686963a?q=80&w=800&auto=format&fit=crop",
    alt: "Construcción",
    span: "col-span-2 row-span-1",
    type: "video",
  },
];

export function Gallery() {
  return (
    <section id="portafolio" className="py-24 bg-neutral-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-bold tracking-widest text-orange-500 uppercase mb-3">
            Portafolio
          </h2>
          <h3 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Nuestra visión desde el cielo
          </h3>
          <p className="text-neutral-400 text-lg">
            Explora algunos de nuestros trabajos recientes en fotografía y
            filmación aérea.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
          {images.map((img, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative rounded-2xl overflow-hidden group ${img.span}`}
            >
              <img
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                <span className="text-white font-medium">{img.alt}</span>
              </div>
              {img.type === "video" && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:bg-orange-500 transition-colors duration-300">
                    <Play className="w-5 h-5 text-white ml-1" />
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
