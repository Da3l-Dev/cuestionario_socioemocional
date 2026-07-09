// src/server.ts
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { prisma } from './lib/prisma.ts';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// ============================================
// RUTA DE HEALTH CHECK
// ============================================

app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ 
      status: 'ok', 
      message: 'API funcionando correctamente',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error de conexión a la base de datos:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Error de conexión a la base de datos' 
    });
  }
});

// ============================================
// RUTAS DE USUARIOS
// ============================================

// Registrar usuario
app.post('/api/users', async (req, res) => {
  try {
    const { curp, nombreCompleto, cct } = req.body;
    
    if (!curp || curp.length !== 18) {
      return res.status(400).json({ 
        error: 'CURP inválida (debe tener 18 caracteres)' 
      });
    }
    
    if (!nombreCompleto || !cct) {
      return res.status(400).json({ 
        error: 'Nombre completo y CCT son obligatorios' 
      });
    }
    
    const user = await prisma.user.create({
      data: { 
        curp: curp.toUpperCase(), 
        nombreCompleto, 
        cct: cct.toUpperCase()
      }
    });
    
    res.json(user);
  } catch (error: any) {
    if (error.code === 'P2002') {
      const campos = error.meta?.target || [];
      res.status(400).json({ 
        error: `Ya existe un usuario con el mismo ${campos.join(', ')}`,
        campo: campos
      });
    } else {
      console.error('Error al registrar usuario:', error);
      res.status(500).json({ error: 'Error al registrar usuario' });
    }
  }
});

// Obtener usuario por ID
app.get('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // 👈 SOLUCIÓN: Asegurar que id sea string
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'ID inválido' });
    }
    
    const user = await prisma.user.findUnique({
      where: { id }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({ error: 'Error al obtener usuario' });
  }
});

// ============================================
// RUTAS DE PREGUNTAS
// ============================================

// Obtener todas las preguntas
app.get('/api/questions', async (req, res) => {
  try {
    const questions = await prisma.question.findMany({
      orderBy: { order: 'asc' }
    });
    res.json(questions);
  } catch (error) {
    console.error('Error al obtener preguntas:', error);
    res.status(500).json({ error: 'Error al obtener preguntas' });
  }
});

// Obtener pregunta por ID
app.get('/api/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // 👈 SOLUCIÓN: Asegurar que id sea string y convertirlo a número
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'ID inválido' });
    }
    
    const questionId = parseInt(id, 10);
    if (isNaN(questionId)) {
      return res.status(400).json({ error: 'ID debe ser un número' });
    }
    
    const question = await prisma.question.findUnique({
      where: { id: questionId }
    });
    
    if (!question) {
      return res.status(404).json({ error: 'Pregunta no encontrada' });
    }
    
    res.json(question);
  } catch (error) {
    console.error('Error al obtener pregunta:', error);
    res.status(500).json({ error: 'Error al obtener pregunta' });
  }
});

// ============================================
// RUTAS DE RESPUESTAS
// ============================================

// Guardar respuesta individual
app.post('/api/responses', async (req, res) => {
  try {
    const { userId, questionId, valor } = req.body;
    
    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ error: 'userId inválido' });
    }
    
    if (!questionId || typeof questionId !== 'number') {
      return res.status(400).json({ error: 'questionId inválido' });
    }
    
    if (!valor || valor < 1 || valor > 5) {
      return res.status(400).json({ 
        error: 'El valor debe estar entre 1 y 5' 
      });
    }
    
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    const response = await prisma.response.upsert({
      where: {
        userId_questionId: {
          userId: userId,
          questionId: questionId
        }
      },
      update: { valor },
      create: { userId, questionId, valor }
    });
    
    res.json(response);
  } catch (error) {
    console.error('Error al guardar respuesta:', error);
    res.status(500).json({ error: 'Error al guardar respuesta' });
  }
});

