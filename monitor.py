import psutil
import platform
from datetime import datetime, timedelta


def coletar_metricas():

    # Informações do servidor
    servidor = platform.node()
    sistema = platform.system()

    # CPU
    cpu = psutil.cpu_percent(interval=1)

    # Memória RAM
    memoria = psutil.virtual_memory()

    # Armazenamento
    disco = psutil.disk_usage('/')

    # Tempo de atividade
    uptime_segundos = datetime.now().timestamp() - psutil.boot_time()
    uptime = str(timedelta(seconds=int(uptime_segundos)))

    # Organizando as informações
    metricas = {
        "servidor": servidor,
        "sistema": sistema,
        "data_hora": datetime.now().strftime("%d/%m/%Y %H:%M:%S"),
        "cpu": f"{cpu}%",
        "memoria_ram": {
            "total": round(memoria.total / (1024 ** 3), 2),
            "usada": round(memoria.used / (1024 ** 3), 2),
            "percentual": f"{memoria.percent}%"
        },
        "disco": {
            "total": round(disco.total / (1024 ** 3), 2),
            "usado": round(disco.used / (1024 ** 3), 2),
            "percentual": f"{disco.percent}%"
        },
        "uptime": uptime
    }

    return metricas


if __name__ == "__main__":

    dados = coletar_metricas()

    print("\n========== LINUXWATCH ==========")

    for categoria, informacao in dados.items():
        print(f"{categoria}: {informacao}")

    print("================================\n")
