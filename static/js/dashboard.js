let graficoCPU;
let graficoMemoria;
let graficoDisco;

// =================================
// NOTIFICAÇÕES DO NAVEGADOR
// =================================

const incidentesNotificados = new Set(
    JSON.parse(localStorage.getItem("incidentesNotificados") || "[]")
);

function configurarNotificacoes() {
    const lista = document.getElementById("listaIncidentes");

    if (!lista || document.getElementById("btnNotificacoes")) return;

    const botao = document.createElement("button");
    botao.id = "btnNotificacoes";
    botao.textContent = "Ativar notificações";

    botao.style.padding = "10px 15px";
    botao.style.marginBottom = "15px";
    botao.style.cursor = "pointer";

    botao.onclick = async () => {
        if (!("Notification" in window)) {
            botao.textContent = "Navegador sem suporte";
            return;
        }

        const permissao = await Notification.requestPermission();

        if (permissao === "granted") {
            botao.textContent = "Notificações ativadas";
            new Notification("LinuxWatch", {
                body: "Notificações configuradas com sucesso!"
            });
        } else {
            botao.textContent = "Permissão não concedida";
        }
    };

    lista.parentElement.insertBefore(botao, lista);
}

function notificarIncidente(incidente) {
    if (
        incidente.status !== "Aberto" ||
        !("Notification" in window) ||
        Notification.permission !== "granted" ||
        incidentesNotificados.has(incidente.id)
    ) {
        return;
    }

    new Notification("LinuxWatch - Incidente crítico", {
        body: incidente.descricao
    });

    incidentesNotificados.add(incidente.id);

    localStorage.setItem(
        "incidentesNotificados",
        JSON.stringify([...incidentesNotificados])
    );
}

// =================================
// ATUALIZAR DASHBOARD
// =================================

async function atualizarDashboard() {
    try {
        const resposta = await fetch("/metrics");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar métricas");
        }

        const dados = await resposta.json();

        document.getElementById("cpu").textContent = dados.cpu;
        document.getElementById("memoria").textContent = dados.memoria_ram.percentual;
        document.getElementById("disco").textContent = dados.disco.percentual;
        document.getElementById("uptime").textContent = dados.uptime;

        document.getElementById("servidor").textContent = dados.servidor;
        document.getElementById("sistema").textContent = dados.sistema;
        document.getElementById("atualizacao").textContent = dados.data_hora;

        atualizarAlerta("alertaCPU", "statusCPU", parseFloat(dados.cpu), 70, 90);
        atualizarAlerta("alertaRAM", "statusRAM", parseFloat(dados.memoria_ram.percentual), 70, 90);
        atualizarAlerta("alertaDisco", "statusDisco", parseFloat(dados.disco.percentual), 80, 90);

    } catch (erro) {
        console.error("Erro ao atualizar dashboard:", erro);
    }
}

// =================================
// ALERTAS DE RECURSOS
// =================================

function atualizarAlerta(cardId, statusId, valor, atencao, critico) {
    const card = document.getElementById(cardId);
    const status = document.getElementById(statusId);

    if (!card || !status) return;

    card.classList.remove("normal", "attention", "critical");

    if (valor >= critico) {
        card.classList.add("critical");
        status.textContent = "CRÍTICO";
    } else if (valor >= atencao) {
        card.classList.add("attention");
        status.textContent = "ATENÇÃO";
    } else {
        card.classList.add("normal");
        status.textContent = "NORMAL";
    }
}

// =================================
// MONITORAMENTO DE SERVIÇOS
// =================================

async function atualizarServicos() {
    try {
        const resposta = await fetch("/services");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar serviços");
        }

        const servicos = await resposta.json();

        atualizarStatusServico("servicoNginx", "statusNginx", servicos.nginx);
        atualizarStatusServico("servicoPostgresql", "statusPostgresql", servicos.postgresql);
        atualizarStatusServico("servicoSSH", "statusSSH", servicos.ssh);

    } catch (erro) {
        console.error("Erro ao atualizar serviços:", erro);
    }
}

