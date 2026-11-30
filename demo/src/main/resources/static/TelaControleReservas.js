const CHAVE_RESERVAS = "reservas";
const SENHA_PROFESSOR = "Cl@uProf";

const acesso = document.getElementById("acesso");
const areaReserva = document.getElementById("areaReserva");
const formAcesso = document.getElementById("formAcesso");
const senhaProfessor = document.getElementById("senhaProfessor");
const erroSenha = document.getElementById("erroSenha");
const sairProfessor = document.getElementById("sairProfessor");

const formReserva = document.getElementById("formReserva");
const professor = document.getElementById("professor");
const turma = document.getElementById("turma");
const equipamento = document.getElementById("equipamento");
const quantidade = document.getElementById("quantidade");
const data = document.getElementById("data");
const horario = document.getElementById("horario");
const necessidade = document.getElementById("necessidade");

const mensagemReserva = document.getElementById("mensagemReserva");
const informacaoLimite = document.getElementById("informacaoLimite");
const listaProfessor = document.getElementById("listaProfessor");
const totalReservasProfessor = document.getElementById("totalReservasProfessor");
const buscaProfessor = document.getElementById("buscaProfessor");

const limites = {
    "Notebooks": 35,
    "Celulares": 20,
    "Computadores": 30
};

function obterReservas() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_RESERVAS)) || [];
    } catch {
        return [];
    }
}

function salvarReservas(reservas) {
    localStorage.setItem(CHAVE_RESERVAS, JSON.stringify(reservas));
}

function normalizar(texto) {
    return String(texto || "").trim().toLowerCase();
}

