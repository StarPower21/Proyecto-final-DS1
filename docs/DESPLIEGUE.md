
# Guía de despliegue — WorkBoard

## Información general

| Campo | Información |
|---|---|
| Proyecto | WorkBoard |
| Asignatura | Desarrollo de Software I |
| Universidad | Universidad del Valle |
| Periodo académico | 2026-II |
| Repositorio | StarPower21/Proyecto-final-DS1 |
| Rama de despliegue | main |
| Plataforma de alojamiento | Render |
| Base de datos | Neon PostgreSQL |
| Proveedor de correo | Brevo |

## 1. Introducción

El presente documento describe el procedimiento necesario para desplegar WorkBoard en un entorno web público.

El despliegue contempla la publicación independiente del frontend y backend, la configuración de PostgreSQL en la nube y la integración de un servicio de correo electrónico.

El procedimiento permite que cualquier integrante autorizado del equipo pueda realizar el despliegue sin depender del entorno local utilizado durante el desarrollo.

## 2. Objetivos del despliegue

- Publicar WorkBoard mediante una URL accesible desde Internet.
- Garantizar la comunicación entre el frontend y el backend.
- Establecer una conexión protegida con PostgreSQL.
- Configurar el envío de correos electrónicos.
- Proteger las credenciales y variables de entorno.
- Utilizar exclusivamente datos ficticios para la demostración.
- Facilitar el mantenimiento y actualización de la aplicación.
- Permitir la evaluación del sistema desde diferentes dispositivos.

## 3. Arquitectura de despliegue

```mermaid
flowchart TD
    U[Usuario - Navegador web]
    G[GitHub - Rama main]
    F[Render Static Site - Angular]
    B[Render Web Service - NestJS]
    D[(Neon - PostgreSQL)]
    C[Brevo - Correo transaccional]

    G -->|Compilacion y despliegue| F
    G -->|Compilacion y despliegue| B
    U -->|HTTPS| F
    F -->|API REST HTTPS| B
    B -->|Conexion PostgreSQL protegida| D
    B -->|API HTTPS| C
    C -->|Correos electronicos| U
```

### 3.1. Distribución de los servicios

| Componente | Servicio | Responsabilidad |
|---|---|---|
| Frontend | Render Static Site | Publicar la interfaz Angular. |
| Backend | Render Web Service | Ejecutar la API REST de NestJS. |
| Base de datos | Neon | Almacenar la información del sistema. |
| Correo | Brevo | Enviar códigos, invitaciones y notificaciones. |
| Repositorio | GitHub | Administrar el código fuente y sus versiones. |

La separación de los servicios facilita su configuración, mantenimiento y actualización independiente.

## 4. Requisitos previos

Antes de iniciar el despliegue, el responsable debe contar con:

- Acceso autorizado al repositorio de GitHub.
- Código actualizado e integrado en la rama main.
- Una cuenta de Render.
- Acceso autorizado a Neon.
- Una cuenta de Brevo.
- Un remitente de correo autorizado.
- Node.js y npm.
- Git.
- Un navegador web actualizado.
- Herramientas de PostgreSQL, como psql y pg_dump.

Durante las pruebas locales se utilizó Node.js 26.14.0 y npm 11.21.3.

Se recomienda conservar una versión de Node compatible con las dependencias del proyecto. Cualquier cambio de versión debe acompañarse de una nueva compilación y ejecución de pruebas.

## 5. Preparación del repositorio

### 5.1. Obtener el código fuente

Clonar el repositorio:

```bash
git clone https://github.com/StarPower21/Proyecto-final-DS1.git
```

Ingresar al directorio:

```bash
cd Proyecto-final-DS1
```

Seleccionar la rama principal:

```bash
git switch main
```

Actualizar el código:

```bash
git pull origin main
```

Comprobar la rama actual:

```bash
git branch --show-current
```

El resultado debe ser:

```text
main
```

Registrar el commit que se desplegará:

```bash
git rev-parse HEAD
```

### 5.2. Instalación de dependencias

Desde la raíz del repositorio:

```bash
npm --prefix backend ci --include=dev
npm --prefix frontend ci --include=dev
```

En PowerShell puede ser necesario utilizar npm.cmd en lugar de npm.

### 5.3. Compilación previa

