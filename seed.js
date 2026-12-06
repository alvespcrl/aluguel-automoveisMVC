// Popula o banco com dados de exemplo.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Cliente = require('./models/Cliente');
const Agente = require('./models/Agente');
const Automovel = require('./models/Automovel');
const Pedido = require('./models/PedidoAluguel');
const Avaliacao = require('./models/AvaliacaoFinanceira');
const Contrato = require('./models/ContratoCredito');
const Usuario = require('./models/Usuario');

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    for (const M of [Usuario, Contrato, Avaliacao, Pedido, Automovel, Cliente, Agente]) await M.deleteMany({});

    const [banco, locadora] = await Agente.create([
        { nome: 'Banco Horizonte', cnpj: '11.111.111/0001-11', endereco: 'Av. Afonso Pena, 100 - Belo Horizonte', tipo: 'banco' },
        { nome: 'Locadora Via Norte', cnpj: '22.222.222/0001-22', endereco: 'Rua da Bahia, 200 - Belo Horizonte', tipo: 'empresa' }
    ]);

    const [ana, bruno] = await Cliente.create([
        { nome: 'Ana Souza', cpf: '111.111.111-11', rg: 'MG-11.111.111', endereco: 'Rua A, 10 - BH', profissao: 'Professora',
          vinculos: [{ entidadeEmpregadora: 'Escola Alfa', rendimento: 4200 }, { entidadeEmpregadora: 'Curso Beta', rendimento: 1800 }] },
        { nome: 'Bruno Lima', cpf: '222.222.222-22', rg: 'MG-22.222.222', endereco: 'Rua B, 20 - BH', profissao: 'Analista',
          vinculos: [{ entidadeEmpregadora: 'Tech Gama', rendimento: 6500 }, { entidadeEmpregadora: 'Freela Delta', rendimento: 1500 }, { entidadeEmpregadora: 'Consultoria Épsilon', rendimento: 2000 }] }
    ]);

    const [gol, onix, corolla] = await Automovel.create([
        { marca: 'Volkswagen', modelo: 'Gol', ano: 2018, placa: 'ABC1D23', matricula: 'MAT-0001', proprietarioTipo: 'empresa', proprietarioNome: 'Locadora Via Norte' },
        { marca: 'Chevrolet', modelo: 'Onix', ano: 2021, placa: 'DEF4G56', matricula: 'MAT-0002', proprietarioTipo: 'banco', proprietarioNome: 'Banco Horizonte' },
        { marca: 'Toyota', modelo: 'Corolla', ano: 2020, placa: 'HIJ7K89', matricula: 'MAT-0003', proprietarioTipo: 'cliente', proprietarioNome: 'Bruno Lima' }
    ]);

    const hash = await bcrypt.hash('123456', 10);   // senha de todos os usuários de exemplo
    await Usuario.create([
        { email: 'ana@teste.com', senha: hash, perfil: 'cliente', cliente: ana._id },
        { email: 'bruno@teste.com', senha: hash, perfil: 'cliente', cliente: bruno._id },
        { email: 'banco@teste.com', senha: hash, perfil: 'agente', agente: banco._id },
        { email: 'locadora@teste.com', senha: hash, perfil: 'agente', agente: locadora._id }
    ]);

    const d = (s) => new Date(s + 'T00:00:00Z');
    const [p1, p2, p3, p4, p5] = await Pedido.create([
        { cliente: ana._id,   automovel: gol._id,     dataInicio: d('2026-12-10'), dataFim: d('2026-12-20'), status: 'Em análise' },
        { cliente: ana._id,   automovel: onix._id,    dataInicio: d('2027-01-05'), dataFim: d('2027-01-15'), status: 'Aprovado', agente: banco._id },
        { cliente: bruno._id, automovel: corolla._id, dataInicio: d('2026-12-12'), dataFim: d('2026-12-22'), status: 'Reprovado', agente: locadora._id },
        { cliente: bruno._id, automovel: gol._id,     dataInicio: d('2026-12-15'), dataFim: d('2026-12-18'), status: 'Cancelado' },
        { cliente: ana._id,   automovel: onix._id,    dataInicio: d('2027-02-01'), dataFim: d('2027-02-28'), status: 'Contrato em execução', agente: banco._id }
    ]);

    await Avaliacao.create([
        { pedido: p2._id, agente: banco._id,    parecer: 'aprovado',  observacao: 'Renda compatível com o valor do aluguel.' },
        { pedido: p3._id, agente: locadora._id, parecer: 'reprovado', observacao: 'Documentação incompleta.' },
        { pedido: p5._id, agente: banco._id,    parecer: 'aprovado',  observacao: 'Aprovado com análise de crédito favorável.' }
    ]);
    await Contrato.create({ pedido: p5._id, agente: banco._id, valorFinanciado: 9000, prazoMeses: 12 });

    console.log('Dados de exemplo criados. Logins (senha 123456): ana@teste.com, bruno@teste.com (clientes); banco@teste.com, locadora@teste.com (agentes).');
    await mongoose.disconnect();
}
main().catch(err => { console.error('Erro no seed:', err.message); process.exit(1); });