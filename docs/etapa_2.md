Módulos nuevos


Nombre
Horas
ABM (Alta, baja, modificación) de Tags
Backend: 8 horas


Requerimiento
 Agregar al detalle de producto un Tag clasificable se puede usar un administrador parecido a los de categorías
Al seleccionar un tag para el producto, en el listado general se va a ver al lado del nombre concatenado en negrita y en rojo, el tag

Ejemplo
se crean los tags: "Más stock" "Nuevo ingreso" "retapizado"
dentro del producto SILLA OVAL GOLD ROSE se le asigna el tag MÁS STOCK

Cuando se mira la lista general de productos, cuando aparezca la silla oval agregado a su nombre la leyenda "MÁS STOCK"

Preguntas:
Solo va a ir un único tag por Producto?
Si
Se deberá implementar algún filtro en el listado de productos correspondiente a los tags?
           No
En el listado de tags (en el administrador similar al de categoría) se espera que se sume algún filtro, ordenamiento, o funcionalidad extra?
Alfabético por default 
Debe permitir	reordenar descendente o queda ascendente y nada más?
Nada


Nombre
Horas
ABM (Alta, baja, modificación) de Remitos
Backend: 14 Horas


Permitir imprimir remito o manejarlo de manera digital 
Si se realiza un cambio en el pedido y el remito ya fue impreso, advertir que hay un remito físico sin cambios
Permitir tener la misma versión impresa, de manera digital, nativa en el programa y que permita hacer firmar a un tercero y guardarlo

Preguntas:
De donde se originan los remitos? 
Desde la tarjeta de eventos
Su primera generación es automática o se debe esperar alguna acción del admin?
Se genera de manera automatica, solo con un boton (tomando todos los datos de la tarjeta a demanda por el admin / empleado
El flujo sería:
Tengo el remito digital o en papel “en mano” (nuevo)
Lo imprimo y lo firma el cliente
Debo poder adjuntar una imagen o scan del remito firmado al remito digital en la app?
En caso de que haya una modificación se mostrará una alerta y se deberán reproducir los pasos del 1 al 3 nuevamente no?
Se espera alguna acción vía email?

No
Tengo un evento (en cualquier estado menos finalizado)
puedo generar un remito digital y me da la opcion de imprimirlo
se deben poder ingresar los datos Fecha de entrega, hora de entrega, fecha de devolucion hora de devolucion) y firma digital?
si ya esta generado pero no firmado y se modifica el evento, se advierte que hay un remito generado y que hay que actualizarlo, si ya esta firmado no se genera accion) 
Que significa que no se genera acción? que no se avisa nada o que no se modifica el evento y rechaza esa “modificación”? 
Que se Modifica el. Evento y punto, se supone q los cambios de un evento finalizado, son meramente económicos y no amerita mayores controles

 
Nombre
Horas
Módulo de Auditorías
Backend: 20 horas


Dejar registro de movimientos, cada vez que alguien toque un botón, se registra usuario, fecha, hora y accion

Preguntas:
Se deberá implementar alguna interfaz para que el admin realice acciones?
no, solo lectura
En caso de que sí, ¿qué acciones? modificación, eliminación? o será únicamente para lectura?
solo lectura
Quienes accederán a dicha información?
Admins


Modificaciones considerables en módulos ya existentes

Nombre
Horas
Productos solo para admin
Backend: 2 horas


Permitir productos SOLO ADMIN agregar un check o un switch dentro del detalle de producto que permita que ese ítem este SOLAMENTE disponibles para un admin para cargar en los pedidos

Ejemplo
Producto silla crossback tiene swich de “solo admin” activado
Cliente NO ve la silla crossback (ni en precios, ni en productos, ni en carga de pedidos)
Admin la ve y la puede asignar a eventos
DATO: si el admin se la asigna a un pedido, el Cliente SI va a poder verla SOLAMENTE DENTRO DE ESE PEDIDO

Preguntas:
En este caso el cliente verá el producto pero podrá editar y eliminar? únicamente eliminar? o ninguna acción?
puede cambiar cantidades dentro del stock o eliminar, si lo elimina, solo lo puede volver a agregar un admin



Nombre
Horas
Modificación al módulo de pedidos
Backend: 16 horas - Frontend: pendiente


Al crear pedido
 Agregar contar pax
Tener un botón o una acción disponible que permita saber la suma del valor PAX de los ítems seleccionados
Preguntas:
Cómo te imaginás la interfaz acá? tendría varios checks al lado de los productos?
o cuando clickeo calcular debería abrirse un popup para seleccionar productos?
un box que te los vaya contando a medida que vayas sumando items

Agregar contar CBM
Tener un botón o una acción disponible que permita saber la suma del valor CBM de los items seleccionados
Preguntas:
Cómo te imaginás la interfaz acá? tendría varios checks al lado de los productos?
o cuando clickeo calcular debería abrirse un popup para seleccionar productos?
un box que te los vaya contando a medida que vayas sumando items

