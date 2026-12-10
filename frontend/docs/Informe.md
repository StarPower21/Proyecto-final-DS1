
# Informe técnico del frontend — WorkBoard

## Información general

| Campo | Información |
|---|---|
| Proyecto | WorkBoard |
| Asignatura | Desarrollo de Software I |
| Programa académico | Ingeniería de Sistemas |
| Universidad | Universidad del Valle |
| Periodo académico | 2026-II |
| Componente | Frontend |
| Framework | Angular |
| Lenguajes | TypeScript, HTML y CSS |
| Arquitectura | Single Page Application (SPA) |

Los integrantes del equipo se encuentran identificados en el [README principal](../../README.md).

## 1. Introducción

El frontend de WorkBoard constituye la capa de presentación de la aplicación, permitiendo que los usuarios interactúen con las funcionalidades del sistema mediante una interfaz web basada en la metodología Kanban.

Su desarrollo se realizó utilizando Angular y TypeScript, incorporando componentes reutilizables, servicios de comunicación HTTP, administración reactiva del estado y mecanismos de navegación.

La interfaz permite administrar tableros, listas, tarjetas, miembros, fechas de entrega, etiquetas, comentarios y listas de verificación.

Adicionalmente, se incorporaron herramientas de personalización, accesibilidad, administración de cuentas y notificaciones.

El diseño conserva la identidad visual y la estructura general establecidas durante las etapas de prototipado del proyecto.

## 2. Objetivos

### 2.1. Objetivo general

Desarrollar una interfaz web funcional, organizada y accesible que permita utilizar las funcionalidades de WorkBoard mediante la comunicación con la API REST del backend.

### 2.2. Objetivos específicos

- Implementar las interfaces de registro e inicio de sesión.
- Facilitar la creación y administración de tableros Kanban.
- Permitir la interacción con listas y tarjetas.
- Incorporar mecanismos de arrastrar y soltar.
- Administrar el estado de la aplicación mediante herramientas reactivas.
- Establecer la comunicación con la API REST.
- Adaptar las opciones disponibles según el rol del usuario.
- Incorporar herramientas de personalización y accesibilidad.
- Facilitar la navegación y el manejo de errores.
- Preparar la aplicación para su publicación mediante una URL pública.

## 3. Tecnologías utilizadas

| Tecnología | Responsabilidad |
|---|---|
| Angular 21 | Framework principal de la interfaz. |
| TypeScript | Implementación de la lógica y modelos de datos. |
| HTML | Estructuración de los componentes visuales. |
| CSS | Diseño, distribución y personalización de la interfaz. |
| Angular Signals | Administración reactiva del estado. |
| Angular Router | Navegación entre las páginas. |
| Angular Forms | Administración de formularios. |
| HttpClient | Comunicación con la API REST. |
| RxJS | Procesamiento de operaciones asíncronas. |
| LocalStorage | Almacenamiento local de determinados datos y preferencias. |
| Notifications API | Notificaciones del navegador autorizadas por el usuario. |
| Angular CLI | Compilación y ejecución del frontend. |
| npm | Administración de dependencias. |

### 3.1. Justificación de Angular

Angular permite organizar aplicaciones web mediante componentes, servicios, mecanismos de navegación y herramientas de administración del estado.

Su integración con TypeScript facilita la definición de contratos entre los componentes y la detección de errores durante el desarrollo.

La utilización de Signals permite actualizar la información presentada en la interfaz cuando se producen modificaciones en el estado de la aplicación.

La arquitectura basada en componentes facilita la reutilización de elementos visuales y el mantenimiento de las funcionalidades.

## 4. Arquitectura del frontend

WorkBoard utiliza una arquitectura Single Page Application.

La navegación entre las diferentes páginas se realiza desde Angular, evitando la recarga completa del documento HTML en cada cambio de ruta.

### 4.1. Diagrama general

```mermaid
flowchart TD
    U[Usuario] --> P[Paginas y componentes Angular]
    P --> S[WorkboardStore]
    S --> A[WorkboardApiService]
    A --> H[HttpClient]
    H --> B[Backend NestJS]
    B --> D[(PostgreSQL)]
    B -->|Respuesta JSON| H
    H --> S
    S -->|Signals| P
    P --> V[Interfaz actualizada]
```

### 4.2. Distribución de responsabilidades

| Componente | Responsabilidad |
|---|---|
| Páginas | Representar las diferentes funcionalidades. |
| Componentes compartidos | Reutilizar elementos visuales y controles. |
| Servicios | Ejecutar operaciones compartidas. |
| Store | Centralizar el estado de WorkBoard. |
| Modelos | Definir la estructura de los datos. |
| API Service | Gestionar solicitudes HTTP. |
| Guards | Controlar la navegación según la sesión. |
| Estilos | Administrar la apariencia y accesibilidad. |

## 5. Estructura del frontend

