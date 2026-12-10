
# Informe general de correcciones — WorkBoard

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

Durante el desarrollo de WorkBoard se identificaron diferentes aspectos que requerían correcciones, ajustes y mejoras para garantizar la integración de los componentes del sistema y el cumplimiento de los requisitos establecidos.

Las correcciones realizadas abarcan la interfaz de usuario, la lógica de negocio, la persistencia de datos, la autenticación, los permisos, la planificación de actividades y la preparación del entorno de despliegue.

El presente documento consolida las principales correcciones realizadas durante las diferentes etapas del proyecto, describiendo los problemas identificados, las soluciones implementadas y los resultados obtenidos durante las comprobaciones.

## 2. Objetivos

### 2.1. Objetivo general

Documentar las correcciones y mejoras realizadas en WorkBoard durante su desarrollo e integración, manteniendo un registro de las soluciones implementadas y de las actividades pendientes para la entrega definitiva.

### 2.2. Objetivos específicos

- Identificar los principales problemas encontrados durante el desarrollo.
- Registrar las soluciones implementadas.
- Verificar la integración entre frontend, backend y base de datos.
- Fortalecer los mecanismos de autenticación y autorización.
- Mejorar la experiencia de usuario y la accesibilidad.
- Preparar la aplicación para su despliegue público.
- Mantener evidencia de las comprobaciones realizadas.
- Identificar las limitaciones y actividades pendientes.

## 3. Proceso de corrección

Las correcciones se realizaron mediante un proceso incremental que permitió identificar problemas, implementar soluciones y verificar los cambios antes de continuar con nuevas actividades.

### 3.1. Etapas del proceso

```mermaid
flowchart TD
    A[Identificacion del problema] --> B[Analisis de la causa]
    B --> C[Propuesta de solucion]
    C --> D[Implementacion]
    D --> E[Compilacion y pruebas]
    E --> F{Resultado satisfactorio?}
    F -->|No| B
    F -->|Si| G[Documentacion]
    G --> H[Integracion del cambio]
```

### 3.2. Clasificación de las correcciones

| Categoría | Descripción |
|---|---|
| Funcional | Correcciones relacionadas con el comportamiento de las funcionalidades. |
| Seguridad | Ajustes de autenticación, sesiones, permisos y protección de información. |
| Persistencia | Correcciones del esquema, consultas y almacenamiento de datos. |
| Interfaz | Mejoras de navegación, organización visual y experiencia de usuario. |
| Accesibilidad | Ajustes para facilitar la interacción con la aplicación. |
| Integración | Correcciones de comunicación entre los componentes. |
| Despliegue | Adaptaciones necesarias para ejecutar la aplicación en la nube. |
| Documentación | Actualización de informes, instrucciones y registros técnicos. |

## 4. Correcciones de integración del sistema

### 4.1. Comunicación entre frontend y backend

**Problema identificado:**

La integración de las funcionalidades requería garantizar que las operaciones realizadas desde Angular fueran procesadas correctamente por la API REST.

**Solución implementada:**

- Centralización de las solicitudes HTTP mediante servicios del frontend.
- Actualización de los modelos de datos utilizados por ambos componentes.
- Incorporación de validaciones en el servidor.
- Manejo de respuestas y errores de las solicitudes.
- Actualización del estado de la interfaz después de las operaciones.

**Resultado:**

Se estableció una comunicación funcional entre la interfaz y los servicios del backend durante el desarrollo local.

### 4.2. Integración con PostgreSQL

**Problema identificado:**

La incorporación de nuevas funcionalidades requería cambios en la estructura de la base de datos y en las relaciones existentes.

**Solución implementada:**

- Actualización de las entidades utilizadas por TypeORM.
- Incorporación de migraciones SQL.
- Validación de relaciones y restricciones.
- Separación de los entornos de desarrollo y producción.
- Configuración de usuarios de base de datos con permisos restringidos.

**Resultado:**

Las siete migraciones fueron aplicadas y verificadas en el entorno Testing A5.

### 4.3. Control de cambios en la base de datos

**Problema identificado:**

La actualización automática del esquema podía generar modificaciones no controladas en bases de datos compartidas.

**Solución implementada:**

- Utilización de migraciones SQL explícitas.
- Desactivación de la sincronización automática en entornos administrados.
- Verificación de las condiciones necesarias antes de ejecutar cada migración.
- Comprobación de las columnas, restricciones y permisos después de la ejecución.

