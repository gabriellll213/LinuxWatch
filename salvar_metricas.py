from monitor import coletar_metricas
from database import conectar


def salvar():
    dados = coletar_metricas()

    with conectar() as conn:
        with conn.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO metricas
                (servidor, cpu, memoria, disco, uptime)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (
                    dados["servidor"],
                    float(dados["cpu"].replace("%", "")),
                    float(dados["memoria_ram"]["percentual"].replace("%", "")),
                    float(dados["disco"]["percentual"].replace("%", "")),
                    dados["uptime"]
                )
            )

    print("Métricas salvas com sucesso!")


if __name__ == "__main__":
    salvar()
