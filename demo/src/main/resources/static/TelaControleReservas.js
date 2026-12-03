document.addEventListener('DOMContentLoaded', () => {
    const tbody = document.getElementById('tabelaReservasBody');
    const buscaInput = document.getElementById('buscaReserva');
    const filtroStatus = document.getElementById('filtroStatus');
    const btnBuscar = document.getElementById('btnBuscar');
    const btnAtualizar = document.getElementById('btnAtualizar');

    const modal = document.getElementById('modalEditarReserva');
    const formEditar = document.getElementById('formEditarReserva');
    const btnCancelarModal = document.getElementById('btnCancelarModal');

    const MAPA_EQUIP = {
        informatica: 'Informática',
        notebook: 'Notebook',
        celulares: 'Celulares',
        celular: 'Celulares'
    };

    function renderTabela() {
        const termo = buscaInput.value.trim().toLowerCase();
        const statusSel = filtroStatus.value;

        const todas = EducareStore.getReservas();
        const filtradas = todas.filter(r => {
            const matchStatus = !statusSel || r.status === statusSel;
            const textoBusca = `${r.professor} ${r.turma} ${EducareStore.formatarDataBR(r.data)} ${r.horario}`.toLowerCase();
            const matchTexto = !termo || textoBusca.includes(termo);
            return matchStatus && matchTexto;
        });

        if (filtradas.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="color:#64748b; padding:26px;">
                        Nenhuma reserva encontrada para os filtros aplicados.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = filtradas.map(r => {
            const equipStr = (r.equipamentos || []).map(e => MAPA_EQUIP[e] || e).join(', ');
            const statusClass = r.status === 'Cancelado' ? 'cancelado' : 'agendado';
            return `
                <tr data-id="${r.id}">
                    <td><strong>${EducareStore.escapeHtml(r.professor)}</strong></td>
                    <td>${EducareStore.escapeHtml(r.turma)}</td>
                    <td>${EducareStore.escapeHtml(EducareStore.formatarDataBR(r.data))}</td>
                    <td>${EducareStore.escapeHtml(r.horario)}</td>
                    <td>${EducareStore.escapeHtml(equipStr)}</td>
                    <td><span class="badge-status ${statusClass}">${EducareStore.escapeHtml(r.status)}</span></td>
                    <td>
                        <div class="acoes">
                            <button type="button" class="btn btn-amarelo btn-editar" data-id="${r.id}" title="Editar reserva">✏</button>
                            <button type="button" class="btn btn-vermelho btn-excluir" data-id="${r.id}" title="Excluir reserva">✖</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        tbody.querySelectorAll('.btn-excluir').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                if (!confirm('Deseja realmente excluir esta reserva?')) return;
                EducareStore.deleteReserva(id);
                EducareStore.showToast('Reserva removida!');
                renderTabela();
            });
        });

        tbody.querySelectorAll('.btn-editar').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const reserva = EducareStore.getReservas().find(item => Number(item.id) === id);
                if (!reserva) return;

                document.getElementById('editId').value = reserva.id;
                document.getElementById('editProfessor').value = reserva.professor || '';
                document.getElementById('editTurma').value = reserva.turma || '';
                document.getElementById('editData').value = reserva.data || '';
                document.getElementById('editHorario').value = reserva.horario || '';
                document.getElementById('editStatus').value = reserva.status || 'Agendado';
                modal.style.display = 'flex';
            });
        });
    }

    formEditar.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = Number(document.getElementById('editId').value);
        EducareStore.updateReserva(id, {
            professor: document.getElementById('editProfessor').value.trim(),
            turma: document.getElementById('editTurma').value.trim(),
            data: document.getElementById('editData').value,
            horario: document.getElementById('editHorario').value.trim(),
            status: document.getElementById('editStatus').value
        });
        modal.style.display = 'none';
        EducareStore.showToast('Reserva atualizada com sucesso!');
        renderTabela();
    });

    btnCancelarModal.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });

    buscaInput.addEventListener('input', renderTabela);
    filtroStatus.addEventListener('change', renderTabela);
    btnBuscar.addEventListener('click', renderTabela);
    btnAtualizar.addEventListener('click', () => {
        renderTabela();
        EducareStore.showToast('Lista de reservas atualizada!');
    });

    renderTabela();
});
