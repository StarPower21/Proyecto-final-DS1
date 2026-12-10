
# Informe de pruebas y validación — WorkBoard

## Información general

| Campo | Información |
|---|---|
| Proyecto | WorkBoard |
| Asignatura | Desarrollo de Software I |
| Programa académico | Ingeniería de Sistemas |
| Universidad | Universidad del Valle |
| Periodo académico | 2026-II |
| Fecha de actualización | 10 de diciembre de 2026 |

Los integrantes del equipo se encuentran identificados en el [README principal](../README.md).

## 1. Introducción

El presente documento describe las pruebas realizadas durante el desarrollo e integración de WorkBoard, así como los procedimientos de validación pendientes para la entrega definitiva.

Las pruebas tienen como finalidad comprobar el funcionamiento de la aplicación, la integración entre sus componentes, el cumplimiento de las reglas de negocio y la correcta aplicación de los mecanismos de seguridad.

Se establece una separación entre las comprobaciones aisladas realizadas durante el desarrollo y las pruebas funcionales, de integración y aceptación que deben ejecutarse sobre el sistema completo.

## 2. Objetivos

### 2.1. Objetivo general

Verificar el funcionamiento de WorkBoard de acuerdo con los requisitos funcionales, no funcionales y reglas de negocio establecidos para el proyecto.

### 2.2. Objetivos específicos

- Comprobar la compilación del frontend y backend.
- Verificar la comunicación entre los componentes.
- Validar las operaciones sobre tableros, listas y tarjetas.
- Comprobar los mecanismos de autenticación y autorización.
- Verificar el cumplimiento de las reglas de negocio.
- Comprobar la persistencia e integridad de los datos.
- Evaluar el comportamiento de la aplicación desplegada.
- Registrar los resultados y evidencias de las pruebas.
- Identificar errores y oportunidades de mejora.

## 3. Estrategia de pruebas

| Tipo de prueba | Propósito |
|---|---|
| Comprobaciones aisladas | Verificar comportamientos específicos de la lógica implementada. |
| Compilación | Detectar errores de sintaxis, tipos y construcción. |
| Integración | Comprobar la comunicación entre frontend, backend y PostgreSQL. |
| Funcionales | Validar las operaciones disponibles para los usuarios. |
| Seguridad | Verificar autenticación, autorización y protección de datos. |
| Rendimiento | Evaluar los tiempos de respuesta de la aplicación. |
| Compatibilidad | Comprobar el funcionamiento en diferentes navegadores. |
| Usabilidad | Evaluar la facilidad de utilización de la plataforma. |
| Regresión | Comprobar que los cambios no afecten funcionalidades existentes. |
| Aceptación | Verificar el cumplimiento de los requisitos del proyecto. |
| Despliegue | Validar el funcionamiento mediante la URL pública. |

## 4. Entorno de pruebas

### 4.1. Entorno local utilizado

| Componente | Configuración |
|---|---|
| Sistema operativo | Windows |
| Entorno de ejecución | Node.js 26.14.0 |
| Gestor de paquetes | npm 11.21.3 |
| Frontend | Angular |
| Backend | NestJS |
| Base de datos | PostgreSQL |
| Alojamiento de base de datos | Neon |
| Entorno de integración | Testing A5 |
| Puerto local del frontend | 4200 |
| Puerto local del backend | 3000 |
| Proveedor de correo local | Gmail SMTP |

### 4.2. Entorno de aceptación previsto

| Componente | Configuración |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Base de datos | Neon, entorno de demostración |
| Proveedor de correo | Brevo API |
| Rama del repositorio | main |
| Datos utilizados | Datos ficticios |
| Estado | Pendiente de despliegue y validación |

## 5. Datos de prueba

Las pruebas deben realizarse utilizando exclusivamente información ficticia y cuentas controladas por los integrantes del equipo.

Se recomienda preparar los siguientes escenarios:

| Elemento | Datos propuestos |
|---|---|
| Usuarios | Administrador, miembro, observador y usuario externo. |
| Tableros | Proyecto académico y proyecto de desarrollo. |
| Listas | Pendientes, En proceso, En revisión y Finalizadas. |
| Tarjetas | Actividades con diferentes responsables y estados. |
| Etiquetas | Prioridad alta, documentación, desarrollo y pruebas. |
| Comentarios | Observaciones ficticias sobre las actividades. |
| Checklists | Actividades completas e incompletas. |
| Fechas | Actividades futuras, próximas a vencer y vencidas. |
| WIP | Listas con capacidad disponible y capacidad máxima alcanzada. |
| Archivados | Tableros, listas y tarjetas archivadas. |
| Historial | Registros generados durante las operaciones de prueba. |

Los buzones utilizados para comprobar el correo electrónico deben estar controlados y autorizados por el equipo.

No se deben utilizar contraseñas reales de otros servicios ni información personal de terceros.

## 6. Pruebas de compilación

### 6.1. Backend

Desde la raíz del repositorio:

```powershell
npm.cmd --prefix backend run build
```

Resultado obtenido:

```text
> backend@0.0.1 build
> nest build
```

**Estado:** Satisfactorio.

La compilación finalizó sin errores reportados.