```bash
npm --prefix backend run build
npm --prefix frontend run build
```

Ambas compilaciones deben finalizar correctamente.

### 5.4. Comprobaciones aisladas

```bash
node scripts/verificar-a8.cjs
node scripts/verificar-a9.cjs
node scripts/verificar-retencion.cjs
node scripts/verificar-correo-render.cjs
```

El resultado de referencia durante la integración fue de 46 comprobaciones aisladas satisfactorias.

### 5.5. Auditoría de dependencias

```bash
npm --prefix backend audit --omit=dev
npm --prefix frontend audit --omit=dev
```

No se recomienda ejecutar actualizaciones forzadas de dependencias sin comprobar previamente su compatibilidad.

## 6. Configuración de la base de datos en Neon

### 6.1. Preparación del entorno

Ingresar a:

https://console.neon.tech/

Crear un entorno de demostración independiente de las bases utilizadas durante el desarrollo.

Configuración propuesta:

| Campo | Valor |
|---|---|
| Proyecto | WorkBoard |
| Entorno | demo |
| Base de datos | workboard_bd |
| Puerto | 5432 |
| Usuario de aplicación | workboard_demo |
| Región | US East, preferiblemente Ohio |
| Conexión SSL | Habilitada |

Los nombres son orientativos y pueden ajustarse según la organización de Neon utilizada por el equipo.

No se debe utilizar directamente una base que contenga información personal o datos de pruebas anteriores.

### 6.2. Preparación del esquema

Las migraciones SQL del proyecto son incrementales. Por tanto, no deben ejecutarse sobre una base completamente vacía sin preparar previamente el esquema inicial.

Existen dos alternativas:

1. Exportar únicamente el esquema actualizado de Testing A5, que ya contiene las siete migraciones.
2. Obtener el esquema base original y aplicar las migraciones SQL en orden.

Se recomienda la primera alternativa cuando el administrador dispone de acceso autorizado al entorno actualizado.

### 6.3. Exportación del esquema

Desde PowerShell, utilizando las herramientas de PostgreSQL:

```powershell
$env:PGSSLMODE = 'require'
```

```powershell
pg_dump -h HOST_ORIGEN -p 5432 -U USUARIO_PROPIETARIO -W -d workboard_bd --schema-only --no-owner --no-privileges --file="$env:TEMP\workboard-esquema.sql"
```

Reemplazar HOST_ORIGEN y USUARIO_PROPIETARIO por los valores correspondientes.

El parámetro --schema-only permite exportar la estructura de la base de datos sin copiar los registros almacenados.

Antes de importar el archivo, revisar que contenga únicamente la estructura requerida, funciones, índices, restricciones y demás objetos del esquema.

No subir el archivo exportado al repositorio si contiene información sensible.

### 6.4. Importación del esquema

Utilizar una base de demostración vacía:

```powershell
psql -h HOST_DEMO -p 5432 -U PROPIETARIO_DEMO -W -d workboard_bd -X -v ON_ERROR_STOP=1 --single-transaction -f "$env:TEMP\workboard-esquema.sql"
```

Verificar que la importación finalice correctamente.

Si existen conflictos relacionados con esquemas, extensiones o restricciones, deben revisarse antes de continuar.

No eliminar esquemas de bases compartidas para solucionar conflictos de importación.

### 6.5. Migraciones disponibles

Las migraciones se encuentran en:

```text
backend/sql/
```

| Migración | Descripción |
|---|---|
| 001 | Personalización de listas. |
| 002 | Planificación y papelera. |
| 003 | Cumplimiento y lista final. |
| 004 | Cuentas y notificaciones. |
| 005 | Perfil, recuperación e invitaciones. |
| 006 | Acceso reciente y archivados. |
| 007 | Retención automática. |

Si se utiliza un esquema exportado después de aplicar la migración 007, no es necesario ejecutar nuevamente las siete migraciones.

Si se utiliza el esquema base original, deben aplicarse en orden y verificarse individualmente.

Los scripts de migración utilizados durante el desarrollo fueron preparados específicamente para Testing A5. No deben ejecutarse directamente contra otros entornos sin revisar su configuración y sus condiciones de seguridad.

### 6.6. Configuración de permisos

Se recomienda utilizar dos tipos de usuarios de PostgreSQL:

| Usuario | Responsabilidad |
|---|---|
| Propietario | Administración del esquema y ejecución de migraciones. |
| Usuario de aplicación | Operaciones necesarias para el funcionamiento del backend. |

El usuario de aplicación no debe disponer de permisos de superusuario, creación de bases de datos, creación de roles ni modificación general del esquema.

Crear previamente un rol LOGIN denominado workboard_demo con una contraseña segura.

El siguiente SQL constituye una propuesta de permisos basada en la configuración utilizada durante la integración.

Debe ejecutarse exclusivamente sobre la base de demostración y después de comprobar que existen todas las tablas y funciones correspondientes.

```sql
BEGIN;

GRANT CONNECT ON DATABASE workboard_bd
TO workboard_demo;

GRANT USAGE ON SCHEMA public
TO workboard_demo;

GRANT USAGE, SELECT
ON ALL SEQUENCES IN SCHEMA public
TO workboard_demo;

GRANT SELECT, INSERT, UPDATE
ON
    public.usuarios,
    public.tableros,
    public.miembros_tablero,
    public.listas,
    public.tarjetas,
    public.checklist_items,
    public.comentarios,
    public.etiquetas,
    public.tarjeta_etiquetas,
    public.tarjeta_responsables,
    public.wb_correos,
    public.wb_cumplimiento_estado,
    public.wb_recuperaciones,
    public.wb_invitaciones_pendientes
TO workboard_demo;

GRANT SELECT, INSERT, UPDATE, DELETE
ON
    public.wb_codigos_acceso,
    public.wb_sesiones,
    public.wb_limite_recuperacion
TO workboard_demo;

GRANT DELETE
ON
    public.checklist_items,
    public.miembros_tablero,
    public.tarjeta_etiquetas,
    public.tarjeta_responsables
TO workboard_demo;

GRANT SELECT, INSERT
ON
    public.historial_eventos,
    public.wb_auditoria_retencion
TO workboard_demo;

REVOKE UPDATE, DELETE, TRUNCATE
ON
    public.historial_eventos,
    public.wb_auditoria_retencion
FROM workboard_demo;

REVOKE EXECUTE
ON FUNCTION public.wb_purgar_archivados()
FROM PUBLIC;

GRANT EXECUTE
ON FUNCTION public.wb_purgar_archivados()
TO workboard_demo;

COMMIT;
```

Esta propuesta debe verificarse en el entorno de demostración, incluyendo los permisos efectivos heredados por el rol y los permisos concedidos a PUBLIC.

El backend no debe utilizar las credenciales del propietario de la base de datos.

### 6.7. Datos de demostración

Los datos deben corresponder a escenarios ficticios.

Se recomienda preparar:

- Usuarios de demostración.
- Tableros de proyectos ficticios.
- Listas Kanban.
- Tarjetas con diferentes estados.
- Responsables y etiquetas.
- Fechas de inicio y vencimiento.
- Comentarios y listas de verificación.
- Elementos archivados.
- Usuarios con los diferentes roles disponibles.

Las cuentas que requieran recibir correos deben utilizar buzones de prueba controlados y autorizados por el equipo.

No utilizar información personal de terceros sin autorización.

## 7. Configuración del servicio de correo

### 7.1. Proveedor seleccionado

Durante el desarrollo local se utilizó Gmail SMTP mediante Nodemailer.

Sin embargo, Render restringe las conexiones SMTP convencionales en sus instancias gratuitas.

Por esta razón, WorkBoard incorpora un transporte alternativo que utiliza la API HTTPS de Brevo.

| Entorno | Proveedor |
|---|---|
| Desarrollo local | Gmail SMTP |
| Despliegue en Render | Brevo API |

### 7.2. Creación de la cuenta

Ingresar a:

https://www.brevo.com/

Crear una cuenta destinada al proyecto.

Se recomienda utilizar una cuenta administrada por el equipo y no depender de las credenciales personales de un único integrante.

### 7.3. Configuración del remitente

Desde el panel de Brevo:

1. Acceder a la configuración de remitentes y dominios.
2. Registrar la dirección de correo correspondiente.
3. Completar la verificación del remitente.
4. Realizar la autenticación del dominio si el proveedor lo requiere.
5. Comprobar que el servicio de correo transaccional esté habilitado.

