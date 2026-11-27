const API_AGENDAMENTOS = "/api/agendamentos";
let agendamentos = [];

function formatarDataBR(dataHora) {
    if (!dataHora) return "";
    const [data] = dataHora.split("T");
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
}

function formatarHora(dataHora) {
    if (!dataHora || !dataHora.includes("T")) return "";
    return dataHora.split("T")[1].slice(0, 5);
}

function escapeHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
}

function parseDataHoraBR(dataStr, horaStr) {
    const dataMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((dataStr || "").trim());
    const horaMatch = /^(\d{2}):(\d{2})$/.exec((horaStr || "").trim());
    if (!dataMatch || !horaMatch) return null;

    const [, dia, mes, ano] = dataMatch;
    const [, hora, min] = horaMatch;
    return `${ano}-${mes}-${dia}T${hora}:${min}`;
}

async function carregarReservas() {
    try {
        const res = await fetch(API_AGENDAMENTOS);
        if (!res.ok) {
            throw new Error("Erro ao carregar reservas");
        }
        agendamentos = await res.json();
        renderTabela(agendamentos);
    } catch (e) {
        console.error(e);
        alert("Erro ao carregar reservas: " + e.message);
    }
}

function renderTabela(lista) {
    const tbody = document.getElementById("reservasBody") || document.querySelector("table tbody");
    if (!tbody) return;

    if (!lista.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4">Nenhuma reserva encontrada.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = lista.map(item => `
        <tr data-id="${item.id}">
            <td>${escapeHtml(item.nomeCompleto)}${item.turma ? ` (${escapeHtml(item.turma)})` : ""}</td>
            <td>${escapeHtml(formatarDataBR(item.dataHora))}</td>
            <td>${escapeHtml(formatarHora(item.dataHora))}</td>
            <td class="acoes">
                <span class="btn btn-vermelho" title="Excluir" onclick="excluirReserva(${item.id})">✖</span>
                <span class="btn btn-amarelo" title="Editar" onclick="editarReserva(${item.id})">✏</span>
            </td>
        </tr>
    `).join("");
}

function filtrarReservas() {
    const input = document.querySelector(".barra input");
    const termo = (input ? input.value : "").trim().toLowerCase();

    if (!termo) {
        renderTabela(agendamentos);
        return;
    }

    const filtrados = agendamentos.filter(item => {
        const prof = (item.nomeCompleto || "").toLowerCase();
        const turma = (item.turma || "").toLowerCase();
        const data = formatarDataBR(item.dataHora).toLowerCase();
        const hora = formatarHora(item.dataHora).toLowerCase();
        return prof.includes(termo) || turma.includes(termo) || data.includes(termo) || hora.includes(termo);
    });

    renderTabela(filtrados);
}

window.excluirReserva = async function (id) {
    if (!confirm("Deseja realmente excluir esta reserva?")) return;

    try {
        const res = await fetch(`${API_AGENDAMENTOS}/${id}`, { method: "DELETE" });
        if (!res.ok) {
            throw new Error("Erro ao excluir reserva.");
        }
        alert("Reserva removida!");
        await carregarReservas();
    } catch (e) {
        alert(e.message);
    }
};

window.editarReserva = async function (id) {
    const item = agendamentos.find(a => a.id === id);
    if (!item) return;

    const novoProfessor = prompt("Professor:", item.nomeCompleto || "");
    if (novoProfessor === null) return;

    const novaData = prompt("Data (DD/MM/AAAA):", formatarDataBR(item.dataHora));
    if (novaData === null) return;

    const novoHorario = prompt("Horário (HH:MM):", formatarHora(item.dataHora));
    if (novoHorario === null) return;

    const novaDataHora = parseDataHoraBR(novaData, novoHorario);
    if (!novaDataHora) {
        alert("Formato de data ou horário inválido. Use DD/MM/AAAA e HH:MM.");
        return;
    }

    try {
        const res = await fetch(`${API_AGENDAMENTOS}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                ...item,
                nomeCompleto: novoProfessor.trim() || item.nomeCompleto,
                dataHora: novaDataHora
            })
        });

        if (!res.ok) {
            throw new Error("Erro ao atualizar reserva.");
        }

        alert("Dados editados!");
        await carregarReservas();
    } catch (e) {
        alert(e.message);
    }
};

window.addEventListener("DOMContentLoaded", () => {
    carregarReservas();

    const updateBtn = document.querySelector(".update");
    if (updateBtn) {
        updateBtn.onclick = async () => {
            await carregarReservas();
            alert("Página atualizada com sucesso!");
        };
    }

    const searchInput = document.querySelector(".barra input");
    const searchBtn = document.querySelector(".barra button");
    if (searchInput) {
        searchInput.addEventListener("input", filtrarReservas);
    }
    if (searchBtn) {
        searchBtn.addEventListener("click", filtrarReservas);
    }
});
