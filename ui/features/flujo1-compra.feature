# language: es
@ui @regression
Característica: Flujo 1 - Selección dinámica y validación de compra
  Como cliente de la tienda
  Quiero comprar productos seleccionados por precio
  Para validar que el total cobrado es correcto

  @smoke
  Escenario: Comprar el producto más barato y el más caro validando Subtotal + Impuesto = Total
    Dado que el usuario inicia sesión con "standard_user"
    Cuando ordena el catálogo por "Price (low to high)"
    Entonces el catálogo queda ordenado por precio de menor a mayor
    Cuando agrega al carrito el producto de menor precio
    Y agrega al carrito el producto de mayor precio
    Entonces el contador del carrito es 2
    Cuando abre el carrito
    Entonces el carrito contiene exactamente los productos seleccionados
    Cuando completa el checkout con datos válidos
    Entonces el subtotal es la suma de los precios de los productos seleccionados
    Y Subtotal más Impuesto es igual al Total
    Y el impuesto corresponde al 8 por ciento del subtotal
    Cuando finaliza la compra
    Entonces se muestra la confirmación "Thank you for your order!"
    Y el contador del carrito es 0