Permitir override de stock solo para ese pedido con warnings
Similar a la edición de precios de manera individual, se puede editar la cantidad del ítem superando el stock existente después de alcanzar el 0, se debe advertir al usuario de la misma manera que advierte que hay precios personalizados

Cuando el warning de precios personalizados este activo, Identificar dentro de pedido ya se con un asterisco o de manera sutil cuales son los precios que tienen el valor alterado

Agregar separador de miles, sacar decimales

Poder generar JPG o PDFs que sirva como presupuestos para enviar a los clientes (la idea es resolverlo con UI y solamente con una captura de pantalla) COTIZAR APARTE


Revisar la lógica de control de stock, el validador debe estar durante la carga (no quitar el validador dentro del botón de crear pedido ya que sirve de double check por si alguien agotó stock en tiempo real)

Ejemplo
Durante la selección y agregado de ítems al presupuesto, debe chequear que la cantidad solicitada no agote el stock y advertir que la cantidad seleccionada supera el stock para esa fecha)

 Mostrar un warning cuando la cantidad del producto seleccionado, tenga la misma o más cantidad de stock reservado para cualquier otra orden el día anterior o posterior y agote el mismo

Ejemplo
	El dia 06/02 el cliente X genera el pedido 80 con  200 sillas crossback (stock 250)
	El dia 07/02 el cliente Y genera el pedido 81 con 50 sillas
El sistema no hace nada

	El dia 06/02 el Cliente X genera el pedido 82 con 200 sillas crossback (stock 250)
	El dia 07/02 el cliente Y genera el pedido 83 con 70 sillas crossback
Se crean dos notas automáticas dentro de los pedidos, en el pedido 82 Advierte que deben recuperarse 20 sillas para otro evento y en el pedido 83 advierte que 20 sillas deben ser recuperadas de otro evento)

	Preguntas:
Esto entiendo que será solo visible para el Admin verdad?
al cliente lo puede advertir que los items estan alquilados en fecha anterior o posterior para que vaya sabiendo que no se los puede llevar antes, no es mandatory
Entiendo que si están reservados el día anterior se le avisa “no te lo podés llevar antes” y si están reservados un día posterior se le debe decir algo como “los productos deben ser entregados a tiempo o se cobrará un interés punitorio” o algo así… no?
Exacto




Nombre
Horas
Modificación al módulo de eventos
Backend: 40 horas - Frontend: Pendiente


ESTE MÓDULO VA A SER UTILIZADO LOS EMPLEADOS DE ZISHA, ellos van a tener que tener prohibido ingresar a ver pedido

Vista general
Agregar filtros por
Empresa
Estado de orden
fecha de entrega
Fecha de devolución
Fecha de evento (ya está)
Tipo de envío

Fichas de eventos

Que muestren 10 productos cada una antes de "ver mas" (hoy muestra 3)

Borrar ese sin contacto q no sabemos qué es

Permitir retroceder los estados y que no sea lineal, hoy necesitas pasar por todos los estados, se debería poder elegir de entre todos
	Ejemplo
Un pedido que este listo para la entrega puede pasar a devuelto sin transitar los otros estados


Preguntas:
Esta funcionalidad solo se podrá utilizar en el módulo de eventos o desde el módulo de pedido también?
El modulo de pedidos NO debe manejar estados mas que
Borrador, pre reserva o evento confirmado
Osea que desde la vista de pedidos al llegar a evento confirmado se deben quitar todas las otras acciones? 
Claro, jamás debieron estar ahí, pero nadie me preguntó 👀
recordá que en uno de los items querés que se pueda mover entre todos los estados (no lineal) por ejemplo pasando de “listo para envío” a “cancelado” o “borrador”... Eso todo se tiene que hacer desde evento y pedido solamente maneja esos 3 estados? (hoy pedido maneja todos los estados), es más, el detalle del evento hoy te lleva al detalle del pedido porque tiene la info centralizada… se puede cambiar, pero necesito que me confirmes esa parte.
No te entendí una goma, pero te aclaro
Desde pedido (borrador, pre reserva, confirmado, cancelar evento) 
Desde evento (no recuerdo los nombres exactos pero creo q era, pedido a realizar, listo para entrega, retirado, finalizado) 
Algo aparte que nunca lo charlamos, pre reserva se muestra y no puede cambiar de estado, evento confirmado ya arranca con el primer estado qué no me acuerdo el nombre
Solo la podrán usar Admins y empleados o los usuarios comunes también?
Solo admin y empleados, clientes solo puede ver

Agregar el campo observaciones de pedidos acá (se tiene que poder editar desde aquí también).
Preguntas:
Esto es un campo diferente a las notas del pedido? es decir habrá 2 campos de notas?
En caso de que si, ambos deben poder editarse desde acá?
No, es el mismo que el de pedidos, son el mismo campo, cuando se modifica uno, replica en el otro


