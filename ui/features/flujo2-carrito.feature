# language: es
@ui @regression
Característica: Flujo 2 - Carrito y validaciones
  Como cliente de la tienda
  Quiero gestionar mi carrito
  Para comprar solo lo que deseo y recibir mensajes claros ante errores

  Escenario: Eliminar el producto de mayor precio y validar el error de checkout sin datos
    Dado que el usuario inicia sesión con "standard_user"
    Cuando agrega al carrito 3 productos diferentes
    Entonces el contador del carrito es 3
    Cuando abre el carrito
    Y elimina del carrito el producto de mayor precio
    Entonces el contador del carrito es 2
    Y el producto eliminado ya no está en el carrito
    Cuando intenta continuar al checkout sin completar los datos
    Entonces se muestra el error de checkout "Error: First Name is required"

  Esquema del escenario: Validar cada campo obligatorio del checkout
    Dado que el usuario inicia sesión con "standard_user"
    Cuando agrega al carrito el producto de menor precio
    Y abre el carrito
    Y ingresa al checkout con nombre "<nombre>", apellido "<apellido>" y código postal "<postal>"
    Entonces se muestra el error de checkout "<error>"

    Ejemplos:
      | nombre | apellido | postal | error                          |
      |        | Pérez    | 110111 | Error: First Name is required  |
      | Ana    |          | 110111 | Error: Last Name is required   |
      | Ana    | Pérez    |        | Error: Postal Code is required |
