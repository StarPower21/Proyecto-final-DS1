
# Informe de correcciones del backend — WorkBoard

## Información general

| Campo | Información |
|---|---|
| Proyecto | WorkBoard |
| Asignatura | Desarrollo de Software I |
| Programa académico | Ingeniería de Sistemas |
| Universidad | Universidad del Valle |
| Periodo académico | 2026-II |
| Componente | Backend |
| Fecha de actualización | 10 de diciembre de 2026 |

Los integrantes del equipo se encuentran identificados en el [README principal](../../README.md).

## 1. Introducción

Durante el desarrollo e integración del backend de WorkBoard se identificaron diferentes problemas y necesidades de mejora relacionados con la autenticación, autorización, persistencia de datos, reglas de negocio y comunicación con servicios externos.

Las correcciones se realizaron de manera incremental, manteniendo la arquitectura modular de NestJS y procurando conservar la compatibilidad con el frontend y la base de datos.

El presente documento registra los principales ajustes técnicos realizados en el servidor, sus respectivas soluciones y los resultados de las comprobaciones ejecutadas.

## 2. Objetivos

### 2.1. Objetivo general

Documentar las correcciones realizadas en el backend de WorkBoard para mejorar la seguridad, consistencia, estabilidad y mantenimiento del sistema.

### 2.2. Objetivos específicos

- Identificar problemas relacionados con la lógica de negocio.
- Documentar las correcciones de autenticación y autorización.
- Registrar las modificaciones realizadas sobre PostgreSQL.
- Verificar la aplicación de las reglas de negocio desde el servidor.
- Documentar la integración del servicio de correo.
- Registrar las adaptaciones necesarias para el despliegue.
- Mantener evidencia de las comprobaciones realizadas.

## 3. Metodología de corrección

Las modificaciones del backend se realizaron siguiendo un proceso incremental de análisis, implementación y verificación.

```mermaid
flowchart TD
    A[Identificar incidencia] --> B[Revisar controlador y servicio]
    B --> C[Analizar reglas de negocio]
    C --> D[Revisar entidades y base de datos]
    D --> E[Implementar correccion]
    E --> F[Compilar backend]
    F --> G[Ejecutar comprobaciones]
    G --> H{Resultado satisfactorio?}
    H -->|No| B
    H -->|Si| I[Documentar cambio]
    I --> J[Integrar en el repositorio]
```

Las modificaciones que requieren cambios estructurales en PostgreSQL deben ejecutarse primero en un entorno de pruebas autorizado.

## 4. Resumen de correcciones

| ID | Corrección | Componente principal |
|---|---|---|
| CB-01 | Validación de datos recibidos. | DTO y main.ts |
| CB-02 | Protección de contraseñas. | Usuarios y autenticación |
| CB-03 | Verificación de acceso mediante correo. | AuthService |
| CB-04 | Ventana de acceso reciente. | AuthService |
| CB-05 | Control y revocación de sesiones. | AuthGuard y AuthService |
| CB-06 | Recuperación de contraseña. | Cuentas |
| CB-07 | Administración del perfil. | Usuarios y tableros |
| CB-08 | Validación de roles. | PermisosService |
| CB-09 | Administración de invitaciones. | Cuentas y miembros |
| CB-10 | Validación del límite WIP. | Listas y tarjetas |
| CB-11 | Consistencia de responsables. | Tarjetas |
| CB-12 | Copia y reorganización de elementos. | Listas y tarjetas |
| CB-13 | Planificación y cumplimiento. | Tarjetas y PostgreSQL |
| CB-14 | Archivo y restauración. | Tableros, listas y tarjetas |
| CB-15 | Purga lógica y protección del historial. | Servicios y PostgreSQL |
| CB-16 | Retención automática. | Componentes comunes |
| CB-17 | Control de migraciones SQL. | PostgreSQL |
| CB-18 | Restricción de permisos de base de datos. | PostgreSQL |
| CB-19 | Integración de Gmail SMTP. | Servicio de correo |
| CB-20 | Transporte alternativo mediante Brevo. | Servicio de correo |
| CB-21 | Configuración de CORS y puerto. | main.ts |
| CB-22 | Protección de variables de entorno. | Configuración |
| CB-23 | Revisión de dependencias. | npm |

## 5. Correcciones de validación de datos

### 5.1. CB-01: Validaciones globales

**Problema identificado:**

Las solicitudes recibidas por el servidor pueden contener datos inválidos, propiedades adicionales o valores que no cumplen las condiciones establecidas.

**Solución implementada:**

Se utilizaron DTO junto con class-validator y class-transformer para validar los datos recibidos.

La configuración global del servidor incluye:

```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    transform: true,
  }),
);
```

La opción whitelist permite eliminar propiedades que no se encuentran autorizadas por las validaciones del DTO.

La opción transform permite realizar las transformaciones correspondientes sobre los datos recibidos.

**Archivos relacionados:**

- src/main.ts
- DTO de usuarios.
- DTO de listas.
- DTO de tarjetas.
- DTO de miembros.

**Estado:**

Implementado. La validación integral de solicitudes incorrectas forma parte de las pruebas de aceptación.

