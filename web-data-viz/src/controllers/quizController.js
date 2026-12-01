var quizModel = require("../models/quizModel");
var perguntas = require("../data/perguntas");

function listarPerguntas(req, res) {
    res.json(perguntas);
}

// Recebe { id_usuario, respostas: [{ id_pergunta, resposta }, ...] }
// A nota é calculada AQUI, comparando com o gabarito do JSON de perguntas (não confia no que o navegador diz)
function registrarRespostas(req, res) {
    var idUsuario = req.body.id_usuario;
    var respostas = req.body.respostas;

    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        res.status(400).send("Seu id_usuario está inválido!");
        return;
    }
    if (!Array.isArray(respostas) || respostas.length == 0 || respostas.length > 50) {
        res.status(400).send("Suas respostas estão inválidas!");
        return;
    }

    var ids = [];
    for (var i = 0; i < respostas.length; i++) {
        var item = respostas[i];

        if (item == null || !Number.isInteger(item.id_pergunta) || "abcd".indexOf(item.resposta) == -1 || item.resposta.length != 1) {
            res.status(400).send("A resposta " + (i + 1) + " está inválida!");
            return;
        }
        if (ids.indexOf(item.id_pergunta) != -1) {
            res.status(400).send("Pergunta repetida: " + item.id_pergunta);
            return;
        }
        ids.push(item.id_pergunta);
    }

    var idTentativa = null;
    var pontuacao = 0;
    var lista = [];

    for (var j = 0; j < respostas.length; j++) {
        var pergunta = null;
        for (var k = 0; k < perguntas.length; k++) {
            if (perguntas[k].id == respostas[j].id_pergunta) {
                pergunta = perguntas[k];
            }
        }

        if (pergunta == null) {
            res.status(400).send("Alguma pergunta não existe.");
            return;
        }

        var correta = 0;
        if (pergunta.resposta_correta == respostas[j].resposta) {
            correta = 1;
        }
        pontuacao = pontuacao + correta;
        lista.push({ idPergunta: pergunta.id, resposta: respostas[j].resposta, correta: correta });
    }

    quizModel.criarTentativa(idUsuario, pontuacao)
        .then(function (resultado) {
            idTentativa = resultado.insertId;
            return quizModel.registrarRespostas(idTentativa, lista);
        })
        .then(function () {
            res.status(201).json({ idTentativa: idTentativa, pontuacao: pontuacao });
        }).catch(function (erro) {
            console.log("\nHouve um erro ao registrar a tentativa! Erro: ", erro.sqlMessage);

            // se a tentativa chegou a ser criada mas as respostas falharam, apaga para não ficar tentativa vazia
            if (idTentativa != null) {
                quizModel.apagarTentativa(idTentativa).catch(function () { });
            }

            // 1452 = chave estrangeira (esse usuário não existe)
            if (erro.errno == 1452) {
                res.status(400).send("Esse usuário não existe.");
            } else {
                res.status(500).json(erro.sqlMessage);
            }
        });
}

module.exports = {
    listarPerguntas,
    registrarRespostas
};
