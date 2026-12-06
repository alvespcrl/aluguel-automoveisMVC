const express = require('express');
const router = express.Router();
const agenteController = require('../controllers/agenteController');
const { exigirLogin, apenasPerfil } = require('../middlewares/auth');

router.get('/novo', agenteController.formNovo);     // pública (auto-cadastro)
router.post('/', agenteController.criar);

router.use(exigirLogin, apenasPerfil('agente'));
router.get('/', agenteController.listar);
router.get('/:id/editar', agenteController.formEditar);
router.post('/:id/editar', agenteController.atualizar);
router.post('/:id/excluir', agenteController.excluir);

module.exports = router;