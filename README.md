<!-- README preenchido conforme o template do Prof. João Paulo Aramuni (seções adaptadas para Node.js + EJS + MongoDB) -->

---

# 🚗 Sistema Web de Aluguel de Automóveis 👨‍💻

> [!NOTE]
> Aplicação web em **Node.js, Express e MongoDB** para gerenciar pedidos de aluguel de automóveis: clientes fazem pedidos, agentes (empresas e bancos) avaliam financeiramente e bancos concedem crédito.

Trabalho Prático 2 da disciplina **Desenvolvimento e Integração de Aplicações Web (DIAW)**, Engenharia de Software, PUC Minas. Professor: Rommel Carneiro.

---

## 🚧 Status do Projeto

![Node.js](https://img.shields.io/badge/Node.js-LTS-007ec6?style=for-the-badge&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express-5-007ec6?style=for-the-badge&logo=express&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-007ec6?style=for-the-badge&logo=mongodb&logoColor=white) ![EJS](https://img.shields.io/badge/EJS-views-007ec6?style=for-the-badge) ![Status](https://img.shields.io/badge/Status-Sprint_3_entregue-007ec6?style=for-the-badge)

---

## 📚 Índice
- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Regras de Negócio e Onde Estão no Código](#-regras-de-negócio-e-onde-estão-no-código)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Instalação e Execução](#-instalação-e-execução)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Testes](#-testes)
- [Funcionalidades Implementadas e Pendências Conhecidas](#-funcionalidades-implementadas-e-pendências-conhecidas)
- [Evolução dos Diagramas entre as Sprints](#-evolução-dos-diagramas-entre-as-sprints)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Contribuição](#-contribuição)
- [Agradecimentos](#-agradecimentos)
- [Licença](#-licença)

---

## 🔗 Links Úteis
* 📦 **Repositório:** [github.com/alvespcrl/aluguel-automoveismvc](https://github.com/alvespcrl/aluguel-automoveismvc)
* 📖 **Documentação (UML e sprints):** pasta [`docs/`](./docs)
* 🌐 **Demo online:** não publicada (a aplicação roda localmente, veja [Instalação e Execução](#-instalação-e-execução)).

---

## 📝 Sobre o Projeto
O sistema simula uma plataforma de aluguel de automóveis em que o aluguel pode ser financiado. Ele existe para praticar, em um problema realista, **modelagem UML em três sprints**, **arquitetura MVC** e **persistência em MongoDB**.

- **Problema que resolve:** organizar o fluxo completo de um pedido (solicitação, análise financeira, aprovação, contrato e crédito) com regras claras de quem pode fazer o quê.
- **Contexto:** trabalho acadêmico da disciplina DIAW.
- **Onde pode ser usado:** cenário simulado de uma locadora com bancos parceiros.

---

## ✨ Funcionalidades Principais
- 🔐 **Autenticação com sessão:** login, logout e cadastro de usuário com senha em hash (bcrypt); dois perfis, **cliente** e **agente**.
- 👤 **Clientes:** cadastro e consulta, com até 3 vínculos empregatícios (empregador e rendimento).
- 🚘 **Automóveis e agentes:** CRUD completo; automóvel com proprietário identificado; agente do tipo empresa ou banco.
- 📋 **Pedidos de aluguel:** criar, editar (só em análise), consultar o status e cancelar, sempre apenas os próprios pedidos do cliente.
- ✅ **Avaliação financeira:** feita por agente; atualiza o status do pedido e registra qual agente avaliou.
- 📑 **Contratos:** início de contrato para pedidos aprovados e **contrato de crédito** concedido por agente do tipo banco.

---

## 📏 Regras de Negócio e Onde Estão no Código

| Regra do enunciado | Onde está implementada |
| :--- | :--- |
| RN01: apenas usuários cadastrados usam o sistema | `middlewares/auth.js` (`exigirLogin`) e `app.js` |
| RN02: cliente mexe só nos próprios pedidos | `controllers/pedidoController.js` (`ehDono` e filtro na listagem) |
| RN03: pedido cancelado não pode ser aprovado nem executado | `models/PedidoAluguel.js` (`aprovar`, `reprovar`, `iniciarContrato`) |
| RN04: apenas agentes avaliam | `app.js` (rota `/avaliacoes` com `apenasPerfil('agente')`) |
| RN05: a avaliação registra o agente | `controllers/avaliacaoController.js` e `models/AvaliacaoFinanceira.js` |
| RN06: no máximo 3 vínculos por cliente | `models/Cliente.js` (validador do array `vinculos`) |
| RN07: contrato de crédito concedido por banco | `controllers/contratoController.js` (confere `tipo === 'banco'` no banco de dados) |
| RN08: automóvel com proprietário identificado | `models/Automovel.js` (`proprietarioTipo` e `proprietarioNome` obrigatórios) |
| RN09: UML coerente com o código | pasta `docs/` |

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end
* **Renderização:** páginas HTML geradas no servidor com **EJS**
* **Estilização:** CSS próprio (`public/css/estilo.css`)

### 🖥️ Back-end
* **Runtime:** Node.js (LTS)
* **Framework:** Express 5
* **Banco de Dados:** MongoDB Atlas
* **ODM:** Mongoose
* **Autenticação:** express-session (sessão em cookie) e bcryptjs (hash de senha)
* **Configuração:** dotenv

### ⚙️ Infraestrutura & Ferramentas
* **Versionamento:** Git e GitHub
* **Modelagem:** UML (PNG, Mermaid e Graphviz)

---

## 🏗 Arquitetura
O projeto segue o padrão **MVC**:

- **Models** (Mongoose): esquemas, validações e regras de status do pedido (`aprovar`, `reprovar`, `cancelar`, `iniciarContrato`).
- **Views** (EJS): páginas por módulo, com um `layout.ejs` comum (menu e estilo).
- **Controllers:** validam a entrada, aplicam as regras e escolhem a resposta.
- **Routes:** ligam verbo e caminho ao controller e aplicam os middlewares de acesso.

Fluxo de um pedido: **Em análise → Aprovado ou Reprovado** (avaliação do agente) → **Contrato em execução**. Um pedido **Cancelado** nunca avança.

**Decisão importante:** o usuário de login é uma coleção `Usuario` (e-mail, senha em hash e perfil) que aponta para um Cliente ou um Agente, em vez de uma herança. **Limitação conhecida:** salvar pedido e avaliação não usa transação.

### Diagramas finais

| Diagrama de Classes | Diagrama de Componentes |
| :---: | :---: |
| <img src="docs/sprint3/diagrama-de-classes.png" alt="Diagrama de classes final" width="480"> | <img src="docs/sprint3/diagrama-de-componentes.png" alt="Diagrama de componentes final" width="240"> |

---

## 🔧 Instalação e Execução

### Pré-requisitos
* **Node.js:** versão LTS (v18 ou superior) com npm
* **MongoDB Atlas:** cluster com usuário em *Database Access* e seu IP liberado em *Network Access*

### 🔑 Variáveis de Ambiente
Crie um arquivo **`.env`** na raiz do projeto (ele está no `.gitignore` e não vai para o GitHub):

| Variável | Descrição | Exemplo |
| :--- | :--- | :--- |
| `MONGO_URI` | String de conexão do Atlas | `mongodb+srv://usuario:senha@cluster.mongodb.net/aluguel` |
| `SESSION_SECRET` | Texto longo para assinar a sessão | `uma-frase-longa-qualquer` |

### 📦 Instalação de Dependências
```bash
git clone https://github.com/alvespcrl/aluguel-automoveismvc.git
cd aluguel-automoveismvc
npm install
```

### 💾 Dados de exemplo
O script abaixo **apaga** os dados do sistema e cria 2 agentes (banco e empresa), 2 clientes, 3 automóveis, 4 usuários e 5 pedidos em todos os status, com avaliações e um contrato de crédito.
```bash
npm run seed
```
Sem rodar o seed, o primeiro acesso é: cadastrar um cliente (`/clientes/novo`) e um agente (`/agentes/novo`) e depois criar o usuário em `/auth/cadastro`.

### ⚡ Como Executar a Aplicação
```bash
npm start
```
🚀 *A aplicação estará em **http://localhost:3000**.*

---

## 🚀 Deploy
O projeto não foi publicado em produção. Para rodar em um servidor, defina `MONGO_URI` e `SESSION_SECRET` no ambiente e execute `npm install` e `npm start`. Para uso real seria necessário trocar o armazenamento de sessão em memória por um armazenamento persistente.

---

## 📂 Estrutura de Pastas
```
.
├── app.js                   # ⚙️ Configura Express, sessão, layout, rotas e conexão com o MongoDB
├── seed.js                  # 🌱 Dados de exemplo
├── package.json             # 📦 Dependências e scripts (start, seed)
├── .env                     # 🔒 Variáveis sensíveis (não versionado)
├── /middlewares
│   └── auth.js              # 🛡️ exigirLogin e apenasPerfil
├── /models                  # 🧬 Usuario, Cliente, Agente, Automovel, PedidoAluguel, AvaliacaoFinanceira, ContratoCredito
├── /controllers             # 🎮 Lógica de cada módulo
├── /routes                  # 🧭 Verbo + caminho para controller
├── /views                   # 🖼️ Páginas EJS (auth, clientes, agentes, automoveis, pedidos, avaliacoes, contratos) e layout.ejs
├── /public/css              # 🎨 estilo.css
└── /docs                    # 📚 sprint1, sprint2 e sprint3: UML e histórias de usuário
```

---

## 🎥 Demonstração

Após `npm run seed` (senha de todos: `123456`):

| Perfil | E-mail |
| :--- | :--- |
| Cliente | `ana@teste.com`, `bruno@teste.com` |
| Agente (banco) | `banco@teste.com` |
| Agente (empresa) | `locadora@teste.com` |

**Roteiro:** entrar como Ana, criar um pedido (Em análise) → entrar como banco, avaliar e aprovar → iniciar contrato e conceder crédito → voltar como Ana e ver o status e o contrato → entrar como locadora e tentar conceder crédito (recusado, pois só banco pode).

---

## 🧪 Testes
Não há testes automatizados (veja as pendências). Os testes foram **manuais**, pelo navegador:

1. Acessar `/pedidos` sem login: redireciona para o login.
2. Cliente acessando `/clientes` ou `/automoveis`: página "Acesso negado" (403).
3. Cadastrar cliente com 4 vínculos: erro (máximo 3).
4. Cliente tentando editar ou cancelar pedido de outro cliente: 403.
5. Avaliar pedido cancelado: recusado.
6. Agente do tipo empresa tentando conceder crédito: 403.
7. Conceder crédito duas vezes ao mesmo pedido: recusado.

---

## ✅ Funcionalidades Implementadas e Pendências Conhecidas

**Implementado:** tudo listado em [Funcionalidades Principais](#-funcionalidades-principais).

**Limitações e pendências:**
- Salvar o pedido e a avaliação não usa transação; uma falha entre os dois passos pode deixar os dados inconsistentes.
- A sessão fica na memória do servidor (reiniciar desloga todos) e não há proteção contra CSRF.
- O proprietário do automóvel é guardado como tipo e nome (texto), não como referência a Cliente ou Agente.
- O cadastro de clientes e agentes é público, para permitir o primeiro acesso.
- Não há testes automatizados nem publicação online.

---

## 🔄 Evolução dos Diagramas entre as Sprints

| Sprint | Pasta | Conteúdo |
| :---: | :--- | :--- |
| 1 | [`docs/sprint1/`](./docs/sprint1) | Casos de uso, histórias de usuário, classes e pacotes iniciais |
| 2 | [`docs/sprint2/`](./docs/sprint2) | Diagrama de componentes e revisão após o feedback |
| 3 | [`docs/sprint3/`](./docs/sprint3) | Classes e componentes finais, coerentes com o código |

**Principais mudanças:** o usuário de login virou a coleção `Usuario` ligada a Cliente ou Agente (em vez de herança); foram adicionadas `AvaliacaoFinanceira` e `ContratoCredito`; o pedido ganhou métodos que concentram as regras de status; a sessão e os middlewares entraram no diagrama de componentes.

---

## 🔗 Documentações utilizadas
* 📖 [Express](https://expressjs.com/)
* 📖 [Mongoose](https://mongoosejs.com/docs/)
* 📖 [EJS](https://ejs.co/)
* 📖 [MongoDB Atlas](https://www.mongodb.com/docs/atlas/)
* 📖 [express-session](https://github.com/expressjs/session)
* 📖 [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
* 📖 [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)

---

## 👥 Autores

| 👤 Nome | :octocat: GitHub |
|---------|-----------------|
| Gustavo | [alvespcrl](https://github.com/alvespcrl) |

---

## 🤝 Contribuição
Projeto acadêmico individual. Sugestões são bem-vindas via *issue* ou *pull request* (faça um `fork`, crie uma branch, faça o commit e abra um PR).

---

## 🙏 Agradecimentos
* **Prof. Rommel Carneiro** (DIAW), pelo enunciado e orientação do trabalho.
* **Engenharia de Software, PUC Minas**, pela estrutura acadêmica.
* **Prof. Dr. João Paulo Aramuni**, pelo template de README utilizado.

---

## 📄 Licença
Projeto acadêmico, sem licença de uso comercial.

---