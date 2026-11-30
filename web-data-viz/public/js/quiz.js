let rotaPerguntas = "/quiz/perguntas";
let rotaRespostas = "/quiz/respostas";

letras = ["a", "b", "c", "d"];
let nomeCategorias = {
  pilotos: "Pilotos",
  equipes: "Equipes",
  historia: "História",
  regras: "Regras",
};

let todasPerguntas = [];
let perguntasDoQuiz = [];
let indiceAtual = 0;
let acertos = 0;
let resultado = {};
let respostasDadas = [];
let pedidoPerguntas = null;
let pedidoRegistro = null;

function mostrarErroQuiz() {
  document.getElementById("estado-quiz").hidden = false;
  document.getElementById("carregando").hidden = true;
  document.getElementById("erro-quiz").hidden = false;
}

function carregarPerguntas() {
  document.getElementById("estado-quiz").hidden = false;
  document.getElementById("carregando").hidden = false;
  document.getElementById("erro-quiz").hidden = true;
  document.getElementById("area-quiz").hidden = true;
  document.getElementById("resultado-quiz").hidden = true;

  pedidoPerguntas = new XMLHttpRequest();
  pedidoPerguntas.open("GET", rotaPerguntas);
  pedidoPerguntas.onload = aoCarregarPerguntas;
  pedidoPerguntas.onerror = mostrarErroQuiz;
  pedidoPerguntas.send();
}

function sortearPerguntas() {
  perguntasDoQuiz = [];

  while (
    perguntasDoQuiz.length < 10 &&
    perguntasDoQuiz.length < todasPerguntas.length
  ) {
    let posicao = Math.floor(Math.random() * todasPerguntas.length);
    let jaSorteada = false;

    for (let i = 0; i < perguntasDoQuiz.length; i++) {
      if (perguntasDoQuiz[i].id == todasPerguntas[posicao].id) {
        jaSorteada = true;
      }
    }

    if (jaSorteada == false) {
      perguntasDoQuiz.push(todasPerguntas[posicao]);
    }
  }
}

function aoCarregarPerguntas() {
  if (pedidoPerguntas.status == 200) {
    perguntasDoQuiz = JSON.parse(pedidoPerguntas.responseText);

    if (perguntasDoQuiz.length > 0) {
      sortearPerguntas();
      comecarQuiz();
    } else {
      mostrarErroQuiz();
    }
  } else {
    mostrarErroQuiz();
  }
}

function iniciarQuiz() {
  indiceAtual = 0;
  acertos = 0;
  respostasDadas = [];

  resultado = {
    acertos_pilotos: 0,
    total_pilotos: 0,
    acertos_equipes: 0,
    total_equipes: 0,
    acertos_historia: 0,
    total_historia: 0,
    acertos_regras: 0,
    total_regras: 0,
  };

  carregarPerguntas();
}

function comecarQuiz() {
  for (let i = 0; i < perguntasDoQuiz.length; i++) {
    let categoria = perguntasDoQuiz[i].categoria;
    resultado["total_" + categoria] = resultado["total_" + categoria] + 1;
  }

  document.getElementById("estado-quiz").hidden = true;
  document.getElementById("area-quiz").hidden = false;
  document.getElementById("resultado-quiz").hidden = true;

  mostrarPergunta();
}

function mostrarPergunta() {
  let pergunta = perguntasDoQuiz[indiceAtual];

  document.getElementById("numero-pergunta").textContent = indiceAtual + 1;
  document.getElementById("categoria-pergunta").textContent =
    nomeCategorias[pergunta.categoria];
  document.getElementById("enunciado").textContent = pergunta.enunciado;

  document.getElementById("texto-0").textContent = pergunta.alternativa_a;
  document.getElementById("texto-1").textContent = pergunta.alternativa_b;
  document.getElementById("texto-2").textContent = pergunta.alternativa_c;
  document.getElementById("texto-3").textContent = pergunta.alternativa_d;

  for (let i = 0; i < 4; i++) {
    let bolinha = document.getElementById("alt-" + i);
    bolinha.checked = false;
    bolinha.disabled = false;
    document.getElementById("rotulo-" + i).className = "alternativa";
  }

  document.getElementById("aviso").hidden = true;
  document.getElementById("feedback").hidden = true;
  document.getElementById("botao-confirmar").hidden = false;
  document.getElementById("botao-proxima").hidden = true;

  let barras = document.querySelectorAll("#progresso i");
  for (let i = 0; i < barras.length; i++) {
    if (i <= indiceAtual) {
      barras[i].className = "ativa";
    } else {
      barras[i].className = "";
    }
  }
}

