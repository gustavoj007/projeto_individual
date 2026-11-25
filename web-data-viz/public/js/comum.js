let usuarioLogado = null;

function carregarUsuarioLogado() {
  let id = sessionStorage.getItem("ID_USUARIO");

  if (id == null) {
    usuarioLogado = null;
  } else {
    usuarioLogado = {
      id: id,
      nome: sessionStorage.getItem("NOME_USUARIO"),
    };
  }
}

function sair() {
  sessionStorage.clear();
}

function atualizarMenu() {
  let botaoConta = document.getElementById("botao-conta");
  let linkDesempenho = document.getElementById("link-desempenho");

  if (usuarioLogado == null) {
    linkDesempenho.style.display = "none";
  } else {
    let primeiroNome = usuarioLogado.nome.split(" ")[0];
    botaoConta.textContent = "Sair (" + primeiroNome + ")";
    botaoConta.href = "index.html";

    botaoConta.onclick = sair;
  }
}

carregarUsuarioLogado();
atualizarMenu();