```text
frontend/
│
├── docs/
│   ├── Informe.md
│   └── correccion.md
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── api/
│   │   │   │   └── workboard-api.service.ts
│   │   │   ├── accessibility.service.ts
│   │   │   ├── auth.guard.ts
│   │   │   ├── environment.ts
│   │   │   ├── invitacion-a8.ts
│   │   │   ├── models.ts
│   │   │   ├── notificaciones-dispositivo.ts
│   │   │   ├── planificacion.ts
│   │   │   └── workboard.store.ts
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── login.page.ts
│   │   │   │   ├── register.page.ts
│   │   │   │   ├── recover.page.ts
│   │   │   │   └── invitation.page.ts
│   │   │   ├── boards/
│   │   │   │   └── boards.page.ts
│   │   │   └── board/
│   │   │       ├── board.page.ts
│   │   │       ├── board.page.html
│   │   │       └── board-actions.css
│   │   │
│   │   ├── shared/
│   │   │   ├── app-header.ts
│   │   │   ├── accessibility-settings.ts
│   │   │   ├── accessibility.css
│   │   │   ├── password-rules.ts
│   │   │   ├── profile-settings.ts
│   │   │   └── wb-dialog.ts
│   │   │
│   │   ├── app.ts
│   │   ├── app.html
│   │   ├── app.css
│   │   └── app.routes.ts
│   │
│   ├── index.html
│   └── main.ts
│
├── configurar-api.cjs
├── angular.json
├── package.json
├── package-lock.json
└── tsconfig.app.json
```

La estructura anterior representa los principales archivos y directorios relacionados con la implementación y las correcciones realizadas.

## 6. Componentes principales

### 6.1. Componente raíz

Los archivos `app.ts` y `app.html` representan el componente principal de la aplicación.

Este componente permite integrar la navegación y los elementos generales utilizados por las diferentes páginas.

### 6.2. Página de inicio de sesión

Archivo:

```text
src/app/features/auth/login.page.ts
```

Responsabilidades:

- Solicitar correo electrónico y contraseña.
- Validar los campos del formulario.
- Enviar las credenciales al backend.
- Mostrar mensajes de error.
- Gestionar la verificación mediante códigos.
- Facilitar el acceso al registro.
- Proporcionar la opción de recuperación de contraseña.

### 6.3. Página de registro

Archivo:

```text
src/app/features/auth/register.page.ts
```

Responsabilidades:

- Solicitar nombres y apellidos.
- Solicitar correo electrónico.
- Validar los requisitos de contraseña.
- Mostrar las condiciones de seguridad.
- Permitir visualizar u ocultar la contraseña.
- Enviar la información de registro al backend.
- Continuar con el proceso de verificación de cuenta.

### 6.4. Página de recuperación

Archivo:

```text
src/app/features/auth/recover.page.ts
```

Permite gestionar el proceso de recuperación de contraseña mediante enlaces temporales.

La interfaz solicita la nueva contraseña cuando corresponde y comunica los resultados de la operación al usuario.

La validez de los tokens se comprueba desde el servidor.

### 6.5. Página de invitaciones

Archivo:

```text
src/app/features/auth/invitation.page.ts
```

Permite gestionar las invitaciones recibidas por correo electrónico.

El flujo contempla:

- Apertura del enlace de invitación.
- Identificación de la sesión existente.
- Registro o inicio de sesión cuando corresponda.
- Confirmación de la invitación.
- Acceso al tablero después de la autorización.

Se incorporaron ajustes para gestionar los casos en los que existe una sesión iniciada con una cuenta diferente.

La validación integral de estos escenarios desde otros dispositivos se encuentra pendiente de aceptación.

### 6.6. Página de tableros

Archivo:

```text
src/app/features/boards/boards.page.ts
```

Responsabilidades:

- Mostrar los tableros disponibles.
- Crear nuevos tableros.
- Acceder a un tablero.
- Consultar tableros archivados.
- Administrar elementos de la papelera según los permisos.
- Mostrar información general de los espacios de trabajo.

La información presentada corresponde a los tableros a los que el usuario tiene acceso.

### 6.7. Página de trabajo Kanban

Archivos:

```text
src/app/features/board/board.page.ts
src/app/features/board/board.page.html
src/app/features/board/board-actions.css
```

Esta página constituye el espacio principal de trabajo de WorkBoard.

Sus responsabilidades incluyen:

- Representar las listas del tablero.
- Mostrar las tarjetas correspondientes.
- Gestionar operaciones sobre listas y tarjetas.
- Facilitar el movimiento de actividades.
- Administrar responsables y etiquetas.
- Mostrar fechas y estados de cumplimiento.
- Gestionar filtros y búsquedas.
- Consultar el historial.
- Administrar los elementos archivados.
- Mostrar las opciones disponibles según el rol.

### 6.8. Encabezado compartido

Archivo:

```text
src/app/shared/app-header.ts
```

El encabezado permite acceder a diferentes opciones generales de la aplicación.

Entre estas opciones se encuentran la administración de la cuenta, las preferencias del usuario y el cierre de sesión.

### 6.9. Componentes compartidos de configuración