**Resultado:**

Se estableció un procedimiento controlado para actualizar el esquema sin depender exclusivamente de la sincronización automática de TypeORM.

## 5. Correcciones de autenticación y seguridad

### 5.1. Validación de contraseñas

**Problema identificado:**

Era necesario fortalecer las condiciones de registro y cambio de contraseña.

**Solución implementada:**

Se incorporaron las siguientes validaciones:

- Longitud mínima de ocho caracteres.
- Al menos una letra mayúscula.
- Al menos una letra minúscula.
- Al menos un número.
- Al menos un símbolo.
- Validación del límite de longitud admitido por bcrypt.

Las validaciones se aplican tanto en la interfaz como en el servidor.

**Resultado:**

Las comprobaciones aisladas de contraseñas válidas e inválidas fueron satisfactorias.

### 5.2. Protección de contraseñas almacenadas

**Problema identificado:**

Las credenciales de los usuarios deben mantenerse protegidas y no almacenarse directamente como texto plano.

**Solución implementada:**

- Generación de hashes mediante bcrypt.
- Utilización de salt durante el procesamiento de las contraseñas.
- Comparación de credenciales mediante las funciones de verificación correspondientes.
- Exclusión de las contraseñas de las respuestas destinadas al frontend.

**Resultado:**

El sistema utiliza mecanismos de hashing para almacenar y verificar las contraseñas de los usuarios.

### 5.3. Verificación de correo electrónico

**Problema identificado:**

Era necesario incorporar un mecanismo de verificación adicional para proteger el acceso a las cuentas.

**Solución implementada:**

- Generación de códigos temporales de acceso.
- Envío de códigos mediante correo electrónico.
- Validación de vigencia y utilización de los códigos.
- Restricción de la emisión de una sesión confirmada cuando se requiere verificación.
- Registro de la fecha de la última confirmación de acceso.

**Resultado:**

Las comprobaciones aisladas confirmaron el comportamiento esperado del primer acceso y de la validación mediante código.

### 5.4. Verificación periódica de acceso

**Problema identificado:**

Solicitar un código de seguridad en cada inicio de sesión podía generar una experiencia de usuario innecesariamente repetitiva.

**Solución implementada:**

Se incorporó una ventana de acceso reciente de 30 días.

Cuando se encuentra habilitada la verificación adicional:

- El primer acceso requiere un código de correo.
- Los accesos recientes pueden continuar mediante las credenciales habituales.
- Una vez transcurrido el periodo establecido, se requiere una nueva confirmación.
- El cambio o restablecimiento de contraseña invalida el periodo de acceso reciente.

**Resultado:**

Las comprobaciones aisladas verificaron los escenarios de primer acceso, acceso reciente e invalidación del periodo de confirmación.

### 5.5. Administración de sesiones

**Problema identificado:**

Era necesario controlar la vigencia de las sesiones y evitar que permanecieran activas después de determinadas operaciones de seguridad.

**Solución implementada:**

- Validación de sesiones desde el servidor.
- Control del tiempo de inactividad.
- Revocación de sesiones.
- Invalidación de sesiones después del cambio o recuperación de contraseña.
- Protección de las rutas que requieren autenticación.

**Resultado:**

Se incorporaron mecanismos de control de sesiones. Su comportamiento integral debe comprobarse nuevamente durante las pruebas de aceptación.

### 5.6. Recuperación de contraseña

**Problema identificado:**

Los usuarios necesitaban recuperar el acceso a sus cuentas de forma controlada.

**Solución implementada:**

- Incorporación de solicitudes de recuperación.
- Generación de enlaces temporales.
- Validación de tokens de recuperación.
- Rechazo de tokens inexistentes o expirados.
- Invalidación de sesiones y códigos anteriores después de recuperar la contraseña.

**Resultado:**

Las comprobaciones aisladas de recuperación válida e inválida fueron satisfactorias.

La entrega real de los enlaces mediante el proveedor de correo de producción permanece pendiente de validación.

### 5.7. Administración del perfil

**Problema identificado:**

La información personal y las preferencias de cuenta requerían una administración más organizada.

**Solución implementada:**

- Separación de nombres y apellidos.
- Validación de los campos obligatorios.
- Incorporación de opciones para modificar el perfil.
- Administración de contraseña.
- Configuración de preferencias de notificación.

**Resultado:**

Se incorporaron opciones de administración del perfil y se verificaron las validaciones aisladas correspondientes.

