const express = require('express');
const router = express.Router();
const agenteController = require('../controllers/agenteController');

router.get('/', agenteController.listar);
router.get('/novo', agenteController.formNovo);
router.post('/', agenteController.criar);
router.get('/:id/editar', agenteController.formEditar);
router.post('/:id/editar', agenteController.atualizar);
router.post('/:id/excluir', agenteController.excluir);

module.exports = router;