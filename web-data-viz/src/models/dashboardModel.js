var database = require("../database/config");

// Uma linha por resposta, já com os dados da tentativa. A categoria de cada pergunta
// não está no banco (as perguntas ficam no JSON), então o controller monta os totais.
function buscarRespostas(idUsuario) {
    var instrucaoSql = `
        SELECT t.id AS idTentativa, t.data_hora, t.pontuacao, r.pergunta_id, r.correta
        FROM tentativa t
        JOIN resposta_tentativa r ON r.tentativa_id = t.id
        WHERE t.usuario_id = ?
        ORDER BY t.data_hora, t.id;
    `;
    return database.executar(instrucaoSql, [idUsuario]);
}

module.exports = {
    buscarRespostas
};
