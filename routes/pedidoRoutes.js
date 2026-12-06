const express = require('express');
const router = express.Router();
const pedidoController = require('../controllers/pedidoController');
const { apenasPerfil } = require('../middlewares/auth');

router.get('/', pedidoController.listar);                                              // todos logados (o controller filtra)
router.get('/novo', apenasPerfil('cliente'), pedidoController.formNovo);
router.post('/', apenasPerfil('cliente'), pedidoController.criar);
router.get('/:id/editar', apenasPerfil('cliente'), pedidoController.formEditar);
router.post('/:id/editar', apenasPerfil('cliente'), pedidoController.atualizar);
router.post('/:id/cancelar', apenasPerfil('cliente'), pedidoController.cancelar);
router.post('/:id/iniciar-contrato', apenasPerfil('agente'), pedidoController.iniciarContrato);

module.exports = router;