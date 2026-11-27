# language: es
@ui @smoke
Característica: Inicio de sesión en SauceDemo
  Como usuario de la tienda
  Quiero iniciar sesión
  Para acceder al catálogo de productos

  Esquema del escenario: Credenciales no válidas muestran un mensaje de error
    Dado que el usuario está en la página de login
    Cuando intenta iniciar sesión con el usuario "<usuario>" y la contraseña "<contraseña>"
    Entonces se muestra el error de login que contiene "<mensaje>"

    Ejemplos:
      | usuario         | contraseña     | mensaje                              |
      | standard_user   | clave_erronea  | Username and password do not match   |
      | locked_out_user | secret_sauce   | this user has been locked out        |