### 6.2. Frontend

Desde la raíz del repositorio:

```powershell
npm.cmd --prefix frontend run build
```

Resultados registrados:

| Indicador | Resultado |
|---|---:|
| Tamaño inicial de los archivos | 338.14 kB |
| Tamaño estimado de transferencia inicial | 89.54 kB |
| Tamaño del archivo principal del tablero | 119.38 kB |
| Tiempo de compilación registrado | 3.305 segundos |

**Estado:** Satisfactorio con advertencia no bloqueante.

Se presentó una advertencia relacionada con el archivo:

```text
src/app/shared/accessibility.css
```

| Indicador | Valor |
|---|---:|
| Presupuesto de advertencia | 8.00 kB |
| Tamaño registrado | 9.11 kB |
| Exceso | 1.11 kB |

La advertencia no impidió la generación de la aplicación.

El tiempo de compilación no representa el tiempo de respuesta de la aplicación durante su ejecución.

### 6.3. Configuración de la API

```powershell
node --check frontend/configurar-api.cjs
```

**Estado:** Satisfactorio.

Se verificó la sintaxis del script encargado de generar la configuración de la dirección pública del backend.

Su ejecución con la URL definitiva deberá comprobarse durante el despliegue.

## 7. Comprobaciones aisladas realizadas

### 7.1. Cuentas, contraseñas e invitaciones

Archivo:

```text
scripts/verificar-a8.cjs
```

Comando:

```powershell
node scripts/verificar-a8.cjs
```

| ID | Comprobación | Resultado |
|---|---|---|
| CA-01 | Contraseña que cumple todas las condiciones. | OK |
| CA-02 | Rechazo de contraseña demasiado corta. | OK |
| CA-03 | Rechazo de contraseña sin mayúsculas. | OK |
| CA-04 | Rechazo de contraseña sin minúsculas. | OK |
| CA-05 | Rechazo de contraseña sin números. | OK |
| CA-06 | Rechazo de contraseña sin símbolos. | OK |
| CA-07 | Rechazo de contraseña que excede el límite de bcrypt. | OK |
| CA-08 | Validación de símbolos Unicode. | OK |
| CA-09 | Separación de nombres y apellidos. | OK |
| CA-10 | Rechazo de apellido vacío. | OK |
| CA-11 | El enlace no transmite el token como parámetro query. | OK |
| CA-12 | Rechazo de una dirección HTTP remota. | OK |
| CA-13 | Rechazo de token de invitación inexistente. | OK |
| CA-14 | Rechazo de aceptación con un correo diferente. | OK |
| CA-15 | Rechazo de invitaciones realizadas sin autorización. | OK |
| CA-16 | Recuperación expirada o inexistente no modifica información. | OK |
| CA-17 | Recuperación válida revoca sesiones y códigos anteriores. | OK |

Resultado:

```text
COMPROBACIONES AISLADAS A8: 17 OK
```

### 7.2. Acceso, permisos y archivados

Archivo:

```text
scripts/verificar-a9.cjs
```

Comando:

```powershell
node scripts/verificar-a9.cjs
```

| ID | Comprobación | Resultado |
|---|---|---|
| AC-01 | Primer acceso solicita código y no emite JWT. | OK |
| AC-02 | Acceso reciente emite sesión confirmada sin solicitar correo. | OK |
| AC-03 | Validación SQL de la ventana de acceso de 30 días. | OK |
| AC-04 | Contraseña incorrecta no genera sesión. | OK |
| AC-05 | Cuenta deshabilitada no genera sesión. | OK |
| AC-06 | Cambio concurrente del hash impide el inicio de sesión. | OK |
| AC-07 | Código válido registra fecha y crea sesión confirmada. | OK |
| AC-08 | Cambio o recuperación de contraseña invalida el acceso reciente. | OK |
| AC-09 | Observador no puede archivar una tarjeta. | OK |
| AC-10 | Miembro archiva una tarjeta conservando el historial. | OK |
| AC-11 | Miembro no puede purgar una tarjeta. | OK |
| AC-12 | Administrador no puede purgar una tarjeta activa. | OK |
| AC-13 | Restauración con WIP lleno no modifica la tarjeta. | OK |
| AC-14 | Restauración conserva los datos y ubica la tarjeta al final. | OK |
| AC-15 | Restauración de una tarjeta perteneciente a una lista archivada se rechaza. | OK |
| AC-16 | Purga lógica de una lista conserva filas e historial. | OK |

Resultado:

```text
COMPROBACIONES AISLADAS A9: 16 OK
```

### 7.3. Retención automática

Archivo:

```text
scripts/verificar-retencion.cjs
```

Comando:

```powershell
node scripts/verificar-retencion.cjs
```

| ID | Comprobación | Resultado |
|---|---|---|
| RT-01 | Retención desactivada por defecto. | OK |
| RT-02 | Arranque e intervalo independientes del transporte SMTP. | OK |
| RT-03 | Prevención de ejecuciones simultáneas. | OK |
| RT-04 | Ejecución de ciclos posteriores. | OK |
| RT-05 | Detención correcta del proceso. | OK |
| RT-06 | Los errores no interrumpen el funcionamiento del backend. | OK |