Cuando se utilicen dominios gratuitos, Brevo puede aplicar restricciones o modificar la dirección visible del remitente.

### 7.4. Generación de la clave API

Desde la configuración de Brevo:

1. Acceder a la sección de claves API.
2. Crear una nueva clave para WorkBoard.
3. Asignar un nombre que permita identificarla.
4. Guardar la clave de forma privada.
5. Configurarla posteriormente en las variables de entorno del backend.

La clave API no debe aparecer en:

- El repositorio de GitHub.
- El código fuente.
- La configuración del frontend.
- Capturas de pantalla.
- Documentos públicos.
- Mensajes compartidos sin protección.

### 7.5. Funcionalidades relacionadas con el correo

El transporte de correo se utiliza para:

- Verificación de cuentas.
- Códigos de acceso.
- Recuperación de contraseña.
- Invitaciones a tableros.
- Recordatorios.
- Notificaciones de cumplimiento.

El transporte SMTP puede mantenerse disponible para desarrollo local.

Antes de habilitar el acceso público para los evaluadores, debe comprobarse que el correo funciona correctamente mediante Brevo.

## 8. Despliegue del backend en Render

### 8.1. Creación del servicio

Ingresar a:

https://dashboard.render.com/

Seleccionar:

```text
New → Web Service
```

Conectar el repositorio:

```text
StarPower21/Proyecto-final-DS1
```

Si el repositorio pertenece a otro integrante, su propietario deberá autorizar el acceso cuando corresponda.

No modificar la visibilidad del repositorio sin autorización del equipo.

### 8.2. Configuración del servicio

| Campo | Valor |
|---|---|
| Name | workboard |
| Language | Node |
| Branch | main |
| Region | Ohio (US East), si está disponible |
| Root Directory | backend |
| Instance Type | Free, para demostración académica |

El nombre puede modificarse si ya se encuentra ocupado.

### 8.3. Build Command

```bash
npm ci --include=dev && npm run build
```

Este comando instala las dependencias utilizando el archivo package-lock.json y compila el backend.

### 8.4. Start Command

```bash
npm run start:prod
```

El comando utiliza el script de ejecución definido en backend/package.json.

Si se presenta un error relacionado con la ubicación del archivo compilado, revisar la salida real de NestJS y la configuración del script antes de modificarlo.

### 8.5. Variables de entorno

En Render acceder a la sección:

```text
Environment Variables
```

Configurar las siguientes variables utilizando los valores reales del entorno de demostración.

| Variable | Valor de referencia |
|---|---|
| DB_HOST | Host de Neon DEMO |
| DB_PORT | 5432 |
| DB_USER | workboard_demo |
| DB_PASSWORD | Contraseña privada del usuario |
| DB_NAME | workboard_bd |
| DB_SYNC | false |
| DB_SSL | true |
| JWT_SECRET | Clave privada y aleatoria |
| CORS_ORIGINS | Origen HTTPS real del frontend |
| MAIL_ENABLED | true |
| MAIL_PROVIDER | brevo |
| MAIL_USER | Remitente autorizado |
| BREVO_API_KEY | Clave API privada de Brevo |
| MAIL_ALLOWED_RECIPIENTS | Correos autorizados separados por comas |
| MAIL_ALLOW_ALL | false |
| MAIL_APP_URL | URL HTTPS real del frontend |
| AUTH_REQUIRE_EMAIL_CODE | true |
| ARCHIVE_AUTO_PURGE | false inicialmente |

La plantilla consolidada de variables se encuentra en:

[backend/.env.example](../backend/.env.example)

Los valores de referencia deben sustituirse por los correspondientes a cada servicio.

### 8.6. Generación de la clave JWT

Desde una terminal privada:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Copiar el resultado directamente en la variable JWT_SECRET de Render.

No utilizar la misma clave JWT en todos los entornos.

### 8.7. Configuración del puerto

Render proporciona automáticamente la variable PORT.

El backend utiliza esta variable y escucha en la interfaz de red 0.0.0.0.

No es necesario establecer manualmente PORT=3000 en Render.

El puerto 3000 corresponde al valor predeterminado utilizado durante el desarrollo local.

### 8.8. Configuración de Node.js

Se recomienda fijar una versión de Node compatible mediante la variable:

