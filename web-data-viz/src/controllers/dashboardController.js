var dashboardModel = require("../models/dashboardModel");
var perguntas = require("../data/perguntas");

var categorias = ["pilotos", "equipes", "historia", "regras"];

// Descobre a categoria de uma pergunta olhando o JSON
function categoriaDaPergunta(idPergunta) {
    for (var i = 0; i < perguntas.length; i++) {
        if (perguntas[i].id == idPergunta) {
            return perguntas[i].categoria;
        }
    }
    return null;
}

function buscarTentativas(req, res) {
    var idUsuario = Number(req.params.idUsuario);

    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        res.status(400).send("Seu idUsuario está inválido!");
        return;
    }

    dashboardModel.buscarRespostas(idUsuario)
        .then(function (linhas) {
            if (linhas.length == 0) {
                // 204 = deu certo, mas não tem nenhuma tentativa ainda (o front mostra "sem dados")
                res.status(204).send();
                return;
            }

            // agrupa as linhas (uma por resposta) em uma tentativa cada, mantendo a ordem
            var tentativas = [];
            var porId = {};

            for (var i = 0; i < linhas.length; i++) {
                var linha = linhas[i];

                if (porId[linha.idTentativa] == undefined) {
                    var nova = { data_hora: linha.data_hora, pontuacao: linha.pontuacao };
                    for (var c = 0; c < categorias.length; c++) {
                        nova["acertos_" + categorias[c]] = 0;
                        nova["total_" + categorias[c]] = 0;
                    }
                    porId[linha.idTentativa] = nova;
                    tentativas.push(nova);
                }

                var categoria = categoriaDaPergunta(linha.pergunta_id);
                if (categoria != null) {
                    porId[linha.idTentativa]["total_" + categoria] += 1;
                    porId[linha.idTentativa]["acertos_" + categoria] += linha.correta;
                }
            }

            res.json(tentativas);
        }).catch(function (erro) {
            console.log("\nHouve um erro ao buscar as tentativas! Erro: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

module.exports = {
    buscarTentativas
};
