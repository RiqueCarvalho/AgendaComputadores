let professores = [];
let listaFiltrada = [];
let paginaAtual = 1;
const POR_PAGINA = 5;

function carregarProfessores() {
    professores = EducareStore.getProfessores();
    filtrar(false);
}

function renderTabela() {
    const tbody = document.getElementById('tabelaProfessoresBody');
    const inicio = (paginaAtual - 1) * POR_PAGINA;
    const pagina = listaFiltrada.slice(inicio, inicio + POR_PAGINA);

    if (pagina.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align:center; color:#64748b; padding:26px;">
                    Nenhum professor encontrado.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = pagina.map(p => `
        <tr data-id="${p.id}">
            <td>${EducareStore.escapeHtml(p.nome)}</td>
            <td>${EducareStore.escapeHtml(p.disciplina || '—')}</td>
            <td>${renderStatus(p.status)}</td>
            <td>
                <div class="acoes">
                    <button type="button" class="btn-acao editar" onclick="abrirEditar(${p.id})" title="Editar">✏️</button>
                    <button type="button" class="btn-acao deletar" onclick="deletar(${p.id})" title="Excluir">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderStatus(status) {
    if (!status) return '<span class="sem-status">Sem status</span>';
    const cls = status === 'Agendado' ? 'ok' : 'no';
    return `<span class="${cls}">${EducareStore.escapeHtml(status)}</span>`;
}

function filtrar(resetarPagina = true) {
    const termo = document.getElementById('inputBuscaProf').value.trim().toLowerCase();
    listaFiltrada = professores.filter(p =>
        (p.nome || '').toLowerCase().includes(termo) ||
        (p.disciplina || '').toLowerCase().includes(termo)
    );

    const totalPag = Math.max(1, Math.ceil(listaFiltrada.length / POR_PAGINA));
    if (resetarPagina || paginaAtual > totalPag) {
        paginaAtual = 1;
    }

    atualizarPaginacao(listaFiltrada.length);
    renderTabela();
}

function atualizarPaginacao(total) {
    const sel = document.getElementById('selectPagina');
    const totalPag = Math.max(1, Math.ceil(total / POR_PAGINA));
    sel.innerHTML = Array.from({ length: totalPag }, (_, i) => `
        <option value="${i + 1}" ${i + 1 === paginaAtual ? 'selected' : ''}>${i + 1}</option>
    `).join('');
}

function deletar(id) {
    if (!confirm('Deseja realmente remover este professor?')) return;
    EducareStore.deleteProfessor(id);
    EducareStore.showToast('Professor removido!');
    carregarProfessores();
}

function criarModal() {
    const div = document.createElement('div');
    div.id = 'modal';
    div.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        z-index: 999;
    `;

    div.innerHTML = `
        <div style="
            background:#fff;
            padding:28px;
            border-radius:16px;
            width:100%;
            max-width:400px;
            box-shadow:0 20px 40px rgba(0,0,0,0.25);
        ">
            <h3 id="modal-titulo" style="margin-bottom:18px; color:#113871;">Professor</h3>

            <label style="display:block; font-size:13px; font-weight:700; margin-bottom:4px; color:#334155;">Nome do Professor</label>
            <input id="input-nome" type="text" placeholder="Ex: Prof. João Silva"
                style="width:100%; padding:10px; border:1px solid #cbd5e1; border-radius:8px; margin-bottom:12px;">

            <label style="display:block; font-size:13px; font-weight:700; margin-bottom:4px; color:#334155;">Disciplina</label>
            <input id="input-disciplina" type="text" placeholder="Ex: Informática / Matemática"
                style="width:100%; padding:10px; border:1px solid #cbd5e1; border-radius:8px; margin-bottom:12px;">

            <label style="display:block; font-size:13px; font-weight:700; margin-bottom:4px; color:#334155;">Status</label>
            <select id="input-status"
                style="width:100%; padding:10px; border:1px solid #cbd5e1; border-radius:8px; margin-bottom:20px;">
                <option value="">Sem status</option>
                <option value="Agendado">Agendado</option>
                <option value="Cancelado">Cancelado</option>
            </select>

            <div style="display:flex; gap:10px; justify-content:flex-end;">
                <button type="button" onclick="fecharModal()" style="padding:10px 18px; border:none; border-radius:8px; background:#e2e8f0; font-weight:700; cursor:pointer;">Cancelar</button>
                <button type="button" id="btn-salvar" style="padding:10px 18px; border:none; border-radius:8px; background:#16a34a; color:#fff; font-weight:700; cursor:pointer;">Salvar</button>
            </div>
        </div>
    `;

    div.addEventListener('click', (e) => {
        if (e.target.id === 'modal') fecharModal();
    });

    document.body.appendChild(div);
}

function abrirModal(prof = null) {
    if (!document.getElementById('modal')) {
        criarModal();
    }

    document.getElementById('modal').style.display = 'flex';
    document.getElementById('modal-titulo').textContent = prof ? 'Editar Professor' : 'Novo Professor';
    document.getElementById('input-nome').value = prof ? prof.nome : '';
    document.getElementById('input-disciplina').value = prof ? (prof.disciplina || '') : '';
    document.getElementById('input-status').value = prof ? (prof.status || '') : '';
    document.getElementById('btn-salvar').onclick = () => salvar(prof ? prof.id : null);
}

function fecharModal() {
    const modal = document.getElementById('modal');
    if (modal) modal.style.display = 'none';
}

function abrirEditar(id) {
    const prof = professores.find(p => Number(p.id) === Number(id));
    abrirModal(prof);
}

function salvar(id = null) {
    const nome = document.getElementById('input-nome').value.trim();
    const disciplina = document.getElementById('input-disciplina').value.trim();
    const status = document.getElementById('input-status').value;

    if (!nome) {
        EducareStore.showToast('Informe o nome do professor.', 'erro');
        return;
    }

    if (id) {
        EducareStore.updateProfessor(id, { nome, disciplina, status });
        EducareStore.showToast('Professor atualizado!');
    } else {
        EducareStore.addProfessor({ nome, disciplina, status });
        EducareStore.showToast('Professor adicionado!');
    }

    fecharModal();
    carregarProfessores();
}

document.addEventListener('DOMContentLoaded', () => {
    carregarProfessores();

    document.getElementById('inputBuscaProf').addEventListener('input', () => filtrar(true));
    document.getElementById('btnBuscarProf').addEventListener('click', () => filtrar(true));
    document.getElementById('selectPagina').addEventListener('change', (e) => {
        paginaAtual = Number(e.target.value) || 1;
        renderTabela();
    });

    document.querySelector('.update').addEventListener('click', () => {
        carregarProfessores();
        EducareStore.showToast('Lista de professores atualizada!');
    });

    document.querySelector('.add').addEventListener('click', () => abrirModal());
});