| Archivo | Responsabilidad |
|---|---|
| accessibility-settings.ts | Administración de preferencias de accesibilidad. |
| accessibility.css | Estilos asociados a la accesibilidad. |
| password-rules.ts | Representación de las condiciones de contraseña. |
| profile-settings.ts | Administración visual del perfil. |
| wb-dialog.ts | Reutilización de elementos de diálogo. |

## 7. Navegación y protección de rutas

El frontend utiliza Angular Router para administrar la navegación.

### 7.1. Rutas principales

| Ruta | Funcionalidad | Acceso |
|---|---|---|
| / | Redirección inicial. | General |
| /login | Inicio de sesión. | Usuarios sin sesión |
| /registro | Registro de usuarios. | Usuarios sin sesión |
| /tableros | Consulta de tableros. | Usuarios autenticados |
| /tableros/:id | Espacio de trabajo Kanban. | Usuarios autenticados y autorizados |

También se incorporaron páginas destinadas a la recuperación de contraseña y la aceptación de invitaciones.

Las rutas exactas de estas funcionalidades se encuentran definidas en `app.routes.ts`.

### 7.2. Guards de navegación

El archivo `auth.guard.ts` contiene los mecanismos utilizados para controlar la navegación según el estado de autenticación.

| Guardia | Responsabilidad |
|---|---|
| authGuard | Verificar la sesión antes de acceder a páginas protegidas. |
| guestGuard | Evitar el acceso innecesario a páginas de autenticación cuando existe una sesión válida. |

Los Guards permiten mejorar la experiencia de navegación.

Sin embargo, no sustituyen la autenticación ni la autorización realizada por el backend.

### 7.3. Flujo general de navegación

```mermaid
flowchart TD
    A[Abrir WorkBoard] --> B{Sesion valida?}
    B -->|No| C[Inicio de sesion]
    C --> D[Registro o autenticacion]
    D --> E{Acceso confirmado?}
    E -->|No| C
    E -->|Si| F[Mis tableros]
    B -->|Si| F
    F --> G[Seleccionar tablero]
    G --> H[Verificar acceso]
    H --> I[Espacio Kanban]
    I --> J[Gestionar actividades]
    I --> K[Cerrar sesion]
    K --> C
```

### 7.4. Carga diferida

La configuración de rutas utiliza la carga diferida de componentes mediante `loadComponent`.

Este mecanismo permite cargar determinados componentes cuando el usuario accede a sus páginas, reduciendo la cantidad de código que debe descargarse inicialmente.

## 8. Administración del estado

### 8.1. WorkboardStore

Archivo principal:

```text
src/app/core/workboard.store.ts
```

WorkboardStore centraliza una parte importante del estado y las operaciones utilizadas por la interfaz.

Entre los datos administrados se encuentran:

- Usuario autenticado.
- Tableros.
- Listas.
- Tarjetas.
- Usuarios y miembros.
- Etiquetas.
- Historial.
- Mensajes de estado.

La centralización permite compartir información entre diferentes componentes y reducir la duplicación de lógica.

### 8.2. Angular Signals

Angular Signals permite representar valores reactivos.

Cuando el estado cambia, los componentes que dependen de dicho estado pueden actualizar la información presentada.

El proyecto utiliza mecanismos como:

| Mecanismo | Propósito |
|---|---|
| signal | Representar un estado reactivo modificable. |
| computed | Obtener información derivada de otros estados. |
| inject | Obtener dependencias y servicios. |

Ejemplo conceptual:

```typescript
readonly sesion = signal<Usuario | null>(null);

readonly autenticado = computed(
  () => !!this.sesion()
);
```

El ejemplo representa la relación entre el estado de sesión y el estado derivado de autenticación.

### 8.3. Flujo de actualización

```mermaid
flowchart LR
    A[Accion del usuario] --> B[Componente]
    B --> C[WorkboardStore]
    C --> D[Servicio API]
    D --> E[Backend]
    E --> F[Respuesta]
    F --> G[Actualizar estado]
    G --> H[Actualizar interfaz]
```

El backend constituye la fuente autorizada de información persistente cuando la integración con la API se encuentra habilitada.

## 9. Modelos de datos

Archivo:

```text
src/app/core/models.ts
```

Los modelos permiten representar la información intercambiada entre los componentes y los servicios.

| Modelo | Descripción |
|---|---|
| Usuario | Información de una cuenta. |
| Tablero | Espacio colaborativo de trabajo. |
| MiembroTablero | Relación entre un usuario y un tablero. |
| RolMiembro | Rol asignado a un participante. |
| Lista | Columna del tablero Kanban. |
| Tarjeta | Actividad perteneciente a una lista. |
| Etiqueta | Clasificación visual de una actividad. |
| ChecklistItem | Elemento de una lista de verificación. |
| Comentario | Información colaborativa de una tarjeta. |
| EventoHistorial | Registro de una operación. |
| FiltrosTablero | Condiciones utilizadas para filtrar actividades. |

