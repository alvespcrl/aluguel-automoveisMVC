const mongoose = require('mongoose');

// Usuário = credenciais de acesso, ligado a um Cliente OU a um Agente já cadastrado
const usuarioSchema = new mongoose.Schema({
    email:  { type: String, required: [true, 'Informe o e-mail.'], unique: true, lowercase: true, trim: true },
    senha:  { type: String, required: true },                                  // aqui fica o HASH, nunca a senha pura
    perfil: { type: String, enum: ['cliente', 'agente'], required: [true, 'Escolha quem você é.'] },
    // required com função: só exige o campo que combina com o perfil
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', unique: true, sparse: true,
               required: function () { return this.perfil === 'cliente'; } },
    agente:  { type: mongoose.Schema.Types.ObjectId, ref: 'Agente',  unique: true, sparse: true,
               required: function () { return this.perfil === 'agente'; } }
});

module.exports = mongoose.model('Usuario', usuarioSchema);