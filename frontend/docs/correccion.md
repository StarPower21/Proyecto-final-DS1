
# Informe de correcciones del frontend — WorkBoard

## Información general

| Campo | Información |
|---|---|
| Proyecto | WorkBoard |
| Asignatura | Desarrollo de Software I |
| Programa académico | Ingeniería de Sistemas |
| Universidad | Universidad del Valle |
| Periodo académico | 2026-II |
| Componente | Frontend |
| Fecha de actualización | 10 de diciembre de 2026 |

Los integrantes del equipo se encuentran identificados en el [README principal](../../README.md).

## 1. Introducción

Durante el desarrollo de WorkBoard se identificaron diferentes necesidades de corrección y mejora relacionadas con la interfaz de usuario, la navegación, la administración del estado y la comunicación con el backend.

Las modificaciones se realizaron conservando la arquitectura original de Angular, los prototipos elaborados por el equipo y la identidad visual de la aplicación.

El presente documento registra las principales correcciones implementadas en el frontend, los archivos relacionados, los resultados obtenidos y las actividades pendientes de validación.

## 2. Objetivos

### 2.1. Objetivo general

Documentar las correcciones realizadas en el frontend de WorkBoard para mejorar su funcionamiento, organización visual, accesibilidad e integración con el backend.

### 2.2. Objetivos específicos

- Corregir problemas de navegación y autenticación.
- Mejorar la comunicación con la API REST.
- Mantener la consistencia del estado de la aplicación.
- Mejorar la administración de tableros, listas y tarjetas.
- Organizar las acciones disponibles según los permisos.
- Incorporar alternativas de personalización y accesibilidad.
- Preparar la interfaz para su despliegue público.
- Registrar las comprobaciones realizadas y las limitaciones identificadas.

## 3. Metodología de corrección

Las modificaciones se realizaron mediante un proceso incremental de identificación, implementación y validación.

```mermaid
flowchart TD
    A[Identificar problema] --> B[Revisar componente]
    B --> C[Analizar estado y solicitudes]
    C --> D[Implementar correccion]
    D --> E[Compilar Angular]
    E --> F[Comprobar interfaz]
    F --> G{Resultado satisfactorio?}
    G -->|No| B
    G -->|Si| H[Documentar cambio]
    H --> I[Integrar en el repositorio]
```

Se procuró mantener la compatibilidad con las funcionalidades existentes y evitar modificaciones innecesarias sobre los diseños originales.

## 4. Resumen de correcciones

| ID | Corrección | Componente principal |
|---|---|---|
| CF-01 | Integración con la API REST. | WorkboardApiService |
| CF-02 | Administración reactiva del estado. | WorkboardStore |
| CF-03 | Protección de rutas y sesiones. | Angular Router |
| CF-04 | Validación del formulario de registro. | RegisterPage |
| CF-05 | Visualización y validación de contraseñas. | Formularios de autenticación |
| CF-06 | Verificación mediante códigos. | LoginPage |
| CF-07 | Recuperación de contraseña. | RecoverPage |
| CF-08 | Gestión de invitaciones. | InvitationPage |
| CF-09 | Administración del perfil. | ProfileSettings |
| CF-10 | Adaptación de acciones según roles. | WorkboardStore y BoardPage |
| CF-11 | Administración de listas y WIP. | BoardPage |
| CF-12 | Administración y movimiento de tarjetas. | BoardPage |
| CF-13 | Organización del menú de tarjetas. | BoardPage |
| CF-14 | Eliminación de controles redundantes. | BoardPage |
| CF-15 | Planificación y cumplimiento. | BoardPage y planificación |
| CF-16 | Administración de archivados. | BoardsPage y BoardPage |
| CF-17 | Búsqueda, filtros e historial. | BoardPage |
| CF-18 | Personalización visual. | Servicio de accesibilidad |
| CF-19 | Mejoras de accesibilidad. | Componentes compartidos |
| CF-20 | Manejo de diálogos y foco. | AppHeader y diálogos |
| CF-21 | Notificaciones del navegador. | Notificaciones del dispositivo |
| CF-22 | Corrección de estilos faltantes. | BoardPage |
| CF-23 | Presupuesto de estilos de accesibilidad. | Angular CLI |
| CF-24 | Configuración de la API pública. | configurar-api.cjs |
| CF-25 | Revisión de dependencias. | npm |

Los identificadores anteriores corresponden a una clasificación documental de las principales correcciones y mejoras realizadas.

## 5. Correcciones de integración y estado

### 5.1. CF-01: Comunicación con la API REST

**Problema identificado:**

Durante las etapas iniciales del desarrollo se utilizaron datos simulados para representar las funcionalidades de la aplicación.

La integración con PostgreSQL requería que las operaciones de la interfaz utilizaran los servicios reales del backend.

**Solución implementada:**

