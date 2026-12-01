CREATE DATABASE automobilismo;
USE automobilismo;

CREATE TABLE usuario (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tentativa (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  pontuacao INT NOT NULL DEFAULT 0,
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);

CREATE TABLE resposta_tentativa (
  tentativa_id INT NOT NULL,
  pergunta_id INT NOT NULL,
  resposta CHAR(1) NOT NULL,
  correta TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (tentativa_id, pergunta_id),
  FOREIGN KEY (tentativa_id) REFERENCES tentativa(id)
);
