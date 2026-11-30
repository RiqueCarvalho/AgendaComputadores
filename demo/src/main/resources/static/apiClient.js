(function (window) {
    const STORAGE_KEYS = {
        usuarios: "agenda_usuarios_v1",
        professores: "agenda_professores_v1",
        agendamentos: "agenda_agendamentos_v1"
    };

    const DEFAULT_USUARIOS = [
        { id: 1, rg: "11.111.111-1", senha: "admin123", cargo: "ADMIN" },
        { id: 2, rg: "12.345.678-9", senha: "1234", cargo: "PROFESSOR" }
    ];

    const DEFAULT_PROFESSORES = [
        { id: 1, nome: "Carlos Almeida", status: "Agendado" },
        { id: 2, nome: "Mariana Souza", status: "Agendado" },
        { id: 3, nome: "Ricardo Oliveira", status: "Cancelado" }
    ];

    const DEFAULT_AGENDAMENTOS = [
        {
            id: 1,
            nomeCompleto: "Carlos Almeida",
            dataHora: "2026-09-02T07:00:00",
            numeroAlunos: 32,
            finalidadeUso: "Aula de Programação",
            equipamentos: "Informática",
            turma: "1º EM"
        },
        {
            id: 2,
            nomeCompleto: "Mariana Souza",
            dataHora: "2026-09-15T13:00:00",
            numeroAlunos: 28,
            finalidadeUso: "Pesquisa Escolar",
            equipamentos: "Notebook",
            turma: "7º Ano A"
        },
        {
            id: 3,
            nomeCompleto: "Ricardo Oliveira",
            dataHora: "2026-09-18T08:00:00",
            numeroAlunos: 30,
            finalidadeUso: "Quiz Interativo",
            equipamentos: "Celulares",
            turma: "6º Ano A"
        },
        {
            id: 4,
            nomeCompleto: "Carlos Almeida",
            dataHora: "2026-11-27T09:50:00",
            numeroAlunos: 30,
            finalidadeUso: "Prática de Banco de Dados",
            equipamentos: "Informática",
            turma: "1º EM"
        },
        {
            id: 5,
            nomeCompleto: "Mariana Souza",
            dataHora: "2026-11-30T14:00:00",
            numeroAlunos: 25,
            finalidadeUso: "Edição de Documentos",
            equipamentos: "Notebook",
            turma: "7º Ano A"
        }
    ];

    function getSeededList(key, defaults) {
        const raw = localStorage.getItem(key);
        if (raw) {
            try {
                return JSON.parse(raw);
            } catch (_) {}
        }
        localStorage.setItem(key, JSON.stringify(defaults));
        return defaults.map(item => ({ ...item }));
    }

    function saveList(key, list) {
        localStorage.setItem(key, JSON.stringify(list));
    }

    function nextId(list) {
        return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
    }

    async function requestApi(url, options = {}) {
        let response;
        try {
            response = await fetch(url, options);
        } catch (_) {
            return { offline: true };
        }

        const contentType = response.headers.get("content-type") || "";
        const isJson = contentType.includes("application/json");

        // Se não há backend (ex: 404/405 HTML na Vercel), ativa fallback localStorage
        if (!response.ok && !isJson && (response.status === 404 || response.status === 405 || response.status >= 500)) {
            return { offline: true };
        }

        let data = null;
        if (response.status !== 204 && isJson) {
            data = await response.json();
        }

        if (!response.ok) {
            const msg = (data && data.mensagem) ? data.mensagem : `Erro HTTP ${response.status}`;
            const err = new Error(msg);
            err.isApiError = true;
            throw err;
        }

        return { offline: false, data };
    }

    window.AgendaApi = {
        async login(rg, senha) {
            const res = await requestApi("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ rg, senha })
            });
            if (!res.offline) return res.data;

            const usuarios = getSeededList(STORAGE_KEYS.usuarios, DEFAULT_USUARIOS);
            const usuario = usuarios.find(u => u.rg === (rg || "").trim());
            if (usuario && usuario.senha === senha) {
                return {
                    status: "sucesso",
                    cargo: usuario.cargo,
                    redirect: usuario.cargo === "ADMIN" ? "TelaPrincipalAdm.html" : "index.html"
                };
            }
            return { status: "erro", mensagem: "RG ou Senha incorretos" };
        },

        async listarAgendamentos() {
            const res = await requestApi("/api/agendamentos");
            if (!res.offline) return res.data;

            const lista = getSeededList(STORAGE_KEYS.agendamentos, DEFAULT_AGENDAMENTOS);
            return lista.sort((a, b) => (a.dataHora || "").localeCompare(b.dataHora || ""));
        },

        async criarAgendamento(agendamento) {
            const res = await requestApi("/api/agendamentos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(agendamento)
            });
            if (!res.offline) return res.data;

            if (!agendamento.nomeCompleto || !agendamento.dataHora || !agendamento.turma) {
                throw new Error("Preencha Nome completo, Data e Hora e Turma.");
            }
            const lista = getSeededList(STORAGE_KEYS.agendamentos, DEFAULT_AGENDAMENTOS);
            const novo = { ...agendamento, id: nextId(lista) };
            lista.push(novo);
            saveList(STORAGE_KEYS.agendamentos, lista);
            return novo;
        },

        async atualizarAgendamento(id, dados) {
            const res = await requestApi(`/api/agendamentos/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dados)
            });
            if (!res.offline) return res.data;

            const lista = getSeededList(STORAGE_KEYS.agendamentos, DEFAULT_AGENDAMENTOS);
            const idx = lista.findIndex(item => item.id === id);
            if (idx === -1) throw new Error("Agendamento não encontrado.");
            lista[idx] = { ...lista[idx], ...dados, id };
            saveList(STORAGE_KEYS.agendamentos, lista);
            return lista[idx];
        },

        async excluirAgendamento(id) {
            const res = await requestApi(`/api/agendamentos/${id}`, {
                method: "DELETE"
            });
            if (!res.offline) return;

            const lista = getSeededList(STORAGE_KEYS.agendamentos, DEFAULT_AGENDAMENTOS);
            const filtrada = lista.filter(item => item.id !== id);
            saveList(STORAGE_KEYS.agendamentos, filtrada);
        },

        async listarProfessores() {
            const res = await requestApi("/api/professores");
            if (!res.offline) return res.data;

            return getSeededList(STORAGE_KEYS.professores, DEFAULT_PROFESSORES);
        },

        async salvarProfessor(id, dados) {
            const url = id ? `/api/professores/${id}` : "/api/professores";
            const method = id ? "PUT" : "POST";
            const res = await requestApi(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dados)
            });
            if (!res.offline) return res.data;

            const lista = getSeededList(STORAGE_KEYS.professores, DEFAULT_PROFESSORES);
            if (id) {
                const idx = lista.findIndex(p => p.id === id);
                if (idx === -1) throw new Error("Professor não encontrado.");
                lista[idx] = { ...lista[idx], ...dados, id };
                saveList(STORAGE_KEYS.professores, lista);
                return lista[idx];
            }
            const novo = { ...dados, id: nextId(lista) };
            lista.push(novo);
            saveList(STORAGE_KEYS.professores, lista);
            return novo;
        },

        async deletarProfessor(id) {
            const res = await requestApi(`/api/professores/${id}`, {
                method: "DELETE"
            });
            if (!res.offline) return;

            const lista = getSeededList(STORAGE_KEYS.professores, DEFAULT_PROFESSORES);
            saveList(STORAGE_KEYS.professores, lista.filter(p => p.id !== id));
        }
    };
})(window);
