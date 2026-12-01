var express = require("express");
var router = express.Router();

var quizController = require("../controllers/quizController");

router.get("/perguntas", function (req, res) {
    quizController.listarPerguntas(req, res);
});

router.post("/respostas", function (req, res) {
    quizController.registrarRespostas(req, res);
});

module.exports = router;