La definición de los modelos facilita la consistencia de los datos utilizados por la interfaz.

Los tipos y propiedades exactos deben consultarse en el código fuente.

## 10. Comunicación con la API REST

### 10.1. Servicio de comunicación

Archivo:

```text
src/app/core/api/workboard-api.service.ts
```

WorkboardApiService centraliza las solicitudes HTTP realizadas al backend.

Utiliza HttpClient para enviar y recibir información mediante los métodos disponibles en la API REST.

### 10.2. Responsabilidades

- Registro de usuarios.
- Inicio y cierre de sesión.
- Consulta del usuario autenticado.
- Administración de tableros.
- Administración de miembros.
- Creación y actualización de listas.
- Administración de tarjetas.
- Gestión de comentarios y checklists.
- Administración de etiquetas.
- Consulta del historial.
- Operaciones de cuenta y archivado.

### 10.3. Autenticación de solicitudes

Las solicitudes protegidas incorporan el token correspondiente mediante el encabezado HTTP:

```http
Authorization: Bearer TOKEN
```

El token permite que el backend identifique la sesión asociada a la solicitud.

La validez del token, el estado de la sesión y los permisos se verifican desde el servidor.

### 10.4. Manejo de respuestas y errores

El frontend procesa las respuestas de la API para actualizar el estado y comunicar los resultados al usuario.

Entre los escenarios contemplados se encuentran:

- Operaciones satisfactorias.
- Datos inválidos.
- Credenciales incorrectas.
- Sesiones inválidas o expiradas.
- Operaciones no autorizadas.
- Conflictos relacionados con reglas de negocio.
- Errores de conexión.

Las operaciones rechazadas por el backend no deben presentarse como satisfactorias en la interfaz.

## 11. Diseño del espacio Kanban

El espacio de trabajo organiza las actividades mediante tableros, listas y tarjetas.

Ejemplo conceptual:

```text
TABLERO: Proyecto académico

+----------------+----------------+----------------+
| Pendientes     | En proceso     | Finalizadas    |
+----------------+----------------+----------------+
| Actividad A    | Actividad C    | Actividad E    |
| Actividad B    | Actividad D    | Actividad F    |
+----------------+----------------+----------------+
```

Cada lista representa una etapa o agrupación de trabajo.

Las tarjetas representan actividades que pueden contener información adicional y desplazarse entre las listas.

### 11.1. Administración de listas

La interfaz permite acceder a operaciones relacionadas con:

- Creación de listas.
- Modificación del nombre.
- Personalización del color.
- Reorganización.
- Configuración del límite WIP.
- Copia de listas.
- Movimiento de tarjetas.
- Ordenamiento.
- Archivo y restauración.

### 11.2. Administración de tarjetas

Cada tarjeta representa una actividad y puede incluir:

- Título.
- Descripción.
- Responsables.
- Etiquetas.
- Fechas de inicio y vencimiento.
- Recordatorios.
- Comentarios.
- Listas de verificación.
- Estado de cumplimiento.

### 11.3. Menú de acciones de tarjetas

Las acciones se encuentran organizadas mediante controles que permiten acceder a operaciones como:

- Abrir y editar.
- Administrar etiquetas.
- Administrar responsables.
- Configurar fechas.
- Mover.
- Copiar.
- Marcar como cumplida.
- Archivar.

La disponibilidad de las acciones depende del rol y del estado de la tarjeta.

### 11.4. Menú del tablero

El menú del tablero agrupa las opciones relacionadas con su administración y configuración.

Durante las correcciones de interfaz se reorganizaron los controles para reducir la duplicación de acciones.

## 12. Arrastrar y soltar

WorkBoard incorpora mecanismos de interacción que permiten mover tarjetas dentro de una lista o entre diferentes listas.

El flujo general comprende:

1. Selección de la tarjeta.
2. Identificación de la posición de destino.
3. Solicitud de movimiento al backend.
4. Validación de permisos y reglas de negocio.
5. Actualización del estado.
6. Representación de la nueva posición.

```mermaid
flowchart TD
    A[Seleccionar tarjeta] --> B[Arrastrar]
    B --> C[Identificar destino]
    C --> D[Solicitar movimiento]
    D --> E{Operacion autorizada?}
    E -->|Si| F[Actualizar posicion]
    E -->|No| G[Conservar o recuperar estado anterior]
    G --> H[Mostrar mensaje]
    F --> I[Actualizar interfaz]
```

El movimiento de tarjetas debe respetar los límites WIP y los permisos del usuario.

La validación definitiva se realiza desde el backend.

## 13. Control WIP

El frontend presenta la información correspondiente al trabajo en curso de las listas.

Cuando existe un límite configurado, debe cumplirse:

$$
N_{activas} \leq WIP
$$

La interfaz permite consultar y modificar el límite cuando el usuario dispone de los permisos correspondientes.

Si una operación supera la capacidad disponible, el backend debe rechazarla y el frontend debe comunicar el resultado correctamente.

El control visual del límite no sustituye las restricciones implementadas desde el servidor.

