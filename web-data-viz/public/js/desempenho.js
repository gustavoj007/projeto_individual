let categorias = ["pilotos", "equipes", "historia", "regras"];

let nomeCategorias = {
    pilotos: "Pilotos",
    equipes: "Equipes",
    historia: "História",
    regras: "Regras"
};

let minhasTentativas = [];

let pedidoTentativas = null;

let rotaDadosPainel = "/dashboard";

let graficoBarras = null;
let graficoLinha = null;

let indiceSelecionado = 0;

function prepararDatas() {
    for(let i = 0; i < minhasTentativas.length; i++){
        let data = new Date(minhasTentativas[i].data_hora);
        let texto = data.toLocaleString("pt-BR");

        if(texto == "Invalid Date") {
            texto = minhasTentativas[i].data_hora;
        }

        minhasTentativas[i].data_texto = texto;
    }
}

