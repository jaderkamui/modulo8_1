
const express = require('express');
const { sequelize, Tarea } = require('./models');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para leer JSON
app.use(express.json());

// Probar conexión y sincronizar
async function iniciarServidor() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a PostgreSQL exitosa');

await sequelize.sync({ force: true });
console.log('✅ Tabla Tareas sincronizada correctamente');

// Crear datos iniciales
await Tarea.bulkCreate([
  {
    titulo: 'Aprender Express',
    descripcion: 'Entender rutas y middlewares',
    completada: false
  },
  {
    titulo: 'Practicar Sequelize',
    descripcion: 'CRUD con base de datos',
    completada: true
  }
]);

console.log('✅ Datos de prueba insertados');

    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar la aplicación:', error.message);
  }
}

//
// GET /tareas
// Obtener todas las tareas
//
app.get('/tareas', async (req, res) => {
  try {
    const tareas = await Tarea.findAll();
    res.json(tareas);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener las tareas' });
  }
});

//
// GET /tareas/:id
// Obtener una tarea por ID
//
app.get('/tareas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const tarea = await Tarea.findByPk(id);

    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    res.json(tarea);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener la tarea' });
  }
});

//
// POST /tareas
// Crear una nueva tarea
//
app.post('/tareas', async (req, res) => {
  try {
    const { titulo, descripcion, completada } = req.body;

    if (!titulo) {
      return res.status(400).json({ error: 'El campo titulo es obligatorio' });
    }

    const nuevaTarea = await Tarea.create({
      titulo,
      descripcion,
      completada
    });

    res.status(201).json(nuevaTarea);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear la tarea' });
  }
});

//
// PUT /tareas/:id
// Actualizar una tarea existente
//
app.put('/tareas/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [filasActualizadas] = await Tarea.update(req.body, {
      where: { id }
    });

    if (filasActualizadas === 0) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    const tareaActualizada = await Tarea.findByPk(id);
    res.status(200).json(tareaActualizada);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar la tarea' });
  }
});

//
// DELETE /tareas/:id
// Eliminar una tarea
//
app.delete('/tareas/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const filasEliminadas = await Tarea.destroy({
      where: { id }
    });

    if (filasEliminadas === 0) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar la tarea' });
  }
});

iniciarServidor();