// Guardar todas las respuestas (batch)
app.post('/api/responses/batch', async (req, res) => {
  try {
    const { userId, respuestas } = req.body;
    
    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ error: 'userId inválido' });
    }
    
    if (!respuestas || !Array.isArray(respuestas) || respuestas.length === 0) {
      return res.status(400).json({ error: 'Respuestas inválidas' });
    }
    
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    // Validar cada respuesta
    for (const resp of respuestas) {
      if (!resp.questionId || typeof resp.questionId !== 'number') {
        return res.status(400).json({ error: 'questionId inválido en una respuesta' });
      }
      if (!resp.valor || resp.valor < 1 || resp.valor > 5) {
        return res.status(400).json({ error: 'valor inválido en una respuesta' });
      }
    }
    
    const createdResponses = await prisma.$transaction(
      respuestas.map(({ questionId, valor }: { questionId: number; valor: number }) => 
        prisma.response.upsert({
          where: {
            userId_questionId: {
              userId: userId,
              questionId: questionId
            }
          },
          update: { valor },
          create: { userId, questionId, valor }
        })
      )
    );
    
    res.json({ 
      message: 'Respuestas guardadas exitosamente',
      count: createdResponses.length 
    });
  } catch (error) {
    console.error('Error al guardar respuestas:', error);
    res.status(500).json({ error: 'Error al guardar respuestas' });
  }
});

// Obtener respuestas de un usuario
app.get('/api/users/:userId/responses', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // 👈 SOLUCIÓN: Asegurar que userId sea string
    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ error: 'userId inválido' });
    }
    
    const responses = await prisma.response.findMany({
      where: { userId },
      include: { 
        question: true 
      },
      orderBy: {
        question: {
          order: 'asc'
        }
      }
    });
    
    res.json(responses);
  } catch (error) {
    console.error('Error al obtener respuestas:', error);
    res.status(500).json({ error: 'Error al obtener respuestas' });
  }
});

// ============================================
// ESTADÍSTICAS
// ============================================

// Estadísticas del usuario
app.get('/api/users/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // 👈 SOLUCIÓN: Asegurar que userId sea string
    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ error: 'userId inválido' });
    }
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { 
        responses: { 
          include: { 
            question: true 
          } 
        } 
      }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    // Calcular estadísticas por dimensión
    const dimensiones: Record<string, { sum: number; count: number }> = {};
    
    user.responses.forEach(resp => {
      const dimension = resp.question.dimension || 'Sin dimensión';
      if (!dimensiones[dimension]) {
        dimensiones[dimension] = { sum: 0, count: 0 };
      }
      dimensiones[dimension].sum += resp.valor;
      dimensiones[dimension].count++;
    });
    
    const estadisticas = Object.entries(dimensiones).map(([dimension, data]) => ({
      dimension,
      puntuacion: data.count > 0 ? (data.sum / data.count).toFixed(2) : 0,
      total: data.sum,
      preguntasRespondidas: data.count,
      maxPuntuacion: data.count * 5,
      porcentaje: data.count > 0 ? ((data.sum / (data.count * 5)) * 100).toFixed(1) : 0
    }));
    
    const totalSum = user.responses.reduce((acc, r) => acc + r.valor, 0);
    const totalCount = user.responses.length;
    const maxTotal = totalCount * 5;
    
    res.json({
      usuario: {
        id: user.id,
        nombre: user.nombreCompleto,
        curp: user.curp,
        cct: user.cct
      },
      resumen: {
        totalPreguntas: totalCount,
        puntuacionTotal: totalSum,
        maxPuntuacion: maxTotal,
        promedio: totalCount > 0 ? (totalSum / totalCount).toFixed(2) : 0,
        porcentajeTotal: maxTotal > 0 ? ((totalSum / maxTotal) * 100).toFixed(1) : 0
      },
      estadisticas
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

// ============================================
// INICIAR SERVER
// ============================================

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📝 Preguntas: http://localhost:${PORT}/api/questions`);
  });
}

export default app;