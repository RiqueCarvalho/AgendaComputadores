const CHAVE = "avisos";

const formAviso = document.getElementById("formAviso");
const textoInput = document.getElementById("textoInput");
const avisosContainer = document.getElementById("avisosContainer");
const contadorAvisos = document.getElementById("contadorAvisos");
const btnPublicar = document.getElementById("btnPublicar");
const btnCancelar = document.getElementById("btnCancelar");
const mensagemStatus = document.getElementById("mensagemStatus");

let avisos = JSON.parse(localStorage.getItem(CHAVE)) || [];
let indiceEdicao = null;

// PROTEÇÃO SIMPLES DA TELA ADMINISTRATIVA
const senha = prompt("Digite a senha de administrador:");

if (senha !== "Cl@uadm") {
    alert("Senha incorreta!");
    window.location.href = "TelaAviso.html";
}

// SALVAR NO NAVEGADOR
function salvarAvisos() {
    localStorage.setItem(CHAVE, JSON.stringify(avisos));
}

// MOSTRAR COMUNICADOS
function renderizarAvisos() {
    avisosContainer.innerHTML = "";

    contadorAvisos.textContent =
        avisos.length + (avisos.length === 1 ? " aviso" : " avisos");

<<<<<<< HEAD
    if (avisos.length === 0) {
        const vazio = document.createElement("div");
        vazio.className = "vazio";
        vazio.textContent = "Nenhum comunicado publicado ainda.";
        avisosContainer.appendChild(vazio);
=======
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
>>>>>>> cef72665b6897e5e1f7fc9abbd548435720e4e82
        return;
    }

    avisos.forEach((aviso, indice) => {
        const card = document.createElement("article");
        card.className = "aviso-card";

        const texto = document.createElement("p");
        texto.textContent = aviso.texto;

<<<<<<< HEAD
        const horario = document.createElement("span");
        horario.className = "aviso-horario";
        horario.textContent = aviso.horario || "";

        const acoes = document.createElement("div");
        acoes.className = "acoes";

        const editar = document.createElement("button");
        editar.className = "btn-editar";
        editar.textContent = "Editar";
        editar.addEventListener("click", () => editarAviso(indice));

        const excluir = document.createElement("button");
        excluir.className = "btn-excluir";
        excluir.textContent = "Excluir";
        excluir.addEventListener("click", () => excluirAviso(indice));

        acoes.appendChild(editar);
        acoes.appendChild(excluir);

        card.appendChild(texto);
        card.appendChild(horario);
        card.appendChild(acoes);

        avisosContainer.appendChild(card);
    });
}

// ADICIONAR OU ATUALIZAR
formAviso.addEventListener("submit", function(event) {
    event.preventDefault();

    const texto = textoInput.value.trim();

    if (!texto) {
        mensagemStatus.textContent = "Escreva um comunicado antes de publicar.";
        return;
    }

    if (indiceEdicao === null) {
        const novoAviso = {
            texto: texto,
            horario: new Date().toLocaleString("pt-BR")
        };

        avisos.push(novoAviso);
        mensagemStatus.textContent = "Comunicado publicado com sucesso!";
=======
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

        // Mantém apenas os últimos 3
        avisos = avisos.slice(-3);

        localStorage.setItem("avisos", JSON.stringify(avisos));

        renderizarAvisos();

        imagemInput.value = "";
        textoInput.value = "";

        alert("Aviso adicionado!");
    }

    // Se tiver imagem
    if (arquivo) {

        const reader = new FileReader();

        reader.onload = function(evento) {

            const img = new Image();

            img.onload = function() {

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

>>>>>>> cef72665b6897e5e1f7fc9abbd548435720e4e82
    } else {
        avisos[indiceEdicao].texto = texto;
        avisos[indiceEdicao].horario =
            "Atualizado em " + new Date().toLocaleString("pt-BR");

<<<<<<< HEAD
        mensagemStatus.textContent = "Comunicado atualizado com sucesso!";
=======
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
document.getElementById("modalImagem").addEventListener("click", function(evento){

    if(evento.target.id === "modalImagem"){
        fecharImagem();
>>>>>>> cef72665b6897e5e1f7fc9abbd548435720e4e82
    }

    salvarAvisos();
    renderizarAvisos();
    limparFormulario();
});

<<<<<<< HEAD
// EDITAR
function editarAviso(indice) {
    indiceEdicao = indice;

    textoInput.value = avisos[indice].texto;

    btnPublicar.textContent = "Salvar alterações";
    btnCancelar.style.display = "block";

    mensagemStatus.textContent = "Editando comunicado selecionado.";

    textoInput.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// EXCLUIR
function excluirAviso(indice) {
    const confirmar = confirm("Tem certeza de que deseja excluir este comunicado?");

    if (!confirmar) return;
=======
function excluirAviso(indice){

    const confirmar = confirm(
        "Deseja realmente excluir este aviso?"
    );

    if(!confirmar){
        return;
    }
>>>>>>> cef72665b6897e5e1f7fc9abbd548435720e4e82

    avisos.splice(indice, 1);

    salvarAvisos();
    renderizarAvisos();
    limparFormulario();

    mensagemStatus.textContent = "Comunicado excluído.";
}

// CANCELAR EDIÇÃO
btnCancelar.addEventListener("click", limparFormulario);

function limparFormulario() {
    textoInput.value = "";
    indiceEdicao = null;

    btnPublicar.textContent = "Publicar comunicado";
    btnCancelar.style.display = "none";
}

// ATUALIZAR QUANDO OUTRA PÁGINA ALTERAR OS AVISOS
window.addEventListener("storage", function(event) {
    if (event.key === CHAVE) {
        avisos = JSON.parse(event.newValue) || [];
        renderizarAvisos();
    }
});

// INICIAR
renderizarAvisos();