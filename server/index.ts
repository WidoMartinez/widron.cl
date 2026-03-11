import express from 'express';
import cors from 'cors';
import { uploadMedia, cloudinary } from './cloudinary.js';
import db from './db.js';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Servir archivos estáticos del frontend (Vite)
app.use(express.static(path.join(__dirname, '../dist')));

// Obtener todos los medios
app.get('/api/media', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM media ORDER BY sortOrder ASC, createdAt DESC');
    const media = stmt.all();
    res.json(media);
  } catch (error) {
    console.error('Error fetching media:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Subir nuevo medio
// El array de multer espera el campo 'file'
app.post('/api/upload', uploadMedia.single('file'), (req, res) => {
  try {
    const { alt, type, videoUrl, span } = req.body;
    const file = req.file;

    if (!file && type !== 'video_url') {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const id = crypto.randomUUID();
    let src = '';
    let finalVideoUrl = videoUrl || '';
    
    if (file) {
      src = file.path; // URL de Cloudinary
      // Si es un video subido directamente (aunque por simplicidad podemos guardarlo en src)
      if (type === 'video') {
         // Cloudinary guarda el video en src también, podemos usarlo directamente
         finalVideoUrl = src;
      }
    } else if (type === 'video_url') {
      // Si eligen subir solo un link de YouTube
      src = `https://img.youtube.com/vi/${getYouTubeId(finalVideoUrl)}/hqdefault.jpg`;
    }

    const finalType = type === 'video_url' ? 'video' : type || 'photo';

    // Obtener el siguiente orden
    const orderStmt = db.prepare('SELECT MAX(sortOrder) as maxOrder FROM media');
    const { maxOrder } = orderStmt.get() as { maxOrder: number };
    const nextOrder = (maxOrder || 0) + 1;

    const finalSpan = span || 'col-span-1 row-span-1';

    // Insertar en la base de datos
    const insertStmt = db.prepare(`
      INSERT INTO media (id, src, alt, type, videoUrl, span, sortOrder)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertStmt.run(id, src, alt || 'Sin descripción', finalType, finalVideoUrl, finalSpan, nextOrder);

    res.status(201).json({ id, src, alt, type: finalType, videoUrl: finalVideoUrl, span: finalSpan, sortOrder: nextOrder });
  } catch (error) {
    console.error('Error uploading media:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Eliminar medio
app.delete('/api/media/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Buscar el archivo para obtener la URL y borrar de Cloudinary si aplica
    const stmt = db.prepare('SELECT src FROM media WHERE id = ?');
    const media = stmt.get(id) as { src: string } | undefined;

    if (media && media.src.includes('cloudinary.com')) {
      // Extraer public_id de la URL de Cloudinary
      // Ej: https://res.cloudinary.com/cloud_name/image/upload/v12345/widron_gallery/xxxxx.jpg
      const urlParts = media.src.split('/');
      const fileName = urlParts[urlParts.length - 1];
      const publicId = `widron_gallery/${fileName.split('.')[0]}`;
      
      await cloudinary.uploader.destroy(publicId).catch(console.error);
    }

    const delStmt = db.prepare('DELETE FROM media WHERE id = ?');
    const result = delStmt.run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Media not found' });
    }

    res.json({ message: 'Media deleted successfully' });
  } catch (error) {
    console.error('Error deleting media:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reordenar múltiples elementos
app.put('/api/media/reorder', (req, res) => {
  const { items } = req.body; // Array de {id, sortOrder}
  
  if (!items || !Array.isArray(items)) {
    return res.status(400).json({ error: 'Invalid items array' });
  }

  const transaction = db.transaction((reorderItems) => {
    const stmt = db.prepare('UPDATE media SET sortOrder = ? WHERE id = ?');
    for (const item of reorderItems) {
      stmt.run(item.sortOrder, item.id);
    }
  });

  try {
    transaction(items);
    res.json({ message: 'Order updated successfully' });
  } catch (error) {
    console.error('Error reordering media:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Actualizar medio (solo metadatos)
app.put('/api/media/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { alt, span } = req.body;

    const stmt = db.prepare(`
      UPDATE media 
      SET alt = ?, span = ?
      WHERE id = ?
    `);
    
    const result = stmt.run(alt, span, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Media not found' });
    }

    res.json({ id, alt, span });
  } catch (error) {
    console.error('Error updating media:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

function getYouTubeId(url: string) {
  if (!url) return '';
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

// Todas las demás peticiones GET que no sean de la API (para React Router)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