- Centralización de solicitudes mediante WorkboardApiService.
- Utilización de HttpClient.
- Incorporación de encabezados de autenticación.
- Actualización de los modelos de datos.
- Procesamiento de respuestas del servidor.
- Manejo de errores HTTP.
- Activación de la comunicación con la API real.

**Archivos relacionados:**

- src/app/core/api/workboard-api.service.ts
- src/app/core/environment.ts
- src/app/core/models.ts

**Resultado:**

Se estableció la comunicación entre Angular y NestJS durante la integración local.

Para el despliegue definitivo debe mantenerse habilitado el uso de la API real.

### 5.2. CF-02: Administración reactiva del estado

**Problema identificado:**

Las modificaciones realizadas sobre los tableros, listas y tarjetas debían reflejarse correctamente en la interfaz.

**Solución implementada:**

Se utilizó WorkboardStore para centralizar la información y las operaciones compartidas por los componentes.

La administración del estado contempla mecanismos reactivos mediante Angular Signals.

```mermaid
flowchart LR
    A[Operacion del usuario] --> B[WorkboardStore]
    B --> C[Servicio API]
    C --> D[Backend]
    D --> E[Respuesta]
    E --> F[Actualizar estado]
    F --> G[Actualizar interfaz]
```

**Archivo principal:**

src/app/core/workboard.store.ts

**Resultado:**

Se estableció una estructura centralizada para gestionar el estado de la aplicación.

La consistencia de las operaciones simultáneas y los tiempos de actualización deben comprobarse durante las pruebas de aceptación.

## 6. Correcciones de autenticación y navegación

### 6.1. CF-03: Protección de rutas

**Problema identificado:**

Las páginas privadas deben encontrarse restringidas cuando no existe una sesión válida.

Asimismo, los usuarios autenticados no deberían ser enviados innecesariamente a las páginas de inicio de sesión o registro.

**Solución implementada:**

Se utilizaron guardias de navegación para controlar el acceso a las rutas.

| Guardia | Responsabilidad |
|---|---|
| authGuard | Verificar la sesión antes de acceder a páginas protegidas. |
| guestGuard | Controlar el acceso a páginas destinadas a usuarios sin sesión. |

**Archivos relacionados:**

- src/app/core/auth.guard.ts
- src/app/app.routes.ts
- src/app/core/workboard.store.ts

**Resultado:**

Se incorporaron controles de navegación asociados al estado de autenticación.

Estos controles no sustituyen la autorización realizada desde el backend.

### 6.2. CF-04: Formulario de registro

**Problema identificado:**

La información del usuario requería una estructura más organizada y validaciones adicionales.

**Solución implementada:**

- Separación de nombres y apellidos.
- Validación de campos obligatorios.
- Validación del correo electrónico.
- Validación de las condiciones de contraseña.
- Presentación de mensajes relacionados con los errores.
- Integración con el proceso de verificación de cuenta.

**Archivos relacionados:**

- src/app/features/auth/register.page.ts
- src/app/core/models.ts
- src/app/core/api/workboard-api.service.ts

**Resultado:**

Se incorporaron las modificaciones al formulario de registro y se verificaron de manera aislada las condiciones relacionadas con nombres y apellidos.

### 6.3. CF-05: Validación y visualización de contraseñas

**Problema identificado:**

Los usuarios necesitaban conocer las condiciones requeridas para establecer una contraseña válida.

**Solución implementada:**

Se incorporó una representación visual de los requisitos:

- Mínimo ocho caracteres.
- Al menos una letra mayúscula.
- Al menos una letra minúscula.
- Al menos un número.
- Al menos un símbolo.
- Longitud compatible con el límite de bcrypt.

También se incorporaron controles para mostrar u ocultar la contraseña.

**Archivos relacionados:**

- src/app/shared/password-rules.ts
- src/app/features/auth/register.page.ts
- src/app/features/auth/login.page.ts
- src/app/shared/profile-settings.ts
- src/app/features/auth/recover.page.ts

**Resultado:**

Las comprobaciones aisladas de las condiciones de contraseña fueron satisfactorias.

El backend continúa siendo responsable de realizar las validaciones definitivas.

### 6.4. CF-06: Verificación mediante códigos

**Problema identificado:**

El frontend debía adaptar el inicio de sesión a los mecanismos adicionales de verificación incorporados en el servidor.

**Solución implementada:**

- Presentación del formulario de verificación cuando corresponde.
- Envío del código ingresado por el usuario.
- Manejo de códigos incorrectos o expirados.
- Actualización del estado de autenticación.
- Continuación hacia los tableros después de confirmar el acceso.

```mermaid
flowchart TD
    A[Ingresar credenciales] --> B[Solicitar autenticacion]
    B --> C{Servidor requiere codigo?}
    C -->|Si| D[Mostrar formulario de codigo]
    D --> E[Enviar codigo]
    E --> F{Verificacion correcta?}
    F -->|No| G[Mostrar error]
    G --> D
    F -->|Si| H[Acceder a tableros]
    C -->|No, acceso autorizado| H
```

