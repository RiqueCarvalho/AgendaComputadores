const container = document.getElementById("avisosContainer");

document.getElementById("btnVoltarHome").href = EducareStore.getHomeUrl();

function renderizarAvisos() {
    const avisos = EducareStore.getAvisos();
    container.innerHTML = "";

    if (!avisos.length) {
        container.innerHTML = `
            <div class="empty-avisos">
                <h3>Nenhum comunicado no momento</h3>
                <p style="margin-top:8px;">Quando a coordenação publicar novos avisos, eles aparecerão aqui.</p>
            </div>
        `;
        return;
    }

    avisos.slice(-4).reverse().forEach(aviso => {
        const card = document.createElement("div");
        card.className = "card";

        if (aviso.imagem) {
            const img = document.createElement("img");
            img.src = aviso.imagem;
            img.alt = "Imagem do comunicado";
            img.addEventListener("click", () => abrirImagem(aviso.imagem));
            card.appendChild(img);
        }

        const p = document.createElement("p");
        p.textContent = aviso.texto || "";
        card.appendChild(p);

        const hora = document.createElement("div");
        hora.className = "horario-aviso";
        hora.textContent = aviso.horario || "";
        card.appendChild(hora);

        container.appendChild(card);
    });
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

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharImagem();
});

renderizarAvisos();
