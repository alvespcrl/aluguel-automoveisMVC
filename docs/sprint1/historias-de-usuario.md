# Histórias de Usuário — Sistema Web de Aluguel de Automóveis

**Perfis:** Cliente e Agente (empresa ou banco).
**Formato:** *Como [perfil], quero [ação], para [benefício].*
A coluna **UC** liga cada história ao caso de uso do diagrama; **RN** liga às regras de negócio da seção final.

## Cliente

### US01 — Cadastrar-me no sistema  `UC01` `RN01`
Como **cliente**, quero me cadastrar informando nome, CPF, RG, endereço, profissão e até três empregadores com seus rendimentos, para poder usar o sistema.
**Critérios de aceitação**
- Todos os campos pessoais são obrigatórios; o CPF não pode se repetir.
- Posso informar de 0 a 3 vínculos (entidade empregadora + rendimento); o 4º é recusado (RN06).
- Após salvar, consigo fazer login.

### US02 — Entrar no sistema  `UC02` `RN01`
Como **cliente** ou **agente**, quero fazer login com e-mail e senha, para acessar apenas as funções do meu perfil.
**Critérios de aceitação**
- Sem login, nenhuma página (exceto login e cadastro) é acessível.
- Após o login, vejo somente o menu do meu perfil.

### US03 — Consultar, editar e excluir meus dados  `UC03`
Como **cliente**, quero consultar, editar e excluir meu cadastro (inclusive meus vínculos), para manter meus dados atualizados.
**Critérios de aceitação**
- Posso alterar qualquer dado, respeitando o limite de 3 vínculos.
- Ao excluir, o sistema pede confirmação.

### US04 — Cadastrar automóveis  `UC04` `RN08`
Como **cliente ou agente**, quero cadastrar um automóvel com marca, modelo, ano, placa, matrícula e proprietário atual (cliente, empresa ou banco), para que ele possa ser alugado.
**Critérios de aceitação**
- A placa não pode se repetir.
- Todo automóvel precisa ter um proprietário identificado.

### US05 — Consultar, editar e excluir automóveis  `UC04`
Como **cliente ou agente**, quero listar, editar e excluir automóveis, para manter o cadastro correto.

### US06 — Criar pedido de aluguel  `UC05` `RN02`
Como **cliente**, quero criar um pedido escolhendo um automóvel e o período de aluguel, para solicitar o aluguel.
**Critérios de aceitação**
- O pedido nasce com status **Em análise**, data de criação automática e vinculado a mim.
- A data final não pode ser anterior à inicial.

### US07 — Acompanhar meus pedidos  `UC06` `RN02`
Como **cliente**, quero ver a lista dos meus pedidos com o status atualizado, para saber em que etapa cada um está.
**Critérios de aceitação**
- Vejo apenas os meus pedidos, nunca os de outros clientes.

### US08 — Editar meu pedido  `UC07` `RN02` `RN03`
Como **cliente**, quero editar o período ou o automóvel de um pedido meu, para corrigir informações.
**Critérios de aceitação**
- Só é possível editar pedido que ainda esteja **Em análise**.

### US09 — Cancelar meu pedido  `UC08` `RN02` `RN03`
Como **cliente**, quero cancelar um pedido meu, para desistir do aluguel.
**Critérios de aceitação**
- O status passa a **Cancelado**.
- Pedido cancelado não pode ser aprovado nem entrar em execução.

## Agente

### US10 — Cadastrar agente  `UC09`
Como **agente**, quero me cadastrar informando nome, CNPJ, endereço e tipo (empresa ou banco), para poder analisar pedidos.
**Critérios de aceitação**
- O tipo é obrigatório e só aceita *Empresa* ou *Banco*.

### US11 — Ver pedidos pendentes  `UC10` `RN04`
Como **agente**, quero listar os pedidos **Em análise**, para decidir quais avaliar.

### US12 — Avaliar financeiramente um pedido  `UC11` `UC12` `RN04` `RN05` `RN03`
Como **agente**, quero registrar um parecer (aprovado ou reprovado) com observação, para decidir o pedido.
**Critérios de aceitação**
- A avaliação guarda: agente responsável, data da análise, parecer e observação.
- Só agentes conseguem avaliar; cliente não vê essa tela.
- Pedido cancelado não pode ser avaliado/aprovado.

### US13 — Status atualizado após a avaliação  `UC12`
Como **cliente**, quero que o status do meu pedido mude automaticamente após a avaliação (Aprovado ou Reprovado), para saber o resultado.

### US14 — Registrar contrato de crédito  `UC13` `RN07`
Como **agente do tipo banco**, quero associar um contrato de crédito (valor financiado, prazo e situação) a um pedido aprovado, para financiar o aluguel.
**Critérios de aceitação**
- Só agente do tipo **Banco** pode conceder o crédito (RN07).
- O contrato é opcional: pedido pode existir sem ele.

### US15 — Colocar o contrato em execução  `UC12` `RN03`
Como **agente**, quero mudar um pedido aprovado para **Contrato em execução**, para formalizar o início do aluguel.
**Critérios de aceitação**
- Somente a partir de **Aprovado**; nunca a partir de **Cancelado**.

## Regras de negócio

| ID | Regra |
|---|---|
| RN01 | Apenas usuários cadastrados podem usar o sistema; o perfil define as operações permitidas. |
| RN02 | O cliente cria, edita, consulta e cancela **somente** os seus pedidos. |
| RN03 | Pedido cancelado não pode ser aprovado nem colocado em execução. |
| RN04 | Apenas agentes realizam avaliações financeiras. |
| RN05 | Toda avaliação registra qual agente a realizou. |
| RN06 | Um cliente tem no máximo 3 vínculos de empregador/rendimento. |
| RN07 | Contrato de crédito, quando existe, é concedido por agente do tipo banco. |
| RN08 | Todo automóvel tem proprietário identificado (cliente, empresa ou banco). |
| RN09 | Mudanças nas regras ou no modelo devem ser refletidas nos diagramas e no código. |

## Ciclo de vida do status do pedido

```
Em análise ──aprova──▶ Aprovado ──confirma──▶ Contrato em execução
    │  └────reprova──▶ Reprovado
    └─(cliente cancela, enquanto não executado)─▶ Cancelado
```