function confirmarResposta() {
  let pergunta = perguntasDoQuiz[indiceAtual];
  let escolhida = -1;

  for (let i = 0; i < 4; i++) {
    if (document.getElementById("alt-" + i).checked == true) {
      escolhida = i;
    }
  }

  let aviso = document.getElementById("aviso");

  if (escolhida == -1) {
    aviso.textContent = "Selecione uma alternativa antes de confirmar.";
    aviso.hidden = false;
  } else {
    aviso.hidden = true;

    let letraEscolhida = letras[escolhida];
    let posicaoCorreta = letras.indexOf(pergunta.resposta_correta);

    let respostaDada = {
      id_pergunta: pergunta.id,
      resposta: letraEscolhida,
    };
    respostasDadas.push(respostaDada);

    for (let i = 0; i < 4; i++) {
      document.getElementById("alt-" + i).disabled = true;
    }

    document.getElementById("rotulo-" + posicaoCorreta).className =
      "alternativa certa";

    let feedback = document.getElementById("feedback");

    if (letraEscolhida == pergunta.resposta_correta) {
      acertos = acertos + 1;
      resultado["acertos_" + pergunta.categoria] =
        resultado["acertos_" + pergunta.categoria] + 1;

      feedback.textContent = "Resposta correta! " + pergunta.explicacao;
      feedback.className = "mensagem mensagem-sucesso";
    } else {
      document.getElementById("rotulo-" + escolhida).className =
        "alternativa errada";
      feedback.textContent =
        "Não foi dessa vez. A resposta é a letra " +
        pergunta.resposta_correta.toUpperCase() +
        ". " +
        pergunta.explicacao;
      feedback.className = "mesagem mensagem-erro";
    }
    feedback.hidden = false;

    document.getElementById("botao-confirmar").hidden = true;
    let botaoProxima = document.getElementById("botao-proxima");
    botaoProxima.hidden = false;

    if (indiceAtual == perguntasDoQuiz.length - 1) {
      botaoProxima.textContent = "Ver resultado →";
    } else {
      botaoProxima.textContent = "Próxima pergunta →";
    }
  }
}

function proximaPergunta() {
  indiceAtual = indiceAtual + 1;
  if (indiceAtual < perguntasDoQuiz.length) {
    mostrarPergunta();
  } else {
    finalizarQuiz();
  }
}

function aoRegistrarTentativas() {
  let aviso = document.getElementById("aviso-registro");

  if (pedidoRegistro.status >= 200 && pedidoRegistro.status < 300) {
    aviso.textContent =
      'Tentativa registrada! Veja sua evolução na aba "Meu desempenho".';
    aviso.className = "mensagem mensagem-sucesso";
  } else {
    aviso.textContent =
      "Não foi possível registrar esta tentativa. O resultado acima não foi salvo.";
    aviso.className = "mensagem mensagem-erro";
  }
}

function aoFalharRegistro() {
  let aviso = document.getElementById("aviso-registro");
  aviso.textContent =
    "Sem conexão com o servidor: esta tentativa não foi salva.";
  aviso.className = "mensagem mensagem-erro";
}

function finalizarQuiz() {
  document.getElementById("area-quiz").hidden = true;
  document.getElementById("resultado-quiz").hidden = false;

  document.getElementById("pontuacao-final").textContent =
    acertos + "/" + perguntasDoQuiz.length;

  document.getElementById("resumo-pilotos").textContent =
    resultado.acertos_pilotos + "/" + resultado.total_pilotos;
  document.getElementById("resumo-equipes").textContent =
    resultado.acertos_equipes + "/" + resultado.total_equipes;
  document.getElementById("resumo-historia").textContent =
    resultado.acertos_historia + "/" + resultado.total_historia;
  document.getElementById("resumo-regras").textContent =
    resultado.acertos_regras + "/" + resultado.total_regras;

  let aviso = document.getElementById("aviso-registro");
  aviso.textContent = "Salvando sua tentativa...";
  aviso.className = "mensagem mensagem-info";
  aviso.hidden = false;

  let dados = {
    id_usuario: Number(usuarioLogado.id),
    respostas: respostasDadas
  };
  pedidoRegistro = new XMLHttpRequest();
  pedidoRegistro.open("POST", rotaRespostas);
  pedidoRegistro.setRequestHeader("Content-Type", "application/json");
  pedidoRegistro.onload = aoRegistrarTentativa;
  pedidoRegistro.onerror = aoFalharRegistro;
  pedidoRegistro.send(JSON.stringify(dados));
}

if(usuarioLogado == null) {
  window.location.href = "login.html";
} else {
  iniciarQuiz();
}