**Resultado:**

Se incorporó la interfaz necesaria para trabajar con el mecanismo de verificación.

La decisión de solicitar un código corresponde al backend.

### 6.5. CF-07: Recuperación de contraseña

**Problema identificado:**

El usuario requería una alternativa para recuperar el acceso cuando olvidara su contraseña.

**Solución implementada:**

- Incorporación de una opción de recuperación en el inicio de sesión.
- Creación de una página para establecer una nueva contraseña.
- Procesamiento del token recibido mediante el enlace.
- Validación de la nueva contraseña.
- Presentación de mensajes de éxito o error.

**Archivo principal:**

src/app/features/auth/recover.page.ts

**Resultado:**

La página de recuperación compiló correctamente.

La recepción y utilización real de enlaces debe comprobarse durante las pruebas integrales de correo.

### 6.6. CF-08: Corrección del flujo de invitaciones

**Problema identificado:**

Al abrir una invitación utilizando un navegador que ya tenía una sesión iniciada con otra cuenta, podían producirse redirecciones hacia los tableros de la sesión existente.

Esto dificultaba el registro o inicio de sesión del destinatario correspondiente.

**Solución implementada:**

- Incorporación de opciones para gestionar la sesión existente.
- Identificación del contexto de la invitación.
- Continuación hacia el registro o inicio de sesión cuando corresponde.
- Conservación del contexto necesario para aceptar la invitación.
- Validación de la identidad mediante el backend.

**Archivos relacionados:**

- src/app/features/auth/invitation.page.ts
- src/app/core/invitacion-a8.ts
- src/app/core/workboard.store.ts
- src/app/app.routes.ts

**Resultado:**

La página de invitaciones modificada compiló correctamente.

Queda pendiente verificar de manera integral los siguientes escenarios:

- Invitación abierta desde otro dispositivo.
- Invitación abierta desde una ventana privada.
- Invitación abierta con una sesión diferente.
- Registro de un usuario previamente no registrado.
- Rechazo de aceptación con un correo diferente.
- Invitaciones expiradas o canceladas.

### 6.7. CF-09: Administración del perfil

**Problema identificado:**

Las opciones de configuración de la cuenta requerían una organización centralizada.

**Solución implementada:**

Se incorporó un componente de configuración del perfil que permite administrar:

- Nombres y apellidos.
- Contraseña.
- Preferencias de correo.
- Información de la cuenta.
- Opciones relacionadas con la sesión.

**Archivos relacionados:**

- src/app/shared/profile-settings.ts
- src/app/shared/app-header.ts
- src/app/core/workboard.store.ts

**Resultado:**

Se incorporaron las opciones de administración de cuenta dentro de los componentes compartidos.

Las operaciones que modifican información persistente se encuentran sujetas a las validaciones del backend.

## 7. Correcciones del espacio Kanban

### 7.1. CF-10: Adaptación de acciones según roles

**Problema identificado:**

Los controles de la interfaz deben corresponder con las operaciones autorizadas para cada participante.

**Solución implementada:**

Se utilizaron mecanismos de identificación de roles mediante WorkboardStore.

Entre las funciones relacionadas se encuentran:

- rolEnTablero.
- puedeEditarTarjetas.
- puedeGestionarEstructura.
- esAdmin.
- esObservador.

La interfaz adapta las opciones disponibles según el contexto del usuario.

| Rol | Comportamiento general |
|---|---|
| Administrador | Acceso a configuración, miembros, listas y tarjetas. |
| Miembro | Acceso a las operaciones autorizadas sobre las tarjetas. |
| Observador | Acceso de consulta sin modificaciones. |

**Resultado:**

Se incorporó una representación visual de los permisos.

Las restricciones de seguridad deben comprobarse también mediante solicitudes directas a la API.

### 7.2. CF-11: Administración de listas y límite WIP

**Problema identificado:**

Las listas requerían operaciones adicionales de organización y controles asociados al trabajo en curso.

**Solución implementada:**

- Edición de nombres.
- Personalización de colores.
- Reorganización de listas.
- Copia de listas.
- Movimiento de tarjetas.
- Ordenamiento de actividades.
- Archivo y restauración.
- Configuración del límite WIP.

El frontend presenta la capacidad de la lista y comunica las restricciones devueltas por el servidor.

La condición establecida es:

$$
N_{activas} \leq WIP
$$

**Resultado:**

Se incorporaron las operaciones correspondientes dentro del espacio Kanban.

La validación definitiva del límite WIP se realiza desde el backend.

### 7.3. CF-12: Administración y movimiento de tarjetas

**Problema identificado:**