```dotenv
NODE_VERSION=26.14.0
```

Utilizar esta versión si se encuentra disponible y es compatible con los manifiestos del proyecto.

En caso contrario, seleccionar otra versión compatible y ejecutar nuevamente las compilaciones y comprobaciones.

### 8.9. Despliegue inicial

Antes de iniciar el despliegue:

- Configurar y verificar el acceso a la base de demostración.
- Configurar el proveedor de correo y los destinatarios autorizados.
- Mantener habilitada la verificación de acceso.
- Mantener desactivada inicialmente la purga automática.
- Mantener CORS restringido.

Si todavía no se conoce la URL definitiva del frontend, utilizar provisionalmente un origen restringido y actualizarlo cuando se cree el Static Site.

No crear cuentas ni distribuir la URL como versión estable hasta finalizar la configuración de ambos servicios.

Seleccionar:

```text
Deploy Web Service
```

Revisar los registros de compilación y arranque.

Una vez publicado, Render proporcionará una dirección HTTPS para la API.

Ejemplo ilustrativo:

```text
https://workboard-api.onrender.com
```

Esta dirección es únicamente un ejemplo. Debe utilizarse la URL realmente asignada por Render.

### 8.10. Verificación inicial del backend

Comprobar:

- Compilación satisfactoria.
- Inicio correcto de NestJS.
- Conexión satisfactoria con PostgreSQL.
- Ausencia de errores de autenticación de la base de datos.
- Disponibilidad del servicio.
- Ausencia de credenciales en los registros.
- Respuesta de los endpoints correspondientes.

La ruta raíz de la API puede devolver un código 404 o 401 según la configuración de las rutas. Esto no implica necesariamente que el servicio se encuentre detenido.

## 9. Despliegue del frontend en Render

### 9.1. Creación del servicio

Desde el panel de Render seleccionar:

```text
New → Static Site
```

Conectar el mismo repositorio de GitHub.

### 9.2. Configuración

| Campo | Valor |
|---|---|
| Name | workboard-web |
| Branch | main |
| Root Directory | frontend |
| Publish Directory | dist/frontend/browser |

### 9.3. Build Command

```bash
npm ci --include=dev && node configurar-api.cjs && npm run build
```

El script configurar-api.cjs genera la configuración de la dirección del backend antes de compilar Angular.

### 9.4. Variable de entorno

Agregar:

```dotenv
WORKBOARD_API_URL=https://URL_REAL_BACKEND.onrender.com
```

Reemplazar la dirección por la URL del backend desplegado.

La dirección debe:

- Utilizar HTTPS.
- Corresponder al origen de la API.
- No contener credenciales.
- No contener parámetros.
- No contener rutas adicionales.

Esta variable es pública por naturaleza, ya que la aplicación Angular debe conocer la dirección de la API.

No agregar contraseñas, claves JWT ni claves de Brevo a las variables del frontend.

### 9.5. Configuración de rutas

Angular utiliza navegación del lado del cliente.

Para permitir la apertura directa y recarga de las rutas, configurar una regla de reescritura desde:

```text
Redirects / Rewrites
```

