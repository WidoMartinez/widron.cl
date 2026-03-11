import React, { useState, useEffect } from 'react';
import { Upload, Link as LinkIcon, Image as ImageIcon, Video, Trash2, Edit2, Check, X, GripVertical } from 'lucide-react';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';

type MediaItem = {
  id: string;
  src: string;
  alt: string;
  span: string;
  type: 'photo' | 'video';
  videoUrl?: string;
  createdAt: string;
};

interface SortableMediaItemProps {
  key: string;
  item: MediaItem;
  editingId: string | null;
  editAlt: string;
  editSpan: string;
  setEditAlt: (val: string) => void;
  setEditSpan: (val: string) => void;
  handleUpdate: (id: string) => void;
  setEditingId: (id: string | null) => void;
  startEditing: (item: MediaItem) => void;
  handleDelete: (id: string) => void;
}

function SortableMediaItem({ 
  item, 
  editingId, 
  editAlt, 
  editSpan, 
  setEditAlt, 
  setEditSpan, 
  handleUpdate, 
  setEditingId, 
  startEditing, 
  handleDelete 
}: SortableMediaItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div 
      ref={setNodeRef}
      style={style}
      className={`relative rounded-2xl overflow-hidden group bg-neutral-900 border border-neutral-800 transition-all ${item.span} ${editingId === item.id ? 'ring-2 ring-orange-500' : ''}`}
    >
      <img 
        src={item.type === 'video' && item.src.includes('cloudinary.com') ? item.src.replace('/video/upload/', '/video/upload/so_auto/').replace(/\.[^/.]+$/, ".jpg") : item.src} 
        alt={item.alt} 
        className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity"
      />

      {/* Handle de Arrastre */}
      <div 
        {...attributes} 
        {...listeners}
        className="absolute top-2 left-2 p-1.5 bg-black/60 text-white hover:bg-orange-500 rounded-lg cursor-grab active:cursor-grabbing z-20"
      >
        <GripVertical size={16} />
      </div>

      {/* Controles de Acción */}
      <div className="absolute top-2 right-2 flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity z-20">
        {editingId === item.id ? (
          <>
            <button 
              onClick={() => handleUpdate(item.id)}
              className="p-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              <Check size={16} />
            </button>
            <button 
              onClick={() => setEditingId(null)}
              className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              <X size={16} />
            </button>
          </>
        ) : (
          <>
            <button 
              onClick={() => startEditing(item)}
              className="p-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Edit2 size={16} />
            </button>
            <button 
              onClick={() => handleDelete(item.id)}
              className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>

      {/* Formulario de Edición In-line */}
      <div className="absolute inset-x-0 bottom-0 bg-neutral-900/90 backdrop-blur-sm p-3 border-t border-neutral-800 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
        {editingId === item.id ? (
          <div className="space-y-2">
             <input
              type="text"
              value={editAlt}
              onChange={(e) => setEditAlt(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-xs text-white outline-none"
            />
            <select
              value={editSpan}
              onChange={(e) => setEditSpan(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-xs text-white outline-none"
            >
              <option value="col-span-1 row-span-1">1x1</option>
              <option value="col-span-2 row-span-1">2x1</option>
              <option value="col-span-1 row-span-2">1x2</option>
              <option value="col-span-2 row-span-2">2x2</option>
            </select>
          </div>
        ) : (
          <div>
            <p className="text-white text-xs font-medium truncate">{item.alt}</p>
            <p className="text-neutral-500 text-[10px]">{item.type === 'photo' ? 'Imagen' : 'Video'}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState('');
  const [type, setType] = useState<'photo' | 'video' | 'video_url'>('photo');
  const [videoUrl, setVideoUrl] = useState('');
  const [span, setSpan] = useState('col-span-1 row-span-1');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAlt, setEditAlt] = useState('');
  const [editSpan, setEditSpan] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const fetchMedia = async () => {
    try {
      const res = await fetch('/api/media');
      const data = await res.json();
      setMediaList(data);
    } catch (err) {
      console.error('Error fetching media:', err);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('alt', alt);
      formData.append('type', type);
      formData.append('span', span);
      
      if (type === 'video_url') {
        formData.append('videoUrl', videoUrl);
      } else if (file) {
        formData.append('file', file);
      } else {
        throw new Error('Debes seleccionar un archivo o ingresar una URL.');
      }

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Error al subir el archivo');

      setMessage('Archivo subido exitosamente!');
      setFile(null);
      setAlt('');
      setVideoUrl('');
      fetchMedia();
    } catch (err: any) {
      setMessage(err.message || 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este elemento?')) return;
    
    try {
      const res = await fetch(`/api/media/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      fetchMedia();
    } catch (err) {
      alert('Error eliminando el material');
    }
  };

  const startEditing = (item: MediaItem) => {
    setEditingId(item.id);
    setEditAlt(item.alt);
    setEditSpan(item.span);
  };

  const handleUpdate = async (id: string) => {
    try {
      const res = await fetch(`/api/media/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alt: editAlt, span: editSpan }),
      });
      if (!res.ok) throw new Error('Error al actualizar');
      setEditingId(null);
      fetchMedia();
    } catch (err) {
      alert('Error actualizando el material');
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = mediaList.findIndex((item) => item.id === active.id);
      const newIndex = mediaList.findIndex((item) => item.id === over.id);
      
      const newItems = arrayMove(mediaList, oldIndex, newIndex) as MediaItem[];
      setMediaList(newItems);

      const itemsToUpdate = newItems.map((item, i) => ({
        id: item.id,
        sortOrder: i
      }));

      try {
        const res = await fetch('/api/media/reorder', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: itemsToUpdate }),
        });
        if (!res.ok) throw new Error('Error al reordenar');
      } catch (err) {
        alert('Error al guardar el nuevo orden');
        fetchMedia();
      }
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 pt-24 px-4 sm:px-6 lg:px-8 text-neutral-50 relative">
       {/* Background pattern similar to contact section */}
       <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
      </div>
      
      <div className="max-w-3xl mx-auto relative z-10">
        <h2 className="text-3xl md:text-5xl font-bold text-white mb-8 tracking-tight">Administrar <span className="text-orange-500">Galería</span></h2>
        
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-xl mb-12">
          <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
            <Upload className="text-orange-500" /> Subir Nuevo Medio
          </h3>
          
          <form onSubmit={handleUpload} className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setType('photo')}
                className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-colors ${type === 'photo' ? 'border-orange-500 bg-orange-500/10 text-orange-500' : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'}`}
              >
                <ImageIcon /> Foto
              </button>
              <button
                type="button"
                onClick={() => setType('video')}
                className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-colors ${type === 'video' ? 'border-orange-500 bg-orange-500/10 text-orange-500' : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'}`}
              >
                <Video /> Video Corto
              </button>
              <button
                type="button"
                onClick={() => setType('video_url')}
                className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-colors ${type === 'video_url' ? 'border-orange-500 bg-orange-500/10 text-orange-500' : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'}`}
              >
                <LinkIcon /> YouTube
              </button>
            </div>

            {type === 'video_url' ? (
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">URL del Video (YouTube)</label>
                <input
                  type="text"
                  required
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Archivo (Imagen/Video)</label>
                <input
                  type="file"
                  required
                  accept={type === 'photo' ? 'image/*' : 'video/*'}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-500/10 file:text-orange-500 hover:file:bg-orange-500/20"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-2">Título / Descripción</label>
              <input
                type="text"
                required
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                placeholder="Ej. Vista aérea de Santiago"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-2">Tamaño en Grilla</label>
              <select
                value={span}
                onChange={(e) => setSpan(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
              >
                <option value="col-span-1 row-span-1">Pequeño (1x1)</option>
                <option value="col-span-2 row-span-1">Ancho (2x1)</option>
                <option value="col-span-1 row-span-2">Alto (1x2)</option>
                <option value="col-span-2 row-span-2">Grande (2x2)</option>
              </select>
            </div>

            {message && (
              <div className={`p-4 rounded-xl ${message.includes('Error') ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-green-500/10 text-green-500 border border-green-500/20'}`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-4 px-6 rounded-xl transition-all duration-300 transform hover:-translate-y-1 shadow-lg shadow-orange-500/25 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
              ) : (
                <>Subir Medio</>
              )}
            </button>
          </form>
        </div>

        {/* Sección de Gestión Visual */}
        <div className="mb-24">
          <h3 className="text-xl font-bold mb-8 text-white flex items-center gap-2">
            Distribución de la Galería <span className="text-xs font-normal text-neutral-500">(Arrastra para reordenar)</span>
          </h3>

          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToWindowEdges]}
          >
            <SortableContext 
              items={mediaList.map(i => i.id)}
              strategy={rectSortingStrategy}
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
                {mediaList.map((item) => (
                  <SortableMediaItem
                    key={item.id}
                    item={item}
                    editingId={editingId}
                    editAlt={editAlt}
                    editSpan={editSpan}
                    setEditAlt={setEditAlt}
                    setEditSpan={setEditSpan}
                    handleUpdate={handleUpdate}
                    setEditingId={setEditingId}
                    startEditing={startEditing}
                    handleDelete={handleDelete}
                  />
                ))}

                {mediaList.length === 0 && (
                  <div className="col-span-full py-12 text-center text-neutral-500 bg-neutral-950/50 border border-dashed border-neutral-800 rounded-2xl">
                    No hay material en la galería aún.
                  </div>
                )}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      </div>
    </div>
  );
}