## 6. Correcciones de roles y permisos

### 6.1. Validación de permisos desde el servidor

**Problema identificado:**

Las restricciones de la interfaz no son suficientes para garantizar que un usuario no realice operaciones no autorizadas.

**Solución implementada:**

- Centralización de comprobaciones de permisos.
- Validación de pertenencia al tablero.
- Verificación del rol correspondiente antes de ejecutar operaciones.
- Restricción de funcionalidades administrativas.
- Protección de operaciones de modificación, archivo y restauración.

**Resultado:**

Las comprobaciones aisladas verificaron diferentes escenarios relacionados con los roles de administrador, miembro y observador.

### 6.2. Protección de las operaciones de archivo y purga

**Problema identificado:**

Las operaciones relacionadas con elementos archivados debían respetar los permisos de cada participante.

**Solución implementada:**

- Restricción de operaciones de archivo según el rol.
- Restricción de la purga lógica a los usuarios autorizados.
- Rechazo de solicitudes de purga sobre elementos activos.
- Conservación de los registros necesarios para mantener el historial.

**Resultado:**

Se verificaron los siguientes escenarios:

| Escenario | Resultado |
|---|---|
| Observador intenta archivar una tarjeta | Operación rechazada |
| Miembro archiva una tarjeta autorizada | Operación permitida |
| Miembro intenta purgar una tarjeta | Operación rechazada |
| Administrador intenta purgar una tarjeta activa | Operación rechazada |
| Purga lógica de una lista archivada | Conservación de filas e historial |

### 6.3. Validación de responsables

**Problema identificado:**

Los responsables asignados a una tarjeta deben pertenecer al tablero en el que se encuentra la actividad.

**Solución implementada:**

- Validación de la pertenencia al tablero.
- Actualización de las relaciones entre tarjetas y responsables.
- Control de las operaciones de asignación.

**Resultado:**

Se incorporó la validación correspondiente como parte de las reglas de negocio.

Su cobertura completa debe verificarse mediante las pruebas de aceptación.

## 7. Correcciones de invitaciones y colaboración

### 7.1. Invitaciones a usuarios no registrados

**Problema identificado:**

El proceso de colaboración debía contemplar usuarios que todavía no disponían de una cuenta en WorkBoard.

**Solución implementada:**

- Generación de invitaciones pendientes.
- Envío de enlaces temporales mediante correo electrónico.
- Registro y verificación de la cuenta correspondiente.
- Validación de coincidencia entre el correo de la invitación y el usuario.
- Asignación del rol después de aceptar la invitación.

**Resultado:**

Las comprobaciones aisladas verificaron el rechazo de invitaciones inexistentes, solicitudes con correos diferentes y operaciones realizadas sin los permisos correspondientes.

### 7.2. Apertura de invitaciones con una sesión diferente

**Problema identificado:**

Al abrir una invitación en un navegador que tenía una sesión iniciada con otra cuenta, podían producirse redirecciones incorrectas.

**Solución implementada:**

- Ajustes en la página de invitaciones.
- Incorporación de opciones para gestionar la sesión existente.
- Conservación del contexto de la invitación durante el proceso de registro o inicio de sesión.

**Resultado:**

La página modificada compiló correctamente.

La aceptación de una invitación desde otro navegador, cuenta o dispositivo debe verificarse mediante una prueba funcional completa.

## 8. Correcciones de gestión Kanban

### 8.1. Administración de listas

**Problema identificado:**

La gestión de listas necesitaba incorporar operaciones adicionales y mantener la consistencia de las actividades.

**Solución implementada:**

- Edición del nombre y color.
- Copia de listas.
- Movimiento y reorganización.
- Ordenamiento de tarjetas.
- Archivo y restauración.
- Validación del límite WIP.

**Resultado:**

Se incorporaron las operaciones correspondientes durante el desarrollo de la plataforma.

### 8.2. Control del trabajo en curso (WIP)

**Problema identificado:**

Las operaciones de creación, movimiento y restauración podían afectar la cantidad de tarjetas activas dentro de una lista.

**Solución implementada:**

- Validación del límite WIP desde el servidor.
- Restricción de operaciones que superen la capacidad permitida.
- Validación del límite durante la restauración de tarjetas.
- Conservación del estado anterior cuando una operación es rechazada.

**Resultado:**

Las comprobaciones aisladas verificaron que una tarjeta no se modifica cuando su restauración supera el límite WIP establecido.