Resultado:

```text
COMPROBACIONES AISLADAS RETENCION: 6 OK
```

Estas comprobaciones validan el comportamiento aislado del proceso periódico.

La purga sobre registros persistidos y su ejecución prolongada deben verificarse adicionalmente en una base descartable.

### 7.4. Transporte de correo electrónico

Archivo:

```text
scripts/verificar-correo-render.cjs
```

Comando:

```powershell
node scripts/verificar-correo-render.cjs
```

| ID | Comprobación | Resultado |
|---|---|---|
| CE-01 | Comportamiento con correo desactivado. | OK |
| CE-02 | Compatibilidad con SMTP local. | OK |
| CE-03 | Validación de la clave requerida por Brevo. | OK |
| CE-04 | Envío de código mediante transporte HTTPS simulado. | OK |
| CE-05 | Validación de correos y destinatarios autorizados. | OK |
| CE-06 | Manejo de errores HTTP. | OK |
| CE-07 | Rechazo de proveedores desconocidos. | OK |

Resultado:

```text
COMPROBACIONES AISLADAS CORREO: 7 OK
```

Estas comprobaciones no acreditan la recepción real de correos enviados mediante Brevo.

La integración real con dicho proveedor permanece pendiente.

## 8. Resumen de comprobaciones aisladas

| Categoría | Ejecutadas | Satisfactorias | Fallidas |
|---|---:|---:|---:|
| Cuentas e invitaciones | 17 | 17 | 0 |
| Acceso y archivados | 16 | 16 | 0 |
| Retención automática | 6 | 6 | 0 |
| Transporte de correo | 7 | 7 | 0 |
| **Total** | **46** | **46** | **0** |

El porcentaje de comprobaciones satisfactorias se calcula mediante:

$$
P = \frac{\text{Comprobaciones satisfactorias}}{\text{Comprobaciones ejecutadas}} \times 100
$$

Por tanto:

$$
P = \frac{46}{46} \times 100 = 100\%
$$

Este resultado corresponde únicamente a las comprobaciones aisladas ejecutadas.

No representa una cobertura del 100 % del código ni garantiza el cumplimiento completo de todos los requisitos del sistema.

## 9. Auditoría de dependencias

Se ejecutaron auditorías de las dependencias de producción.

### 9.1. Backend

```powershell
npm.cmd --prefix backend audit --omit=dev
```

Resultado:

```text
found 0 vulnerabilities
```

### 9.2. Frontend

```powershell
npm.cmd --prefix frontend audit --omit=dev
```

Resultado:

```text
found 0 vulnerabilities
```

### 9.3. Resumen

| Componente | Vulnerabilidades reportadas |
|---|---:|
| Backend | 0 |
| Frontend | 0 |

Los resultados corresponden a la auditoría ejecutada el 10 de diciembre de 2026.

Se recomienda repetir la auditoría antes del despliegue definitivo.

La auditoría de dependencias no sustituye las pruebas de seguridad del código desarrollado.

## 10. Validación de la base de datos

### 10.1. Migraciones

Durante la integración se verificaron las siguientes migraciones en Testing A5.

| Migración | Propósito | Estado |
|---|---|---|
| 001 | Personalización del color de las listas. | Aplicada |
| 002 | Planificación y papelera. | Aplicada |
| 003 | Cumplimiento y lista final. | Aplicada |
| 004 | Cuentas, sesiones y notificaciones. | Aplicada |
| 005 | Perfil, recuperación e invitaciones. | Aplicada |
| 006 | Acceso reciente y archivados. | Aplicada |
| 007 | Retención automática. | Aplicada |

### 10.2. Verificaciones realizadas

- Existencia de las columnas correspondientes.
- Validación de restricciones.
- Existencia de funciones y disparadores requeridos.
- Comprobación de permisos del usuario de aplicación.
- Confirmación de las transacciones ejecutadas.
- Verificación de acceso mediante el usuario restringido.

### 10.3. Pruebas pendientes para la base de demostración

- [ ] Verificar que el esquema contenga todas las entidades requeridas.
- [ ] Verificar la integridad referencial.
- [ ] Comprobar las restricciones de unicidad.
- [ ] Verificar las relaciones entre usuarios y tableros.
- [ ] Comprobar las relaciones entre listas y tarjetas.
- [ ] Validar los permisos del usuario de aplicación.
- [ ] Confirmar la protección del historial.
- [ ] Verificar la persistencia después de reiniciar el backend.
- [ ] Validar la purga lógica sobre datos descartables.
- [ ] Confirmar que únicamente existan datos ficticios.

## 11. Matriz de pruebas funcionales

La siguiente matriz constituye un plan de aceptación.

Los resultados deben registrarse después de ejecutar cada caso sobre el sistema completo.

### 11.1. Autenticación y usuarios

