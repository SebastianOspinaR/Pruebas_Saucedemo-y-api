# language: es
@api @regression
Característica: Validaciones y escenarios negativos de reservas
  Como consumidor de la API
  Quiero recibir respuestas correctas ante errores y accesos no autorizados
  Para poder manejar los fallos adecuadamente

  Escenario: El listado de reservas incluye la reserva recién creada
    Dado que existe una reserva
    Cuando consulta el listado de reservas
    Entonces la respuesta tiene status 200
    Y el tiempo de respuesta es aceptable
    Y el listado incluye la reserva creada

  Escenario: Consultar una reserva inexistente
    Cuando consulta la reserva con id 999999999
    Entonces la respuesta tiene status 404

  Escenario: Actualizar una reserva sin token es rechazado
    Dado que existe una reserva
    Cuando intenta actualizar la reserva sin token
    Entonces la respuesta tiene status 403

  Escenario: Eliminar una reserva sin token es rechazado y la reserva se conserva
    Dado que existe una reserva
    Cuando intenta eliminar la reserva sin token
    Entonces la respuesta tiene status 403
    Cuando consulta la reserva por su bookingid
    Entonces la respuesta tiene status 200

  Escenario: Credenciales inválidas no entregan token
    Cuando solicita un token con el usuario "admin" y la contraseña "incorrecta"
    Entonces no se entrega token y el motivo es "Bad credentials"

  @defecto-conocido
  Escenario: Crear una reserva con campos obligatorios faltantes debería responder 400
    Dado que se conoce el defecto D-01 donde la API responde 500 en lugar de 400
    Cuando crea una reserva que solo contiene el nombre "Solo nombre"
    Entonces la respuesta tiene status 400
