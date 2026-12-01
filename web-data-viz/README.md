# Como rodar

1. No MySQL Workbench, execute o arquivo `src/database/script-tabelas.sql` inteiro (cria o banco `automobilismo` e as tabelas (as 20 perguntas ficam em `src/data/perguntas.js`)).
2. Abra o `.env.dev` e troque `DB_PASSWORD` pela senha do SEU MySQL (se tiver símbolos, deixe entre aspas).
3. No terminal, dentro da pasta do projeto:
   ```
   npm install
   node app.js
   ```
4. Acesse http://localhost:3333

Se mudar qualquer arquivo da pasta `src`, pare o Node (Ctrl+C) e rode `node app.js` de novo.

## Rotas da API

| Método | Rota | O que faz |
|---|---|---|
| POST | /usuarios/cadastrar | cria a conta (409 se o e-mail já existe) |
| POST | /usuarios/autenticar | login, devolve `{ id, nome, email }` (403 se errado) |
| GET | /quiz/perguntas | lista as 20 perguntas |
| POST | /quiz/respostas | recebe `{ id_usuario, respostas: [{ id_pergunta, resposta }] }`, corrige e salva a tentativa |
| GET | /dashboard/:idUsuario | tentativas do usuário (204 se ainda não fez nenhuma) |