## 6. Correcciones de autenticación y cuentas

### 6.1. CB-02: Validación y protección de contraseñas

**Problema identificado:**

Era necesario garantizar que las contraseñas cumplieran condiciones mínimas de seguridad y que no fueran almacenadas directamente como texto plano.

**Solución implementada:**

Se incorporaron las siguientes condiciones:

- Longitud mínima de ocho caracteres.
- Al menos una letra mayúscula.
- Al menos una letra minúscula.
- Al menos un número.
- Al menos un símbolo.
- Longitud máxima compatible con bcrypt.

La longitud máxima admitida por bcrypt corresponde a 72 bytes, por lo que debe considerarse la codificación de los caracteres utilizados.

Las contraseñas se almacenan mediante hashes generados con bcryptjs.

**Archivos relacionados:**

- src/common/contrasena-a8.ts
- src/usuarios/usuarios.service.ts
- src/usuarios/dto/registrar-usuario.dto.ts
- src/auth/auth.service.ts

**Resultado:**

Las ocho comprobaciones aisladas relacionadas con los requisitos de contraseña fueron satisfactorias.

### 6.2. CB-03: Verificación adicional de acceso

**Problema identificado:**

La autenticación mediante correo y contraseña requería un mecanismo adicional de confirmación para determinados accesos.

**Solución implementada:**

Se incorporó un proceso de verificación mediante códigos temporales enviados al correo electrónico del usuario.

El flujo contempla:

1. Validación de las credenciales.
2. Determinación de la necesidad de verificación adicional.
3. Generación de un código temporal.
4. Envío mediante el proveedor de correo.
5. Comprobación del código recibido.
6. Creación de una sesión confirmada.

El servidor no debe emitir una sesión autenticada antes de completar la verificación requerida.

**Archivos relacionados:**

- src/auth/auth.controller.ts
- src/auth/auth.service.ts
- src/auth/auth.types.ts
- src/common/correo-acceso.ts

**Resultado:**

Se verificaron de manera aislada el primer acceso, el rechazo de credenciales incorrectas y la creación de una sesión después de validar un código correcto.

### 6.3. CB-04: Ventana de acceso reciente

**Problema identificado:**

Solicitar un código en cada inicio de sesión generaba una interacción repetitiva para los usuarios que ya habían confirmado recientemente su acceso.

**Solución implementada:**

Se incorporó una ventana de acceso reciente de 30 días.

La necesidad de verificación depende del estado de la cuenta y de la fecha de acceso exitoso registrada.

El cambio o restablecimiento de contraseña invalida el periodo de acceso reciente.

```mermaid
flowchart TD
    A[Validar correo y contrasena] --> B{Credenciales correctas?}
    B -->|No| C[Rechazar acceso]
    B -->|Si| D{Requiere verificacion adicional?}
    D -->|Si| E[Solicitar codigo]
    E --> F{Codigo valido?}
    F -->|No| C
    F -->|Si| G[Registrar confirmacion]
    D -->|No| H[Crear sesion]
    G --> H
```

La verificación reciente corresponde a la cuenta y no identifica individualmente cada dispositivo.

**Archivos relacionados:**

- src/auth/auth.service.ts
- src/auth/auth.types.ts
- sql/006_acceso_archivados.sql

**Resultado:**

Las comprobaciones aisladas verificaron el comportamiento del primer acceso, el acceso reciente y la invalidación del periodo después de modificar la contraseña.

### 6.4. CB-05: Administración y revocación de sesiones

**Problema identificado:**

La existencia de un token JWT no garantiza por sí sola que la sesión deba permanecer autorizada.

**Solución implementada:**

Se incorporaron mecanismos de administración de sesiones que contemplan:

- Identificación de la sesión.
- Validación desde el servidor.
- Control de inactividad.
- Revocación durante el cierre de sesión.
- Invalidación después del cambio de contraseña.
- Invalidación después de la recuperación de contraseña.

La política de inactividad establecida para el proyecto corresponde a 30 minutos.

**Archivos relacionados:**

- src/auth/auth.guard.ts
- src/auth/auth.service.ts
- src/auth/auth.controller.ts
- sql/004_cuentas_notificaciones.sql

**Resultado:**

Se comprobó de manera aislada la invalidación de sesiones durante operaciones de recuperación y modificación de contraseña.

La expiración por inactividad y la reutilización de tokens revocados deben verificarse mediante pruebas integrales.

### 6.5. CB-06: Recuperación de contraseña

**Problema identificado:**

Los usuarios necesitaban un procedimiento controlado para recuperar el acceso a sus cuentas.

**Solución implementada:**

Se incorporaron solicitudes de recuperación mediante tokens temporales.

El procedimiento contempla:

1. Solicitud de recuperación.
2. Generación de un token temporal.
3. Envío de un enlace al correo correspondiente.
4. Validación del token.
5. Validación de la nueva contraseña.
6. Actualización del hash.
7. Invalidación de sesiones y códigos anteriores.

Los tokens inexistentes, expirados o utilizados no deben permitir modificar una cuenta.

**Archivos relacionados:**