Las operaciones sobre las tarjetas debían mantener la consistencia entre la posición visual y la información almacenada.

**Solución implementada:**

- Actualización de títulos y descripciones.
- Movimiento dentro de una lista.
- Movimiento entre diferentes listas.
- Interacción mediante arrastrar y soltar.
- Copia de tarjetas.
- Administración de responsables.
- Administración de etiquetas.
- Gestión de comentarios y checklists.
- Actualización del estado después de las operaciones.

**Archivos relacionados:**

- src/app/features/board/board.page.ts
- src/app/features/board/board.page.html
- src/app/core/workboard.store.ts
- src/app/core/api/workboard-api.service.ts

**Resultado:**

Se incorporaron las operaciones correspondientes dentro de la interfaz.

Las pruebas de persistencia, movimiento y concurrencia se encuentran contempladas en la matriz de aceptación.

### 7.4. CF-13: Reorganización del menú de tarjetas

**Problema identificado:**

Las operaciones sobre las tarjetas requerían una distribución más organizada y accesible.

**Solución implementada:**

Se incorporó un menú de acciones que agrupa las operaciones principales.

| Acción | Propósito |
|---|---|
| Abrir | Consultar los detalles de la tarjeta. |
| Editar título | Modificar su identificación. |
| Etiquetas | Administrar su clasificación. |
| Responsables | Administrar participantes asignados. |
| Fechas | Configurar la planificación. |
| Mover | Cambiar su ubicación. |
| Copiar | Crear una nueva tarjeta a partir de otra. |
| Cumplimiento | Actualizar su estado. |
| Archivar | Retirar la tarjeta de la vista activa. |

Las acciones disponibles dependen del rol y del estado del elemento.

**Resultado:**

La reorganización del menú permitió reducir la cantidad de controles visibles y facilitar el acceso a las operaciones.

Su representación visual fue observada durante las pruebas locales.

### 7.5. CF-14: Eliminación de controles redundantes

**Problema identificado:**

Algunas operaciones aparecían en diferentes lugares del tablero, generando duplicación visual.

Entre ellas se encontraban determinadas opciones relacionadas con compartir, filtros y configuración.

**Solución implementada:**

- Consolidación de acciones dentro del menú del tablero.
- Eliminación de controles repetidos.
- Reorganización del acceso a los filtros.
- Traslado de la configuración de la lista final al apartado correspondiente.
- Conservación de las funcionalidades existentes.

**Archivos relacionados:**

- src/app/features/board/board.page.ts
- src/app/features/board/board.page.html
- src/app/features/board/board-actions.css

**Resultado:**

Las modificaciones fueron incorporadas y la compilación finalizó correctamente.

La revisión visual definitiva de todos los controles queda incluida en las pruebas de aceptación.

## 8. Correcciones de planificación y archivados

### 8.1. CF-15: Fechas, recordatorios y cumplimiento

**Problema identificado:**

La información temporal y el estado de cumplimiento de las actividades requerían una representación más completa.

**Solución implementada:**

- Incorporación de fechas de inicio.
- Configuración de fechas y horas de vencimiento.
- Configuración de recordatorios.
- Representación de actividades vencidas.
- Incorporación de un control manual de cumplimiento.
- Representación del progreso del checklist.
- Configuración de una lista final.

El porcentaje de progreso de un checklist no vacío se representa mediante:

$$
P = \frac{N_{completados}}{N_{totales}} \times 100
$$

El cumplimiento de una actividad y su ubicación dentro del tablero se mantienen como conceptos independientes.

**Archivos relacionados:**

- src/app/core/planificacion.ts
- src/app/core/models.ts
- src/app/features/board/board.page.ts
- src/app/features/board/board.page.html

**Resultado:**

Se incorporaron los controles visuales relacionados con la planificación y el cumplimiento.

El procesamiento de recordatorios y la persistencia de los estados corresponden al backend.

### 8.2. CF-16: Administración de elementos archivados

**Problema identificado:**

Los usuarios necesitaban consultar y recuperar elementos que ya no se encontraban visibles dentro de los tableros activos.

**Solución implementada:**

- Incorporación de opciones para consultar tableros archivados.
- Administración de la papelera de tableros.
- Incorporación de un panel de elementos archivados.
- Separación de listas y tarjetas archivadas.
- Búsqueda de elementos.
- Restauración según permisos y condiciones.
- Purga lógica para administradores autorizados.

```mermaid
stateDiagram-v2
    [*] --> Activo
    Activo --> Archivado: Archivar
    Archivado --> Activo: Restaurar
    Archivado --> Purgado: Purga logica
```

La interfaz no debe ofrecer operaciones de recuperación sobre elementos que ya fueron purgados.

**Resultado:**

Se incorporaron los mecanismos visuales correspondientes.

Las comprobaciones aisladas del proyecto verificaron escenarios de restauración, permisos y conservación del historial.