| Campo | Valor |
|---|---|
| Source | /* |
| Destination | /index.html |
| Action | Rewrite |

La acción debe ser Rewrite y no Redirect.

Esta configuración permite mantener el funcionamiento de las rutas de autenticación, registro, recuperación, invitaciones y tableros.

### 9.6. Publicación

Seleccionar:

```text
Deploy Static Site
```

Verificar que la compilación finalice correctamente y que el directorio publicado contenga index.html.

Si la estructura de salida de Angular cambia, revisar la ubicación real del archivo antes de modificar Publish Directory.

Render proporcionará una URL pública para acceder al frontend.

Ejemplo ilustrativo:

```text
https://workboard-web.onrender.com
```

Debe utilizarse la dirección realmente asignada por el servicio.

## 10. Integración de los servicios publicados

Una vez disponibles las direcciones públicas del frontend y backend, actualizar las siguientes variables en el servicio de NestJS.

### 10.1. Configuración de CORS

```dotenv
CORS_ORIGINS=https://URL_REAL_FRONTEND.onrender.com
```

Esta variable permite autorizar el origen desde el cual Angular realiza solicitudes al backend.

Se recomienda utilizar exclusivamente los orígenes necesarios.

CORS no sustituye las comprobaciones de autenticación y permisos del servidor.

### 10.2. Configuración de enlaces de correo

```dotenv
MAIL_APP_URL=https://URL_REAL_FRONTEND.onrender.com
```

Esta dirección se utiliza para generar enlaces relacionados con invitaciones y recuperación de contraseña.

No debe conservarse localhost como dirección de la aplicación desplegada.

### 10.3. Aplicación de los cambios

Guardar las variables de entorno y realizar el reinicio o despliegue correspondiente.

Comprobar que:

1. El frontend puede comunicarse con el backend.
2. El backend puede acceder a PostgreSQL.
3. Los enlaces enviados por correo utilizan la dirección pública.
4. Las rutas protegidas requieren autenticación.
5. Las operaciones respetan los permisos establecidos.

## 11. Configuración de seguridad

### 11.1. Protección de credenciales

El archivo .env contiene información privada y no debe incluirse en el repositorio.

El archivo .env.example contiene únicamente nombres de variables, valores orientativos y explicaciones.

Las credenciales reales del despliegue se administran desde Render.

### 11.2. Configuración de PostgreSQL

Mantener:

```dotenv
DB_SYNC=false
DB_SSL=true
```

La modificación automática del esquema debe permanecer deshabilitada en la base de demostración.

Los cambios estructurales se realizan mediante migraciones controladas.

### 11.3. Verificación de cuentas

Mantener:

```dotenv
AUTH_REQUIRE_EMAIL_CODE=true
MAIL_ENABLED=true
```

Estas variables requieren que el proveedor de correo esté correctamente configurado.

No deshabilitar los mecanismos de seguridad para solucionar problemas de envío en una aplicación que ya se encuentra disponible para los evaluadores.

### 11.4. Destinatarios autorizados

Mantener:

```dotenv
MAIL_ALLOW_ALL=false
```

Configurar:

```dotenv
MAIL_ALLOWED_RECIPIENTS=CORREO_PRUEBA_1,CORREO_PRUEBA_2
```

Los valores son marcadores y deben sustituirse por buzones válidos, controlados y autorizados.

Agregar también los buzones que se utilizarán durante la evaluación, cuando corresponda.

No habilitar el envío general a destinatarios arbitrarios sin implementar y verificar controles adecuados contra abuso del servicio.

### 11.5. Protección de sesiones y permisos

Comprobar que el backend mantenga:

- Validación de tokens.
- Revocación de sesiones.
- Control de inactividad.
- Validación de pertenencia a los tableros.
- Restricciones según el rol.
- Protección del historial.
- Validación de los datos recibidos.

### 11.6. Retención automática

Durante la configuración inicial mantener:

```dotenv
ARCHIVE_AUTO_PURGE=false
```

Después de verificar la política de retención sobre una base descartable, podrá habilitarse:

```dotenv
ARCHIVE_AUTO_PURGE=true
```

La política corresponde a la purga lógica de listas y tarjetas archivadas después del periodo de retención definido.

No eliminar registros de producción manualmente para comprobar esta funcionalidad.

## 12. Verificación del correo electrónico

Una vez desplegados los servicios:

1. Registrar una cuenta de prueba autorizada.
2. Comprobar la recepción del código de verificación.
3. Verificar el inicio de sesión.
4. Solicitar la recuperación de contraseña.
5. Comprobar el enlace recibido.
6. Enviar una invitación a un tablero.
7. Abrir la invitación desde otro navegador o dispositivo.
8. Verificar que la invitación solo pueda aceptarse con la cuenta correspondiente.
9. Revisar los registros del proveedor de correo.

Una respuesta satisfactoria de la API de Brevo no garantiza por sí sola que el mensaje haya llegado a la bandeja de entrada.

Debe comprobarse la recepción real del mensaje.

## 13. Pruebas posteriores al despliegue

### 13.1. Pruebas de autenticación

- [ ] Registro de usuario.
- [ ] Verificación de correo.
- [ ] Inicio de sesión.
- [ ] Rechazo de credenciales incorrectas.
- [ ] Cierre de sesión.
- [ ] Recuperación de contraseña.
- [ ] Control de inactividad.

### 13.2. Pruebas funcionales

- [ ] Creación de tableros.
- [ ] Creación y edición de listas.
- [ ] Creación y edición de tarjetas.
- [ ] Movimiento de tarjetas.
- [ ] Validación del límite WIP.
- [ ] Asignación de responsables.
- [ ] Administración de etiquetas.
- [ ] Comentarios y listas de verificación.
- [ ] Planificación de actividades.
- [ ] Archivo y restauración.
- [ ] Consulta del historial.

### 13.3. Pruebas de seguridad

- [ ] Administrador puede realizar operaciones autorizadas.
- [ ] Miembro puede realizar operaciones correspondientes a su rol.
- [ ] Observador no puede modificar información.
- [ ] Usuario externo no puede acceder a tableros privados.
- [ ] Solicitudes sin autenticación son rechazadas.
- [ ] Credenciales no aparecen en las respuestas del servidor.
- [ ] El usuario de base de datos tiene permisos restringidos.

### 13.4. Pruebas de disponibilidad

- [ ] Acceso desde otro computador.
- [ ] Acceso desde otro navegador.
- [ ] Conexión HTTPS.
- [ ] Recarga de rutas internas.
- [ ] Apertura de enlaces de invitación.
- [ ] Persistencia de información después de reiniciar el backend.

Los procedimientos detallados se encuentran en [PRUEBAS.md](PRUEBAS.md).

## 14. Actualización de la aplicación

Las nuevas versiones deben integrarse mediante Pull Requests hacia main.

El procedimiento recomendado es:

1. Crear o actualizar una rama de trabajo.
2. Implementar los cambios correspondientes.
3. Ejecutar las compilaciones y pruebas.
4. Crear un commit.
5. Subir la rama a GitHub.
6. Crear un Pull Request.
7. Revisar los cambios.
8. Integrarlos en main.
9. Realizar el despliegue correspondiente.
10. Verificar el funcionamiento de la nueva versión.

Si Render se encuentra conectado mediante una integración que permite despliegues automáticos, podrá publicar los cambios realizados sobre la rama configurada.

Si se utiliza la opción de repositorio público sin integración de GitHub, será necesario realizar los despliegues manualmente cuando corresponda.

No desplegar automáticamente cambios de base de datos sin verificar previamente su compatibilidad.

## 15. Solución de problemas frecuentes

| Problema | Posible causa | Solución recomendada |
|---|---|---|
| Error durante npm ci | Archivos de dependencias inconsistentes | Revisar package.json y package-lock.json. |
| Backend no inicia | Error de configuración o comando de inicio | Revisar los logs y la salida compilada de NestJS. |
| Error de conexión PostgreSQL | Host, usuario, contraseña o SSL incorrectos | Revisar las variables de Neon. |
| Relación o columna inexistente | Esquema incompleto | Revisar las migraciones aplicadas. |
| Permission denied | Privilegios insuficientes | Revisar los permisos del usuario de aplicación. |
| Error CORS | Origen no autorizado | Verificar CORS_ORIGINS. |
| Frontend intenta acceder a localhost | Configuración incorrecta de API | Revisar WORKBOARD_API_URL y recompilar. |
| Error 404 al recargar una ruta | Falta la regla de reescritura | Configurar Rewrite hacia index.html. |
| Correo no recibido | Remitente, clave API o destinatario incorrectos | Revisar configuración y registros de Brevo. |
| Enlace dirige a localhost | MAIL_APP_URL incorrecta | Actualizar la dirección pública del frontend. |
| Primera solicitud lenta | Backend suspendido por inactividad | Comprobar el arranque de la instancia. |
| Recordatorio no recibido a tiempo | Backend suspendido | Revisar la disponibilidad del servidor. |

No solucionar errores de permisos utilizando permanentemente el usuario propietario de PostgreSQL.

Tampoco desactivar las validaciones de seguridad como solución general a los problemas de despliegue.

## 16. Limitaciones del alojamiento gratuito

El despliegue gratuito está orientado a demostraciones académicas y entornos de pruebas.

Render Free presenta las siguientes consideraciones:

- Suspensión del backend después de 15 minutos sin tráfico entrante.
- Mayor tiempo de respuesta cuando el servidor debe iniciar nuevamente.
- Recursos de procesamiento y memoria limitados.
- Restricciones de almacenamiento persistente.
- Restricciones de conexiones SMTP.
- Límites de consumo establecidos por la plataforma.

Las operaciones programadas dependen de la disponibilidad del servidor.

Por tanto, los recordatorios, reintentos de correo y procesos de retención no tienen garantizada una ejecución continua mientras el backend se encuentre suspendido.

Neon y Brevo también cuentan con límites y condiciones según el plan seleccionado.

Si se requiere disponibilidad permanente para un entorno de producción, deberá evaluarse una infraestructura adecuada y los costos correspondientes.

## 17. Registro del despliegue

Completar esta sección una vez realizada la publicación.

| Campo | Información |
|---|---|
| Responsable del despliegue | Pendiente |
| Fecha del despliegue | Pendiente |
| Rama | main |
| Commit desplegado | Pendiente |
| URL pública del frontend | Pendiente |
| URL pública del backend | Pendiente |
| Base de demostración | Pendiente de preparación |
| Proveedor de correo | Brevo |
| Estado del correo | Pendiente de validación |
| Estado de las pruebas | Pendiente |
| Estado de la publicación | Pendiente |

No registrar contraseñas, tokens, claves API ni cadenas de conexión que contengan credenciales.

## 18. Distribución de responsabilidades

| Actividad | Responsable |
|---|---|
| Integración del código | Equipo de desarrollo |
| Administración del repositorio | Integrante autorizado |
| Despliegue en Render | Responsable de despliegue |
| Configuración de Neon | Responsable de base de datos |
| Configuración de Brevo | Responsable de despliegue |
| Preparación de datos ficticios | Responsable de datos |
| Pruebas funcionales y seguridad | Responsable de QA |
| Validación final | Equipo de desarrollo |

La asignación definitiva debe acordarse entre los integrantes del equipo.

## 19. Lista de verificación de entrega

- [ ] Código integrado en main.
- [ ] Documentación actualizada.
- [ ] Compilaciones satisfactorias.
- [ ] Comprobaciones aisladas ejecutadas.
- [ ] Base de demostración preparada.
- [ ] Esquema y permisos verificados.
- [ ] Datos ficticios cargados.
- [ ] Backend publicado.
- [ ] Frontend publicado.
- [ ] Variables de entorno configuradas.
- [ ] CORS configurado correctamente.
- [ ] Correo electrónico verificado.
- [ ] Pruebas de aceptación completadas.
- [ ] URL pública registrada.
- [ ] Evidencias organizadas.
- [ ] Entrega realizada al equipo y al docente.

## 20. Conclusiones

El procedimiento de despliegue permite publicar WorkBoard mediante una infraestructura distribuida que separa la interfaz de usuario, la lógica de negocio, la persistencia de datos y el servicio de correo electrónico.

La configuración mediante variables de entorno permite administrar los servicios sin almacenar credenciales directamente en el código fuente.

La utilización de Render, Neon y Brevo proporciona una alternativa adecuada para la demostración académica, considerando las limitaciones correspondientes a los planes seleccionados.

La aplicación podrá considerarse desplegada satisfactoriamente cuando se encuentre accesible mediante una URL pública y se hayan verificado sus funcionalidades, mecanismos de seguridad y servicios externos.

## 21. Referencias

- [Render — Web Services](https://render.com/docs/web-services)
- [Render — Static Sites](https://render.com/docs/static-sites)
- [Render — Plan gratuito](https://render.com/docs/free)
- [Render — Redirects and Rewrites](https://render.com/docs/redirects-rewrites)
- [Render — Configuración de Node.js](https://render.com/docs/node-version)
- [Neon — Documentación](https://neon.com/docs/)
- [Brevo — Correo transaccional](https://developers.brevo.com/docs/send-a-transactional-email)
- [Brevo — Remitentes y dominios](https://developers.brevo.com/docs/getting-started-with-senders-and-domains)
- [PostgreSQL — pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html)
- [GitHub — Documentación](https://docs.github.com/)

## 22. Documentación relacionada

- [README principal](../README.md)
- [Informe general](Informe.md)
- [Informe de correcciones](correccion.md)
- [Pruebas y validaciones](PRUEBAS.md)
- [Informe técnico del backend](../backend/docs/Informe.md)
- [Informe técnico del frontend](../frontend/docs/Informe.md)