- src/auth/cuentas-a8.ts
- src/auth/auth.service.ts
- src/auth/auth.controller.ts
- src/common/correo-cuenta-a8.ts
- sql/005_perfil_recuperacion_invitaciones.sql

**Resultado:**

Se comprobaron de manera aislada los siguientes escenarios:

| Escenario | Resultado |
|---|---|
| Token inexistente | Operación rechazada |
| Token expirado | Operación rechazada |
| Recuperación válida | Operación satisfactoria |
| Invalidación de sesiones anteriores | Comprobada |
| Invalidación de códigos anteriores | Comprobada |

La recepción y utilización real de enlaces mediante Brevo permanece pendiente.

### 6.6. CB-07: Administración del perfil

**Problema identificado:**

La información de los usuarios requería una estructura más organizada y mecanismos de actualización.

**Solución implementada:**

- Separación de nombres y apellidos.
- Validación de los campos correspondientes.
- Actualización de información personal.
- Administración de preferencias de correo.
- Cambio de contraseña mediante validaciones de seguridad.

**Archivos relacionados:**

- src/usuarios/usuario.entity.ts
- src/usuarios/usuarios.service.ts
- src/usuarios/dto/registrar-usuario.dto.ts
- src/tableros/tableros.service.ts
- sql/005_perfil_recuperacion_invitaciones.sql

**Resultado:**

Las comprobaciones aisladas de separación de nombres y apellidos, así como el rechazo del apellido vacío, fueron satisfactorias.

## 7. Correcciones de autorización y colaboración

### 7.1. CB-08: Validación de roles desde el servidor

**Problema identificado:**

Las restricciones visuales del frontend no son suficientes para impedir que un usuario realice solicitudes directas a la API.

**Solución implementada:**

Se centralizaron las validaciones de permisos considerando:

- Identidad del usuario.
- Pertenencia al tablero.
- Rol asignado.
- Operación solicitada.
- Estado del recurso.

El backend debe rechazar las operaciones que no se encuentren autorizadas, independientemente de los controles disponibles en la interfaz.

**Archivo principal:**

src/common/permisos.service.ts

**Resultados comprobados:**

| Operación | Rol | Resultado |
|---|---|---|
| Archivar tarjeta | Observador | Rechazada |
| Archivar tarjeta autorizada | Miembro | Permitida |
| Purgar tarjeta | Miembro | Rechazada |
| Purgar tarjeta activa | Administrador | Rechazada |

Las demás operaciones deben verificarse mediante la matriz de pruebas de seguridad.

### 7.2. CB-09: Invitaciones y pertenencia a tableros

**Problema identificado:**

La administración de miembros debía contemplar tanto usuarios registrados como usuarios que todavía no disponían de una cuenta.

**Solución implementada:**

Se incorporaron invitaciones pendientes mediante enlaces temporales.

El proceso contempla:

- Validación del administrador que realiza la invitación.
- Registro de una invitación pendiente.
- Asociación de la invitación con un correo electrónico.
- Registro del usuario cuando corresponda.
- Validación de la identidad de quien acepta la invitación.
- Incorporación al tablero con el rol establecido.

La invitación pendiente no concede acceso automáticamente al tablero.

**Archivos relacionados:**

- src/auth/cuentas-a8.ts
- src/auth/auth.controller.ts
- src/common/correo-cuenta-a8.ts
- src/miembros/miembros.service.ts
- sql/005_perfil_recuperacion_invitaciones.sql

**Resultado:**

Se verificaron de manera aislada:

- Rechazo de tokens inexistentes.
- Rechazo de aceptación con un correo diferente.
- Rechazo de invitaciones realizadas sin permisos administrativos.

El flujo completo desde otro navegador o dispositivo debe verificarse durante la aceptación.

## 8. Correcciones de la lógica Kanban

### 8.1. CB-10: Validación del límite WIP

**Problema identificado:**

La creación, movimiento y restauración de tarjetas pueden incrementar la cantidad de actividades dentro de una lista y superar el límite establecido.

**Solución implementada:**

Se incorporaron validaciones para mantener la siguiente condición:

$$
N_{activas} \leq WIP
$$

Para una operación que agrega tarjetas activas:

$$
N_{activas} + N_{nuevas} \leq WIP
$$

Cuando existe un límite configurado, la operación debe rechazarse si el resultado supera la capacidad permitida.

El límite tampoco debe establecerse por debajo de la cantidad actual de tarjetas activas.

**Archivos relacionados:**

- src/listas/listas.service.ts
- src/listas/dto/listas.dto.ts
- src/tarjetas/tarjetas.service.ts
- src/tableros/tableros.service.ts

**Resultado:**

La comprobación aislada de restauración con WIP lleno confirmó que la operación se rechaza sin modificar la tarjeta.

También deben ejecutarse pruebas de concurrencia para verificar que solicitudes simultáneas no produzcan inconsistencias.

### 8.2. CB-11: Validación de responsables

**Problema identificado:**

La asignación de responsables a una tarjeta debe limitarse a usuarios que pertenezcan al tablero correspondiente.

**Solución implementada:**

Se incorporaron validaciones sobre las relaciones entre usuarios, miembros y tarjetas.