## 14. Administración de roles

La interfaz adapta las acciones disponibles según el rol del usuario dentro del tablero.

### 14.1. Administrador

Dispone de opciones relacionadas con:

- Configuración del tablero.
- Administración de miembros.
- Modificación de roles.
- Administración de listas.
- Configuración de límites WIP.
- Gestión de tarjetas.
- Administración de elementos archivados.

### 14.2. Miembro

Puede participar mediante las operaciones autorizadas sobre las actividades del tablero.

Entre ellas se encuentran la creación, modificación, movimiento y archivo de tarjetas, según las reglas correspondientes.

### 14.3. Observador

Dispone de acceso de consulta a la información autorizada.

Las acciones de modificación deben encontrarse restringidas.

### 14.4. Validación de permisos en la interfaz

WorkboardStore contempla funciones relacionadas con la identificación de roles y permisos, entre ellas:

- rolEnTablero.
- puedeEditarTarjetas.
- puedeGestionarEstructura.
- esAdmin.
- esObservador.

Estas funciones permiten adaptar la interfaz al contexto del usuario.

La autorización real de cada operación continúa siendo responsabilidad del backend.

## 15. Planificación y cumplimiento

Archivo relacionado:

```text
src/app/core/planificacion.ts
```

La interfaz incorpora funcionalidades destinadas al seguimiento temporal de las actividades.

### 15.1. Fechas

Las tarjetas pueden disponer de:

- Fecha de inicio.
- Fecha de vencimiento.
- Hora de vencimiento.
- Configuración de recordatorios.

La interfaz permite representar visualmente diferentes estados temporales de las actividades.

### 15.2. Listas de verificación

Los checklists permiten dividir una actividad en elementos más pequeños.

El progreso puede representarse mediante:

$$
P = \frac{N_{completados}}{N_{totales}} \times 100
$$

La fórmula debe aplicarse cuando la cantidad total de elementos sea superior a cero.

Un checklist vacío no debe interpretarse automáticamente como una actividad completada.

### 15.3. Cumplimiento de tarjetas

La interfaz permite representar el cumplimiento mediante controles visuales.

El estado puede depender de:

- Confirmación manual.
- Finalización de un checklist no vacío.

### 15.4. Lista final

La configuración de la lista final permite adaptar el tablero a la metodología de trabajo del equipo.

El cumplimiento de una tarjeta y su ubicación se administran como conceptos independientes.

## 16. Búsqueda y filtros

WorkBoard incorpora mecanismos para localizar actividades dentro del tablero.

Entre las condiciones utilizadas se encuentran:

- Texto de búsqueda.
- Responsables.
- Etiquetas.
- Estado temporal de las actividades, cuando corresponda.

La interfaz actualiza la representación de las tarjetas según las condiciones seleccionadas.

Estas operaciones facilitan la consulta de información sin modificar los registros almacenados.

## 17. Historial de actividades

La interfaz permite consultar los eventos registrados durante la utilización del tablero.

El historial facilita:

- Identificar modificaciones relevantes.
- Consultar operaciones realizadas.
- Mantener trazabilidad.
- Comprender la evolución de las actividades.

Los registros históricos se obtienen desde el backend.

El frontend no debe proporcionar mecanismos que permitan modificar arbitrariamente los eventos históricos.

## 18. Archivo y restauración

La interfaz incorpora mecanismos para consultar elementos archivados.

### 18.1. Tableros

Permite consultar tableros archivados y administrar las operaciones disponibles según el estado y los permisos correspondientes.

### 18.2. Listas y tarjetas

El panel de archivados permite localizar elementos que no se encuentran visibles dentro del espacio de trabajo activo.

Las operaciones pueden incluir:

- Consulta.
- Búsqueda.
- Restauración.
- Purga lógica cuando se dispone de autorización.

### 18.3. Restricciones

- Los observadores no deben realizar modificaciones.
- Los miembros no deben ejecutar purgas administrativas.
- Los elementos activos no deben purgarse directamente.
- La restauración debe respetar el límite WIP.
- Una tarjeta no debe restaurarse dentro de una lista archivada.

Las restricciones son comprobadas desde el servidor.

La interfaz comunica los resultados de las operaciones al usuario.

### 18.4. Retención automática

La política de retención de listas y tarjetas archivadas es administrada desde el backend.

El frontend presenta la información disponible y las opciones de recuperación correspondientes.

No es responsabilidad de Angular ejecutar directamente la purga periódica de PostgreSQL.

## 19. Personalización visual

WorkBoard conserva una identidad visual basada en los prototipos originales del proyecto.

La interfaz incorpora opciones de personalización sin modificar las reglas de negocio.

### 19.1. Temas

| Tema | Descripción |
|---|---|
| Claro | Interfaz con superficies claras. |
| Oscuro | Interfaz con superficies oscuras. |
| Sistema | Adaptación a la preferencia del dispositivo. |

### 19.2. Paleta visual de referencia