| ID | Caso de prueba | Resultado esperado | Estado |
|---|---|---|---|
| PF-01 | Registrar usuario con información válida. | Cuenta creada y proceso de verificación iniciado. | Pendiente |
| PF-02 | Registrar correo duplicado. | Registro rechazado. | Pendiente |
| PF-03 | Registrar contraseña inválida. | Se informa el incumplimiento de los requisitos. | Pendiente |
| PF-04 | Verificar la cuenta mediante código válido. | Cuenta confirmada. | Pendiente |
| PF-05 | Introducir un código incorrecto o expirado. | Verificación rechazada. | Pendiente |
| PF-06 | Iniciar sesión con credenciales válidas. | Acceso autorizado según el estado de verificación. | Pendiente |
| PF-07 | Iniciar sesión con contraseña incorrecta. | Acceso rechazado. | Pendiente |
| PF-08 | Cerrar sesión. | Sesión invalidada y acceso protegido restringido. | Pendiente |
| PF-09 | Modificar información del perfil. | Información actualizada. | Pendiente |
| PF-10 | Recuperar contraseña mediante enlace válido. | Contraseña actualizada y sesiones anteriores invalidadas. | Pendiente |

### 11.2. Tableros y colaboración

| ID | Caso de prueba | Resultado esperado | Estado |
|---|---|---|---|
| PF-11 | Crear un tablero. | Tablero creado con su administrador correspondiente. | Pendiente |
| PF-12 | Modificar el nombre del tablero. | Cambio almacenado y reflejado en la interfaz. | Pendiente |
| PF-13 | Archivar y restaurar un tablero. | Estado actualizado sin pérdida indebida de datos. | Pendiente |
| PF-14 | Consultar los tableros del usuario. | Solo aparecen los tableros autorizados. | Pendiente |
| PF-15 | Invitar un usuario registrado. | Invitación procesada según los permisos. | Pendiente |
| PF-16 | Invitar un usuario no registrado. | Invitación pendiente y proceso de registro disponible. | Pendiente |
| PF-17 | Aceptar una invitación válida. | Usuario incorporado con el rol correspondiente. | Pendiente |
| PF-18 | Cambiar el rol de un miembro. | Permisos actualizados. | Pendiente |

### 11.3. Listas

| ID | Caso de prueba | Resultado esperado | Estado |
|---|---|---|---|
| PF-19 | Crear una lista. | Lista agregada al tablero. | Pendiente |
| PF-20 | Modificar nombre y color. | Información actualizada. | Pendiente |
| PF-21 | Reorganizar una lista. | Posición actualizada y persistida. | Pendiente |
| PF-22 | Copiar una lista. | Nueva lista creada con los datos permitidos. | Pendiente |
| PF-23 | Configurar un límite WIP válido. | Límite almacenado. | Pendiente |
| PF-24 | Configurar WIP inferior a las tarjetas activas. | Operación rechazada. | Pendiente |
| PF-25 | Archivar y restaurar una lista. | Estado actualizado conforme a los permisos. | Pendiente |

### 11.4. Tarjetas y planificación

| ID | Caso de prueba | Resultado esperado | Estado |
|---|---|---|---|
| PF-26 | Crear una tarjeta. | Tarjeta almacenada en la lista. | Pendiente |
| PF-27 | Modificar título y descripción. | Cambios almacenados. | Pendiente |
| PF-28 | Mover una tarjeta mediante arrastrar y soltar. | Posición actualizada y persistida. | Pendiente |
| PF-29 | Mover una tarjeta a una lista con WIP lleno. | Operación rechazada. | Pendiente |
| PF-30 | Copiar una tarjeta. | Nueva tarjeta creada con la información correspondiente. | Pendiente |
| PF-31 | Asignar un responsable autorizado. | Responsable asociado a la tarjeta. | Pendiente |
| PF-32 | Asignar un usuario externo al tablero. | Operación rechazada. | Pendiente |
| PF-33 | Agregar y eliminar etiquetas. | Relaciones actualizadas. | Pendiente |
| PF-34 | Agregar comentarios. | Comentario registrado correctamente. | Pendiente |
| PF-35 | Crear y completar elementos del checklist. | Progreso actualizado. | Pendiente |
| PF-36 | Establecer fechas de inicio y vencimiento. | Planificación almacenada correctamente. | Pendiente |
| PF-37 | Consultar una tarjeta vencida. | Estado temporal identificado correctamente. | Pendiente |
| PF-38 | Marcar una tarjeta como cumplida. | Estado de cumplimiento actualizado. | Pendiente |
| PF-39 | Completar todos los elementos de un checklist no vacío. | Cumplimiento actualizado según las reglas implementadas. | Pendiente |
| PF-40 | Archivar y restaurar una tarjeta. | Estado actualizado respetando permisos y WIP. | Pendiente |

### 11.5. Filtros, historial y accesibilidad

| ID | Caso de prueba | Resultado esperado | Estado |
|---|---|---|---|
| PF-41 | Buscar una tarjeta. | Se muestran los resultados correspondientes. | Pendiente |
| PF-42 | Filtrar por responsable o etiqueta. | Se muestran las tarjetas que cumplen el filtro. | Pendiente |
| PF-43 | Consultar el historial del tablero. | Se visualizan los eventos correspondientes. | Pendiente |
| PF-44 | Cambiar entre tema claro y oscuro. | La interfaz actualiza su apariencia. | Pendiente |
| PF-45 | Cambiar el tamaño del texto. | El contenido se adapta sin perder funcionalidad. | Pendiente |
| PF-46 | Activar contraste y reducción de movimiento. | Las preferencias se aplican correctamente. | Pendiente |
| PF-47 | Recargar la página con preferencias personalizadas. | Las preferencias se conservan según su mecanismo de almacenamiento. | Pendiente |
| PF-48 | Navegar utilizando el teclado. | Los controles principales son accesibles. | Pendiente |