Antes de asignar un responsable, el servidor debe comprobar que el usuario pertenezca al tablero.

**Archivo relacionado:**

src/tarjetas/tarjetas.service.ts

**Resultado:**

Validación incorporada como parte de las reglas de negocio.

Su comportamiento debe comprobarse mediante solicitudes válidas e inválidas durante las pruebas funcionales.

### 8.3. CB-12: Copia y reorganización

**Problema identificado:**

Las operaciones de duplicación y movimiento de elementos pueden afectar las relaciones, posiciones y datos asociados a las actividades.

**Solución implementada:**

- Administración de posiciones dentro de las listas y tableros.
- Copia de los datos operativos correspondientes.
- Creación de nuevos identificadores para los elementos copiados.
- Conservación de la independencia entre elementos originales y copias.
- Validación de permisos y capacidad disponible.
- Exclusión de registros históricos que no deben duplicarse.

**Archivos relacionados:**

- src/listas/listas.service.ts
- src/tarjetas/tarjetas.service.ts

**Resultado:**

Operaciones incorporadas. Se requiere validación funcional de las relaciones y campos conservados en cada tipo de copia.

### 8.4. CB-13: Planificación y cumplimiento

**Problema identificado:**

El estado de cumplimiento de una tarjeta debía mantenerse consistente con las acciones manuales y las modificaciones del checklist.

**Solución implementada:**

Se incorporaron:

- Fechas de inicio y vencimiento.
- Configuración de recordatorios.
- Estado de cumplimiento manual.
- Evaluación del cumplimiento mediante checklists no vacíos.
- Configuración de una lista final.
- Disparadores de PostgreSQL para actualizar estados relacionados.

Un checklist vacío no debe interpretarse automáticamente como una actividad completada.

El cumplimiento y la ubicación de la tarjeta se administran como conceptos independientes.

**Archivos relacionados:**

- src/tarjetas/tarjeta.entity.ts
- src/tarjetas/tarjetas.service.ts
- src/tarjetas/tarjeta.mapper.ts
- src/tableros/tablero.entity.ts
- sql/002_planificacion_papelera.sql
- sql/003_cierre_a6.sql

**Resultado:**

Cambios incorporados y esquema correspondiente verificado en Testing A5.

## 9. Correcciones de archivo y retención

### 9.1. CB-14: Archivo y restauración

**Problema identificado:**

La eliminación directa de recursos puede producir pérdida de información y afectar sus relaciones.

**Solución implementada:**

Se incorporaron mecanismos de archivo lógico para separar elementos activos y archivados.

Durante la restauración se comprueban:

1. Permisos del usuario.
2. Estado del elemento.
3. Condiciones de recuperación.
4. Estado de la lista correspondiente.
5. Capacidad disponible según el WIP.

Las tarjetas restauradas deben conservar su información y ubicarse al final de la lista correspondiente.

**Archivos relacionados:**

- src/listas/listas.service.ts
- src/tarjetas/tarjetas.service.ts
- src/tableros/tableros.service.ts
- sql/006_acceso_archivados.sql

**Resultado:**

Se comprobaron los escenarios de restauración válida, rechazo por WIP lleno y rechazo de tarjetas pertenecientes a listas archivadas.

### 9.2. CB-15: Purga lógica e historial

**Problema identificado:**

La eliminación física de elementos archivados puede afectar la trazabilidad de las operaciones realizadas.

**Solución implementada:**

Se incorporó una estrategia de purga lógica que permite retirar los elementos de las opciones habituales de recuperación sin eliminar los registros necesarios para conservar el historial.

```mermaid
stateDiagram-v2
    [*] --> Activo
    Activo --> Archivado: Archivar
    Archivado --> Activo: Restaurar
    Archivado --> Purgado: Purga logica
```

El estado purgado no representa una eliminación física de todas las filas asociadas.

**Restricciones principales:**

- Un elemento activo no debe purgarse directamente.
- La purga manual requiere permisos administrativos.
- Los registros históricos deben conservarse.
- La recuperación debe respetar las condiciones del recurso.

**Resultado:**

La comprobación aislada de purga lógica de listas archivadas verificó la conservación de las filas y del historial.

### 9.3. CB-16: Retención automática

**Problema identificado:**

Las listas y tarjetas archivadas podían permanecer indefinidamente dentro de las opciones de recuperación.

**Solución implementada:**

Se incorporó un proceso periódico que administra la purga lógica de elementos archivados después de un periodo de retención de 30 días.

La fecha de archivo permite determinar cuándo un elemento cumple las condiciones de retención.

El proceso contempla:

- Comprobación al iniciar el servidor.
- Ejecución periódica cada hora.
- Prevención de ejecuciones simultáneas dentro de la misma instancia.
- Manejo de errores.
- Detención controlada del proceso.
- Activación mediante variables de entorno.

**Archivos relacionados:**

- src/common/limpieza-archivados.ts
- sql/007_retencion_archivados.sql

**Variable de configuración:**

```dotenv
ARCHIVE_AUTO_PURGE=false
```

La retención automática permanece desactivada por defecto.

Para habilitarla después de validar el procedimiento:

```dotenv
ARCHIVE_AUTO_PURGE=true
```

La política automática se aplica a listas y tarjetas. No incluye la purga automática de tableros.

**Resultado:**

| Comprobación | Resultado |
|---|---|
| Desactivación predeterminada | OK |
| Independencia del transporte SMTP | OK |
| Prevención de ciclos simultáneos | OK |
| Ejecución de ciclos posteriores | OK |
| Detención del proceso | OK |
| Manejo de errores | OK |

La ejecución sobre registros reales y su comportamiento prolongado requieren pruebas adicionales en una base de datos descartable.

## 10. Correcciones de PostgreSQL

### 10.1. CB-17: Control de migraciones

**Problema identificado:**

Los cambios realizados sobre las entidades requerían modificaciones compatibles en la estructura de PostgreSQL.

Durante la integración se presentaron inconvenientes relacionados con transacciones, permisos y condiciones previas del esquema.

**Solución implementada:**

- Uso de migraciones SQL incrementales.
- Comprobación de las condiciones previas.
- Ejecución controlada de las modificaciones.
- Validación de columnas, tablas y restricciones.
- Verificación de disparadores y funciones.
- Confirmación de los permisos necesarios.
- Separación de los entornos de pruebas y producción.

### 10.2. Error de transacción abortada

Durante la aplicación de una migración se presentó el código de error:

```text
25P02
```

Este código indica que la transacción actual se encuentra abortada debido a un error previo.

La solución consistió en revisar la causa original, finalizar la transacción fallida y ejecutar nuevamente el procedimiento mediante un mecanismo controlado.

En una sesión de PostgreSQL, una transacción abortada puede finalizarse mediante:

```sql
ROLLBACK;
```

No debe repetirse una migración sin revisar previamente las modificaciones realizadas y sus condiciones de ejecución.

### 10.3. Error de autenticación de PostgreSQL

Durante la configuración de la conexión se presentó el código:

```text
28P01
```

Este código corresponde a un error de autenticación mediante contraseña.

Se revisaron las credenciales, el usuario utilizado y el entorno de conexión.

Las credenciales fueron corregidas y posteriormente se verificó el acceso correspondiente.

Las contraseñas utilizadas durante este procedimiento no se incluyen en la documentación.

### 10.4. Registro de migraciones

| Archivo | Modificación principal | Estado en Testing A5 |
|---|---|---|
| 001_listas_color.sql | Color de listas. | Aplicada |
| 002_planificacion_papelera.sql | Planificación y papelera. | Aplicada |
| 003_cierre_a6.sql | Cumplimiento y lista final. | Aplicada |
| 004_cuentas_notificaciones.sql | Sesiones, verificación y correo. | Aplicada |
| 005_perfil_recuperacion_invitaciones.sql | Perfil, recuperación e invitaciones. | Aplicada |
| 006_acceso_archivados.sql | Acceso reciente y archivados. | Aplicada |
| 007_retencion_archivados.sql | Retención automática. | Aplicada |

### 10.5. Desactivación de sincronización automática

En los entornos administrados se utiliza:

```dotenv
DB_SYNC=false
DB_SSL=true
```

La sincronización automática de TypeORM no debe utilizarse como sustituto de las migraciones controladas sobre bases de datos compartidas.

### 10.6. Resultado

Las siete migraciones fueron verificadas en Testing A5.

La aplicación de estas modificaciones en una base de demostración independiente permanece pendiente del procedimiento de despliegue.

Los scripts preparados específicamente para Testing A5 no deben ejecutarse contra otros entornos sin revisar sus condiciones y parámetros de conexión.

## 11. Correcciones de permisos de base de datos

### 11.1. CB-18: Separación de responsabilidades

**Problema identificado:**

Utilizar permanentemente las credenciales del propietario de PostgreSQL desde el backend concede privilegios superiores a los necesarios.

**Solución implementada:**

Se estableció una separación entre:

| Usuario | Responsabilidad |
|---|---|
| Propietario | Administración del esquema y ejecución de migraciones. |
| Usuario de aplicación | Operaciones requeridas por WorkBoard. |

El usuario de aplicación dispone de permisos limitados según las operaciones necesarias.

Se restringen especialmente:

- Modificaciones estructurales del esquema.
- Creación de roles.
- Eliminación no autorizada de registros.
- Modificación y eliminación del historial.
- Operaciones administrativas innecesarias.

### 11.2. Protección del historial

La aplicación debe poder registrar y consultar los eventos correspondientes sin disponer de permisos innecesarios para modificar o eliminar el historial.

La configuración efectiva debe considerar tanto los permisos concedidos directamente al usuario como los privilegios heredados.

### 11.3. Resultado

Durante las migraciones se verificaron los permisos del usuario restringido en Testing A5.

La configuración propuesta para el entorno de demostración debe revisarse y comprobarse nuevamente antes de publicar la aplicación.

El procedimiento se encuentra en la [guía de despliegue](../../docs/DESPLIEGUE.md).

## 12. Correcciones del servicio de correo

### 12.1. CB-19: Integración de Gmail SMTP

**Problema identificado:**

Las funcionalidades de autenticación, recuperación e invitaciones requerían un mecanismo de envío de correos electrónicos.

