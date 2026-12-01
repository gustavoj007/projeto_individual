let categorias = ["pilotos", "equipes", "historia", "regras"];

let nomeCategorias = {
  pilotos: "Pilotos",
  equipes: "Equipes",
  historia: "História",
  regras: "Regras",
};

let minhasTentativas = [];

let pedidoTentativas = null;

let rotaDadosPainel = "/dashboard";

let graficoBarras = null;
let graficoLinha = null;

let indiceSelecionado = 0;

function prepararDatas() {
  for (let i = 0; i < minhasTentativas.length; i++) {
    let data = new Date(minhasTentativas[i].data_hora);
    let texto = data.toLocaleString("pt-BR");

    if (texto == "Invalid Date") {
      texto = minhasTentativas[i].data_hora;
    }

    minhasTentativas[i].data_texto = texto;
  }
}

function mostrarErroPainel() {
  document.getElementById("carregando-painel").hidden = true;
  document.getElementById("erro-painel").hidden = false;
}

function carregarTentativas() {
  pedidoTentativas = new XMLHttpRequest();
  pedidoTentativas.open("GET", rotaDadosPainel + "/" + usuarioLogado.id);
  pedidoTentativas.onload = aoCarregarTentativas;
  pedidoTentativas.onerror = mostrarErroPainel;
  pedidoTentativas.send();
}

function aoCarregarTentativas() {
  if (pedidoTentativas.status == 200) {
    minhasTentativas = JSON.parse(pedidoTentativas.responseText);
    prepararDatas();
    mostrarPainel();
  } else if (pedidoTentativas.status == 204) {
    minhasTentativas = [];
    mostrarPainel();
  } else {
    mostrarErroPainel();
  }
}

function atualizarSeletor() {
  let tentativa = minhasTentativas[indiceSelecionado];

  document.getElementById("texto-tentativa").textContent =
    "Tentativa " +
    (indiceSelecionado + 1) +
    " de " +
    minhasTentativas.length +
    " · " +
    tentativa.data_texto;

  let botaoAnterior = document.getElementById("botao-anterior");
  if (indiceSelecionado == 0) {
    botaoAnterior.disabled = true;
  } else {
    botaoAnterior.disabled = false;
  }

  let botaoProxima = document.getElementById("botao-proxima-tentativa");
  if (indiceSelecionado == minhasTentativas.length - 1) {
    botaoProxima.disabled = true;
  } else {
    botaoProxima.disabled = false;
  }
}

function atualizarCartoes() {
  let tentativa = minhasTentativas[indiceSelecionado];

  document.getElementById("pontuacao-selecionada").textContent =
    tentativa.pontuacao;
  let soma = 0;
  for (let i = 0; i < minhasTentativas.length; i++) {
    soma = soma + minhasTentativas[i].pontuacao;
  }
  document.getElementById("total-acertos").textContent = soma;
  document.getElementById("numero-tentativas").textContent =
    minhasTentativas.length;
}

