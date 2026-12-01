var database = require("../database/config");

// A nota já vem calculada pelo controller (comparando com o JSON de perguntas)
function criarTentativa(idUsuario, pontuacao) {
    var instrucaoSql = `
        INSERT INTO tentativa (usuario_id, pontuacao) VALUES (?, ?);
    `;
    return database.executar(instrucaoSql, [idUsuario, pontuacao]);
}

// lista = [{ idPergunta, resposta, correta }, ...]
// Monta "(?, ?, ?, ?), (?, ?, ?, ?), ..." e passa todos os valores numa lista só
function registrarRespostas(idTentativa, lista) {
    var grupos = [];
    var valores = [];

    for (var i = 0; i < lista.length; i++) {
        grupos.push("(?, ?, ?, ?)");
        valores.push(idTentativa, lista[i].idPergunta, lista[i].resposta, lista[i].correta);
    }

    var instrucaoSql = `
        INSERT INTO resposta_tentativa (tentativa_id, pergunta_id, resposta, correta) VALUES ${grupos.join(", ")};
    `;
    return database.executar(instrucaoSql, valores);
}

// Usado para desfazer a tentativa se não deu para salvar as respostas
function apagarTentativa(idTentativa) {
    var instrucaoSql = `
        DELETE FROM tentativa WHERE id = ?;
    `;
    return database.executar(instrucaoSql, [idTentativa]);
}

module.exports = {
    criarTentativa,
    registrarRespostas,
    apagarTentativa
};