**Solución implementada:**

Se incorporó Nodemailer como mecanismo de transporte SMTP.

La configuración del correo se administra mediante variables de entorno, evitando almacenar las credenciales directamente en el código fuente.

Entre las variables principales se encuentran:

```dotenv
MAIL_ENABLED=true
MAIL_PROVIDER=smtp
MAIL_USER=
MAIL_APP_PASSWORD=
MAIL_ALLOWED_RECIPIENTS=
MAIL_ALLOW_ALL=false
MAIL_APP_URL=http://localhost:4200
```

La contraseña de aplicación de Gmail corresponde exclusivamente al mecanismo de envío SMTP.

No debe confundirse con la contraseña utilizada por un usuario para iniciar sesión en WorkBoard.

**Resultado:**

- Conexión SMTP comprobada.
- Recepción de códigos de acceso comprobada.
- Recepción de invitaciones comprobada.

La aceptación completa de los enlaces y la recuperación de contraseña requieren pruebas adicionales.

### 12.2. Restricción de destinatarios

Durante el desarrollo se incorporó una configuración para limitar los destinatarios autorizados.

La variable:

```dotenv
MAIL_ALLOW_ALL=false
```

permite mantener restringido el envío según la lista configurada.

Los destinatarios autorizados se establecen mediante:

```dotenv
MAIL_ALLOWED_RECIPIENTS=
```

Este mecanismo permite controlar el envío durante las pruebas académicas y reducir el riesgo de utilizar direcciones no autorizadas.

### 12.3. CB-20: Adaptación del correo para Render

**Problema identificado:**

El plan gratuito de Render restringe las conexiones SMTP convencionales utilizadas por Gmail.

**Solución implementada:**

Se incorporó un transporte alternativo mediante la API HTTPS de Brevo.

El proveedor se selecciona mediante:

```dotenv
MAIL_PROVIDER=brevo
BREVO_API_KEY=
```

La implementación conserva la posibilidad de utilizar SMTP en el entorno local.

```mermaid
flowchart TD
    A[Generar mensaje] --> B{Correo habilitado?}
    B -->|No| C[No realizar envio]
    B -->|Si| D[Validar destinatario]
    D --> E{Proveedor}
    E -->|smtp| F[Gmail SMTP]
    E -->|brevo| G[API HTTPS de Brevo]
    E -->|Otro| H[Rechazar configuracion]
    F --> I[Procesar resultado]
    G --> I
```

**Resultado:**

| Comprobación | Resultado |
|---|---|
| Correo desactivado | OK |
| SMTP local | OK |
| Clave Brevo requerida | OK |
| Transporte de código mediante HTTPS simulado | OK |
| Validación de destinatarios | OK |
| Manejo de errores HTTP | OK |
| Rechazo de proveedor desconocido | OK |

Las siete comprobaciones aisladas fueron satisfactorias.

La recepción real de mensajes mediante Brevo permanece pendiente de configuración y validación.

## 13. Correcciones para el despliegue

### 13.1. CB-21: Configuración de CORS

**Problema identificado:**

El frontend y backend serán publicados mediante servicios independientes, por lo que se requiere controlar los orígenes web autorizados.

**Solución implementada:**

Se sustituyó la configuración general de CORS por una lista de orígenes configurable.

```typescript
const origenes = (
  process.env.CORS_ORIGINS ?? 'http://localhost:4200'
)
  .split(',')
  .map((origen) => origen.trim())
  .filter(Boolean);

app.enableCors({
  origin: origenes,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

En desarrollo se conserva el origen local predeterminado.

En despliegue debe configurarse la URL HTTPS real del frontend.

CORS constituye un control de acceso desde navegadores y no sustituye las validaciones de autenticación y autorización.

### 13.2. Configuración del puerto

El backend debe utilizar el puerto proporcionado por el servicio de alojamiento.

La configuración incorporada es:

```typescript
const puerto = Number(process.env.PORT ?? 3000);