function atualizarStatusServico(cardId, statusId, valor) {
    const card = document.getElementById(cardId);
    const status = document.getElementById(statusId);

    if (!card || !status) return;

    card.classList.remove("normal", "critical");

    if (valor === "online") {
        card.classList.add("normal");
        status.textContent = "ONLINE";
    } else {
        card.classList.add("critical");
        status.textContent = "OFFLINE";
    }
}

// =================================
// ATUALIZAR GRÁFICOS
// =================================

async function atualizarGraficos() {
    try {
        const resposta = await fetch("/history");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar histórico");
        }

        const historico = await resposta.json();

        if (!historico.length) return;

        const labels = historico.map(item => item.data_hora);

        const configuracao = (nome, valores, cor) => ({
            type: "line",
            data: {
                labels: labels,
                datasets: [{
                    label: nome,
                    data: valores,
                    borderColor: cor,
                    tension: 0.3,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });

        const cpu = historico.map(item => parseFloat(item.cpu));
        const memoria = historico.map(item => parseFloat(item.memoria));
        const disco = historico.map(item => parseFloat(item.disco));

        if (graficoCPU) graficoCPU.destroy();
        if (graficoMemoria) graficoMemoria.destroy();
        if (graficoDisco) graficoDisco.destroy();

        graficoCPU = new Chart(
            document.getElementById("graficoCPU"),
            configuracao("CPU (%)", cpu, "#3498db")
        );

        graficoMemoria = new Chart(
            document.getElementById("graficoMemoria"),
            configuracao("Memória RAM (%)", memoria, "#2ecc71")
        );

        graficoDisco = new Chart(
            document.getElementById("graficoDisco"),
            configuracao("Disco (%)", disco, "#e67e22")
        );

    } catch (erro) {
        console.error("Erro ao atualizar gráficos:", erro);
    }
}

// =================================
// HISTÓRICO DE INCIDENTES
// =================================

async function atualizarIncidentes() {
    const lista = document.getElementById("listaIncidentes");

    if (!lista) return;

    try {
        const resposta = await fetch("/incidents");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar incidentes");
        }

        const incidentes = await resposta.json();

        lista.replaceChildren();

        if (incidentes.length === 0) {
            const mensagem = document.createElement("p");
            mensagem.textContent = "Nenhum incidente registrado.";
            lista.appendChild(mensagem);
            return;
        }

        incidentes.forEach(incidente => {
            notificarIncidente(incidente);

            const card = document.createElement("div");
            card.className = "alert-card";

            const titulo = document.createElement("h3");
            titulo.textContent = incidente.recurso;

            const descricao = document.createElement("p");
            descricao.textContent = incidente.descricao;

            const gravidade = document.createElement("p");
            gravidade.textContent = "Gravidade: " + incidente.gravidade;

            const status = document.createElement("p");
            status.textContent = "Status: " + incidente.status;

            const data = document.createElement("small");
            data.textContent = "Data: " + incidente.data_hora;

            if (incidente.status === "Aberto") {
                card.classList.add("critical");
            } else {
                card.classList.add("normal");
            }

            card.appendChild(titulo);
            card.appendChild(descricao);
            card.appendChild(gravidade);
            card.appendChild(status);
            card.appendChild(data);

            lista.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro ao atualizar incidentes:", erro);
        lista.textContent = "Não foi possível carregar os incidentes.";
    }
}

// =================================
// INICIALIZAÇÃO
// =================================

configurarNotificacoes();

atualizarDashboard();
atualizarServicos();
atualizarGraficos();
atualizarIncidentes();

setInterval(atualizarDashboard, 5000);
setInterval(atualizarServicos, 10000);
setInterval(atualizarGraficos, 60000);
setInterval(atualizarIncidentes, 15000);

