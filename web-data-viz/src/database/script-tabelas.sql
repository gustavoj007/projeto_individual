-- Script simplificado para o projeto web-data-viz
-- Observação: as perguntas ficam em JSON no frontend/backend; por isso removemos tabelas de pergunta/alternativa/categoria.
-- Removida a cláusula ON DELETE CASCADE e as especificações de ENGINE/CHARSET para simplificar.

CREATE DATABASE automobilismo;
USE automobilismo;

-- Usuários
CREATE TABLE usuario (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Avisos (associação simples com usuário; sem ON DELETE CASCADE)
CREATE TABLE aviso (
  id INT PRIMARY KEY AUTO_INCREMENT,
  titulo VARCHAR(200) NOT NULL,
  descricao TEXT,
  fk_usuario INT NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (fk_usuario) REFERENCES usuario(id)
);

-- Tentativas realizadas pelos usuários (armazena pontuação e timestamp)
CREATE TABLE tentativa (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  pontuacao INT NOT NULL DEFAULT 0,
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);

-- Respostas associadas a cada tentativa.
-- pergunta_id refere-se ao identificador da pergunta no JSON (não há FK aqui).
CREATE TABLE resposta_tentativa (
  tentativa_id INT NOT NULL,
  pergunta_id INT NOT NULL,
  resposta CHAR(1) NOT NULL,
  correta TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (tentativa_id, pergunta_id),
  FOREIGN KEY (tentativa_id) REFERENCES tentativa(id)
);

-- Dados de exemplo mínimos
INSERT INTO usuario (nome, email, senha) VALUES ('Alice Exemplo', 'alice@exemplo.com', 'senha123');
INSERT INTO usuario (nome, email, senha) VALUES ('Bob Exemplo', 'bob@exemplo.com', 'senha456');

INSERT INTO aviso (titulo, descricao, fk_usuario) VALUES ('Bem-vindo', 'Conta criada com sucesso.', 1);

-- Exemplo de tentativa (respostas referenciam perguntas no JSON)
INSERT INTO tentativa (usuario_id, pontuacao) VALUES (1, 7);
SET @id_tentativa := LAST_INSERT_ID();
INSERT INTO resposta_tentativa (tentativa_id, pergunta_id, resposta, correta) VALUES (@id_tentativa, 101, 'b', 1);

-- Fim do script