| Elemento | Color de referencia |
|---|---|
| Azul oscuro | #0F2744 |
| Azul principal | #3B82F6 |
| Fondo claro | #EEF2F7 |
| Superficie clara | #FFFFFF |
| Bordes | #D7E0EC |
| Texto principal | #0F172A |
| Texto secundario | #64748B |
| Acento violeta | #7C3AED |

Estos valores corresponden a la identidad visual de referencia de WorkBoard.

Los colores efectivos pueden variar según el tema y las preferencias seleccionadas.

### 19.3. Personalización adicional

La aplicación incorpora opciones para modificar:

- Color de acento.
- Color de listas.
- Color de etiquetas.
- Preferencias visuales generales.

Las opciones de personalización permiten adaptar la interfaz sin alterar la información funcional del tablero.

## 20. Accesibilidad

Archivos principales:

```text
src/app/core/accessibility.service.ts
src/app/shared/accessibility-settings.ts
src/app/shared/accessibility.css
```

La accesibilidad constituye una característica complementaria de WorkBoard destinada a facilitar la interacción con la aplicación.

### 20.1. Opciones disponibles

| Característica | Propósito |
|---|---|
| Tamaño del texto | Facilitar la lectura. |
| Contraste | Mejorar la diferenciación visual. |
| Reducción de movimiento | Disminuir animaciones y transiciones. |
| Subrayado de enlaces | Facilitar la identificación de enlaces. |
| Tipografía | Adaptar la presentación del contenido. |
| Espaciado | Mejorar la distribución y legibilidad. |
| Temas | Adaptar las superficies y colores de la interfaz. |

Se incorporaron alternativas de ajuste del tamaño de texto entre el 100 % y el 200 %.

### 20.2. Administración de preferencias

El servicio de accesibilidad centraliza la aplicación de las preferencias visuales.

Los componentes compartidos permiten modificar las opciones sin necesidad de configurar individualmente cada página.

### 20.3. Consideraciones

Las funcionalidades incorporadas no constituyen por sí solas una certificación de cumplimiento de las pautas WCAG.

Se deben realizar pruebas adicionales de:

- Navegación mediante teclado.
- Visibilidad del foco.
- Contraste efectivo.
- Lectura con tecnologías de asistencia.
- Adaptación al incremento del tamaño de texto.
- Interacción con diálogos.

## 21. Administración del perfil

Archivo relacionado:

```text
src/app/shared/profile-settings.ts
```

La interfaz proporciona opciones relacionadas con la administración de la cuenta.

Entre las funcionalidades contempladas se encuentran:

- Consulta de información personal.
- Modificación de nombres y apellidos.
- Administración de contraseña.
- Configuración de preferencias de notificación.
- Cierre de sesión.

Las modificaciones que requieren persistencia se envían al backend.

La validación de los datos y la autorización correspondiente se realizan desde el servidor.

## 22. Notificaciones

Archivo relacionado:

```text
src/app/core/notificaciones-dispositivo.ts
```

WorkBoard contempla avisos internos y notificaciones mediante las capacidades disponibles en el navegador.

### 22.1. Avisos internos

Permiten comunicar información relacionada con:

- Resultado de operaciones.
- Errores.
- Actividades.
- Recordatorios.
- Cambios relevantes.

### 22.2. Notificaciones del navegador

El usuario puede conceder o rechazar el permiso correspondiente.

La aplicación debe respetar la decisión del usuario y las restricciones establecidas por el navegador.

### 22.3. Limitaciones

Las notificaciones del navegador implementadas no constituyen un servicio Web Push permanente.

No se garantiza la recepción de avisos cuando la aplicación se encuentra completamente cerrada.

El envío de correos electrónicos se administra desde el backend.

## 23. Seguridad del frontend

La interfaz incorpora mecanismos orientados a reducir errores y mejorar la experiencia de autenticación.

### 23.1. Validación de formularios

Se utilizan validaciones para comprobar los campos antes de enviar solicitudes.

Entre ellas:

- Campos obligatorios.
- Formato de correo electrónico.
- Condiciones de contraseña.
- Confirmación de información cuando corresponda.

El backend debe realizar nuevamente las validaciones necesarias.

### 23.2. Administración del token

La aplicación utiliza el token de autenticación para comunicarse con los endpoints protegidos.

El cliente HTTP obtiene el token almacenado localmente y lo incorpora en las solicitudes correspondientes.

El almacenamiento local de tokens implica riesgos asociados a posibles ataques XSS.

Por esta razón, deben mantenerse controles de seguridad sobre el contenido presentado y evitar la ejecución de código no confiable.

### 23.3. Cierre de sesión

El cierre de sesión contempla la actualización del estado del cliente y la solicitud de revocación correspondiente al servidor.

La validez definitiva de la sesión se comprueba desde el backend.

### 23.4. Protección de credenciales

El frontend no debe almacenar ni distribuir:

- Contraseñas de PostgreSQL.
- Claves JWT del servidor.
- Claves API de Brevo.
- Contraseñas de aplicación de Gmail.
- Credenciales administrativas.