function formatarData(dataISO) {
    if (!dataISO) return "";
    const partes = dataISO.split("-");
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// ACESSO DO PROFESSOR

formAcesso.addEventListener("submit", function(event) {
    event.preventDefault();

    if (senhaProfessor.value === SENHA_PROFESSOR) {
        acesso.hidden = true;
        areaReserva.hidden = false;
        erroSenha.textContent = "";
        senhaProfessor.value = "";
        renderizarReservas();
    } else {
        erroSenha.textContent = "Senha incorreta. Tente novamente.";
    }
});

sairProfessor.addEventListener("click", function() {
    areaReserva.hidden = true;
    acesso.hidden = false;
    senhaProfessor.value = "";
});

// LIMITE DE EQUIPAMENTOS

equipamento.addEventListener("change", function() {
    const limite = limites[equipamento.value];

    if (limite) {
        quantidade.max = limite;
        informacaoLimite.textContent = `Limite máximo por turma e horário: ${limite} unidades.`;
    } else {
        quantidade.removeAttribute("max");
        informacaoLimite.textContent = "Selecione um equipamento para ver o limite.";
    }
});

// CADASTRO DE RESERVA

formReserva.addEventListener("submit", function(event) {
    event.preventDefault();

    const nomeProfessor = professor.value.trim();
    const nomeTurma = turma.value.trim();
    const tipoEquipamento = equipamento.value;
    const qtd = Number(quantidade.value);
    const dataEscolhida = data.value;
    const horarioEscolhido = horario.value;
    const descricao = necessidade.value.trim();

    if (!nomeProfessor || !nomeTurma || !tipoEquipamento ||
        !dataEscolhida || !horarioEscolhido || !descricao) {
        mostrarMensagem("Preencha todos os campos.", "erro");
        return;
    }

    const limite = limites[tipoEquipamento];

    if (!Number.isInteger(qtd) || qtd < 1) {
        mostrarMensagem("Informe uma quantidade válida.", "erro");
        return;
    }

    if (qtd > limite) {
        mostrarMensagem(`O limite desse equipamento é de ${limite} unidades.`, "erro");
        return;
    }

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const dataReserva = new Date(`${dataEscolhida}T00:00:00`);

    if (dataReserva < hoje) {
        mostrarMensagem("Não é possível reservar equipamentos para uma data passada.", "erro");
        return;
    }

    const reservas = obterReservas();

    const reservasMesmoHorario = reservas.filter(reserva =>
        normalizar(reserva.turma) === normalizar(nomeTurma) &&
        reserva.data === dataEscolhida &&
        reserva.horario === horarioEscolhido
    );

    const equipamentoDiferente = reservasMesmoHorario.some(reserva =>
        reserva.equipamento !== tipoEquipamento
    );

    if (equipamentoDiferente) {
        mostrarMensagem(
            "Essa turma já possui outro tipo de equipamento reservado nesse horário.",
            "erro"
        );
        return;
    }

    const quantidadeJaReservada = reservasMesmoHorario.reduce(
        (total, reserva) => total + Number(reserva.quantidade || 0),
        0
    );

    if (quantidadeJaReservada + qtd > limite) {
        const restante = limite - quantidadeJaReservada;
        mostrarMensagem(
            `Quantidade indisponível. Restam apenas ${restante} unidades desse equipamento para essa turma e horário.`,
            "erro"
        );
        return;
    }

    const novaReserva = {
        id: Date.now(),
        professor: nomeProfessor,
        turma: nomeTurma,
        equipamento: tipoEquipamento,
        quantidade: qtd,
        data: dataEscolhida,
        horario: horarioEscolhido,
        necessidade: descricao,
        oQuePrecisa: descricao
    };

    reservas.push(novaReserva);
    salvarReservas(reservas);

    formReserva.reset();
    quantidade.removeAttribute("max");
    informacaoLimite.textContent = "Selecione um equipamento para ver o limite.";

    mostrarMensagem("Reserva cadastrada com sucesso!", "sucesso");
    renderizarReservas();
});

function mostrarMensagem(texto, tipo) {
    mensagemReserva.textContent = texto;
    mensagemReserva.className = `mensagem ${tipo}`;
}

// LISTAGEM

function renderizarReservas() {
    const reservas = obterReservas();
    const pesquisa = normalizar(buscaProfessor.value);

    const filtradas = reservas.filter(reserva => {
        const conteudo = [
            reserva.professor,
            reserva.turma,
            reserva.equipamento,
            reserva.data,
            reserva.horario,
            reserva.necessidade || reserva.oQuePrecisa
        ].join(" ");

        return normalizar(conteudo).includes(pesquisa);
    });

    totalReservasProfessor.textContent =
        `${reservas.length} ${reservas.length === 1 ? "reserva" : "reservas"}`;

    listaProfessor.innerHTML = "";

    if (filtradas.length === 0) {
        listaProfessor.innerHTML =
            '<p class="vazio">Nenhuma reserva encontrada.</p>';
        return;
    }

    filtradas.sort((a, b) =>
        `${a.data} ${a.horario}`.localeCompare(`${b.data} ${b.horario}`)
    );

    filtradas.forEach(reserva => {
        const item = document.createElement("article");
        item.className = "reserva-item";

        const informacoes = document.createElement("div");

        const titulo = document.createElement("h4");
        titulo.textContent = `${reserva.equipamento} • ${reserva.quantidade} unidade(s)`;

        const detalhes = document.createElement("p");
        detalhes.textContent =
            `Professor: ${reserva.professor} | Turma: ${reserva.turma} | Data: ${formatarData(reserva.data)} | Horário: ${reserva.horario}`;

        const finalidade = document.createElement("p");
        finalidade.textContent =
            `Finalidade: ${reserva.necessidade || reserva.oQuePrecisa || "Não informada"}`;

        informacoes.append(titulo, detalhes, finalidade);
        item.appendChild(informacoes);
        listaProfessor.appendChild(item);
    });
}

buscaProfessor.addEventListener("input", renderizarReservas);

window.addEventListener("storage", function(event) {
    if (event.key === CHAVE_RESERVAS) {
        renderizarReservas();
    }
});

// MODO CLARO E ESCURO

const botaoTema = document.getElementById("themeToggle");

function aplicarTema(tema) {
    document.body.setAttribute("data-tema", tema);

    if (tema === "escuro") {
        botaoTema.textContent = "☀️ Modo claro";
    } else {
        botaoTema.textContent = "🌙 Modo escuro";
    }

    localStorage.setItem("temaEducare", tema);
}

const temaSalvo = localStorage.getItem("temaEducare") || "claro";
aplicarTema(temaSalvo);

botaoTema.addEventListener("click", function() {
    const temaAtual = document.body.getAttribute("data-tema");
    aplicarTema(temaAtual === "escuro" ? "claro" : "escuro");
});