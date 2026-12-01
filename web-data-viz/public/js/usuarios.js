let paginaAposLogin = "quiz.html";
let textoMensagem = "";
let tipoMensagem = "";
let pedidoCadastro = null;
let pedidoLogin = null;

function mostrarMensagem() {
  let caixa = document.getElementById("mensagem");
  caixa.textContent = textoMensagem;
  caixa.className = "mensagem mensagem-" + tipoMensagem;

  caixa.hidden = false;
}

function alterarSenha() {
  let campoSenha = document.getElementById("senha");
  let campoConfirmar = document.getElementById("confirmar");

  if (campoSenha.type == "password") {
    campoSenha.type = "text";
  } else {
    campoSenha.type = "password";
  }

  if (campoConfirmar != null) {
    campoConfirmar.type = campoSenha.type;
  }
}

function liberarBotao() {
  document.getElementById("botao-enviar").disabled = false;
}

function irParaLogin() {
  window.location.href = "login.html";
}

function aoFalharRede() {
  textoMensagem =
    "Não foi possível conectar ao servidor. Verifique a conexão com a rede e tente novamente.";
  tipoMensagem = "erro";
  mostrarMensagem();
  liberarBotao();
}

function cadastrar() {
  let nome = document.getElementById("nome").value.trim();
  let email = document.getElementById("email").value.trim().toLowerCase();
  let senha = document.getElementById("senha").value;
  let confirmar = document.getElementById("confirmar").value;
  let temMaiuscula = false;
  let temMinuscula = false;
  let temNumero = false;
  let temSimbolo = false;
  let simbolos = "!@#$%&*()-_+=.,;:?/[]{}";

  for (let i = 0; i < senha.length; i++) {
    let caractere = senha.charAt(i);

    if (caractere >= "A" && caractere <= "Z") {
      temMaiuscula = true;
    } else if (caractere >= "a" && caractere <= "z") {
      temMinuscula = true;
    } else if (caractere >= "0" && caractere <= "9") {
      temNumero = true;
    } else if (simbolos.indexOf(caractere) != -1) {
      temSimbolo = true;
    }
  }
  let erro = "";

  if (nome == "") {
    erro = "Digite seu nome.";
  } else if (email.indexOf("@") == -1 || email.indexOf(".") == -1) {
    erro = "Digite um e-mail válido, como seunome@email.com.";
  } else if (senha.length < 8) {
    erro = "A senha precisa ter pelo menos 8 caracteres.";
  } else if (temMaiuscula == false) {
    erro = "A senha precisa ter pelo menos uma letra MAIÚSCULA.";
  } else if (temMinuscula == false) {
    erro = "A senha precisa ter pelo menos uma letra minúscula.";
  } else if (temNumero == false) {
    erro = "A senha precisa ter pelo menos um número.";
  } else if (temSimbolo == false) {
    erro = "A senha precisa ter pelo menos um símbolo.";
  } else if (senha != confirmar) {
    erro = "As senhas digitadas não são iguais.";
  }

  if(erro != "") {
    textoMensagem = erro;
    tipoMensagem = "erro";
    mostrarMensagem();
  } else {
    textoMensagem = "Criando sua conta...";
    tipoMensagem = "info";
    mostrarMensagem();

    document.getElementById("botao-enviar").disabled = true;

    let dados = {
        nome: nome,
        email: email,
        senha: senha
    };

    pedidoCadastro = new XMLHttpRequest();
    pedidoCadastro.open("POST", enderecoApi + rotaCadastrar);
    pedidoCadastro.setRequestHeader("Content-Type", "application/json");
    pedidoCadastro.onload = aoCadastrar;
    pedidoCadastro.onerror = aoFalharRede;
    pedidoCadastro.send(JSON.stringify(dados));
  }
}

function aoCadastrar() {
  let status = pedidoCadastro.status;

  if(status >= 200 && status < 300) {
    textoMensagem = "Conta criada com sucesso! Levando você para o login...";
    tipoMensagem = "sucesso";
    mostrarMensagem();
    setTimeout(irParaLogin, 1500);
  } else if (status == 409) {
    textoMensagem = "Já existe uma conta com este e-mail. Tente entrar.";
    tipoMensagem = "erro";
    mostrarMensagem();
    liberarBotao();
  } else {
    textoMensagem = "Não foi possível criar a conta. Confira os dados ou tente outro e-mail.";
    tipoMensagem = "erro";
    mostrarMensagem();
    liberarBotao();
  }
}

function entrar() {
  let email = document.getElementById("email").value.trim().toLowerCase();
  let senha = document.getElementById("senha").value;

  if(email == "" || senha == ""){
    textoMensagem = "Digite seu e-mail e sua senha.";
    tipoMensagem = "erro";
    mostrarMensagem();
  } else {
    textoMensagem = "Entrando...";
    tipoMensagem = "info";
    mostrarMensagem();
    document.getElementById("botao-enviar").disabled = true;

    let dados = {
      email: email,
      senha: senha
    };

    pedidoLogin = new XMLHttpRequest();
    pedidoLogin.open("POST", enderecoApi + rotaLogin);
    pedidoLogin.setRequestHeader("Content-Type", "application/json");
    pedidoLogin.onload = aoEntrar;
    pedidoLogin.onerror = aoFalharRede;
    pedidoLogin.send(JSON.stringify(dados));
  }
}

function aoEntrar() {
  let status = pedidoLogin.status;

  if(status >= 200 && status < 300) {
    let usuario = JSON.parse(pedidoLogin.responseText);
    sessionStorage.setItem("ID_USUARIO", usuario[campoId]);
    sessionStorage.setItem("NOME_USUARIO", usuario[campoNome]);
    window.location.href = paginaAposLogin;
  } else if (status == 400 || status == 401 || status == 403 || status == 404) {
    textoMensagem = "E-mail ou senha incorretos.";
    tipoMensagem = "erro";
    mostrarMensagem();
    liberarBotao();
  } else {
    textoMensagem = "Não foi possível entrar agora. Tente novamente em instantes."
    tipoMensagem = "erro";
    mostrarMensagem();
    liberarBotao();
  }
}

if (usuarioLogado != null) {
  window.location.href = paginaAposLogin;
}