Los 48 casos de esta matriz corresponden a pruebas propuestas de aceptación funcional.

No deben confundirse con las 46 comprobaciones aisladas ya ejecutadas.

## 12. Matriz de pruebas de seguridad

Estas pruebas deben realizarse exclusivamente sobre entornos autorizados del proyecto.

| ID | Caso de prueba | Resultado esperado | Estado |
|---|---|---|---|
| PS-01 | Acceder a una ruta protegida sin autenticación. | Respuesta 401 o rechazo equivalente. | Pendiente |
| PS-02 | Utilizar un token inválido. | Solicitud rechazada. | Pendiente |
| PS-03 | Reutilizar una sesión revocada. | Solicitud rechazada. | Pendiente |
| PS-04 | Permanecer inactivo durante 30 minutos. | Sesión invalidada según la política establecida. | Pendiente |
| PS-05 | Observador intenta modificar una tarjeta desde la API. | Operación rechazada. | Pendiente |
| PS-06 | Usuario externo consulta un tablero privado. | Acceso rechazado. | Pendiente |
| PS-07 | Miembro intenta realizar una operación administrativa no autorizada. | Operación rechazada. | Pendiente |
| PS-08 | Eliminar o degradar al último administrador. | Operación rechazada. | Pendiente |
| PS-09 | Miembro intenta purgar un elemento archivado. | Operación rechazada. | Pendiente |
| PS-10 | Administrador intenta purgar una tarjeta activa. | Operación rechazada. | Pendiente |
| PS-11 | Utilizar un enlace de recuperación expirado. | Operación rechazada. | Pendiente |
| PS-12 | Reutilizar un enlace de recuperación ya utilizado. | Operación rechazada. | Pendiente |
| PS-13 | Aceptar una invitación con una cuenta diferente. | Operación rechazada. | Pendiente |
| PS-14 | Enviar solicitudes con campos inválidos. | Validación aplicada desde el servidor. | Pendiente |
| PS-15 | Comprobar las respuestas de la API. | No contienen hashes, contraseñas ni secretos. | Pendiente |
| PS-16 | Revisar el almacenamiento de contraseñas. | Contraseñas almacenadas mediante hashes con salt. | Pendiente |
| PS-17 | Intentar modificar el historial mediante el rol de aplicación. | Operación rechazada. | Pendiente |
| PS-18 | Realizar una solicitud desde un origen web no autorizado. | El navegador impide el acceso a la respuesta mediante CORS. | Pendiente |
| PS-19 | Revisar archivos y cambios preparados para Git. | No contienen credenciales reales. | Pendiente |
| PS-20 | Solicitar reiteradamente códigos o recuperación de contraseña. | Se aplican los controles de frecuencia previstos. | Pendiente |

La ocultación de botones en el frontend no constituye una validación suficiente de seguridad.

Las restricciones de permisos deben comprobarse también mediante solicitudes directas a la API, utilizando exclusivamente cuentas y recursos de prueba autorizados.

## 13. Pruebas de correo electrónico

| ID | Caso de prueba | Resultado esperado | Estado |
|---|---|---|---|
| PC-01 | Verificar conexión SMTP local. | Conexión establecida. | Comprobado localmente |
| PC-02 | Recibir un código de acceso por Gmail. | Correo recibido. | Comprobado localmente |
| PC-03 | Recibir una invitación por Gmail. | Correo recibido. | Comprobado localmente |
| PC-04 | Enviar código de acceso mediante Brevo. | Correo recibido en el buzón autorizado. | Pendiente |
| PC-05 | Enviar recuperación de contraseña mediante Brevo. | Enlace válido recibido. | Pendiente |
| PC-06 | Enviar una invitación mediante Brevo. | Invitación recibida. | Pendiente |
| PC-07 | Abrir invitación desde otro dispositivo. | Se abre la aplicación publicada y se conserva el contexto. | Pendiente |
| PC-08 | Enviar a un destinatario no autorizado. | Envío bloqueado según la configuración. | Pendiente |
| PC-09 | Comprobar enlaces generados. | Utilizan la URL HTTPS pública. | Pendiente |
| PC-10 | Comprobar recordatorios. | Se procesan según la planificación y disponibilidad del servidor. | Pendiente |

Los resultados locales acreditan la conexión SMTP y la recepción de determinados mensajes.

La aceptación integral de invitaciones y la recuperación mediante enlaces reales todavía deben comprobarse.

## 14. Pruebas de rendimiento

Las pruebas de rendimiento deben ejecutarse con una base de demostración que contenga datos ficticios suficientes.

### 14.1. Criterios de aceptación