### 8.3. CF-17: Búsqueda, filtros e historial

**Problema identificado:**

La cantidad de actividades dentro de un tablero puede dificultar la localización de información.

**Solución implementada:**

- Incorporación de búsqueda de tarjetas.
- Filtros por criterios disponibles.
- Organización de las opciones de filtrado.
- Consulta del historial de actividades.
- Actualización de la representación del tablero.

**Resultado:**

Se incorporaron herramientas para facilitar la consulta y organización de la información.

Las operaciones de búsqueda y filtrado no deben modificar la información persistente.

## 9. Correcciones de diseño y accesibilidad

### 9.1. CF-18: Personalización visual

**Problema identificado:**

La interfaz requería alternativas de personalización que permitieran adaptarla a las preferencias de los usuarios.

**Solución implementada:**

- Tema claro.
- Tema oscuro.
- Tema según la configuración del dispositivo.
- Selección del color de acento.
- Personalización del color de listas.
- Personalización del color de etiquetas.

Se conservó la identidad visual de referencia:

| Elemento | Color |
|---|---|
| Azul oscuro | #0F2744 |
| Azul principal | #3B82F6 |
| Fondo claro | #EEF2F7 |
| Superficie clara | #FFFFFF |
| Bordes | #D7E0EC |
| Texto principal | #0F172A |
| Texto secundario | #64748B |
| Acento violeta | #7C3AED |

Los colores efectivos pueden variar según las preferencias seleccionadas.

**Resultado:**

Se incorporaron alternativas de personalización sin modificar las reglas de negocio de la aplicación.

### 9.2. CF-19: Mejoras de accesibilidad

**Problema identificado:**

La interfaz debía facilitar la interacción de usuarios con diferentes necesidades visuales y preferencias de navegación.

**Solución implementada:**

| Característica | Mejora incorporada |
|---|---|
| Tamaño del texto | Ajustes entre 100 % y 200 %. |
| Contraste | Alternativas de diferenciación visual. |
| Movimiento | Reducción de animaciones y transiciones. |
| Enlaces | Opciones de subrayado. |
| Tipografía | Alternativas de presentación. |
| Espaciado | Ajustes de distribución del contenido. |
| Temas | Adaptación de colores y superficies. |

**Archivos relacionados:**

- src/app/core/accessibility.service.ts
- src/app/shared/accessibility-settings.ts
- src/app/shared/accessibility.css

**Resultado:**

Se incorporaron mecanismos de accesibilidad reutilizables.

Estas funcionalidades no representan una certificación de cumplimiento de WCAG. Se requieren pruebas adicionales de contraste, navegación mediante teclado y tecnologías de asistencia.

### 9.3. CF-20: Corrección de menús y diálogos

**Problema identificado:**

Durante la administración de los menús del encabezado se identificaron necesidades de ajuste relacionadas con el cierre de opciones y la interacción con los diálogos.

**Solución implementada:**

Se ajustó el comportamiento del método cerrarMenu del componente AppHeader.

```typescript
cerrarMenu(
  event: Event,
  menu: HTMLDetailsElement
): void {
  if ((event.target as HTMLElement | null)?.closest('dialog')) {
    return;
  }

  menu.open = false;
  menu.querySelector('summary')?.focus();
}
```

La corrección permite:

- Evitar el cierre producido por interacciones dentro de un diálogo.
- Cerrar el menú cuando corresponde.
- Devolver el foco al elemento que permite abrirlo.

**Archivos relacionados:**

- src/app/shared/app-header.ts
- src/app/shared/wb-dialog.ts

**Resultado:**

La modificación fue incorporada y el frontend compiló correctamente.

La navegación mediante teclado y el manejo integral del foco deben comprobarse durante las pruebas de accesibilidad.

## 10. Correcciones de notificaciones

### 10.1. CF-21: Notificaciones del navegador

**Problema identificado:**

Los usuarios requerían avisos relacionados con las operaciones y actividades pendientes.

**Solución implementada:**

- Incorporación de avisos internos.
- Solicitud de permisos de notificación del navegador.
- Respeto de las preferencias del usuario.
- Representación de recordatorios y eventos relevantes.

**Archivo principal:**

src/app/core/notificaciones-dispositivo.ts

**Resultado:**

Se incorporaron mecanismos de notificación durante la utilización de la aplicación.

### 10.2. Limitaciones de las notificaciones

Las notificaciones implementadas dependen de las capacidades del navegador y de la ejecución de la aplicación.

No se implementó un servicio Web Push que garantice la recepción permanente de notificaciones con WorkBoard completamente cerrado.

Los correos electrónicos y procesos programados son administrados desde el backend.

## 11. Correcciones de compilación

### 11.1. CF-22: Archivo de estilos faltante

**Problema identificado:**

Durante la incorporación del menú de acciones se presentó un error de compilación relacionado con un archivo de estilos que no se encontraba disponible.