Los archivos generados durante la compilación de Angular son accesibles desde el navegador.

Por tanto, ninguna variable incorporada al frontend debe considerarse secreta.

## 24. Configuración de entornos

### 24.1. Desarrollo local

Archivo:

```text
src/app/core/environment.ts
```

Configuración de referencia:

```typescript
export const environment = {
  apiUrl: 'http://localhost:3000',
  useApi: true,
};
```

Esta configuración permite establecer la comunicación con el backend ejecutado localmente.

El proyecto también conserva elementos de datos simulados utilizados durante el desarrollo inicial.

Para la integración definitiva debe mantenerse habilitada la comunicación con la API real.

### 24.2. Despliegue

Se incorporó el archivo:

```text
frontend/configurar-api.cjs
```

Su propósito es generar la configuración de Angular utilizando la dirección pública del backend.

La variable utilizada es:

```dotenv
WORKBOARD_API_URL=https://URL_REAL_BACKEND.onrender.com
```

El valor anterior constituye un ejemplo y debe sustituirse por la dirección realmente asignada.

### 24.3. Validaciones del script

El script contempla:

- Existencia de la variable requerida.
- Utilización de HTTPS.
- Ausencia de credenciales en la URL.
- Ausencia de parámetros y fragmentos.
- Utilización del origen correspondiente a la API.
- Activación de la comunicación con el backend real.

La sintaxis del script fue comprobada correctamente.

La compilación utilizando la dirección pública definitiva deberá verificarse durante el despliegue.

## 25. Instalación y ejecución local

### 25.1. Instalación de dependencias

Desde la raíz del repositorio:

```bash
npm --prefix frontend ci --include=dev
```

### 25.2. Ejecución

```bash
npm --prefix frontend start
```

Dirección local:

```text
http://localhost:4200
```

El backend debe encontrarse disponible para utilizar las funcionalidades que requieren la API.

### 25.3. Compilación

```bash
npm --prefix frontend run build
```

En Windows PowerShell puede utilizarse npm.cmd en lugar de npm.

### 25.4. Directorio de salida

La compilación genera los archivos dentro del directorio:

```text
frontend/dist/frontend/
```

El directorio exacto de publicación debe contener el archivo index.html y los recursos generados por Angular.

## 26. Despliegue del frontend

La plataforma seleccionada para publicar Angular es Render Static Site.

| Campo | Configuración |
|---|---|
| Rama | main |
| Root Directory | frontend |
| Build Command | npm ci --include=dev && node configurar-api.cjs && npm run build |
| Publish Directory | dist/frontend/browser |
| Variable requerida | WORKBOARD_API_URL |

La configuración del directorio publicado debe comprobarse contra la salida real de Angular.

### 26.1. Reescritura de rutas

Para permitir la navegación directa y recarga de páginas internas se debe configurar:

