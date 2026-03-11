import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, X } from "lucide-react";

type MediaItem = {
  id: string;
  src: string;
  alt: string;
  span: string;
  type: "photo" | "video";
  videoUrl?: string;
};

function getYouTubeId(url: string) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

export function Gallery() {
  const [images, setImages] = useState<MediaItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/media')
      .then(res => res.json())
      .then(data => {
        // Asegurar que se respete el orden de la DB
        setImages(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching media:', err);
        setLoading(false);
      });
  }, []);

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
              className={`relative rounded-2xl overflow-hidden group cursor-pointer ${img.span}`}
              onClick={() => setSelectedItem(img)}
            >
                <img
                  src={img.type === 'video' && img.src.includes('cloudinary.com') ? img.src.replace('/video/upload/', '/video/upload/so_auto/').replace(/\.[^/.]+$/, ".jpg") : img.src}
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

      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 md:p-8"
            onClick={() => setSelectedItem(null)}
          >
            <motion.button
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute top-6 right-6 p-2 text-white hover:text-orange-500 transition-colors z-50"
              onClick={() => setSelectedItem(null)}
            >
              <X className="w-8 h-8" />
            </motion.button>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative max-w-5xl w-full h-full flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {selectedItem.type === "video" ? (
                selectedItem.videoUrl?.includes("youtube.com") || selectedItem.videoUrl?.includes("youtu.be") ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${getYouTubeId(selectedItem.videoUrl)}?autoplay=1`}
                    title={selectedItem.alt}
                    className="w-full aspect-video rounded-xl shadow-2xl"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={selectedItem.videoUrl}
                    controls
                    autoPlay
                    className="max-w-full max-h-full rounded-xl shadow-2xl"
                  />
                )
              ) : (
                <img
                  src={selectedItem.src}
                  alt={selectedItem.alt}
                  className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
                />
              )}
              
              <div className="absolute -bottom-12 left-0 right-0 text-center">
                <p className="text-white text-lg font-medium">{selectedItem.alt}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
