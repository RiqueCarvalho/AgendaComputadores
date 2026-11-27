// --- PARTE DO MENU ---
function toggleMenu() {
    const menu = document.getElementById("menuLateral");
    if (!menu) return;

    if (menu.style.right === "0px") {
        menu.style.right = "-300px";
    } else {
        menu.style.right = "0px";
    }
}

// --- PARTE DO ENVIO PARA O BACK-END ---
const form = document.querySelector('form');

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const nomeCompleto = document.getElementById('nomeCompleto').value.trim();
    const dataHora = document.getElementById('dataHora').value;
    const numeroAlunosRaw = document.getElementById('numeroAlunos').value;
    const finalidadeUso = document.getElementById('finalidadeUso').value.trim();
    const equipamentos = document.getElementById('equipamentos').value.trim();
    const turma = document.getElementById('turma').value;

    if (!nomeCompleto || !dataHora || !turma) {
        alert('Preencha Nome completo, Data e Hora e Turma.');
        return;
    }

    const agendamento = {
        nomeCompleto,
        dataHora,
        numeroAlunos: numeroAlunosRaw ? parseInt(numeroAlunosRaw, 10) : null,
        finalidadeUso,
        equipamentos: equipamentos || 'Informática',
        turma
    };

    try {
        const response = await fetch('/api/agendamentos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(agendamento)
        });

        if (response.ok) {
            alert('Agendamento realizado com sucesso!');
            form.reset();
        } else {
            let msg = 'Erro ao agendar. Verifique os dados informados.';
            try {
                const err = await response.json();
                if (err.mensagem) msg = err.mensagem;
            } catch (_) {}
            alert(msg);
        }
    } catch (error) {
        console.error('Erro na requisição:', error);
        alert('Erro de conexão com o servidor.');
    }
});