| Campo | Valor |
|---|---|
| Source | /* |
| Destination | /index.html |
| Action | Rewrite |

Esta regla permite que Angular administre las rutas internas de la aplicación.

### 26.2. Integración con el backend

Después de publicar el frontend, su origen HTTPS debe incorporarse a la configuración CORS del backend.

La dirección pública del frontend también debe utilizarse para generar los enlaces de correo correspondientes.

El procedimiento completo se encuentra en la [guía de despliegue](../../docs/DESPLIEGUE.md).

## 27. Pruebas y resultados

### 27.1. Compilación registrada

El 10 de diciembre de 2026 se ejecutó la compilación del frontend con los siguientes resultados:

| Indicador | Resultado |
|---|---:|
| Tamaño inicial de archivos | 338.14 kB |
| Transferencia inicial estimada | 89.54 kB |
| Chunk de la página del tablero | 119.38 kB |
| Chunk de la página de tableros | 10.04 kB |
| Chunk de registro | 5.70 kB |
| Chunk de invitaciones | 5.53 kB |
| Chunk de inicio de sesión | 5.15 kB |
| Chunk de recuperación | 4.61 kB |
| Tiempo de compilación | 3.305 segundos |

La compilación finalizó correctamente.

Los tamaños indicados corresponden a los resultados registrados y pueden cambiar después de futuras modificaciones.

### 27.2. Advertencia de estilos

Durante la compilación se presentó una advertencia relacionada con el archivo:

```text
src/app/shared/accessibility.css
```

| Indicador | Resultado |
|---|---:|
| Presupuesto de advertencia | 8.00 kB |
| Tamaño registrado | 9.11 kB |
| Exceso | 1.11 kB |

La advertencia no impidió la generación de la aplicación.

### 27.3. Auditoría de dependencias

Se ejecutó:

```powershell
npm.cmd --prefix frontend audit --omit=dev
```

Resultado:

```text
found 0 vulnerabilities
```

Este resultado corresponde a la auditoría realizada durante la preparación del despliegue.

No representa una garantía integral de seguridad de la aplicación.

### 27.4. Comprobaciones adicionales

| Comprobación | Estado |
|---|---|
| Compilación Angular | Satisfactoria |
| Sintaxis del script de configuración de API | Satisfactoria |
| Integración local con backend | Realizada |
| Configuración de accesibilidad | Implementada |
| Administración de tarjetas y listas | Implementada |
| Correcciones de invitaciones | Compiladas; validación integral pendiente |
| Despliegue en Render | Pendiente |
| Pruebas de compatibilidad | Pendientes |
| Pruebas de rendimiento | Pendientes |
| Pruebas de aceptación | Pendientes |

Los resultados completos del proyecto se encuentran en [PRUEBAS.md](../../docs/PRUEBAS.md).

## 28. Requisitos de rendimiento y compatibilidad

### 28.1. Rendimiento

Los requisitos del proyecto establecen los siguientes objetivos:

| Requisito | Criterio |
|---|---|
| RNF03 | Carga de un tablero con 100 tarjetas en menos de 3 segundos. |
| RNF04 | Actualización visible de operaciones en menos de 1 segundo. |
| RNF05 | Creación de tablero, lista y tarjeta sin ayuda en menos de 5 minutos. |

Estos objetivos deberán comprobarse mediante pruebas funcionales, mediciones de rendimiento y sesiones de evaluación.

El tiempo de compilación no debe utilizarse como evidencia del cumplimiento de los tiempos de respuesta.

### 28.2. Compatibilidad

Se requiere comprobar el funcionamiento en las versiones correspondientes de:

- Google Chrome.
- Mozilla Firefox.
- Microsoft Edge.

También debe verificarse la adaptación de la interfaz a la resolución mínima establecida por el proyecto.

Las pruebas integrales de compatibilidad se encuentran pendientes.

## 29. Limitaciones

- La interfaz depende de la disponibilidad de la API.
- El alojamiento gratuito puede generar demoras durante el arranque del backend.
- Las notificaciones del navegador requieren autorización.
- No se implementó Web Push permanente con la aplicación cerrada.
- Las mejoras de accesibilidad requieren evaluación adicional.
- El tamaño del componente principal del tablero puede optimizarse posteriormente.
- Existe una advertencia no bloqueante en los estilos de accesibilidad.
- No se incluyen archivos adjuntos, actividades recurrentes ni autenticación mediante proveedores externos.
- La validación integral del despliegue permanece pendiente.

## 30. Mantenimiento del frontend

Para futuras modificaciones se recomienda:

1. Trabajar sobre una rama independiente.
2. Identificar la funcionalidad y los componentes afectados.
3. Mantener la consistencia de los modelos.
4. Reutilizar los componentes compartidos.
5. Centralizar las solicitudes mediante el servicio API.
6. Mantener las validaciones de permisos.
7. Conservar la identidad visual.
8. Revisar las opciones de accesibilidad.
9. Ejecutar la compilación.
10. Realizar pruebas funcionales y de regresión.
11. Documentar las modificaciones.
12. Integrar los cambios mediante Pull Requests.

Los cambios sobre los contratos de comunicación deben coordinarse con el backend.

## 31. Conclusiones

El frontend de WorkBoard permite utilizar las funcionalidades de la plataforma mediante una interfaz web organizada alrededor de la metodología Kanban.

La utilización de Angular, TypeScript, Signals y servicios HTTP proporciona una estructura adecuada para administrar componentes, navegación, información reactiva y comunicación con la API REST.

La incorporación de funcionalidades de personalización, accesibilidad, planificación y administración de cuentas amplía las posibilidades de interacción con la aplicación.

Las correcciones realizadas durante el desarrollo permitieron reorganizar las acciones, mejorar la navegación y preparar la interfaz para su integración con los servicios publicados.

La compilación del frontend finalizó correctamente. No obstante, el cumplimiento definitivo de los requisitos requiere completar las pruebas de aceptación, rendimiento, compatibilidad y despliegue público.

## 32. Documentación relacionada

- [README principal](../../README.md)
- [Informe general del proyecto](../../docs/Informe.md)
- [Correcciones generales](../../docs/correccion.md)
- [Guía de despliegue](../../docs/DESPLIEGUE.md)
- [Informe de pruebas](../../docs/PRUEBAS.md)
- [Informe técnico del backend](../../backend/docs/Informe.md)
- [Correcciones del frontend](correccion.md)

## 33. Referencias

- [Angular](https://angular.dev/)
- [Angular Signals](https://angular.dev/guide/signals)
- [Angular Router](https://angular.dev/guide/routing)
- [Angular HttpClient](https://angular.dev/guide/http)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [RxJS](https://rxjs.dev/)
- [MDN — HTML](https://developer.mozilla.org/es/docs/Web/HTML)
- [MDN — CSS](https://developer.mozilla.org/es/docs/Web/CSS)
- [MDN — Notifications API](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API)
- [W3C — WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/)
- [Render — Static Sites](https://render.com/docs/static-sites)
- Documento de requisitos del proyecto WorkBoard.
- Prototipos y diseño de interfaz del proyecto.
