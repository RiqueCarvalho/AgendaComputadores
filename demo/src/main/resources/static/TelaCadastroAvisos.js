const avisosContainer = document.getElementById("avisosContainer");
const cardAdicionar = document.getElementById("cardAdicionar");
const imagemInput = document.getElementById("imagemInput");
const fileNameLabel = document.getElementById("fileNameLabel");
const previewImagem = document.getElementById("previewImagem");
const textoInput = document.getElementById("textoInput");

let avisos = EducareStore.getAvisos();

imagemInput.addEventListener("change", () => {
    const file = imagemInput.files[0];
    if (!file) {
        previewImagem.style.display = "none";
        previewImagem.src = "";
        fileNameLabel.textContent = "Nenhuma imagem selecionada";
        return;
    }
    fileNameLabel.textContent = file.name;
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImagem.src = e.target.result;
        previewImagem.style.display = "block";
    };
    reader.readAsDataURL(file);
});

function renderizarAvisos() {
    document.querySelectorAll(".aviso-card").forEach(card => card.remove());

    avisos.forEach((aviso, index) => {
        const card = document.createElement("div");
        card.className = "card aviso-card";

        if (aviso.imagem) {
            const img = document.createElement("img");
            img.src = aviso.imagem;
            img.alt = "Imagem do aviso";
            img.addEventListener("click", () => abrirImagem(aviso.imagem));
            card.appendChild(img);
        }

        if (aviso.texto) {
            const p = document.createElement("p");
            p.textContent = aviso.texto;
            card.appendChild(p);
        }

        const btnExcluir = document.createElement("button");
        btnExcluir.type = "button";
        btnExcluir.className = "btn-excluir";
        btnExcluir.textContent = "Excluir";
        btnExcluir.addEventListener("click", () => excluirAviso(index));
        card.appendChild(btnExcluir);

        const hora = document.createElement("div");
        hora.className = "horario-aviso";
        hora.textContent = aviso.horario || "";
        card.appendChild(hora);

        avisosContainer.insertBefore(card, cardAdicionar);
    });
}

function adicionarAviso() {
    const arquivo = imagemInput.files[0];
    const texto = textoInput.value.trim();

    if (!arquivo && texto === "") {
        EducareStore.showToast("Digite um comunicado ou escolha uma imagem!", "aviso");
        return;
    }

    function finalizarAviso(imagemBase64 = "") {
        const agora = new Date();
        const horario = agora.toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

        avisos.push({
            imagem: imagemBase64,
            texto: texto,
            horario: horario
        });

        avisos = avisos.slice(-6);
        EducareStore.saveAvisos(avisos);
        renderizarAvisos();

        imagemInput.value = "";
        textoInput.value = "";
        previewImagem.style.display = "none";
        previewImagem.src = "";
        fileNameLabel.textContent = "Nenhuma imagem selecionada";

        EducareStore.showToast("Comunicado publicado com sucesso!");
    }

    if (arquivo) {
        const reader = new FileReader();
        reader.onload = function (evento) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement("canvas");
                const maxWidth = Math.min(600, img.width);
                const scaleSize = maxWidth / img.width;
                canvas.width = maxWidth;
                canvas.height = img.height * scaleSize;

                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                const imagemCompactada = canvas.toDataURL("image/jpeg", 0.75);
                finalizarAviso(imagemCompactada);
            };
            img.src = evento.target.result;
        };
        reader.readAsDataURL(arquivo);
    } else {
        finalizarAviso();
    }
}

function abrirImagem(src) {
    document.getElementById("imagemExpandida").src = src;
    document.getElementById("modalImagem").style.display = "flex";
}

function fecharImagem() {
    document.getElementById("modalImagem").style.display = "none";
}

document.getElementById("modalImagem").addEventListener("click", (e) => {
    if (e.target.id === "modalImagem") fecharImagem();
});

function excluirAviso(indice) {
    if (!confirm("Deseja realmente excluir este comunicado?")) return;
    avisos.splice(indice, 1);
    EducareStore.saveAvisos(avisos);
    EducareStore.showToast("Comunicado removido.");
    renderizarAvisos();
}

renderizarAvisos();