### 8.3. Administración de tarjetas

**Problema identificado:**

Las acciones sobre las tarjetas requerían una organización más completa y consistente.

**Solución implementada:**

- Edición de información.
- Movimiento y copia.
- Asignación de responsables.
- Administración de etiquetas.
- Incorporación de comentarios y listas de verificación.
- Gestión de fechas.
- Archivo y restauración.
- Seguimiento del cumplimiento.

**Resultado:**

Se ampliaron las operaciones disponibles para administrar las actividades del tablero.

### 8.4. Copia de listas y tarjetas

**Problema identificado:**

La duplicación de elementos debía conservar la información necesaria sin duplicar indebidamente el historial de actividades.

**Solución implementada:**

- Copia de los datos operativos correspondientes.
- Conservación de la separación entre los registros originales y las nuevas copias.
- Exclusión de determinados registros históricos de las operaciones de copia.

**Resultado:**

Se incorporó una estrategia de duplicación orientada a reutilizar actividades y estructuras de trabajo.

La conservación exacta de los campos debe verificarse durante las pruebas funcionales.

## 9. Correcciones de planificación y cumplimiento

### 9.1. Administración de fechas

**Problema identificado:**

Las actividades requerían información temporal más completa para facilitar el seguimiento del trabajo.

**Solución implementada:**

- Incorporación de fechas de inicio.
- Incorporación de fechas y horas de vencimiento.
- Configuración de recordatorios.
- Identificación visual del estado temporal de las actividades.

**Resultado:**

Se incorporaron funcionalidades de planificación dentro de las tarjetas.

### 9.2. Cumplimiento de actividades

**Problema identificado:**

Era necesario diferenciar entre el avance de las listas de verificación y el estado de cumplimiento de una actividad.

**Solución implementada:**

- Incorporación de un control de cumplimiento manual.
- Cálculo del cumplimiento a partir de listas de verificación no vacías.
- Actualización del estado cuando se modifican las comprobaciones asociadas.
- Incorporación de restricciones para mantener la consistencia de la información.

**Resultado:**

Se establecieron mecanismos para representar el estado de cumplimiento de las tarjetas.

### 9.3. Configuración de lista final

**Problema identificado:**

Los equipos podían utilizar diferentes estructuras Kanban para representar las actividades finalizadas.

**Solución implementada:**

- Incorporación de una lista final configurable.
- Separación entre el cumplimiento de una tarjeta y su ubicación.
- Organización de la configuración dentro del menú del tablero.

**Resultado:**

Se permitió adaptar la representación de las actividades terminadas a la organización de cada tablero.

## 10. Correcciones de archivo y retención

### 10.1. Conservación de elementos archivados

**Problema identificado:**

La eliminación directa de elementos podía afectar la integridad de la información y del historial.

**Solución implementada:**

- Incorporación de estados de archivo.
- Separación entre elementos activos y archivados.
- Restauración de elementos cuando se cumplen las condiciones correspondientes.
- Conservación de los registros históricos.

**Resultado:**

Las comprobaciones aisladas verificaron la restauración de tarjetas y la conservación de su información.

### 10.2. Restauración de tarjetas

**Problema identificado:**

La restauración debía considerar el estado de la lista de destino y sus restricciones.

**Solución implementada:**

- Verificación del estado de la lista.
- Validación del límite WIP.
- Ubicación de la tarjeta restaurada al final de la lista.
- Conservación de los datos asociados.

**Resultado:**

Se verificaron los escenarios de restauración válida y rechazo de tarjetas pertenecientes a listas archivadas.

### 10.3. Retención automática

**Problema identificado:**

Los elementos archivados requerían un mecanismo de retención que permitiera administrar su permanencia sin eliminar directamente los registros históricos.

**Solución implementada:**

- Registro de la fecha de archivo.
- Configuración de un periodo de retención de 30 días para listas y tarjetas.
- Implementación de un proceso periódico de purga lógica.
- Prevención de ejecuciones simultáneas.
- Manejo de errores sin interrumpir el funcionamiento del servidor.
- Activación del proceso mediante configuración del entorno.

**Resultado:**

Las seis comprobaciones aisladas del proceso de retención fueron satisfactorias.

La ejecución efectiva de la purga sobre datos persistidos y su comportamiento durante un periodo prolongado deben comprobarse en el entorno de demostración.

### 10.4. Conservación del historial

**Problema identificado:**

