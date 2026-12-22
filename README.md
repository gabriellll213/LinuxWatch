# 🖥️ LinuxWatch — Monitoramento de Servidores Linux

O **LinuxWatch** é um projeto de monitoramento de servidores Linux desenvolvido em Python, com dashboard web para acompanhar recursos do sistema, serviços e incidentes.

O objetivo é facilitar o acompanhamento da infraestrutura, permitindo identificar problemas e visualizar o histórico de utilização do servidor.

## 🚀 Funcionalidades

- Monitoramento de CPU.
- Monitoramento de memória RAM.
- Monitoramento de armazenamento em disco.
- Consulta do uptime do servidor.
- Monitoramento dos serviços Nginx, PostgreSQL e SSH.
- Histórico de métricas armazenado no PostgreSQL.
- Gráficos de desempenho em tempo real.
- Identificação automática de incidentes críticos.
- Registro e histórico de incidentes.
- Notificações no navegador para novos incidentes críticos.
- Dashboard com atualização automática.

## 🛠️ Tecnologias utilizadas

- Python 3
- Flask
- PostgreSQL
- Psycopg
- Psutil
- Python-dotenv
- HTML5
- CSS3
- JavaScript
- Chart.js
- Linux Ubuntu
- Git

## 📂 Estrutura do projeto

```text
linuxwatch/
├── app.py
├── database.py
├── incidentes.py
├── monitor.py
├── salvar_metricas.py
├── .env
├── .gitignore
├── README.md
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── dashboard.js
└── templates/
    └── index.html
```

## ⚙️ Configuração

Clone o repositório:

```bash
git clone URL_DO_REPOSITORIO
cd linuxwatch
```

Crie um ambiente virtual:

```bash
python3 -m venv venv
source venv/bin/activate
```

Instale as dependências:

```bash
pip install Flask psutil "psycopg[binary]" python-dotenv
```

Configure o arquivo `.env`:

```env
DB_HOST=localhost
DB_NAME=linuxwatch_db
DB_USER=linuxwatch_user
DB_PASSWORD=sua_senha
```

Configure o PostgreSQL e as tabelas necessárias antes de iniciar a aplicação.

## ▶️ Executando o projeto

Inicie o servidor:

```bash
python app.py
```

Acesse no navegador:

```text
http://localhost:5000
```

## 🔌 Endpoints da API

| Endpoint | Descrição |
|---|---|
| `/` | Dashboard principal |
| `/health` | Verificação de funcionamento da API |
| `/metrics` | Métricas atuais do servidor |
| `/history` | Histórico de métricas |
| `/services` | Status dos serviços Linux |
| `/incidents` | Histórico de incidentes |

## 📊 Monitoramento

O LinuxWatch utiliza a biblioteca Psutil para coletar informações do sistema.

As métricas são armazenadas no PostgreSQL para consulta histórica e apresentação em gráficos.

O sistema também identifica níveis elevados de utilização de CPU, memória RAM e disco, registrando incidentes automaticamente.

## 🎯 Objetivo profissional

Projeto desenvolvido para aprimorar conhecimentos práticos em:

- Administração de servidores Linux.
- Monitoramento de infraestrutura.
- Python e desenvolvimento de APIs.
- Banco de dados PostgreSQL.
- Automação de tarefas.
- Conceitos de infraestrutura e DevOps.

## 👨‍💻 Desenvolvedor

**Gabriel Marques Santos**

Projeto pessoal desenvolvido para estudos e portfólio profissional.