await app.listen(puerto, '0.0.0.0');
```

El servidor conserva el puerto 3000 como valor predeterminado para desarrollo local.

**Archivo relacionado:**

src/main.ts

**Resultado:**

El backend compiló correctamente después de incorporar estas modificaciones.

El funcionamiento en Render todavía debe verificarse.

### 13.3. CB-22: Protección de variables de entorno

**Problema identificado:**

El servidor utiliza información privada para conectarse con PostgreSQL, firmar tokens y enviar correos.

**Solución implementada:**

- Separación entre código fuente y configuración privada.
- Exclusión del archivo .env mediante Git.
- Preparación de una plantilla .env.example.
- Configuración de secretos desde el servicio de alojamiento.
- Separación de las credenciales utilizadas en cada entorno.

Se verificó que el archivo backend/.env estuviera ignorado mediante:

```bash
git check-ignore backend/.env
```

También se comprobó que los archivos consultados no estuvieran rastreados:

```bash
git ls-files -- backend/.env frontend/.env .env
```

Finalmente, se revisó su historial:

```bash
git log --all --oneline -- backend/.env frontend/.env .env
```

No se obtuvieron registros para los archivos consultados en las últimas dos comprobaciones.

Estos resultados no sustituyen una revisión general de secretos en otros archivos, ramas o documentos del repositorio.

## 14. Correcciones y revisión de dependencias

### 14.1. CB-23: Auditoría de dependencias

Durante la preparación del despliegue se revisaron las dependencias de producción del backend.

Comando ejecutado desde la raíz:

```powershell
npm.cmd --prefix backend audit --omit=dev
```

Resultado obtenido:

```text
found 0 vulnerabilities
```

**Fecha de comprobación:** 10 de diciembre de 2026.

La auditoría no reportó vulnerabilidades conocidas en las dependencias de producción al momento de su ejecución.

Esto no implica que el código de la aplicación esté libre de vulnerabilidades.

No se realizaron actualizaciones forzadas que pudieran introducir incompatibilidades en las dependencias utilizadas.

## 15. Archivos principales modificados

### 15.1. Autenticación

```text
src/auth/
├── auth.controller.ts
├── auth.guard.ts
├── auth.service.ts
├── auth.types.ts
└── cuentas-a8.ts
```

### 15.2. Componentes comunes

```text
src/common/
├── permisos.service.ts
├── contrasena-a8.ts
├── correo-acceso.ts
├── correo-cuenta-a8.ts
├── correos-a6.ts
└── limpieza-archivados.ts
```

El transporte de correo común también forma parte de las modificaciones de integración.

### 15.3. Usuarios

```text
src/usuarios/
├── dto/
│   └── registrar-usuario.dto.ts
├── usuario.entity.ts
└── usuarios.service.ts
```

### 15.4. Tableros

```text
src/tableros/
├── tablero.entity.ts
├── tableros.controller.ts
└── tableros.service.ts
```

### 15.5. Listas

```text
src/listas/
├── dto/
│   └── listas.dto.ts
├── lista.entity.ts
├── listas.controller.ts
└── listas.service.ts
```

### 15.6. Tarjetas

```text
src/tarjetas/
├── dto/
│   └── tarjetas.dto.ts
├── tarjeta.entity.ts
├── tarjeta.mapper.ts
├── tarjetas.controller.ts
└── tarjetas.service.ts
```

### 15.7. Configuración y persistencia

```text
backend/
├── sql/
├── src/main.ts
├── .env.example
├── package.json
└── package-lock.json
```

La estructura presenta los principales archivos relacionados con las correcciones, sin constituir un listado exhaustivo del repositorio.

## 16. Comprobaciones realizadas

### 16.1. Compilación

Desde la raíz del repositorio:

```powershell
npm.cmd --prefix backend run build
```

Resultado:

```text
> backend@0.0.1 build
> nest build
```

**Estado:** Satisfactorio.

### 16.2. Cuentas e invitaciones

```powershell
node scripts/verificar-a8.cjs
```

Resultado:

```text
COMPROBACIONES AISLADAS A8: 17 OK
```

### 16.3. Acceso y archivados

```powershell
node scripts/verificar-a9.cjs
```

Resultado:

```text
COMPROBACIONES AISLADAS A9: 16 OK
```

### 16.4. Retención automática

```powershell
node scripts/verificar-retencion.cjs
```

Resultado:

```text
COMPROBACIONES AISLADAS RETENCION: 6 OK
```

### 16.5. Transporte de correo

```powershell
node scripts/verificar-correo-render.cjs
```

Resultado:

```text
COMPROBACIONES AISLADAS CORREO: 7 OK
```

### 16.6. Resumen

| Categoría | Ejecutadas | Satisfactorias |
|---|---:|---:|
| Cuentas e invitaciones | 17 | 17 |
| Acceso y archivados | 16 | 16 |
| Retención automática | 6 | 6 |
| Transporte de correo | 7 | 7 |
| Total | 46 | 46 |

Estos scripts corresponden al conjunto de comprobaciones aisladas del proyecto.

Algunos incluyen verificaciones de contratos o comportamientos relacionados con diferentes componentes, por lo que el total no debe interpretarse como una medición exclusiva de cobertura del backend.

Los resultados detallados se encuentran en el [informe general de pruebas](../../docs/PRUEBAS.md).

## 17. Estado de las correcciones

| ID | Estado |
|---|---|
| CB-01 | Implementada; validación integral pendiente. |
| CB-02 | Comprobación aislada satisfactoria. |
| CB-03 | Comprobación aislada satisfactoria. |
| CB-04 | Comprobación aislada satisfactoria. |
| CB-05 | Implementada; validación integral pendiente. |
| CB-06 | Comprobación aislada satisfactoria. |
| CB-07 | Comprobación aislada satisfactoria. |
| CB-08 | Escenarios de permisos comprobados de manera aislada. |
| CB-09 | Comprobación aislada satisfactoria. |
| CB-10 | Restauración con WIP lleno comprobada. |
| CB-11 | Implementada; prueba funcional pendiente. |
| CB-12 | Implementada; prueba funcional pendiente. |
| CB-13 | Implementada; esquema verificado. |
| CB-14 | Comprobación aislada satisfactoria. |
| CB-15 | Comprobación aislada satisfactoria. |
| CB-16 | Seis comprobaciones aisladas satisfactorias. |
| CB-17 | Siete migraciones verificadas en Testing A5. |
| CB-18 | Permisos verificados en Testing A5. |
| CB-19 | Conexión y recepción de correos comprobadas localmente. |
| CB-20 | Siete comprobaciones aisladas satisfactorias. |
| CB-21 | Implementada y compilada correctamente. |
| CB-22 | Archivos de configuración consultados verificados. |
| CB-23 | Cero vulnerabilidades de producción reportadas. |

## 18. Actividades pendientes

### 18.1. Seguridad

- [ ] Verificar la expiración por inactividad.
- [ ] Comprobar la revocación efectiva de sesiones.
- [ ] Ejecutar solicitudes directas a la API con roles restringidos.
- [ ] Verificar la protección del último administrador.
- [ ] Comprobar la protección de los datos de otros tableros.
- [ ] Revisar controles de frecuencia de solicitudes.
- [ ] Revisar posibles secretos antes de integrar el código.

### 18.2. Persistencia

- [ ] Preparar una base de demostración independiente.
- [ ] Importar el esquema actualizado.
- [ ] Configurar el usuario restringido de aplicación.
- [ ] Verificar restricciones y relaciones.
- [ ] Comprobar la protección del historial.
- [ ] Probar la retención sobre registros descartables.
- [ ] Cargar datos ficticios.

### 18.3. Integración y despliegue

- [ ] Verificar el arranque del backend mediante start:prod.
- [ ] Publicar el servicio desde main.
- [ ] Configurar PostgreSQL en Render.
- [ ] Configurar los orígenes autorizados.
- [ ] Configurar el proveedor Brevo.
- [ ] Comprobar la recepción real de códigos.
- [ ] Comprobar los enlaces de recuperación.
- [ ] Comprobar las invitaciones desde otro dispositivo.
- [ ] Ejecutar pruebas de rendimiento.
- [ ] Revisar los registros del servidor.

## 19. Recomendaciones de mantenimiento

Para futuras modificaciones del backend se recomienda:

1. Trabajar sobre una rama independiente.
2. Revisar los requisitos relacionados con el cambio.
3. Identificar los controladores, DTO y servicios afectados.
4. Mantener la validación de permisos desde el servidor.
5. Verificar la compatibilidad con el frontend.
6. Preparar migraciones cuando existan cambios estructurales.
7. Ejecutar las compilaciones correspondientes.
8. Ejecutar pruebas aisladas y de regresión.
9. Documentar las correcciones.
10. Integrar los cambios mediante Pull Requests.

No se recomienda modificar directamente la base de datos de demostración o producción sin un procedimiento previamente revisado.

## 20. Limitaciones

- Las comprobaciones aisladas no garantizan el funcionamiento integral del sistema.
- Las migraciones fueron verificadas específicamente en Testing A5.
- El envío real mediante Brevo todavía requiere configuración.
- Los procesos periódicos dependen de la disponibilidad del backend.
- El alojamiento gratuito puede afectar los tiempos de respuesta.
- La autorización debe verificarse mediante pruebas directas a la API.
- La auditoría de dependencias no sustituye una evaluación integral de seguridad.

## 21. Conclusiones

Las correcciones realizadas en el backend permitieron fortalecer los mecanismos de autenticación, autorización, validación y administración de datos de WorkBoard.

La incorporación de migraciones controladas y usuarios de base de datos con permisos restringidos contribuyó a mejorar la administración del entorno de persistencia.

Asimismo, las modificaciones relacionadas con el archivo, restauración y retención permitieron conservar la trazabilidad de los elementos gestionados por la aplicación.

La adaptación del transporte de correo y la configuración del servidor permiten iniciar el proceso de despliegue en una infraestructura web independiente.

Las compilaciones y comprobaciones aisladas presentaron resultados satisfactorios. Sin embargo, la aprobación definitiva requiere completar las pruebas de integración, seguridad y aceptación sobre la aplicación desplegada.

## 22. Documentación relacionada

- [README principal](../../README.md)
- [Informe técnico del backend](Informe.md)
- [Informe general del proyecto](../../docs/Informe.md)
- [Correcciones generales](../../docs/correccion.md)
- [Guía de despliegue](../../docs/DESPLIEGUE.md)
- [Informe de pruebas](../../docs/PRUEBAS.md)
- [Informe técnico del frontend](../../frontend/docs/Informe.md)

## 23. Referencias

- [NestJS — Validation](https://docs.nestjs.com/techniques/validation)
- [NestJS — Authentication](https://docs.nestjs.com/security/authentication)
- [NestJS — Authorization](https://docs.nestjs.com/security/authorization)
- [TypeORM](https://typeorm.io/)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [PostgreSQL — Error Codes](https://www.postgresql.org/docs/current/errcodes-appendix.html)
- [Nodemailer](https://nodemailer.com/)
- [Brevo API](https://developers.brevo.com/)
- [Render](https://render.com/docs)
- [OWASP](https://owasp.org/)
- Documento de requisitos del proyecto WorkBoard.
- Registros de migraciones y comprobaciones del proyecto.
