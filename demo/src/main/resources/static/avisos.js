const avisos =
    JSON.parse(localStorage.getItem("avisos")) || [];

const container =
    document.getElementById("avisosContainer");

function renderizarAvisos() {

    container.innerHTML = "";

    avisos.slice(-3).forEach(aviso => {

        const card = document.createElement("div");

        card.className = "card";

        card.innerHTML = `

            ${aviso.imagem ? `
            <img
                src="${aviso.imagem}"
                onclick="abrirImagem('${aviso.imagem}')">
            ` : ""}

            <p>${(aviso.texto || "").replace(/\n/g,"<br>")}</p>

            <div class="horario-aviso">
                ${aviso.horario || ""}
            </div>
        `;

        container.appendChild(card);
    });
}

function abrirImagem(src){

    document.getElementById(
        "imagemExpandida"
    ).src = src;

    document.getElementById(
        "modalImagem"
    ).style.display = "flex";
}

function fecharImagem(){

    document.getElementById(
        "modalImagem"
    ).style.display = "none";
}

renderizarAvisos();