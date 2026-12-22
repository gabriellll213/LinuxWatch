from incidentes import verificar_incidentes
from flask import Flask, jsonify, render_template
from monitor import coletar_metricas
from database import conectar
import subprocess

app = Flask(__name__)


# =================================
# DASHBOARD
# =================================

@app.route('/')
def dashboard():
    return render_template('index.html')


# =================================
# VERIFICAÇÃO DA API
# =================================

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "online",
        "projeto": "LinuxWatch",
        "mensagem": "API funcionando corretamente"
    }), 200


# =================================
# MONITORAMENTO DE MÉTRICAS
# =================================

@app.route('/metrics', methods=['GET'])
def metrics():
    dados = coletar_metricas()

    verificar_incidentes(dados)

    return jsonify(dados), 200


# =================================
# HISTÓRICO DE DESEMPENHO
# =================================

@app.route('/history', methods=['GET'])
def history():
    with conectar() as conn:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT cpu, memoria, disco, data_hora
                FROM metricas
                ORDER BY data_hora DESC
                LIMIT 20
            """)

            registros = cursor.fetchall()

    historico = []

    for registro in reversed(registros):
        historico.append({
            "cpu": registro[0],
            "memoria": registro[1],
            "disco": registro[2],
            "data_hora": registro[3].strftime("%H:%M:%S")
        })

    return jsonify(historico), 200


# =================================
# MONITORAMENTO DE SERVIÇOS
# =================================

def verificar_servico(nome):
    try:
        resultado = subprocess.run(
            ["systemctl", "is-active", nome],
            capture_output=True,
            text=True,
            timeout=3
        )

        return "online" if resultado.stdout.strip() == "active" else "offline"

    except (subprocess.TimeoutExpired, FileNotFoundError):
        return "offline"


@app.route('/services', methods=['GET'])
def services():
    return jsonify({
        "nginx": verificar_servico("nginx"),
        "postgresql": verificar_servico("postgresql"),
        "ssh": verificar_servico("ssh")
    }), 200


# =================================
# HISTÓRICO DE INCIDENTES
# =================================

@app.route('/incidents', methods=['GET'])
def incidents():
    with conectar() as conn:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT id, recurso, descricao, gravidade, status, data_hora
                FROM incidentes
                ORDER BY data_hora DESC
                LIMIT 50
            """)

            registros = cursor.fetchall()

    historico = []

    for registro in registros:
        historico.append({
            "id": registro[0],
            "recurso": registro[1],
            "descricao": registro[2],
            "gravidade": registro[3],
            "status": registro[4],
            "data_hora": registro[5].strftime("%d/%m/%Y %H:%M:%S")
        })

    return jsonify(historico), 200


# =================================
# INICIALIZAÇÃO
# =================================

if __name__ == '__main__':
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=False
    )