Las operaciones de archivo y purga no debían eliminar los registros necesarios para mantener la trazabilidad.

**Solución implementada:**

- Utilización de purga lógica.
- Conservación de las filas asociadas.
- Protección de las operaciones sobre el historial.
- Configuración de permisos restringidos para el usuario de base de datos.

**Resultado:**

La comprobación aislada de purga lógica de listas verificó la conservación de las filas y del historial correspondiente.

## 11. Correcciones de interfaz y accesibilidad

### 11.1. Organización de las acciones

**Problema identificado:**

Algunas funcionalidades se encontraban distribuidas en diferentes controles, generando redundancia visual.

**Solución implementada:**

- Consolidación de acciones dentro del menú de tarjetas.
- Reorganización del menú del tablero.
- Eliminación de controles duplicados.
- Agrupación de las opciones relacionadas con filtros y configuración.

**Resultado:**

Se reorganizó la interfaz para facilitar el acceso a las acciones sin incrementar innecesariamente la cantidad de controles visibles.

### 11.2. Personalización visual

**Problema identificado:**

La interfaz requería alternativas de personalización para adaptarse a las preferencias de los usuarios.

**Solución implementada:**

- Tema claro.
- Tema oscuro.
- Tema según la configuración del sistema.
- Personalización del color de acento.
- Personalización del color de listas y etiquetas.

**Resultado:**

Se incorporaron opciones de configuración visual sin modificar la lógica principal del sistema.

### 11.3. Accesibilidad

**Problema identificado:**

Era necesario facilitar la interacción de usuarios con diferentes preferencias y necesidades visuales.

**Solución implementada:**

- Ajuste del tamaño del texto.
- Opciones de contraste.
- Reducción de movimiento.
- Configuración de espaciado.
- Personalización tipográfica.
- Identificación visual de elementos interactivos.

**Resultado:**

Se incorporaron mecanismos de accesibilidad dentro de la aplicación.

Estas mejoras no constituyen por sí solas una certificación de cumplimiento de estándares de accesibilidad.

### 11.4. Presupuesto de estilos

**Problema identificado:**

Durante la compilación del frontend se presentó una advertencia relacionada con el tamaño del archivo de estilos de accesibilidad.

| Concepto | Valor |
|---|---:|
| Presupuesto de advertencia | 8.00 kB |
| Tamaño del archivo | 9.11 kB |
| Diferencia | 1.11 kB |

**Tratamiento:**

La advertencia fue identificada y documentada. No impidió la generación de la aplicación.

**Estado:**

Advertencia no bloqueante. Su optimización queda como una posible mejora posterior.

## 12. Correcciones de correo y notificaciones

### 12.1. Integración de correo electrónico

**Problema identificado:**

Las funcionalidades de seguridad y colaboración requerían un mecanismo de envío de correos electrónicos.

**Solución implementada:**

- Integración de Nodemailer.
- Configuración de Gmail SMTP para desarrollo.
- Separación de credenciales mediante variables de entorno.
- Configuración de destinatarios autorizados.
- Incorporación de mensajes relacionados con cuentas, invitaciones y recordatorios.

**Resultado:**

Se verificó la conexión SMTP y se recibieron correos durante las pruebas locales.

### 12.2. Adaptación del correo para el despliegue

**Problema identificado:**

El alojamiento gratuito seleccionado presenta restricciones para las conexiones SMTP utilizadas por Gmail.

**Solución implementada:**

- Incorporación de un transporte alternativo mediante la API HTTPS de Brevo.
- Conservación del transporte SMTP para desarrollo local.
- Selección del proveedor mediante variables de entorno.
- Validación de las credenciales requeridas.
- Manejo de respuestas HTTP incorrectas.
- Conservación de las restricciones de destinatarios autorizados.

**Resultado:**

Las siete comprobaciones aisladas del transporte de correo fueron satisfactorias.

El envío real mediante Brevo permanece pendiente de configuración y validación.

### 12.3. Notificaciones del dispositivo

**Problema identificado:**

Los usuarios requerían avisos relacionados con las actividades y sus fechas de vencimiento.

**Solución implementada:**

- Incorporación de avisos internos.
- Solicitud de permisos de notificación del navegador.
- Administración de preferencias.
- Integración con la información disponible durante el uso de la aplicación.

**Resultado:**

Se incorporaron mecanismos de notificación asociados al funcionamiento de la aplicación.

No se implementó un servicio Web Push que garantice la recepción de notificaciones con la aplicación completamente cerrada.