Código de error:

```text
NG2008
```

El archivo relacionado correspondía a:

```text
src/app/features/board/board-actions.css
```

**Solución implementada:**

- Incorporación del archivo CSS faltante.
- Verificación de su ubicación.
- Comprobación de la referencia utilizada por el componente.
- Nueva ejecución de la compilación.

**Resultado:**

El error dejó de presentarse y Angular generó correctamente los archivos de salida.

### 11.2. CF-23: Advertencia de presupuesto de estilos

**Problema identificado:**

El archivo de estilos de accesibilidad superó el presupuesto de advertencia establecido en Angular.

```text
src/app/shared/accessibility.css exceeded maximum budget.
Budget 8.00 kB was not met by 1.11 kB
with a total of 9.11 kB.
```

| Indicador | Valor |
|---|---:|
| Presupuesto de advertencia | 8.00 kB |
| Tamaño registrado | 9.11 kB |
| Exceso | 1.11 kB |

**Tratamiento:**

Se identificó y documentó la advertencia.

No se eliminaron funcionalidades de accesibilidad únicamente para reducir el tamaño del archivo.

Tampoco se modificó el presupuesto para ocultar la advertencia.

**Resultado:**

La compilación finalizó correctamente.

La advertencia continúa presente y no impide generar la aplicación.

### 11.3. Posibles mejoras posteriores

- Revisar reglas CSS duplicadas.
- Reorganizar estilos compartidos.
- Evaluar la distribución de estilos globales.
- Eliminar únicamente reglas que no se utilicen.
- Verificar que las optimizaciones no afecten la accesibilidad.

Estas actividades se consideran mejoras posteriores y no correcciones ya ejecutadas.

## 12. Correcciones para el despliegue

### 12.1. CF-24: Dirección pública de la API

**Problema identificado:**

Durante el desarrollo local, Angular utiliza la dirección:

```text
http://localhost:3000
```

Esta dirección no permite acceder al backend publicado desde otros dispositivos.

**Solución implementada:**

Se incorporó el archivo:

```text
frontend/configurar-api.cjs
```

El script obtiene la dirección del backend mediante:

```dotenv
WORKBOARD_API_URL=https://URL_REAL_BACKEND.onrender.com
```

La dirección anterior es ilustrativa y debe sustituirse por la URL realmente asignada.

El procedimiento contempla:

1. Leer la variable de entorno.
2. Verificar que exista.
3. Validar que utilice HTTPS.
4. Rechazar direcciones con credenciales.
5. Rechazar parámetros, fragmentos y rutas adicionales.
6. Generar el archivo de configuración de Angular.
7. Mantener habilitada la comunicación con la API real.

**Resultado:**

Se comprobó correctamente la sintaxis del script mediante:

```powershell
node --check frontend/configurar-api.cjs
```

La generación de la aplicación utilizando la URL definitiva permanece pendiente de validación durante el despliegue.

### 12.2. Separación de configuraciones

| Entorno | Dirección de la API |
|---|---|
| Desarrollo local | http://localhost:3000 |
| Despliegue | URL HTTPS del backend publicado |

El script de configuración debe ejecutarse durante la compilación del frontend desplegado.

No es necesario modificar manualmente la configuración local para continuar trabajando desde el computador.

### 12.3. Navegación en el alojamiento público

Angular utiliza navegación del lado del cliente.

Para permitir la recarga de rutas internas se requiere una regla de reescritura en el servicio de alojamiento.

