import { Router } from 'express'
import * as auth from '../controllers/authController.js'
import * as perfil from '../controllers/perfilController.js'
import * as empresa from '../controllers/empresaController.js'
import * as convocatoria from '../controllers/convocatoriaController.js'
import * as postulacion from '../controllers/postulacionController.js'
import * as guardada from '../controllers/guardadaController.js'
import { autenticar, autenticarOpcional, autorizarRol } from '../middleware/auth.js'

const router = Router()

// --- Autenticación ---
router.post('/auth/login', auth.login)
router.post('/auth/logout', autenticar, auth.logout)
router.get('/auth/me', autenticar, auth.me)
router.post('/auth/registro/estudiante', auth.registroEstudiante)
router.post('/auth/registro/empresa', auth.registroEmpresa)
router.put('/auth/password', autenticar, auth.cambiarClave)
router.post('/auth/recuperacion', auth.recuperacion)

// --- Estudiantes y perfil ---
router.get('/estudiantes/:id/perfil', autenticar, perfil.obtener)
router.get('/estudiantes/:id/perfil-publico', autenticar, perfil.obtener)
router.put('/estudiantes/:id', autenticar, autorizarRol('estudiante'), perfil.actualizar)
router.post('/estudiantes/:id/habilidades', autenticar, autorizarRol('estudiante'), perfil.agregarHabilidad)
router.put('/estudiantes/:id/habilidades/:habilidadId', autenticar, autorizarRol('estudiante'), perfil.cambiarNivelHabilidad)
router.delete('/estudiantes/:id/habilidades/:habilidadId', autenticar, autorizarRol('estudiante'), perfil.eliminarHabilidad)
router.post('/estudiantes/:id/experiencias', autenticar, autorizarRol('estudiante'), perfil.agregarExperiencia)
router.put('/estudiantes/:id/experiencias/:experienciaId', autenticar, autorizarRol('estudiante'), perfil.actualizarExperiencia)
router.delete('/estudiantes/:id/experiencias/:experienciaId', autenticar, autorizarRol('estudiante'), perfil.eliminarExperiencia)
router.post('/estudiantes/:id/enlaces', autenticar, autorizarRol('estudiante'), perfil.agregarEnlace)
router.put('/estudiantes/:id/enlaces/:enlaceId', autenticar, autorizarRol('estudiante'), perfil.actualizarEnlace)
router.delete('/estudiantes/:id/enlaces/:enlaceId', autenticar, autorizarRol('estudiante'), perfil.eliminarEnlace)

// --- Postulaciones del estudiante ---
router.get('/estudiantes/:id/postulaciones', autenticar, autorizarRol('estudiante'), postulacion.listarEstudiante)
router.post('/estudiantes/:id/postulaciones', autenticar, autorizarRol('estudiante'), postulacion.crear)

// --- Guardadas del estudiante ---
router.get('/estudiantes/:id/guardadas', autenticar, autorizarRol('estudiante'), guardada.listar)
router.post('/estudiantes/:id/guardadas', autenticar, autorizarRol('estudiante'), guardada.agregar)
router.delete('/estudiantes/:id/guardadas/:convocatoriaId', autenticar, autorizarRol('estudiante'), guardada.quitar)

// --- Empresas ---
router.get('/empresas', empresa.listar)
router.get('/empresas/:id', empresa.obtener)
router.put('/empresas/:id', autenticar, autorizarRol('empresa'), empresa.actualizar)
router.get('/empresas/:id/convocatorias', autenticarOpcional, empresa.convocatorias)

// --- Convocatorias ---
router.get('/convocatorias', autenticarOpcional, convocatoria.listar)
router.get('/convocatorias/:id', autenticarOpcional, convocatoria.obtener)
router.post('/convocatorias', autenticar, autorizarRol('empresa'), convocatoria.crear)
router.put('/convocatorias/:id', autenticar, autorizarRol('empresa'), convocatoria.actualizar)
router.patch('/convocatorias/:id/estado', autenticar, autorizarRol('empresa'), convocatoria.cambiarEstado)
router.delete('/convocatorias/:id', autenticar, autorizarRol('empresa'), convocatoria.eliminar)

// --- Bandeja de postulantes de la empresa ---
router.get('/convocatorias/:id/postulantes', autenticar, autorizarRol('empresa'), convocatoria.bandeja)
router.patch('/convocatorias/:id/postulaciones/estado', autenticar, autorizarRol('empresa'), convocatoria.cambiarEstados)
router.put('/convocatorias/:id/postulaciones/:postulacionId/nota', autenticar, autorizarRol('empresa'), convocatoria.guardarNota)
router.get('/convocatorias/:id/postulaciones/:postulacionId/perfil', autenticar, autorizarRol('empresa'), convocatoria.perfilPostulante)

// --- Postulaciones ---
router.get('/postulaciones/:id', autenticar, postulacion.obtener)
router.patch('/postulaciones/:id/retirar', autenticar, autorizarRol('estudiante'), postulacion.retirar)

export default router
