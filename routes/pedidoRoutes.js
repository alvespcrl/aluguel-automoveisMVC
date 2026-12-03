const express = require('express');
const router = express.Router();
const pedidoController = require('../controllers/pedidoController');

router.get('/', pedidoController.listar);
router.get('/novo', pedidoController.formNovo);
router.post('/', pedidoController.criar);
router.get('/:id/editar', pedidoController.formEditar);
router.post('/:id/editar', pedidoController.atualizar);
router.post('/:id/cancelar', pedidoController.cancelar);

module.exports = router;