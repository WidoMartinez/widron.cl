import { Plane, Instagram, Facebook, Linkedin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-neutral-950 border-t border-white/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <Plane className="w-8 h-8 text-orange-500" />
              <span className="text-2xl font-bold tracking-tighter text-white">
                DRONTEC
              </span>
            </div>
            <p className="text-neutral-400 max-w-sm mb-6">
              Especialistas en servicios aéreos con drones en Temuco y la Región
              de La Araucanía. Elevamos la perspectiva de tu negocio.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-neutral-900 flex items-center justify-center text-neutral-400 hover:text-orange-500 hover:bg-neutral-800 transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-neutral-900 flex items-center justify-center text-neutral-400 hover:text-orange-500 hover:bg-neutral-800 transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-neutral-900 flex items-center justify-center text-neutral-400 hover:text-orange-500 hover:bg-neutral-800 transition-colors"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">
              Enlaces Rápidos
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="#servicios"
                  className="text-neutral-400 hover:text-orange-500 transition-colors"
                >
                  Servicios
                </a>
              </li>
              <li>
                <a
                  href="#packs"
                  className="text-neutral-400 hover:text-orange-500 transition-colors"
                >
                  Packs de Vuelo
                </a>
              </li>
              <li>
                <a
                  href="#portafolio"
                  className="text-neutral-400 hover:text-orange-500 transition-colors"
                >
                  Portafolio
                </a>
              </li>
              <li>
                <a
                  href="#contacto"
                  className="text-neutral-400 hover:text-orange-500 transition-colors"
                >
                  Contacto
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">
              Servicios
            </h4>
            <ul className="space-y-3">
              <li className="text-neutral-400">Filmación Inmobiliaria</li>
              <li className="text-neutral-400">Inspección de Obras</li>
              <li className="text-neutral-400">Eventos Privados</li>
              <li className="text-neutral-400">Fotogrametría</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-neutral-500 text-sm">
            &copy; {new Date().getFullYear()} Drontec. Todos los derechos
            reservados.
          </p>
          <div className="flex gap-6 text-sm text-neutral-500">
            <a href="#" className="hover:text-white transition-colors">
              Términos y Condiciones
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Política de Privacidad
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