## 13. Correcciones de persistencia

Durante la evolución del proyecto se incorporaron diferentes migraciones para mantener la consistencia entre las funcionalidades y la estructura de PostgreSQL.

| Migración | Corrección o mejora | Estado en Testing A5 |
|---|---|---|
| 001 | Personalización del color de listas. | Aplicada |
| 002 | Incorporación de planificación y papelera. | Aplicada |
| 003 | Cumplimiento, lista final y preferencias de correo. | Aplicada |
| 004 | Verificación, sesiones y notificaciones. | Aplicada |
| 005 | Perfil, recuperación e invitaciones. | Aplicada |
| 006 | Acceso reciente y administración de archivados. | Aplicada |
| 007 | Retención de listas y tarjetas archivadas. | Aplicada |

### 13.1. Corrección de errores durante las migraciones

Durante la aplicación de las migraciones se presentaron inconvenientes relacionados con transacciones y permisos de conexión.

Se realizaron los siguientes ajustes:

- Revisión del estado de las transacciones.
- Comprobación de las condiciones previas de las migraciones.
- Ejecución controlada mediante scripts.
- Verificación de columnas y restricciones.
- Comprobación de permisos mediante un usuario restringido.

Las migraciones se verificaron en Testing A5. Estos resultados no implican que hayan sido aplicadas automáticamente a otros entornos.

### 13.2. Separación de permisos

Se estableció una separación entre las responsabilidades del propietario de la base de datos y el usuario utilizado por la aplicación.

| Tipo de usuario | Responsabilidad |
|---|---|
| Propietario | Administración del esquema y ejecución de migraciones. |
| Usuario de aplicación | Operaciones necesarias para el funcionamiento de WorkBoard. |

La aplicación desplegada no debe utilizar permanentemente las credenciales del propietario de PostgreSQL.

## 14. Correcciones para el despliegue

### 14.1. Configuración de CORS

**Problema identificado:**

La publicación del frontend y backend en servicios independientes requiere controlar los orígenes autorizados para realizar solicitudes a la API.

**Solución implementada:**

- Incorporación de una lista configurable de orígenes.
- Administración mediante la variable CORS_ORIGINS.
- Conservación del origen utilizado durante el desarrollo local.
- Configuración de métodos y encabezados permitidos.

**Resultado:**

El backend compiló correctamente después de incorporar la configuración.

La comunicación entre los dominios públicos debe comprobarse después del despliegue.

### 14.2. Configuración del puerto del servidor

**Problema identificado:**

El backend debe utilizar el puerto asignado por la infraestructura de alojamiento.

**Solución implementada:**

- Lectura del puerto mediante variables de entorno.
- Configuración de un puerto predeterminado para desarrollo.
- Escucha del servidor en la interfaz de red requerida para el alojamiento.

**Resultado:**

El backend quedó preparado para utilizar la configuración de puerto del entorno de despliegue.

### 14.3. Configuración de la dirección de la API

**Problema identificado:**

La dirección localhost utilizada durante el desarrollo no permite acceder al backend desde dispositivos externos.

**Solución implementada:**

- Incorporación del archivo configurar-api.cjs.
- Lectura de la variable WORKBOARD_API_URL.
- Validación de direcciones HTTPS.
- Generación de la configuración de Angular antes de compilar la versión de despliegue.

**Resultado:**

El script superó la comprobación de sintaxis.

La generación de la versión definitiva con la URL real de la API deberá comprobarse durante el despliegue.

### 14.4. Configuración de variables de entorno

**Problema identificado:**

Las credenciales de desarrollo y producción deben mantenerse separadas del código fuente.

**Solución implementada:**

- Utilización de archivos de configuración privados.
- Exclusión del archivo .env mediante Git.
- Incorporación de una plantilla .env.example sin credenciales reales.
- Administración de secretos desde el entorno de alojamiento.

**Resultado:**

Se verificó que los archivos .env consultados no estaban rastreados por Git y que no aparecían en el historial correspondiente.

Esta comprobación no sustituye la revisión de posibles secretos presentes en otros archivos del repositorio.

## 15. Correcciones de documentación

**Problema identificado:**

Durante las diferentes etapas del desarrollo se generaron documentos de integración y pruebas que podían contener información repetida o referencias a versiones intermedias.

**Solución implementada:**

Se definió una estructura documental consolidada:

| Documento | Responsabilidad |
|---|---|
| README.md | Presentación e instrucciones generales. |
| docs/Informe.md | Informe técnico general. |
| docs/correccion.md | Registro general de correcciones. |
| docs/DESPLIEGUE.md | Procedimiento de publicación. |
| docs/PRUEBAS.md | Comprobaciones y pruebas de aceptación. |
| backend/docs/Informe.md | Documentación técnica del servidor. |
| backend/docs/correccion.md | Correcciones específicas del servidor. |
| frontend/docs/Informe.md | Documentación técnica de la interfaz. |
| frontend/docs/correccion.md | Correcciones específicas de la interfaz. |

La consolidación permite mantener una documentación organizada, evitando la duplicación innecesaria de información.

## 16. Resultados de las comprobaciones

### 16.1. Compilaciones

| Componente | Comando | Resultado |
|---|---|---|
| Backend | npm run build | Satisfactorio |
| Frontend | npm run build | Satisfactorio con advertencia |
| Configuración de API | node --check | Satisfactorio |

### 16.2. Comprobaciones aisladas

| Categoría | Ejecutadas | Satisfactorias |
|---|---:|---:|
| Cuentas, contraseñas e invitaciones | 17 | 17 |
| Acceso reciente, permisos y archivados | 16 | 16 |
| Retención automática | 6 | 6 |
| Transporte de correo | 7 | 7 |
| **Total** | **46** | **46** |

Porcentaje de comprobaciones satisfactorias:

$$
P = \frac{46}{46} \times 100 = 100\%
$$

Este porcentaje corresponde exclusivamente a las comprobaciones aisladas ejecutadas y no representa una cobertura total del sistema.

### 16.3. Auditoría de dependencias

Se ejecutó la auditoría de las dependencias de producción del frontend y backend.

| Componente | Vulnerabilidades reportadas |
|---|---:|
| Backend | 0 |
| Frontend | 0 |

Los resultados corresponden a la auditoría ejecutada el 10 de diciembre de 2026.

La ausencia de vulnerabilidades reportadas por la herramienta no garantiza la inexistencia de problemas de seguridad en el código desarrollado.

### 16.4. Verificación de migraciones

| Concepto | Resultado |
|---|---:|
| Migraciones previstas | 7 |
| Migraciones aplicadas en Testing A5 | 7 |
| Migraciones pendientes en Testing A5 | 0 |

La aplicación de las migraciones en otros entornos debe realizarse mediante el procedimiento de despliegue correspondiente.

## 17. Comandos de verificación

Desde la raíz del repositorio se pueden ejecutar las siguientes comprobaciones.

### Compilación del backend

```powershell
npm.cmd --prefix backend run build
```

### Compilación del frontend

```powershell
npm.cmd --prefix frontend run build
```

### Comprobaciones de cuentas e invitaciones

```powershell
node scripts/verificar-a8.cjs
```

### Comprobaciones de acceso y archivados

```powershell
node scripts/verificar-a9.cjs
```

### Comprobaciones de retención

```powershell
node scripts/verificar-retencion.cjs
```

### Comprobaciones de correo

```powershell
node scripts/verificar-correo-render.cjs
```

### Auditoría de dependencias

```powershell
npm.cmd --prefix backend audit --omit=dev
npm.cmd --prefix frontend audit --omit=dev
```

En sistemas donde no se requiera utilizar npm.cmd, los comandos pueden ejecutarse mediante npm.

## 18. Resumen del estado de las correcciones

| Área | Estado |
|---|---|
| Integración local de frontend y backend | Implementada |
| Migraciones en Testing A5 | Verificadas |
| Validación de contraseñas | Comprobada mediante pruebas aisladas |
| Verificación de acceso | Comprobada mediante pruebas aisladas |
| Recuperación de contraseña | Comprobación aislada satisfactoria |
| Invitaciones | Implementadas; validación integral pendiente |
| Permisos de archivado | Comprobación aislada satisfactoria |
| Retención automática | Comprobación aislada satisfactoria |
| Personalización y accesibilidad | Implementadas |
| Correo SMTP local | Probado |
| Correo mediante HTTPS | Comprobación aislada satisfactoria |
| Configuración para Render | Implementada |
| Compilación del backend | Satisfactoria |
| Compilación del frontend | Satisfactoria con advertencia |
| Despliegue público | Pendiente |
| Pruebas de aceptación | Pendientes |

## 19. Actividades pendientes

Las siguientes actividades deben completarse antes de considerar finalizada la entrega:

- [ ] Consolidar la documentación del repositorio.
- [ ] Revisar los cambios preparados para GitHub.
- [ ] Integrar las ramas de trabajo mediante Pull Requests.
- [ ] Preparar una base de demostración independiente.
- [ ] Aplicar y verificar el esquema de base de datos correspondiente.
- [ ] Configurar los permisos del usuario de aplicación.
- [ ] Cargar datos ficticios de demostración.
- [ ] Desplegar el backend desde la rama main.
- [ ] Desplegar el frontend desde la rama main.
- [ ] Configurar y verificar el proveedor de correo HTTPS.
- [ ] Comprobar el registro y la verificación de usuarios.
- [ ] Comprobar la recuperación de contraseña mediante enlaces reales.
- [ ] Verificar las invitaciones desde diferentes dispositivos.
- [ ] Ejecutar pruebas funcionales de los roles y permisos.
- [ ] Ejecutar pruebas de rendimiento y compatibilidad.
- [ ] Verificar el cumplimiento de los requisitos establecidos.
- [ ] Registrar la URL pública y las evidencias de aceptación.

## 20. Limitaciones identificadas

### 20.1. Disponibilidad del alojamiento

El plan gratuito de alojamiento puede suspender el backend durante periodos de inactividad.

Esta condición puede afectar el tiempo de respuesta inicial y la ejecución continua de procesos programados.

### 20.2. Procesos automáticos

La entrega de recordatorios y la retención automática dependen de la disponibilidad del servidor.

La ejecución permanente de estos procesos no se encuentra garantizada en una instancia que se suspende por inactividad.

### 20.3. Pruebas aisladas

Las comprobaciones ejecutadas durante el desarrollo permiten validar determinados comportamientos y condiciones.

Sin embargo, todavía deben complementarse con pruebas de integración, rendimiento, seguridad y aceptación en un entorno desplegado.

### 20.4. Funcionalidades fuera del alcance

Las siguientes funcionalidades no forman parte de la versión actual:

- Archivos adjuntos.
- Actividades recurrentes.
- Autenticación mediante proveedores externos.
- Notificaciones Web Push permanentes con la aplicación cerrada.

Estas funcionalidades podrán considerarse como posibles mejoras futuras.

## 21. Documentación complementaria

- [README principal](../README.md)
- [Informe general del proyecto](Informe.md)
- [Guía de despliegue](DESPLIEGUE.md)
- [Pruebas y validaciones](PRUEBAS.md)
- [Informe técnico del backend](../backend/docs/Informe.md)
- [Correcciones del backend](../backend/docs/correccion.md)
- [Informe técnico del frontend](../frontend/docs/Informe.md)
- [Correcciones del frontend](../frontend/docs/correccion.md)

## 22. Conclusiones

Las correcciones realizadas durante el desarrollo de WorkBoard permitieron mejorar la integración entre los componentes del sistema, fortalecer los mecanismos de seguridad y ampliar la consistencia de las operaciones relacionadas con la gestión de actividades.

La incorporación de migraciones controladas, validaciones de permisos, mecanismos de autenticación y comprobaciones aisladas contribuyó a la estabilización de la aplicación.

Los resultados obtenidos muestran que las compilaciones fueron satisfactorias, las siete migraciones se verificaron en Testing A5 y las 46 comprobaciones aisladas finalizaron correctamente.

La aplicación cuenta con las adaptaciones necesarias para iniciar su proceso de despliegue. No obstante, la validación definitiva requiere completar la configuración de los servicios externos, ejecutar las pruebas de aceptación y comprobar el funcionamiento desde una URL pública.

El registro de las correcciones permite mantener la trazabilidad de las mejoras implementadas y facilita el mantenimiento posterior del proyecto.

## 23. Referencias

- [Documentación de Angular](https://angular.dev/)
- [Documentación de NestJS](https://docs.nestjs.com/)
- [Documentación de TypeORM](https://typeorm.io/)
- [Documentación de PostgreSQL](https://www.postgresql.org/docs/)
- [Documentación de Neon](https://neon.com/docs/)
- [Documentación de Render](https://render.com/docs)
- [Documentación de Brevo](https://developers.brevo.com/)
- [Documentación de GitHub](https://docs.github.com/)
- Documento de requisitos del proyecto WorkBoard.
- Estructura de desglose del trabajo (EDT).
- Registros de compilación y comprobaciones del proyecto.
