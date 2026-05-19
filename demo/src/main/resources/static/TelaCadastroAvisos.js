const avisosContainer = document.getElementById("avisosContainer");

let avisos = JSON.parse(localStorage.getItem("avisos")) || [];

function salvarAvisos() {
    localStorage.setItem("avisos", JSON.stringify(avisos));
}

function renderizarAvisos() {

    // Remove os cards antigos
    document.querySelectorAll(".aviso-card").forEach(card => {
        card.remove();
    });

    // Pega apenas os últimos 2 avisos
    const ultimosAvisos = avisos.slice(-2);

    ultimosAvisos.forEach(aviso => {

        const card = document.createElement("div");

        card.classList.add("card");
        card.classList.add("aviso-card");

        let conteudo = "";

        // Se tiver imagem
        if (aviso.imagem) {
            conteudo += `
                <img 
    src="${aviso.imagem}"
    onclick="abrirImagem('${aviso.imagem}')"
>
            `;
        }

        // Se tiver texto
        if (aviso.texto) {
            conteudo += `
    <p>${aviso.texto.replace(/\n/g, "<br>")}</p>

    
`;
        }

        card.innerHTML = `
        ${conteudo}
    
        <button class="btn-excluir" onclick="excluirAviso(${avisos.indexOf(aviso)})">
            Excluir
        </button>
    
        <div class="horario-aviso">
            ${aviso.horario}
        </div>
    `;

        avisosContainer.insertBefore(
            card,
            document.querySelector(".adicionar-card")
        );
    });
}

function adicionarAviso() {

    const imagemInput = document.getElementById("imagemInput");
    const textoInput = document.getElementById("textoInput");

    const arquivo = imagemInput.files[0];
    const texto = textoInput.value.trim();

    // Verifica se os dois estão vazios
    if (!arquivo && texto === "") {
        alert("Digite um aviso ou escolha uma imagem!");
        return;
    }

    // Função final
    function finalizarAviso(imagemBase64 = "") {

        const agora = new Date();

        const horario = agora.toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

        const novoAviso = {
            imagem: imagemBase64,
            texto: texto,
            horario: horario
        };

        avisos.push(novoAviso);

        // Mantém apenas os últimos 2
        avisos = avisos.slice(-2);

        localStorage.setItem("avisos", JSON.stringify(avisos));

        renderizarAvisos();

        imagemInput.value = "";
        textoInput.value = "";

        alert("Aviso adicionado!");
    }

    // Se tiver imagem
    if (arquivo) {

        const reader = new FileReader();

        reader.onload = function (evento) {

            const img = new Image();

            img.onload = function () {

                // Canvas para reduzir tamanho
                const canvas = document.createElement("canvas");

                const maxWidth = 600;

                const scaleSize = maxWidth / img.width;

                canvas.width = maxWidth;
                canvas.height = img.height * scaleSize;

                const ctx = canvas.getContext("2d");

                ctx.drawImage(
                    img,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                // Compressão da imagem
                const imagemCompactada = canvas.toDataURL(
                    "image/jpeg",
                    0.7
                );

                finalizarAviso(imagemCompactada);
            };

            img.src = evento.target.result;
        };

        reader.readAsDataURL(arquivo);

    } else {

        // Apenas texto
        finalizarAviso();
    }
}

renderizarAvisos();

function abrirImagem(src) {

    const modal = document.getElementById("modalImagem");
    const imagem = document.getElementById("imagemExpandida");

    imagem.src = src;

    modal.style.display = "flex";
}

function fecharImagem() {

    document.getElementById("modalImagem").style.display = "none";
}

// Fecha clicando fora da imagem
document.getElementById("modalImagem").addEventListener("click", function (evento) {

    if (evento.target.id === "modalImagem") {
        fecharImagem();
    }

});

function excluirAviso(indice) {

    const confirmar = confirm(
        "Deseja realmente excluir este aviso?"
    );

    if (!confirmar) {
        return;
    }

    avisos.splice(indice, 1);

    localStorage.setItem(
        "avisos",
        JSON.stringify(avisos)
    );

    renderizarAvisos();
}