| ID | Indicador | Criterio | Resultado |
|---|---|---|---|
| PR-01 | Carga de tablero con 100 tarjetas. | Tiempo inferior a 3 segundos. | Pendiente |
| PR-02 | Actualización visible después de una operación. | Tiempo inferior a 1 segundo. | Pendiente |
| PR-03 | Arranque del backend después de suspensión. | Registrar tiempo real y comportamiento. | Pendiente |
| PR-04 | Operaciones simultáneas sobre tarjetas. | Mantener consistencia de datos. | Pendiente |
| PR-05 | Consultas y filtros del tablero. | Resultados correctos y tiempos registrados. | Pendiente |

Los criterios PR-01 y PR-02 corresponden a los objetivos de rendimiento definidos para el proyecto.

Los demás indicadores son pruebas complementarias propuestas.

### 14.2. Procedimiento

1. Preparar un tablero con 100 tarjetas ficticias.
2. Abrir las herramientas de desarrollador del navegador.
3. Acceder a la pestaña Network.
4. Registrar el tiempo de carga del tablero.
5. Ejecutar operaciones de creación, movimiento y actualización.
6. Registrar el tiempo hasta que el cambio se refleje en la interfaz.
7. Repetir cada prueba al menos cinco veces.
8. Calcular el tiempo promedio.
9. Registrar el tiempo máximo y cualquier error presentado.

### 14.3. Cálculo del tiempo promedio

$$
T_{promedio} = \frac{\sum_{i=1}^{n}T_i}{n}
$$

Donde:

- T_i corresponde al tiempo registrado en cada ejecución.
- n corresponde al número de ejecuciones realizadas.

### 14.4. Formato de registro

| Prueba | T1 | T2 | T3 | T4 | T5 | Promedio | Máximo |
|---|---|---|---|---|---|---|---|
| Carga de tablero | | | | | | | |
| Crear tarjeta | | | | | | | |
| Mover tarjeta | | | | | | | |
| Actualizar tarjeta | | | | | | | |

Todos los valores deben expresarse en la misma unidad.

Los resultados deben distinguir entre el servidor activo y el arranque inicial después de una suspensión.

El alojamiento gratuito puede afectar el cumplimiento de los tiempos de respuesta establecidos.

## 15. Pruebas de usabilidad y compatibilidad

### 15.1. Usabilidad

| ID | Caso de prueba | Criterio | Estado |
|---|---|---|---|
| PU-01 | Crear un tablero, una lista y una tarjeta sin ayuda. | Completar el escenario en menos de 5 minutos. | Pendiente |
| PU-02 | Identificar las opciones principales del tablero. | El usuario encuentra los controles necesarios. | Pendiente |
| PU-03 | Cambiar preferencias de accesibilidad. | El usuario identifica y utiliza las opciones. | Pendiente |
| PU-04 | Identificar mensajes de error. | Los mensajes permiten comprender el problema. | Pendiente |
| PU-05 | Consultar actividades archivadas. | El usuario encuentra y utiliza el apartado correspondiente. | Pendiente |

### 15.2. Compatibilidad

Comprobar las dos versiones más recientes disponibles de cada navegador durante la evaluación.

| Navegador | Versión | Resultado |
|---|---|---|
| Google Chrome | Registrar | Pendiente |
| Mozilla Firefox | Registrar | Pendiente |
| Microsoft Edge | Registrar | Pendiente |

### 15.3. Resoluciones propuestas

| Resolución | Resultado |
|---|---|
| 1024 × 768 | Pendiente |
| 1280 × 720 | Pendiente |
| 1366 × 768 | Pendiente |
| 1920 × 1080 | Pendiente |

La compatibilidad con resoluciones móviles puede evaluarse como comprobación complementaria.

## 16. Trazabilidad de requisitos funcionales

La siguiente matriz relaciona los requisitos del proyecto con los casos de aceptación propuestos.

| Requisito | Descripción resumida | Casos asociados |
|---|---|---|
| RF01 | Autenticación de usuarios. | PF-01 a PF-10 |
| RF02 | Administración de tableros. | PF-11 a PF-14 |
| RF03 | Administración de miembros y roles. | PF-15 a PF-18 |
| RF04 | Administración de listas. | PF-19 a PF-25 |
| RF05 | Administración de tarjetas. | PF-26 a PF-35 |
| RF06 | Movimiento mediante arrastrar y soltar. | PF-28, PF-29 |
| RF07 | Información, planificación y vencimiento de tarjetas. | PF-36 a PF-40 |
| RF08 | Control WIP. | PF-23, PF-24, PF-29 |
| RF09 | Búsqueda y filtros. | PF-41, PF-42 |
| RF10 | Historial de actividades. | PF-43, PS-17 |
| RF11 | Validación de permisos desde el servidor. | PS-05 a PS-10 |

La descripción completa de cada requisito debe consultarse en el documento oficial de requisitos del proyecto.

La aprobación de un requisito requiere la ejecución satisfactoria de sus casos asociados.

## 17. Trazabilidad de reglas de negocio