| Campo | Valor |
|---|---|
| Source | /* |
| Destination | /index.html |
| Action | Rewrite |

Esta configuración debe realizarse al publicar el frontend en Render.

Su funcionamiento todavía debe verificarse.

### 12.4. Protección de secretos

La configuración del frontend solamente debe contener información que pueda ser conocida por el navegador.

No deben incorporarse:

- Contraseñas de PostgreSQL.
- Claves JWT del backend.
- Claves API de Brevo.
- Contraseñas de Gmail.
- Credenciales administrativas.

La URL de la API no constituye una credencial secreta.

## 13. Revisión de dependencias

### 13.1. CF-25: Auditoría de producción

Durante la preparación del despliegue se ejecutó una auditoría de las dependencias de producción del frontend.

Comando:

```powershell
npm.cmd --prefix frontend audit --omit=dev
```

Resultado:

```text
found 0 vulnerabilities
```

**Fecha:** 10 de diciembre de 2026.

La auditoría no reportó vulnerabilidades conocidas en las dependencias de producción al momento de su ejecución.

Este resultado no garantiza la ausencia de vulnerabilidades en el código desarrollado.

## 14. Archivos principales modificados

### 14.1. Componentes centrales

```text
src/app/
├── app.ts
├── app.html
├── app.routes.ts
└── core/
    ├── api/
    │   └── workboard-api.service.ts
    ├── accessibility.service.ts
    ├── invitacion-a8.ts
    ├── models.ts
    ├── notificaciones-dispositivo.ts
    ├── planificacion.ts
    └── workboard.store.ts
```

### 14.2. Páginas de autenticación

```text
src/app/features/auth/
├── login.page.ts
├── register.page.ts
├── recover.page.ts
└── invitation.page.ts
```

### 14.3. Espacio de trabajo

```text
src/app/features/
├── boards/
│   └── boards.page.ts
└── board/
    ├── board.page.ts
    ├── board.page.html
    └── board-actions.css
```

### 14.4. Componentes compartidos

```text
src/app/shared/
├── app-header.ts
├── accessibility-settings.ts
├── accessibility.css
├── password-rules.ts
├── profile-settings.ts
└── wb-dialog.ts
```

### 14.5. Configuración

```text
frontend/
├── configurar-api.cjs
└── tsconfig.app.json
```

Los archivos anteriores corresponden a los principales componentes relacionados con las correcciones realizadas.

## 15. Resultados de compilación

### 15.1. Comando ejecutado

Desde la raíz del repositorio:

```powershell
npm.cmd --prefix frontend run build
```

### 15.2. Resultados registrados

| Indicador | Resultado |
|---|---:|
| Tamaño inicial | 338.14 kB |
| Transferencia inicial estimada | 89.54 kB |
| Chunk del tablero | 119.38 kB |
| Chunk de tableros | 10.04 kB |
| Chunk de registro | 5.70 kB |
| Chunk de invitaciones | 5.53 kB |
| Chunk de inicio de sesión | 5.15 kB |
| Chunk de recuperación | 4.61 kB |
| Tiempo de compilación | 3.305 segundos |

**Estado:** Compilación satisfactoria con una advertencia no bloqueante.

Los resultados corresponden a la compilación registrada el 10 de diciembre de 2026.

El tiempo de compilación no representa el tiempo de respuesta de la aplicación durante su utilización.

### 15.3. Directorio generado

```text
frontend/dist/frontend/
```

El directorio exacto que debe publicarse se verificará durante el despliegue.

## 16. Estado de las correcciones

| ID | Estado |
|---|---|
| CF-01 | Integración local realizada. |
| CF-02 | Administración reactiva implementada. |
| CF-03 | Implementada; validación integral pendiente. |
| CF-04 | Implementada y compilada. |
| CF-05 | Condiciones de contraseña comprobadas de manera aislada. |
| CF-06 | Implementada; aceptación integral pendiente. |
| CF-07 | Compilada; validación mediante enlaces reales pendiente. |
| CF-08 | Compilada; validación desde otros dispositivos pendiente. |
| CF-09 | Implementada y compilada. |
| CF-10 | Adaptación de permisos implementada. |
| CF-11 | Implementada; validación funcional pendiente. |
| CF-12 | Implementada; pruebas completas de movimiento pendientes. |
| CF-13 | Implementada y observada durante pruebas locales. |
| CF-14 | Implementada y compilada. |
| CF-15 | Implementada; pruebas integrales pendientes. |
| CF-16 | Implementada; escenarios del backend comprobados de manera aislada. |
| CF-17 | Implementada; aceptación funcional pendiente. |
| CF-18 | Personalización incorporada. |
| CF-19 | Accesibilidad incorporada; evaluación integral pendiente. |
| CF-20 | Corrección incorporada y compilada. |
| CF-21 | Notificaciones incorporadas con las limitaciones indicadas. |
| CF-22 | Error de compilación resuelto. |
| CF-23 | Advertencia identificada y documentada. |
| CF-24 | Script incorporado y sintaxis comprobada. |
| CF-25 | Cero vulnerabilidades de producción reportadas. |

## 17. Pruebas pendientes

### 17.1. Autenticación y cuentas

- [ ] Registrar una cuenta de demostración.
- [ ] Comprobar los mensajes de validación.
- [ ] Verificar el inicio de sesión mediante código.
- [ ] Comprobar la recuperación de contraseña.
- [ ] Verificar la navegación después del cierre de sesión.
- [ ] Abrir una invitación con otra sesión iniciada.
- [ ] Aceptar una invitación desde otro dispositivo.

### 17.2. Espacio Kanban

- [ ] Crear, modificar y archivar tableros.
- [ ] Crear y reorganizar listas.
- [ ] Crear y modificar tarjetas.
- [ ] Mover tarjetas entre listas.
- [ ] Comprobar el comportamiento con WIP lleno.
- [ ] Copiar listas y tarjetas.
- [ ] Verificar responsables y etiquetas.
- [ ] Comprobar comentarios y checklists.
- [ ] Verificar filtros e historial.
- [ ] Restaurar elementos archivados.

### 17.3. Accesibilidad

- [ ] Verificar los temas claro y oscuro.
- [ ] Comprobar la selección automática del tema.
- [ ] Verificar el tamaño del texto hasta el 200 %.
- [ ] Comprobar el contraste de los elementos.
- [ ] Verificar la reducción de movimiento.
- [ ] Navegar mediante el teclado.
- [ ] Comprobar la visibilidad del foco.
- [ ] Verificar el comportamiento de los diálogos.
- [ ] Evaluar la conservación de preferencias.

### 17.4. Compatibilidad y rendimiento

- [ ] Comprobar Google Chrome.
- [ ] Comprobar Mozilla Firefox.
- [ ] Comprobar Microsoft Edge.
- [ ] Verificar la resolución mínima requerida.
- [ ] Medir la carga de un tablero con 100 tarjetas.
- [ ] Medir la actualización visible de las operaciones.
- [ ] Evaluar la facilidad de uso.

### 17.5. Despliegue

- [ ] Compilar con la URL pública del backend.
- [ ] Publicar Angular desde main.
- [ ] Verificar la regla de reescritura.
- [ ] Comprobar la comunicación con la API.
- [ ] Verificar CORS.
- [ ] Abrir enlaces de correo mediante la URL pública.
- [ ] Comprobar el acceso desde otro computador.

Los procedimientos completos se encuentran en el [informe general de pruebas](../../docs/PRUEBAS.md).

## 18. Recomendaciones de mantenimiento

Para futuras modificaciones del frontend se recomienda:

1. Mantener la arquitectura de componentes de Angular.
2. Centralizar las operaciones mediante WorkboardStore.
3. Utilizar el servicio API para las solicitudes HTTP.
4. Mantener la compatibilidad con los modelos del backend.
5. Evitar la duplicación innecesaria de controles.
6. Conservar la identidad visual de WorkBoard.
7. Mantener las opciones de accesibilidad.
8. Verificar las restricciones visuales según roles.
9. Ejecutar la compilación después de cada modificación relevante.
10. Realizar pruebas funcionales y de regresión.
11. Registrar las modificaciones mediante Git.
12. Integrar los cambios mediante Pull Requests.

No se deben modificar simultáneamente los contratos del frontend y backend sin coordinar los cambios correspondientes.

## 19. Limitaciones identificadas

- La interfaz depende de la disponibilidad del backend.
- Las notificaciones no equivalen a un servicio Web Push permanente.
- La advertencia de estilos de accesibilidad continúa presente.
- Las pruebas completas de compatibilidad se encuentran pendientes.
- Los tiempos de respuesta deben medirse en el entorno desplegado.
- Las mejoras de accesibilidad requieren una evaluación integral.
- El flujo completo de invitaciones y recuperación debe comprobarse con correos reales.
- La aplicación todavía requiere validación mediante una URL pública.

## 20. Conclusiones

Las correcciones realizadas en el frontend de WorkBoard permitieron mejorar la integración con el backend, la administración del estado, la organización de las acciones y la experiencia general de utilización.

La incorporación de mecanismos de personalización y accesibilidad permitió ampliar las opciones disponibles para los usuarios sin abandonar la identidad visual original del proyecto.

Las modificaciones relacionadas con la autenticación, las invitaciones y los archivados permitieron adaptar la interfaz a las nuevas funcionalidades implementadas en el servidor.

La compilación del frontend finalizó satisfactoriamente y la auditoría de dependencias de producción no reportó vulnerabilidades al momento de su ejecución.

La aplicación cuenta con las adaptaciones necesarias para iniciar el despliegue. Sin embargo, la aprobación definitiva requiere completar las pruebas funcionales, de accesibilidad, compatibilidad, rendimiento y aceptación.

## 21. Documentación relacionada

- [README principal](../../README.md)
- [Informe técnico del frontend](Informe.md)
- [Informe general del proyecto](../../docs/Informe.md)
- [Correcciones generales](../../docs/correccion.md)
- [Guía de despliegue](../../docs/DESPLIEGUE.md)
- [Informe de pruebas](../../docs/PRUEBAS.md)
- [Informe técnico del backend](../../backend/docs/Informe.md)
- [Correcciones del backend](../../backend/docs/correccion.md)

## 22. Referencias

- [Angular](https://angular.dev/)
- [Angular Signals](https://angular.dev/guide/signals)
- [Angular Router](https://angular.dev/guide/routing)
- [Angular HttpClient](https://angular.dev/guide/http)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [RxJS](https://rxjs.dev/)
- [MDN — CSS](https://developer.mozilla.org/es/docs/Web/CSS)
- [MDN — Notifications API](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API)
- [W3C — WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/)
- [Render — Static Sites](https://render.com/docs/static-sites)
- Documento de requisitos del proyecto WorkBoard.
- Prototipos originales de la interfaz.
- Registros de compilación y comprobaciones del proyecto.
