document.addEventListener('DOMContentLoaded', () => {
    const menuLateral = document.getElementById('menuLateral');
    const menuOverlay = document.getElementById('menuOverlay');
    const btnMenuForm = document.getElementById('btnMenuForm');
    const btnFecharMenu = document.getElementById('btnFecharMenu');

    function toggleMenu() {
        menuLateral.classList.toggle('ativo');
        menuOverlay.classList.toggle('ativo');
    }

    btnMenuForm.addEventListener('click', toggleMenu);
    btnFecharMenu.addEventListener('click', toggleMenu);
    menuOverlay.addEventListener('click', toggleMenu);

    // Home inteligente conforme cargo
    const homeUrl = EducareStore.getHomeUrl();
    document.getElementById('btnVoltarHome').href = homeUrl;
    document.getElementById('linkHomeMenu').href = homeUrl;

    // Preenche professor se logado
    const sessao = EducareStore.getSessao();
    if (sessao && sessao.nome) {
        document.getElementById('nomeCompleto').value = sessao.nome;
    }

    // Popula turmas cadastradas
    const selectTurma = document.getElementById('turma');
    const turmas = EducareStore.getTurmas();
    turmas.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.nome;
        opt.textContent = `${t.nome} — ${t.curso} (${t.turno})`;
        selectTurma.appendChild(opt);
    });

    // Data padrão (ou ?data=YYYY-MM-DD da URL)
    const params = new URLSearchParams(window.location.search);
    const dataInput = document.getElementById('dataReserva');
    const paramData = params.get('data');
    if (paramData && /^\d{4}-\d{2}-\d{2}$/.test(paramData)) {
        dataInput.value = paramData;
    } else {
        dataInput.value = '2026-09-10';
    }

    const form = document.getElementById('agendamentoForm');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const nomeCompleto = document.getElementById('nomeCompleto').value.trim();
        const turma = document.getElementById('turma').value;
        const data = dataInput.value;
        const horario = document.getElementById('horarioReserva').value;
        const numeroAlunos = document.getElementById('numeroAlunos').value;
        const finalidadeUso = document.getElementById('finalidadeUso').value.trim();
        const equipamentos = Array.from(document.querySelectorAll('input[name="equipamentos"]:checked')).map(el => el.value);

        if (!nomeCompleto || !turma || !data || !horario || !numeroAlunos || !finalidadeUso) {
            EducareStore.showToast('Preencha todos os campos obrigatórios.', 'erro');
            return;
        }

        if (equipamentos.length === 0) {
            EducareStore.showToast('Selecione pelo menos um equipamento.', 'erro');
            return;
        }

        // Impede agendamento em finais de semana
        const [ano, mes, dia] = data.split('-').map(Number);
        const diaSemana = new Date(ano, mes - 1, dia).getDay();
        if (diaSemana === 0 || diaSemana === 6) {
            EducareStore.showToast('Não há agendamentos aos sábados ou domingos.', 'aviso');
            return;
        }

        // Verifica conflito de horário + equipamento
        const existentes = EducareStore.getReservas().filter(r => r.data === data && r.status !== 'Cancelado');
        const conflito = existentes.some(r =>
            r.horario === horario && (r.equipamentos || []).some(eq => equipamentos.includes(eq))
        );
        if (conflito) {
            EducareStore.showToast('Já existe uma reserva nesse dia, horário e equipamento!', 'aviso');
            return;
        }

        // Salva no armazenamento compartilhado do TCC
        EducareStore.addReserva({
            professor: nomeCompleto,
            turma,
            data,
            horario,
            equipamentos,
            finalidade: finalidadeUso,
            numeroAlunos,
            status: 'Agendado'
        });

        // Tenta enviar também para o back-end Spring Boot se disponível
        const horaMatch = horario.match(/(\d{2}:\d{2})/);
        const horaInicio = horaMatch ? horaMatch[1] : '07:00';
        try {
            await fetch('/api/agendamentos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nomeCompleto,
                    dataHora: `${data}T${horaInicio}:00`,
                    numeroAlunos: Number(numeroAlunos),
                    finalidadeUso,
                    equipamentos: equipamentos.join(', '),
                    turma
                })
            });
        } catch (_) {
            // Modo estático local já salvou em EducareStore
        }

        EducareStore.showToast('Agendamento realizado com sucesso!');
        form.reset();
        dataInput.value = data;
        if (sessao && sessao.nome) {
            document.getElementById('nomeCompleto').value = sessao.nome;
        }
    });
});
