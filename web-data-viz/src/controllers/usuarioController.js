var usuarioModel = require("../models/usuarioModel");

function autenticar(req, res) {
    var email = req.body.email;
    var senha = req.body.senha;

    if (email == undefined || email == "") {
        res.status(400).send("Seu email está undefined!");
    } else if (senha == undefined || senha == "") {
        res.status(400).send("Sua senha está undefined!");
    } else {

        usuarioModel.autenticar(email, senha)
            .then(function (resultado) {
                if (resultado.length == 1) {
                    // devolve UM objeto { idUsuario, nome, email } (sem a senha)
                    res.json(resultado[0]);
                } else {
                    res.status(403).send("Email e/ou senha inválido(s)");
                }
            }).catch(function (erro) {
                console.log("\nHouve um erro ao realizar o login! Erro: ", erro.sqlMessage);
                res.status(500).json(erro.sqlMessage);
            });
    }
}

function cadastrar(req, res) {
    var nome = req.body.nome;
    var email = req.body.email;
    var senha = req.body.senha;

    if (nome == undefined || nome == "") {
        res.status(400).send("Seu nome está undefined!");
    } else if (email == undefined || email.indexOf("@") == -1) {
        res.status(400).send("Seu email está inválido!");
    } else if (senha == undefined || senha.length < 8) {
        res.status(400).send("Sua senha precisa ter pelo menos 8 caracteres!");
    } else {

        usuarioModel.cadastrar(nome, email, senha)
            .then(function (resultado) {
                res.status(201).json(resultado);
            }).catch(function (erro) {
                console.log("\nHouve um erro ao realizar o cadastro! Erro: ", erro.sqlMessage);

                // 1062 = valor repetido numa coluna UNIQUE (o email)
                if (erro.errno == 1062) {
                    res.status(409).send("Já existe uma conta com este e-mail.");
                } else {
                    res.status(500).json(erro.sqlMessage);
                }
            });
    }
}

module.exports = {
    autenticar,
    cadastrar
};