function desenharGraficos() {
  if (typeof Chart == "undefined") {
    document.getElementById("aviso-grafico").hidden = false;
  } else {
    document.getElementById("aviso-grafico").hidden = true;

    Chart.defaults.color = "#b4b7bc";
    Chart.defaults.borderColor = "#33363b";

    if (graficoBarras != null) {
      graficoBarras.destroy();
    }
    if (graficoLinha != null) {
      graficoLinha.destroy();
    }

    let tentativa = minhasTentativas[indiceSelecionado];
    let rotulos = [];
    let valores = [];

    for (let i = 0; i < categorias.length; i++) {
      let nome = categorias[i];
      let acertosCategoria = tentativa["acertos_" + nome];
      let totalCategoria = tentativa["total_" + nome];

      let porcentagem = 0;
      if (totalCategoria > 0) {
        porcentagem = Math.round((acertosCategoria / totalCategoria) * 100);
      }
      rotulos.push(
        nomeCategorias[nome] +
          " (" +
          acertosCategoria +
          "/" +
          totalCategoria +
          ")",
      );
      valores.push(porcentagem);
    }
    graficoBarras = new Chart(document.getElementById("grafico-barras"), {
      type: "bar",
      data: {
        labels: rotulos,
        datasets: [
          {
            label: "Aproveitamento (%)",
            data: valores,
            backgroundColor: "#ef352e",
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: { min: 0, max: 100 },
        },
      },
    });

    let nomesTentativas = [];
    let pontuacoes = [];
    let tamanhoPontos = [];
    let coresPontos = [];

    for (let i = 0; i < minhasTentativas.length; i++) {
      nomesTentativas.push("Tentativa " + (i + 1));
      pontuacoes.push(minhasTentativas[i].pontuacao);

      if (i == indiceSelecionado) {
        tamanhoPontos.push(9);
        coresPontos.push("#f6f5f1");
      } else {
        tamanhoPontos.push(5);
        coresPontos.push("#ef352e");
      }
    }

    graficoLinha = new Chart(document.getElementById("grafico-linha"), {
      type: "line",
      data: {
        labels: nomesTentativas,
        datasets: [
          {
            label: "Pontuação",
            data: pontuacoes,
            borderColor: "#ef352e",
            backgroundColor: "#ef352e",
            pointRadius: tamanhoPontos,
            pointBackgroundColor: coresPontos,
            tension: 0.25,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: { min: 0, max: 10, ticks: { stepSize: 1 } },
        },
      },
    });
  }
}

function atualizarDica() {
  let menorPorcentagem = 101;
  let categoriaFoco = "";

  for (let i = 0; i < categorias.length; i++) {
    let nome = categorias[i];
    let acertosCategoria = 0;
    let totalCategoria = 0;
    for (let j = 0; j < minhasTentativas.length; j++) {
      acertosCategoria =
        acertosCategoria + minhasTentativas[j]["acertos_" + nome];
      totalCategoria = totalCategoria + minhasTentativas[j]["total_" + nome];
    }
    if (totalCategoria > 0) {
      let porcentagem = Math.round((acertosCategoria / totalCategoria) * 100);
      if (porcentagem < menorPorcentagem) {
        menorPorcentagem = porcentagem;
        categoriaFoco = nome;
      }
    }
  }

  let texto = document.getElementById("texto-foco");
  if (categoriaFoco == "") {
    texto.textContent = "Faça o quiz para descobrir seu próximo foco.";
  } else if (menorPorcentagem == 100) {
    texto.textContent = "Você acertou tudo até agora. Continue assim!";
  } else {
    texto.textContent =
      "Seu próximo foco: " +
      nomeCategorias[categoriaFoco] +
      " (" +
      menorPorcentagem +
      "% de acertos até agora). Revise o tema e tente de novo, no seu tempo.";
  }
}

function montarHistorico() {
  let corpo = document.getElementById("corpo-historico");
  corpo.innerHTML = "";

  for (let i = minhasTentativas.length - 1; i >= 0; i--) {
    let tentativa = minhasTentativas[i];
    let atributoClasse = "";
    if (i == indiceSelecionado) {
        atributoClasse = ' class="linha-selecionada"';
    }
    corpo.innerHTML =
      corpo.innerHTML +
      "<tr" + atributoClasse + ">" +
      "<td>" + (i + 1) + "</td>" +
      "<td>" + tentativa.data_texto + "</td>" +
      "<td>" + tentativa.pontuacao + "/10</td>" +
      "<td>" + tentativa.acertos_pilotos + "/" + tentativa.total_pilotos + "</td>" +
      "<td>" + tentativa.acertos_equipes + "/" + tentativa.total_equipes + "</td>" +
      "<td>" + tentativa.acertos_historia + "/" + tentativa.total_historia + "</td>" +
      "<td>" + tentativa.acertos_regras + "/" + tentativa.total_regras + "</td>" +
      "</tr>";
  }
}

function atualizarTudo() {
  atualizarSeletor();
  atualizarCartoes();
  desenharGraficos();
  atualizarDica();
  montarHistorico();
}

function tentativaAnterior() {
  if (indiceSelecionado > 0) {
    indiceSelecionado = indiceSelecionado - 1;
    atualizarTudo();
  }
}

function proximaTentativa() {
  if (indiceSelecionado < minhasTentativas.length - 1) {
    indiceSelecionado = indiceSelecionado + 1;
    atualizarTudo();
  }
}

function mostrarPainel() {
  document.getElementById("carregando-painel").hidden = true;
  document.getElementById("erro-painel").hidden = true;

  if (minhasTentativas.length == 0) {
    document.getElementById("sem-dados").hidden = false;
    document.getElementById("painel").hidden = true;
  } else {
    document.getElementById("sem-dados").hidden = true;
    document.getElementById("painel").hidden = false;

    let primeiroNome = usuarioLogado.nome.split(" ")[0];
    document.getElementById("nome-usuario").textContent = primeiroNome.toUpperCase();

    indiceSelecionado = minhasTentativas.length - 1;

    atualizarTudo();
  }
}

function iniciarPainel() {
  document.getElementById("carregando-painel").hidden = false;
  document.getElementById("erro-painel").hidden = true;
  document.getElementById("sem-dados").hidden = true;
  document.getElementById("painel").hidden = true;

  carregarTentativas();
}

if (usuarioLogado == null) {
  window.location.href = "login.html";
} else {
  iniciarPainel();
}