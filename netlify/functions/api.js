// netlify/functions/api.js
import express from 'express';
import serverless from 'serverless-http';
import cors from 'cors';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client.js';

const app = express();
app.use(cors());
app.use(express.json());

// 👈 CONFIGURACIÓN DE PRISMA PARA NETLIFY
let prisma;

try {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  prisma = new PrismaClient({
    adapter,
    // Configuración para evitar timeouts en Netlify
    log: ['error', 'warn'],
  });
  console.log('✅ Prisma inicializado correctamente');
} catch (error) {
  console.error('❌ Error al inicializar Prisma:', error);
}

// ============================================
// RUTA DE HEALTH CHECK
// ============================================

app.get('/api/health', async (req, res) => {
  try {
    // Verificar conexión a la base de datos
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
      message: 'Error de conexión a la base de datos',
      error: error.message 
    });
  }
});

// ============================================
// RUTAS DE USUARIOS
// ============================================

app.post('/api/users', async (req, res) => {
  try {
    const { curp, nombreCompleto, cct } = req.body;
    
    console.log('📝 Registrando usuario:', { curp, nombreCompleto, cct });
    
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
    
    console.log('✅ Usuario registrado:', user.id);
    res.json(user);
  } catch (error) {
    console.error('❌ Error al registrar usuario:', error);
    if (error.code === 'P2002') {
      const campos = error.meta?.target || [];
      res.status(400).json({ 
        error: `Ya existe un usuario con el mismo ${campos.join(', ')}`,
        campo: campos
      });
    } else {
      res.status(500).json({ 
        error: 'Error al registrar usuario',
        details: error.message 
      });
    }
  }
});

app.get('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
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
    console.error('❌ Error al obtener usuario:', error);
    res.status(500).json({ 
      error: 'Error al obtener usuario',
      details: error.message 
    });
  }
});

// ============================================
// RUTAS DE PREGUNTAS
// ============================================

app.get('/api/questions', async (req, res) => {
  try {
    console.log('📝 Obteniendo preguntas...');
    const questions = await prisma.question.findMany({
      orderBy: { order: 'asc' }
    });
    console.log(`✅ ${questions.length} preguntas encontradas`);
    res.json(questions);
  } catch (error) {
    console.error('❌ Error al obtener preguntas:', error);
    res.status(500).json({ 
      error: 'Error al obtener preguntas',
      details: error.message 
    });
  }
});

app.get('/api/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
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
    console.error('❌ Error al obtener pregunta:', error);
    res.status(500).json({ 
      error: 'Error al obtener pregunta',
      details: error.message 
    });
  }
});

// ============================================
// RUTAS DE RESPUESTAS
// ============================================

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
    console.error('❌ Error al guardar respuesta:', error);
    res.status(500).json({ 
      error: 'Error al guardar respuesta',
      details: error.message 
    });
  }
});

app.post('/api/responses/batch', async (req, res) => {
  try {
    const { userId, respuestas } = req.body;
    
    console.log(`📝 Guardando ${respuestas?.length || 0} respuestas para usuario ${userId}`);
    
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
    
    for (const resp of respuestas) {
      if (!resp.questionId || typeof resp.questionId !== 'number') {
        return res.status(400).json({ error: 'questionId inválido en una respuesta' });
      }
      if (!resp.valor || resp.valor < 1 || resp.valor > 5) {
        return res.status(400).json({ error: 'valor inválido en una respuesta' });
      }
    }
    
    const createdResponses = await prisma.$transaction(
      respuestas.map(({ questionId, valor }) => 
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
    
    console.log(`✅ ${createdResponses.length} respuestas guardadas`);
    res.json({ 
      message: 'Respuestas guardadas exitosamente',
      count: createdResponses.length 
    });
  } catch (error) {
    console.error('❌ Error al guardar respuestas:', error);
    res.status(500).json({ 
      error: 'Error al guardar respuestas',
      details: error.message 
    });
  }
});

app.get('/api/users/:userId/responses', async (req, res) => {
  try {
    const { userId } = req.params;
    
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
    console.error('❌ Error al obtener respuestas:', error);
    res.status(500).json({ 
      error: 'Error al obtener respuestas',
      details: error.message 
    });
  }
});

// ============================================
// ESTADÍSTICAS
// ============================================

app.get('/api/users/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    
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
    
    const dimensiones = {};
    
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
    console.error('❌ Error al obtener estadísticas:', error);
    res.status(500).json({ 
      error: 'Error al obtener estadísticas',
      details: error.message 
    });
  }
});

// ============================================
// MANEJO DE ERRORES GLOBAL
// ============================================

app.use((err, req, res, next) => {
  console.error('❌ Error global:', err);
  res.status(500).json({
    error: 'Error interno del servidor',
    message: err.message
  });
});

// ============================================
// EXPORTAR PARA NETLIFY
// ============================================

export const handler = serverless(app);