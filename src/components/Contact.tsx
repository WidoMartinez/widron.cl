import { motion } from "motion/react";
import { Send, Phone, Mail, MapPin } from "lucide-react";
import React, { useState } from "react";

export function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    service: "",
    message: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar nombre y mensaje al menos
    if (!formData.name || !formData.message) {
      alert("Por favor ingresa al menos tu nombre y el mensaje del proyecto.");
      return;
    }

    const tel = "56964355581"; // Sin el +
    const text = `Hola *Widron*! 👋%0A%0AMi nombre es *${formData.name}*.%0AEstoy interesado en sus servicios de drones.%0A%0A*Detalles:*%0A- Teléfono: ${formData.phone || "No indicado"}%0A- Email: ${formData.email || "No indicado"}%0A- Servicio de interés: ${formData.service || "No especificado"}%0A%0A*Mensaje:*%0A${formData.message}`;
    
    const whatsappUrl = `https://wa.me/${tel}?text=${text}`;
    window.open(whatsappUrl, "_blank");
  };
  return (
    <section
      id="contacto"
      className="py-24 bg-neutral-900 relative border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-sm font-bold tracking-widest text-orange-500 uppercase mb-3">
              Contacto
            </h2>
            <h3 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
              Cotiza tu vuelo hoy mismo
            </h3>
            <p className="text-neutral-400 text-lg mb-12">
              Déjanos tus datos y el tipo de proyecto que necesitas. Te
              contactaremos a la brevedad con una propuesta a medida para Temuco
              y la región de La Araucanía.
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">
                    Teléfono / WhatsApp
                  </h4>
                  <p className="text-neutral-400">+56964355581</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">Email</h4>
                  <p className="text-neutral-400">contacto@widron.cl</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">Ubicación Base</h4>
                  <p className="text-neutral-400">
                    Temuco, Región de La Araucanía, Chile.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-neutral-950 p-8 md:p-10 rounded-3xl border border-white/5 shadow-2xl"
          >
            <form className="space-y-6" onSubmit={handleWhatsAppSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="name"
                    className="text-sm font-medium text-neutral-400"
                  >
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                    placeholder="Ej. Juan Pérez"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="phone"
                    className="text-sm font-medium text-neutral-400"
                  >
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                    placeholder="+56 9..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-neutral-400"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                  placeholder="tu@email.com"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="service"
                  className="text-sm font-medium text-neutral-400"
                >
                  Servicio de interés
                </label>
                <select
                  id="service"
                  value={formData.service}
                  onChange={handleInputChange}
                  className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors appearance-none"
                >
                  <option value="">Selecciona un pack o servicio...</option>
                  <option value="basico">Pack Básico</option>
                  <option value="pro">Pack Pro</option>
                  <option value="premium">Pack Premium</option>
                  <option value="inspeccion">Inspección de Obras</option>
                  <option value="otro">Otro</option>
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="message"
                  className="text-sm font-medium text-neutral-400"
                >
                  Detalles del proyecto
                </label>
                <textarea
                  id="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleInputChange}
                  className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors resize-none"
                  placeholder="Cuéntanos dónde es, qué necesitas grabar, fechas estimadas..."
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)] hover:shadow-[0_0_30px_rgba(249,115,22,0.5)]"
              >
                Enviar Cotización
                <Send className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