| Regla | Descripción resumida | Casos asociados |
|---|---|---|
| RN01 | Correo electrónico único. | PF-02 |
| RN02 | Al menos un administrador por tablero. | PF-11, PS-08 |
| RN03 | Un único rol por usuario y tablero. | PF-17, PF-18 |
| RN04 | Cumplimiento del límite WIP. | PF-23, PF-29 |
| RN05 | Archivo y conservación de la información. | PF-13, PF-25, PF-40, AC-16 |
| RN06 | Responsables pertenecientes al tablero. | PF-31, PF-32 |
| RN07 | Incorporación de miembros mediante cuentas registradas. | PF-15, PF-16, PF-17 |
| RN08 | Acceso exclusivo a tableros autorizados. | PF-14, PS-06 |
| RN09 | WIP no inferior a las tarjetas activas. | PF-24 |
| RN10 | Protección del historial de actividades. | PF-43, PS-17 |

La invitación a usuarios no registrados se gestiona como una invitación pendiente.

La pertenencia efectiva al tablero solamente debe concederse después de completar el registro y aceptar la invitación correspondiente.

## 18. Trazabilidad de requisitos no funcionales

| Requisito | Descripción resumida | Validación |
|---|---|---|
| RNF01 | Protección de contraseñas mediante hash y salt. | PS-16 |
| RNF02 | Autenticación y control de inactividad. | PS-01 a PS-04 |
| RNF03 | Carga de 100 tarjetas en menos de 3 segundos. | PR-01 |
| RNF04 | Actualización visible en menos de 1 segundo. | PR-02 |
| RNF05 | Facilidad de uso. | PU-01 |
| RNF06 | Compatibilidad con navegadores y resolución mínima. | Sección 15 |
| RNF07 | Disponibilidad mediante URL pública. | Sección 19 |
| RNF08 | Control de versiones y documentación. | Revisión del repositorio |

El estado definitivo de cada requisito debe registrarse después de ejecutar las pruebas de aceptación.

## 19. Pruebas posteriores al despliegue

| ID | Caso de prueba | Resultado esperado | Estado |
|---|---|---|---|
| PD-01 | Abrir la URL pública del frontend. | Aplicación disponible mediante HTTPS. | Pendiente |
| PD-02 | Verificar comunicación con la API. | Solicitudes procesadas correctamente. | Pendiente |
| PD-03 | Verificar conexión con PostgreSQL. | Operaciones persistidas en la base de demostración. | Pendiente |
| PD-04 | Recargar una ruta interna. | Angular conserva el funcionamiento de la navegación. | Pendiente |
| PD-05 | Acceder desde otro dispositivo. | Aplicación disponible sin depender de localhost. | Pendiente |
| PD-06 | Verificar enlaces enviados por correo. | Enlaces apuntan a la aplicación pública. | Pendiente |
| PD-07 | Reiniciar el backend. | Información persistida y servicio recuperado. | Pendiente |
| PD-08 | Revisar las variables de entorno. | Configuración correcta sin exposición de secretos. | Pendiente |
| PD-09 | Verificar los permisos de la base de datos. | Usuario de aplicación restringido. | Pendiente |
| PD-10 | Revisar los registros del servidor. | No se presentan errores críticos ni secretos expuestos. | Pendiente |

## 20. Registro de incidencias

Cuando se identifique un error, deberá registrarse utilizando el siguiente formato.

| Campo | Descripción |
|---|---|
| Identificador | INC-001 |
| Fecha | Fecha de identificación. |
| Caso de prueba | Identificador del caso asociado. |
| Módulo | Componente afectado. |
| Descripción | Comportamiento incorrecto identificado. |
| Pasos de reproducción | Procedimiento para reproducir el error. |
| Resultado esperado | Comportamiento correcto. |
| Resultado obtenido | Comportamiento observado. |
| Prioridad | Crítica, alta, media o baja. |
| Responsable | Integrante asignado. |
| Estado | Abierta, en corrección, resuelta o verificada. |
| Evidencia | Captura, registro o referencia correspondiente. |

### 20.1. Clasificación de prioridad

| Prioridad | Descripción |
|---|---|
| Crítica | Impide utilizar el sistema o compromete información y seguridad. |
| Alta | Afecta una funcionalidad principal. |
| Media | Afecta parcialmente una funcionalidad. |
| Baja | Corresponde a ajustes menores o visuales. |

Las incidencias críticas y altas deben resolverse y verificarse antes de aprobar la entrega.

## 21. Registro de evidencias

Las evidencias deben permitir comprobar los resultados registrados.

Se pueden utilizar:

- Capturas de pantalla.
- Registros de compilación.
- Salidas de terminal.
- Respuestas de la API.
- Consultas a la base de datos.
- Mediciones de rendimiento.
- Registros de Render.
- Registros de entrega de correo.
- Referencias a commits y Pull Requests.

### 21.1. Formato de evidencia

| Campo | Información |
|---|---|
| Identificador | EV-001 |
| Caso de prueba | Identificador asociado |
| Fecha | Fecha de ejecución |
| Responsable | Integrante que ejecuta la prueba |
| Entorno | Local o demostración |
| Commit evaluado | Identificador del commit |
| Resultado esperado | Registrar |
| Resultado obtenido | Registrar |
| Estado | Aprobado, fallido, bloqueado o no ejecutado |
| Evidencia | Ruta o referencia |
| Observaciones | Registrar si corresponde |

