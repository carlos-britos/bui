Puntos importantes del primer audio. 

- Mantener la consistencia del sitio
- Hacer que haya un boton que descargue una imagen del pedido en jpg
- Que las alertas de todos los botones tengan el componente alert snackbar que se usa ahora.
- que los campos que estan incompletos marquen el error.
- Corregir el modal de caracteristicas y categorias. luego se va a usar para tags.
- Agregar precio actual del producto en detalle de producto -- hecho
- Cuando se editan precios como admin dentro de un pedido en particular debe aparecer un warning
  que te avise que tenes precios modiifcados. hacer que la card tenga un borde amarillo con la aclaracion como solapa de la card. esto solo lo ve el admin. -- hecho
- Los admin deben poder modificar todos los precios en un porcentaje -- hecho
- La lista de eventos debe poder reordenarse como productos. 
- cambiar boton primario a fondo negro con letras blancas

datos importantes del segundo audio: 

- Revisar que use el formato de separadores de miles en todos los lugares donde haya numeros, salvo fechas.
- Agrandar el modal de agregar productos 
- Revisar que cuando agregas productos en el modal de editar lista de precios y se esta editando un precio, que al hacer enter te pase al siguiente precio a editar.
- Hacer que no se pueda cerrar el modal de editar lista de precios haciendo click afuera del modal.
- Cambiar el nombre del boton descargar ejemplo en el modal de editar lista de precios por "Descargar CSV"
- Revisar que la lista de pedidos ya no tenga el badge de IVA 
- Revisar que los badge de estados de estados de pedidos sean de distintos colores y revisar que esten como componente para que se puedan usar en la vista de eventos.
- Hacer que la home tenga pequeños accesos directos sin necesidad de que ocupen todo le ancho de pantalla.
- Hacer que los productos que voy cargando en el modal de agregar productos aparezcan en la tabla de la pantalla de creacion de pedido en el orden que los voy agregando.

Tareas etapa 2: 

- bugs: 
-- Cuando se quiere editar una orden, al eliminar un producto, no deja seguir editando, graba y vuelve al pedido sin el producto (testing sobre orden en pre reserva)

-- Cuando se agrega a un pedido mas stock del existente no deja guardar los cambios (testing sobre orden en pre reserva)

- agregar al detalle de producto un tag, funciona como caracteristicas, luego los tags que se le agreguen a un producto deben mostrarse al lado del nombre en el listado de productos

- Agregar un boton en el detalle de producto como admin que permita que sea un producto que solo pueden ver los admin. el admin va a poder seguir viendo esos productos pero el usuario no. Es importante que los productos que solo puede ver el admin tengan una distincion en todos los lugares donde aparece ese producto, por ejemplo en listado de productos, en listado de precios, en detalle de pedido y en la vista de eventos. Podria ser un color distinto en el nombre del producto pero estoy abierto a opciones.

- revisar que en el modulo de usuarios la primer columna sea nombre (que muestra nombre y apellido).

- Revisar en el modulo de clientes todos las columnas se puedan ordenar alfabeticamente de forma ascendente o descendente

- En la creacion de pedidos, en los pedidos agregador debe aparecer la columna "pax" que es un atributo de los productos. debajo de la tabla debe estar la sumatoria de esa columna de "pax". lo mismo hay que hacer con "cbm" que tambien es un atributo de los productos.

- Hay que agregar un warning para cuando se quieren agregar mas productos de los que hay en stock. Debe ser parecido al warning de precio modificado.

- Cuando se modifica el precio de un producto dentro de un pedido hay que destacar de alguna manera los precios que fueron modificados.

- Agregar warning en listado de productos cuando un pedido tiene productos que superan el stock. 

- Hay que crear un entorno como admin y como usuario que son cambiables haciendo click en el nombre del admin o el usuario en el header pero para empleados. Los empleados solo van a poder ver la vista de productos y eventos.

- la vista de eventos, para todos los usuarios debe tener filtros por empresa, estado de pedido, fecha de entrega, fecha de devolucion, fecha de evento, tipo de envio.

- en la vista de eventos, las tarjetas deben mostrar al menos 10 productos antes de badge de ver mas. hoy en dia muestran 2. 

- al clickear en un estado debe aparecer un dropdown que te deje cambiar el estado del evento. los usuarios normales no podran hacer ese cambio.

- el campo de notas en las tarjetas de eventos en la vista eventos debe mostrar las notas que se agregaron en el pedido, y debe poder ser editable desde la misma card de evento y deberia impactar en el pedido (este funcionamiento en este proyecto esta hardcodeado). hay que hacer lo mismo para los comentarios de los productos. 

- Al hacer click en una card de eventos se debe abrir un modal con la misma informacion que en la card pero expandida, esta pensado para que los empleados puedan modificar datos del evento teniendo la mayor cantidad de datos a la vista y solo pudiendo tocar ese evento.

- debe haber un label que muestre que equipo tiene asignado el evento, al clickearlo el admin va a poder seleccionar el equipo que quiera que se encargue (hardcodea los equipos).

- asi como se puede asignar un equipo se debe poder asignar un vehiculo. osea deberiamos tener un label que muestre que vehiculo esta asignado al evento y si el admin hace click en el debe abrirse un dropdown con los vehiculos de la empresa (hardcodealos) y debe ser multicheck. 

- Al lado de cada producto en la vista de eventos, cuando el evento se esta viendo en grande con el modal hay que agregarle 3 columnas que se van a llamar "chk", "i" y "v". dentro de esas columnas debe haber unos iconos que van a cambiar entre 3 estados. el primer estado es una cruz blanca sobre fondo rojo, el segundo es un circulo blanco sobre fondo amarillo y el tercero es un check blanco sobre fondo verde. Te voy a dar un ejemplo de como se veria un producto en la tabla : 

-- silla robusta        x x x 

-- si le hago click a una de las x debe cambiar al circulo, si le hago click a un circulo debe cambiar a check y si le hago click a un check debe cambiar a x 
-- Si toda los productos tienen el check en la columna de "chk" el pedido pasa automaticamente al estado pedido listo (o el equivalente que tengamos en el proyecto).
-- si la columna de "v" no tiene check en todos los productos no debe permitir que pueda pasar al estado de finalizado. 

- El manejo de remitos lo veremos despues 

- debe haber un boton que muestre el historial de cambios sobre un evento. esto va a servir para ver que acciones hicieron, que usuario la hizo y en que momento.

- el cambio de estados de producto desde la vista evento lo veremos despues.

- Agregar a la card de evento el tipo de envio.

- debe haber un label que permita setear fecha y hora de entrega y fecha y hora de devolucion.

- La vista de productos para los empleados no debe poder ver precio.

- El modulo de pagos debe tener separado el precio de los productos, el traslado y el iva.

- asegurarse de que tenga separador de miles