const BASE_URL = '/api/professores';

let professores = [];

let paginaAtual = 1;

const POR_PAGINA = 10;


// ============================
// CARREGAR
// ============================

async function carregarProfessores() {

    try {

        const res = await fetch(BASE_URL);

        if (!res.ok) {
            throw new Error('Status ' + res.status);
        }

        professores = await res.json();

        renderTabela();

        atualizarPaginacao();

    } catch (e) {

        alert('Erro ao carregar professores: ' + e.message);
    }
}


// ============================
// RENDER TABELA
// ============================

function renderTabela(lista = professores) {

    const tbody = document.querySelector('table tbody');

    const inicio = (paginaAtual - 1) * POR_PAGINA;

    const pagina = lista.slice(inicio, inicio + POR_PAGINA);

    tbody.innerHTML = pagina.map(p => `

        <tr data-id="${p.id}">

            <td>${p.nome}</td>

            <td>${renderStatus(p.status)}</td>

            <td class="acoes">

                <button onclick="abrirEditar(${p.id})">
                    ✏️
                </button>

                <button onclick="deletar(${p.id})">
                    🗑️
                </button>

            </td>

        </tr>

    `).join('');
}


// ============================
// STATUS
// ============================

function renderStatus(status) {

    if (!status) return '';

    const cls = status === 'Agendado'
        ? 'ok'
        : 'no';

    return `
        <span class="${cls}">
            ${status}
        </span>
    `;
}


// ============================
// FILTRO
// ============================

function filtrar() {

    const termo =
        document
            .querySelector('.filtros input')
            .value
            .toLowerCase();

    const resultado =
        professores.filter(p =>
            p.nome.toLowerCase().includes(termo)
        );

    paginaAtual = 1;

    renderTabela(resultado);

    atualizarPaginacao(resultado.length);
}


// ============================
// PAGINAÇÃO
// ============================

function atualizarPaginacao(total = professores.length) {

    const sel =
        document.querySelector('.filtros select');

    const totalPag =
        Math.ceil(total / POR_PAGINA) || 1;

    sel.innerHTML = Array.from(
        { length: totalPag },
        (_, i) => `
            <option value="${i + 1}">
                ${i + 1}
            </option>
        `
    ).join('');

    if (paginaAtual > totalPag) {
        paginaAtual = totalPag;
    }
    sel.value = String(paginaAtual);
}


// ============================
// DELETAR
// ============================

async function deletar(id) {

    if (!confirm('Deletar professor?'))
        return;

    const res = await fetch(`${BASE_URL}/${id}`, {

        method: 'DELETE'

    });

    if (!res.ok) {
        alert('Erro ao deletar professor.');
        return;
    }

    carregarProfessores();
}


// ============================
// MODAL
// ============================

function criarModal() {

    const div = document.createElement('div');

    div.id = 'modal';

    div.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,.45);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 999;
    `;

    div.innerHTML = `

        <div style="
            background:#fff;
            padding:28px;
            border-radius:16px;
            width:380px;
        ">

            <h3 id="modal-titulo"
                style="margin-bottom:18px;">

                Professor

            </h3>

            <input
                id="input-nome"
                type="text"
                placeholder="Nome do professor"

                style="
                    width:100%;
                    padding:10px;
                    border:1px solid #ccc;
                    border-radius:8px;
                    margin-bottom:12px;
                "
            >

            <select
                id="input-status"

                style="
                    width:100%;
                    padding:10px;
                    border:1px solid #ccc;
                    border-radius:8px;
                    margin-bottom:20px;
                "
            >

                <option value="">
                    Sem status
                </option>

                <option value="Agendado">
                    Agendado
                </option>

                <option value="Cancelado">
                    Cancelado
                </option>

            </select>

            <div style="
                display:flex;
                gap:10px;
                justify-content:flex-end;
            ">

                <button onclick="fecharModal()">
                    Cancelar
                </button>

                <button id="btn-salvar">
                    Salvar
                </button>

            </div>

        </div>
    `;

    document.body.appendChild(div);
}


// ============================
// ABRIR MODAL
// ============================

function abrirModal(prof = null) {

    if (!document.getElementById('modal')) {

        criarModal();
    }

    document.getElementById('modal').style.display = 'flex';

    document.getElementById('modal-titulo').textContent =
        prof ? 'Editar Professor' : 'Novo Professor';

    document.getElementById('input-nome').value =
        prof?.nome || '';

    document.getElementById('input-status').value =
        prof?.status || '';

    document.getElementById('btn-salvar').onclick =
        () => salvar(prof?.id);
}


// ============================
// FECHAR MODAL
// ============================

function fecharModal() {

    document.getElementById('modal').style.display = 'none';
}


// ============================
// EDITAR
// ============================

function abrirEditar(id) {

    const prof =
        professores.find(p => p.id === id);

    abrirModal(prof);
}


// ============================
// SALVAR
// ============================

async function salvar(id = null) {

    const nome = document.getElementById('input-nome').value.trim();

    if (!nome) {
        alert('Informe o nome do professor.');
        return;
    }

    const body = {

        nome,

        status:
            document.getElementById('input-status').value
    };

    const url =
        id
            ? `${BASE_URL}/${id}`
            : BASE_URL;

    const method =
        id
            ? 'PUT'
            : 'POST';

    const res = await fetch(url, {

        method,

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(body)

    });

    if (!res.ok) {
        alert('Erro ao salvar professor.');
        return;
    }

    fecharModal();

    carregarProfessores();
}


// ============================
// EVENTOS
// ============================

document.addEventListener('DOMContentLoaded', () => {

    carregarProfessores();

    document
        .querySelector('.filtros input')
        .addEventListener('input', filtrar);

    document
        .querySelector('.filtros button')
        .addEventListener('click', filtrar);

    document
        .querySelector('.filtros select')
        .addEventListener('change', (e) => {

            paginaAtual = +e.target.value;

            renderTabela();
        });

    document
        .querySelector('.update')
        .addEventListener('click', carregarProfessores);

    document
        .querySelector('.add')
        .addEventListener('click', () => abrirModal());

});