from database import conectar


def verificar_incidentes(metricas):

    recursos = {
        "CPU": float(metricas["cpu"].replace("%", "")),
        "RAM": float(metricas["memoria_ram"]["percentual"].replace("%", "")),
        "Disco": float(metricas["disco"]["percentual"].replace("%", ""))
    }

    with conectar() as conn:
        with conn.cursor() as cursor:

            for recurso, valor in recursos.items():

                cursor.execute("""
                    SELECT id FROM incidentes
                    WHERE recurso = %s AND status = 'Aberto'
                    LIMIT 1
                """, (recurso,))

                incidente = cursor.fetchone()

                if valor >= 90 and not incidente:

                    cursor.execute("""
                        INSERT INTO incidentes
                        (recurso, descricao, gravidade, status)
                        VALUES (%s, %s, %s, %s)
                    """, (
                        recurso,
                        f"Uso elevado de {recurso}: {valor:.1f}%",
                        "Crítica",
                        "Aberto"
                    ))

                elif valor < 90 and incidente:

                    cursor.execute("""
                        UPDATE incidentes
                        SET status = 'Resolvido'
                        WHERE id = %s
                    """, (incidente[0],))
