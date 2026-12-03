/**
 * Educare - Camada compartilhada de dados e utilitários (localStorage + integração opcional API)
 * Mantém todas as telas do sistema sincronizadas no navegador.
 */
(function (global) {
    'use strict';

    const KEYS = {
        RESERVAS: 'educare_reservas_v1',
        TURMAS: 'educare_turmas_v1',
        PROFESSORES: 'educare_professores_v1',
        AVISOS: 'avisos',
        USUARIOS: 'educare_usuarios_v1',
        SESSAO: 'educare_sessao_v1',
        TEMA: 'tema'
    };

    const SEED_RESERVAS = [
        {
            id: 1,
            professor: 'Prof. Carlos Almeida',
            turma: '3ºDS',
            data: '2026-09-02',
            horario: '1ª Aula (07:00 - 07:45)',
            equipamentos: ['informatica'],
            finalidade: 'Desenvolvimento Web - Projeto TCC',
            numeroAlunos: 32,
            status: 'Agendado'
        },
        {
            id: 2,
            professor: 'Prof. Carlos Almeida',
            turma: '3ºC',
            data: '2026-09-02',
            horario: '3ª Aula (08:30 - 09:15)',
            equipamentos: ['informatica', 'notebook'],
            finalidade: 'Banco de Dados SQL',
            numeroAlunos: 30,
            status: 'Agendado'
        },
        {
            id: 3,
            professor: 'Profª. Mariana Souza',
            turma: '2ºB',
            data: '2026-09-15',
            horario: '6ª Aula (13:00 - 13:45)',
            equipamentos: ['notebook'],
            finalidade: 'Pesquisa de Ciências Humanas',
            numeroAlunos: 28,
            status: 'Agendado'
        },
        {
            id: 4,
            professor: 'Prof. Ricardo Lima',
            turma: '1ºA',
            data: '2026-09-18',
            horario: '2ª Aula (07:45 - 08:30)',
            equipamentos: ['celulares'],
            finalidade: 'Quiz interativo de Matemática',
            numeroAlunos: 35,
            status: 'Agendado'
        },
        {
            id: 5,
            professor: 'Profª. Fernanda Costa',
            turma: '2ºC',
            data: '2026-09-22',
            horario: '4ª Aula (09:30 - 10:15)',
            equipamentos: ['informatica'],
            finalidade: 'Planilhas e Gráficos',
            numeroAlunos: 30,
            status: 'Agendado'
        },
        {
            id: 6,
            professor: 'Prof. Eduardo Santos',
            turma: '3ºA',
            data: '2026-09-24',
            horario: '1ª Aula (07:00 - 07:45)',
            equipamentos: ['notebook'],
            finalidade: 'Redação ENEM - Pesquisa',
            numeroAlunos: 34,
            status: 'Agendado'
        },
        {
            id: 7,
            professor: 'Profª. Beatriz Oliveira',
            turma: '1ºC',
            data: '2026-09-29',
            horario: '7ª Aula (13:45 - 14:30)',
            equipamentos: ['celulares'],
            finalidade: 'Plataforma Educacional SP',
            numeroAlunos: 31,
            status: 'Agendado'
        }
    ];

    const SEED_TURMAS = [
        { id: 1, nome: '1ºA', curso: 'Ensino Médio Regular', turno: 'Manhã', alunos: 35 },
        { id: 2, nome: '1ºB', curso: 'Ensino Médio Regular', turno: 'Manhã', alunos: 34 },
        { id: 3, nome: '1ºC', curso: 'Ensino Médio Regular', turno: 'Tarde', alunos: 32 },
        { id: 4, nome: '2ºB', curso: 'Ensino Médio Regular', turno: 'Tarde', alunos: 30 },
        { id: 5, nome: '2ºC', curso: 'Ensino Médio Regular', turno: 'Manhã', alunos: 31 },
        { id: 6, nome: '3ºA', curso: 'Ensino Médio Regular', turno: 'Manhã', alunos: 34 },
        { id: 7, nome: '3ºC', curso: 'Ensino Médio Regular', turno: 'Manhã', alunos: 30 },
        { id: 8, nome: '3ºDS', curso: 'Desenvolvimento de Sistemas', turno: 'Manhã', alunos: 32 },
        { id: 9, nome: '3ºADM', curso: 'Administração', turno: 'Tarde', alunos: 33 }
    ];

    const SEED_PROFESSORES = [
        { id: 1, nome: 'Prof. Carlos Almeida', disciplina: 'Desenvolvimento de Sistemas', status: 'Agendado' },
        { id: 2, nome: 'Profª. Mariana Souza', disciplina: 'História / Sociologia', status: 'Agendado' },
        { id: 3, nome: 'Prof. Ricardo Lima', disciplina: 'Matemática', status: 'Agendado' },
        { id: 4, nome: 'Profª. Fernanda Costa', disciplina: 'Informática Aplicada', status: 'Agendado' },
        { id: 5, nome: 'Prof. Eduardo Santos', disciplina: 'Língua Portuguesa', status: 'Cancelado' },
        { id: 6, nome: 'Profª. Beatriz Oliveira', disciplina: 'Biologia', status: 'Agendado' }
    ];

    const SEED_AVISOS = [
        {
            imagem: '',
            texto: 'Bem-vindos ao novo sistema Educare!\n\nLembre-se de realizar a reserva da Sala de Informática, Notebooks ou Celulares com pelo menos 24 horas de antecedência.',
            horario: '01/09/2026, 08:00'
        },
        {
            imagem: '',
            texto: 'Manutenção Preventiva:\n\nOs Chromebooks da estante 02 passaram por atualização do ChromeOS e já estão liberados para agendamento.',
            horario: '02/09/2026, 14:30'
        }
    ];

    const SEED_USUARIOS = [
        { id: 1, nome: 'Prof. Carlos Almeida', rg: '12.345.678-9', senha: '123', cargo: 'PROFESSOR' },
        { id: 2, nome: 'Coordenação / ADM', rg: '00.000.000-0', senha: 'admin', cargo: 'ADMIN' }
    ];

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) {
                localStorage.setItem(key, JSON.stringify(fallback));
                return JSON.parse(JSON.stringify(fallback));
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(fallback) && !Array.isArray(parsed)
                ? JSON.parse(JSON.stringify(fallback))
                : parsed;
        } catch (err) {
            return JSON.parse(JSON.stringify(fallback));
        }
    }

    function writeJson(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (err) {
            console.warn('Erro ao salvar no localStorage:', err);
        }
    }

    function nextId(list) {
        return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
    }

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatarDataBR(isoDate) {
        if (!isoDate || !isoDate.includes('-')) return isoDate || '';
        const [y, m, d] = isoDate.split('-');
        return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
    }

    function showToast(mensagem, tipo = 'sucesso') {
        let container = document.getElementById('educare-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'educare-toast-container';
            container.style.cssText = [
                'position:fixed',
                'bottom:24px',
                'right:24px',
                'z-index:99999',
                'display:flex',
                'flex-direction:column',
                'gap:10px',
                'max-width:340px'
            ].join(';');
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        const bg = tipo === 'erro' ? '#dc2626' : tipo === 'aviso' ? '#d97706' : '#16a34a';
        toast.style.cssText = [
            `background:${bg}`,
            'color:#fff',
            'padding:12px 18px',
            'border-radius:10px',
            'font-family:Arial, sans-serif',
            'font-size:14px',
            'font-weight:bold',
            'box-shadow:0 8px 24px rgba(0,0,0,0.22)',
            'opacity:0',
            'transform:translateY(10px)',
            'transition:opacity 0.25s, transform 0.25s'
        ].join(';');
        toast.textContent = mensagem;
        container.appendChild(toast);
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        });
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    }

    function getSessao() {
        try {
            const raw = localStorage.getItem(KEYS.SESSAO);
            return raw ? JSON.parse(raw) : null;
        } catch (err) {
            return null;
        }
    }

    function setSessao(sessao) {
        if (!sessao) {
            localStorage.removeItem(KEYS.SESSAO);
        } else {
            writeJson(KEYS.SESSAO, sessao);
        }
    }

    function getHomeUrl() {
        const sessao = getSessao();
        if (sessao && sessao.cargo === 'ADMIN') {
            return 'TelaPrincipalAdm.html';
        }
        return 'index.html';
    }

    const EducareStore = {
        KEYS,
        escapeHtml,
        formatarDataBR,
        showToast,
        getSessao,
        setSessao,
        getHomeUrl,

        // ===== RESERVAS =====
        getReservas() {
            return readJson(KEYS.RESERVAS, SEED_RESERVAS);
        },
        saveReservas(lista) {
            writeJson(KEYS.RESERVAS, lista);
        },
        addReserva(reserva) {
            const lista = this.getReservas();
            const nova = {
                id: nextId(lista),
                professor: reserva.professor || 'Professor',
                turma: reserva.turma || '',
                data: reserva.data,
                horario: reserva.horario,
                equipamentos: Array.isArray(reserva.equipamentos) && reserva.equipamentos.length
                    ? reserva.equipamentos
                    : ['informatica'],
                finalidade: reserva.finalidade || '',
                numeroAlunos: Number(reserva.numeroAlunos) || 0,
                status: reserva.status || 'Agendado'
            };
            lista.push(nova);
            this.saveReservas(lista);
            return nova;
        },
        updateReserva(id, dados) {
            const lista = this.getReservas();
            const idx = lista.findIndex(r => Number(r.id) === Number(id));
            if (idx === -1) return null;
            lista[idx] = { ...lista[idx], ...dados, id: lista[idx].id };
            this.saveReservas(lista);
            return lista[idx];
        },
        deleteReserva(id) {
            const lista = this.getReservas().filter(r => Number(r.id) !== Number(id));
            this.saveReservas(lista);
        },

        // ===== TURMAS =====
        getTurmas() {
            return readJson(KEYS.TURMAS, SEED_TURMAS);
        },
        saveTurmas(lista) {
            writeJson(KEYS.TURMAS, lista);
        },
        addTurma(turma) {
            const lista = this.getTurmas();
            const nova = {
                id: nextId(lista),
                nome: turma.nome,
                curso: turma.curso || 'Ensino Médio Regular',
                turno: turma.turno || 'Manhã',
                alunos: Number(turma.alunos) || 30
            };
            lista.push(nova);
            this.saveTurmas(lista);
            return nova;
        },
        updateTurma(id, dados) {
            const lista = this.getTurmas();
            const idx = lista.findIndex(t => Number(t.id) === Number(id));
            if (idx === -1) return null;
            lista[idx] = { ...lista[idx], ...dados, id: lista[idx].id };
            this.saveTurmas(lista);
            return lista[idx];
        },
        deleteTurma(id) {
            const lista = this.getTurmas().filter(t => Number(t.id) !== Number(id));
            this.saveTurmas(lista);
        },

        // ===== PROFESSORES =====
        getProfessores() {
            return readJson(KEYS.PROFESSORES, SEED_PROFESSORES);
        },
        saveProfessores(lista) {
            writeJson(KEYS.PROFESSORES, lista);
        },
        addProfessor(prof) {
            const lista = this.getProfessores();
            const novo = {
                id: nextId(lista),
                nome: prof.nome,
                disciplina: prof.disciplina || '',
                status: prof.status || ''
            };
            lista.push(novo);
            this.saveProfessores(lista);
            return novo;
        },
        updateProfessor(id, dados) {
            const lista = this.getProfessores();
            const idx = lista.findIndex(p => Number(p.id) === Number(id));
            if (idx === -1) return null;
            lista[idx] = { ...lista[idx], ...dados, id: lista[idx].id };
            this.saveProfessores(lista);
            return lista[idx];
        },
        deleteProfessor(id) {
            const lista = this.getProfessores().filter(p => Number(p.id) !== Number(id));
            this.saveProfessores(lista);
        },

        // ===== AVISOS =====
        getAvisos() {
            return readJson(KEYS.AVISOS, SEED_AVISOS);
        },
        saveAvisos(lista) {
            writeJson(KEYS.AVISOS, lista);
        },

        // ===== USUÁRIOS (LOGIN / CADASTRO) =====
        getUsuarios() {
            return readJson(KEYS.USUARIOS, SEED_USUARIOS);
        },
        saveUsuarios(lista) {
            writeJson(KEYS.USUARIOS, lista);
        },
        registrarUsuario(usuario) {
            const lista = this.getUsuarios();
            const rgNorm = (usuario.rg || '').trim();
            if (lista.some(u => u.rg === rgNorm)) {
                return { ok: false, mensagem: 'Já existe um usuário cadastrado com este RG.' };
            }
            const novo = {
                id: nextId(lista),
                nome: usuario.nome.trim(),
                rg: rgNorm,
                senha: usuario.senha,
                cargo: usuario.cargo || 'PROFESSOR'
            };
            lista.push(novo);
            this.saveUsuarios(lista);
            return { ok: true, usuario: novo };
        },
        autenticarLocal(rg, senha) {
            const lista = this.getUsuarios();
            const rgNorm = (rg || '').trim();
            const user = lista.find(u => u.rg === rgNorm && u.senha === senha);
            if (!user) return null;
            this.setSessao({ nome: user.nome, rg: user.rg, cargo: user.cargo });
            return user;
        }
    };

    global.EducareStore = EducareStore;
})(window);