Las evidencias no deben contener contraseñas, códigos de acceso vigentes, tokens, claves API ni información personal innecesaria.

## 22. Indicadores de calidad

### 22.1. Porcentaje de pruebas aprobadas

$$
PA = \frac{N_{aprobadas}}{N_{ejecutadas}} \times 100
$$

### 22.2. Porcentaje de ejecución

$$
PE = \frac{N_{ejecutadas}}{N_{planificadas}} \times 100
$$

### 22.3. Porcentaje de incidencias resueltas

$$
IR = \frac{N_{resueltas}}{N_{registradas}} \times 100
$$

Los casos bloqueados o no ejecutados deben registrarse de manera independiente.

Los indicadores solamente deben calcularse cuando se disponga de los resultados correspondientes y el denominador sea diferente de cero.

## 23. Criterios de aceptación de la entrega

La aplicación podrá considerarse apta para la entrega cuando se cumplan los siguientes criterios:

- [ ] Código integrado y actualizado en main.
- [ ] Backend y frontend compilados correctamente.
- [ ] Comprobaciones aisladas satisfactorias.
- [ ] Pruebas funcionales obligatorias aprobadas.
- [ ] Reglas de negocio verificadas.
- [ ] Pruebas de seguridad obligatorias aprobadas.
- [ ] Sin incidencias críticas o altas pendientes.
- [ ] Base de demostración configurada.
- [ ] Datos ficticios disponibles.
- [ ] Correo electrónico configurado y verificado.
- [ ] Pruebas de rendimiento ejecutadas.
- [ ] Pruebas de compatibilidad ejecutadas.
- [ ] URL pública disponible.
- [ ] Documentación técnica actualizada.
- [ ] Evidencias registradas.
- [ ] Validación final realizada por el equipo.

## 24. Resumen del estado actual

| Actividad | Estado |
|---|---|
| Compilación del backend | Satisfactoria |
| Compilación del frontend | Satisfactoria con advertencia |
| Comprobaciones aisladas | 46 de 46 satisfactorias |
| Auditoría de producción del backend | 0 vulnerabilidades reportadas |
| Auditoría de producción del frontend | 0 vulnerabilidades reportadas |
| Migraciones en Testing A5 | 7 de 7 aplicadas |
| Conexión SMTP local | Comprobada |
| Recepción de determinados correos SMTP | Comprobada |
| Correo mediante Brevo | Pendiente de validación real |
| Pruebas funcionales completas | Pendientes de aceptación |
| Pruebas de seguridad completas | Pendientes |
| Pruebas de rendimiento | Pendientes |
| Pruebas de compatibilidad | Pendientes |
| Base de demostración | Pendiente |
| Despliegue público | Pendiente |

## 25. Registro de aceptación final

Completar una vez terminadas las pruebas.

| Campo | Información |
|---|---|
| Fecha de evaluación | Pendiente |
| Commit evaluado | Pendiente |
| URL del frontend | Pendiente |
| URL del backend | Pendiente |
| Responsable de QA | Pendiente |
| Pruebas planificadas | Pendiente |
| Pruebas ejecutadas | Pendiente |
| Pruebas aprobadas | Pendiente |
| Pruebas fallidas | Pendiente |
| Pruebas bloqueadas | Pendiente |
| Incidencias críticas pendientes | Pendiente |
| Incidencias altas pendientes | Pendiente |
| Resultado de aceptación | Pendiente |
| Observaciones | Pendiente |

## 26. Conclusiones

Durante el desarrollo de WorkBoard se realizaron comprobaciones orientadas a verificar la estabilidad de la aplicación, la consistencia de las operaciones y el funcionamiento de los mecanismos de seguridad.

Las compilaciones del frontend y backend finalizaron correctamente. Asimismo, las 46 comprobaciones aisladas ejecutadas obtuvieron resultados satisfactorios.

Las auditorías de dependencias de producción no reportaron vulnerabilidades al momento de su ejecución y las siete migraciones fueron verificadas en el entorno Testing A5.

Estos resultados constituyen una base para continuar con las pruebas de aceptación del sistema.

La aprobación definitiva del proyecto requiere comprobar el funcionamiento de la aplicación desplegada, validar los requisitos establecidos y registrar las evidencias correspondientes.

## 27. Documentación relacionada

- [README principal](../README.md)
- [Informe general](Informe.md)
- [Informe de correcciones](correccion.md)
- [Guía de despliegue](DESPLIEGUE.md)
- [Informe técnico del backend](../backend/docs/Informe.md)
- [Correcciones del backend](../backend/docs/correccion.md)
- [Informe técnico del frontend](../frontend/docs/Informe.md)
- [Correcciones del frontend](../frontend/docs/correccion.md)

## 28. Referencias

- Documento de requisitos del proyecto WorkBoard.
- Estructura de desglose del trabajo (EDT).
- Registros de compilación del frontend y backend.
- Resultados de las comprobaciones aisladas del proyecto.
- [Documentación de Angular](https://angular.dev/)
- [Documentación de NestJS](https://docs.nestjs.com/)
- [Documentación de PostgreSQL](https://www.postgresql.org/docs/)
- [Documentación de Render](https://render.com/docs)
- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