Permitir abrir una ficha de manera particular, para trabajar , sin ver todas las demás, onda fullfocus
Preguntas:
Esto por ejemplo podría ser una vista que al hacer click redirija a un detalle de evento o preferís que sea un popup que permita realizar esas acciones y que se vea “full screen”
mmmmm, lo que sea mas comodo?
Cuál considerás más cómodo en tu operatoria? algo que te redirija o algo que se maneje ahí mismo como un popup full screen. 
Yyyyy depende si estoy en compu o en celu, re dirigir ya te digo q no, me rompe los huevos


las notas del pedido se tienen que poder editar desde aca
Preguntas:
Como pregunto arriba, este campo es diferente a las observaciones verdad?
deben verse ambos?
es la misma que la de pedidos


Permitir asignar equipos al evento (esto se va a complementar con el módulo de logística de etapa 3) cada evento debe permitir seleccionar del batch de empleados y admins para hacerlos cargo del evento, no hay limites de selección, es decir, si hay 50 eventos, la misma persona puede estar en los 50 eventos.
Preguntas:
Esto lo imaginás como una tabla de “asignados” en el “full screen” o “vista” del detalle del evento? o como lo imaginás?
el full screen es para trabajar mas comodo, toda la info TIENE que estar en la ficha general, yo lo haria en popup esto es etapa 3
No lo cotizamos entonces, queda para etapa 3.


Permitir asignar vehículo al Evento donde el tipo de envío sea entrega Zisha (esto también es etapa 3, entiendo que hay que hacer un administrador de vehículos, la idea es que ya esté el agujero, no hace falta desarrollarlo ahora, pero ya vayan dejando el hueco)
Preguntas:
Con agujero no entiendo bien a qué te referís, lo dejamos para la etapa 3?
esto es etapa 3, pero vayan pensando que es algo parecido al equipo
Listo, queda para etapa 3.
Cagon


agregar tres checks al lado de los productos 

Cada check tiene tres opciones, tilde (verde) circulo (amarillo) cruz (en rojo)
la cruz es por defecto
Si todas las tildes de la primera columna están en verde, el pedido pasa automáticamente a pedido listo y preparado
Si la última columna de checks no tiene todos los tildes en verde no permite el estado finalizado
Preguntas:
Esto era acumulativo no? por ejemplo, tengo la cruz en todos, luego activas el círculo pero la cruz no se va visualmente y luego cuando chequeas el tilde tanto círculo como cruz se quedan. Un producto preparado full tiene los tres checks activos, era así? sino dejame una descripción.
es asi, la cruz es que el ítem no esta listo, el circulo que tiene algun problema o que esta alquilado y tiene que volver, tilde verde es que ya esta listo


Cuando se elige devuelto con roturas, debe permitir seleccionar el producto el o los productos que vinieron con problemas, las cantidades y un comentario que permita dejar un detalle del daño o problema, ese producto y esas cantidades deben restarse del stock de buen estado y pasar al stock de roto
Preguntas:
En este caso como te imaginás la interfaz? que sumemos algún check e input para la cantidad o una tabla debajo de todo donde se puedan sumar “ítems” y ahí poner la cantidad de “rotos”.
claro, elegis devolucion con roturas das ok y te abre un pop up con el detalle del pedido y que te deje seleccionar que ítem y que cantidad y de ultima el mismo campo de observaciones, esa cantidad de stock pasa a roto, despues se devolvera desde producto


Agregar el tipo de envío

Agregar fecha y hora de Entrega y de devolución  (en la fecha de entrega debe realizar una validación de stock para ver que el producto esté disponible)

Preguntas:
Con esto te referís a que ahora la fecha del evento sea con fecha y hora?
no, la fecha del evento es la fecha del evento, esto es la fecha y hora de entrega y fecha y hora de devolución, son 3 fechas diferentes
La fecha de devolución sería un campo nuevo que se rellenará cuando marques en la orden que ya fue finalizada? o es algo que llenás a mano?
Llenas a mano, no hace falta que este finalizada porque es un dato que puedo saber desde antes que este listo el pedido
Perfecto, esas 2 fechas nuevas las asignamos al evento como campos nuevos que van a estar originalmente vacíos y los llenás a mano.
Si, solo en eventos en pedido no existe 



Nombre
Horas
Modificación vista de Empleados
Backend: 2 horas (Sólo productos, pedidos se cotiza en el otro bloque) - Frontend: Pendiente



Productos (sin precio)
Eventos (sin ver pedido, pueden editar notas y observaciones de productos)


Nombre
Horas
Modificación vista de Pagos
Frontend: Pendiente



Discriminar en columnas el precio del mobiliario, del traslado y del iva

Agregar separador de miles, sacar decimales



Nombre
Horas
Usuarios y Clientes
Frontend: Pendiente


Modulo Usuarios

Cambiar orden de columnas, Nombre y apellido va primero


Módulo clientes

Agregar al resto de los títulos la posibilidad de ordenar



Total horas Backend
 102
Total horas Frontend
< Pendiente >


