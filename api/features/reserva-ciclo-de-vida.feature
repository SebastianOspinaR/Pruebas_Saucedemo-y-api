# language: es
@api @regression
Característica: Ciclo de vida de una reserva en Restful Booker
  Como consumidor de la API
  Quiero crear, consultar, actualizar y eliminar reservas
  Para gestionar el ciclo completo de una reserva

  @smoke
  Escenario: Crear, consultar, actualizar y eliminar una reserva
    Cuando crea una reserva con datos válidos
    Entonces la respuesta tiene status 200
    Y el tiempo de respuesta es aceptable
    Y la respuesta contiene un bookingid y la estructura de una reserva
    Y los datos de la reserva coinciden con lo esperado
    Cuando consulta la reserva por su bookingid
    Entonces la respuesta tiene status 200
    Y los datos de la reserva coinciden con lo esperado
    Cuando actualiza el nombre y el precio de la reserva
    Entonces la respuesta tiene status 200
    Y los datos de la reserva coinciden con lo esperado
    Cuando consulta la reserva por su bookingid
    Entonces los datos de la reserva coinciden con lo esperado
    Cuando elimina la reserva
    Entonces la respuesta tiene status 201
    Cuando consulta la reserva por su bookingid
    Entonces la respuesta tiene status 404
