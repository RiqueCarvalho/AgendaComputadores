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

    if (avisos.length === 0) {
        const vazio = document.createElement("div");
        vazio.className = "vazio";
        vazio.textContent = "Nenhum comunicado publicado ainda.";
        avisosContainer.appendChild(vazio);
        return;
    }

    avisos.forEach((aviso, indice) => {
        const card = document.createElement("article");
        card.className = "aviso-card";

        const texto = document.createElement("p");
        texto.textContent = aviso.texto;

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
    } else {
        avisos[indiceEdicao].texto = texto;
        avisos[indiceEdicao].horario =
            "Atualizado em " + new Date().toLocaleString("pt-BR");

        mensagemStatus.textContent = "Comunicado atualizado com sucesso!";
    }

    salvarAvisos();
    renderizarAvisos();
    limparFormulario();
});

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