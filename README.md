# Manual de Usuario - App Universidad

Esta aplicación ha sido diseñada para facilitar la gestión académica y científica de la universidad. A través de ella, podrá administrar facultades, carreras, investigadores y sus proyectos de investigación de manera sencilla.

## Índice
1. [Barra de Navegación](#barra-de-navegación)
2. [Inicio y Configuración](#1-inicio-y-configuración)
3. [Gestión de Facultades](#2-gestión-de-facultades)
   - [Búsqueda de Facultades](#búsqueda-de-facultades)
   - [Registro de Facultades](#registro-de-facultades)
   - [Gestión de Carreras](#gestión-de-carreras)
4. [Gestión de Investigadores](#3-gestión-de-investigadores)
   - [Registro de Investigador](#registro-de-investigador)
   - [Búsqueda y Perfil del Investigador](#búsqueda-y-perfil-del-investigador)
5. [Gestión de Investigaciones](#4-gestión-de-investigaciones)
   - [Registro de Proyectos](#registro-de-proyectos)
   - [Búsqueda de Proyectos](#búsqueda-de-proyectos)
6. [Consejos de Uso](#consejos-de-uso)

---

## Barra de Navegación
En la parte inferior de la pantalla encontrará cuatro botones principales para moverse por la aplicación:
1.  **Inicio (Ícono de Universidad):** Configuración técnica inicial.
2.  **Facultades (Ícono de Carpeta):** Gestión de unidades académicas y sus carreras.
3.  **Investigadores (Ícono de Graduado):** Administración del personal científico.
4.  **Investigaciones (Ícono de Conocimiento):** Control de proyectos y equipos de trabajo.

---

## 1. Inicio y Configuración
Al abrir la aplicación, verá la pantalla de bienvenida.
- **Configuración de Servidor:** Esta sección es fundamental para que la app pueda conectarse a la base de datos. 
  - Deberá ingresar la dirección "IP" o "URL" que le proporcione el administrador del sistema.
  - Presione **"Guardar IP"** para establecer la conexión. Sin este paso, la aplicación no podrá mostrar ni guardar información.

---

## 2. Gestión de Facultades
En esta sección se administra todo lo relacionado con las facultades y sus programas de estudio.

### Búsqueda de Facultades
- Muestra una lista de todas las facultades registradas.
- Puede usar la barra de búsqueda en la parte superior para escribir el nombre o las siglas de una facultad y encontrarla rápidamente.
- **Ver Detalles:** Si presiona sobre una facultad, entrará a una pantalla donde podrá ver su información completa (Decano, teléfono, correo) y la lista de carreras que ofrece.

### Registro de Facultades
- Use el botón **"Registrar Facultad"** para agregar una nueva entidad.
- Los campos marcados con un asterisco (*) son obligatorios.
- Deberá ingresar el nombre completo, sus siglas (ejemplo: FIUDV), el nombre del Decano actual y sus datos de contacto.

### Gestión de Carreras
Dentro de la pantalla de una facultad específica:
- **Editar Facultad:** Presione el ícono del lápiz para modificar los datos de la facultad. No olvide presionar "Guardar Cambios".
- **Ver Carreras:** Se listan todos los programas académicos de esa facultad.
- **Editar Carrera:** Puede cambiar el nombre o la duración de una carrera existente presionando el ícono del lápiz junto a ella.
- **Nueva Carrera:** Presione **"Registrar Nueva Carrera"** para añadir un programa, indicando su nombre y cuántos años dura.

---

## 3. Gestión de Investigadores
Aquí se lleva el registro detallado de los profesionales dedicados a la investigación.

### Registro de Investigador
- Permite crear el perfil de un nuevo profesional.
- Deberá completar datos como Nombres, Apellidos, CUI (DPI), fecha de nacimiento y dirección.
- Es muy importante seleccionar la **Facultad de Adscripción**, que es la unidad a la que pertenece el investigador.
- Puede incluir un "Título Inicial" (ejemplo: Licenciatura en Química) al momento del registro.

### Búsqueda y Perfil del Investigador
- Ingrese el número de **CUI (13 dígitos)** en el buscador para localizar a una persona específica.
- Una vez encontrado, podrá ver su ficha completa.
- **Actualizar Datos:** Puede editar la información personal o de contacto usando los íconos del lápiz en cada sección.
- **Títulos Académicos:** En la sección final, puede ver los títulos del investigador. Para agregar uno nuevo (ejemplo: una nueva Maestría), presione el ícono de "+" azul, elija el nivel y escriba el nombre del título.

---

## 4. Gestión de Investigaciones
Esta sección permite controlar el ciclo de vida de los proyectos científicos.

### Registro de Proyectos
- Para iniciar un nuevo proyecto, presione **"Registrar Proyecto"**.
- Ingrese el título, la fecha en que se realizará y el tiempo estimado de duración.
- **Responsables:** Debe seleccionar primero la facultad y luego elegir quién será el **Investigador Responsable**.
- **Equipo de Trabajo:** Puede añadir a otros investigadores como colaboradores presionando el ícono de "+" en la sección de equipo.

### Búsqueda de Proyectos
- Permite buscar investigaciones por su título.
- **Filtros Avanzados:** Puede filtrar los resultados para ver solo proyectos de una facultad determinada o donde participe un investigador específico.
- **Agregar Miembros:** Si un proyecto ya está en marcha y desea incorporar a alguien más, presione el botón **"+ Agregar Miembro"** en la tarjeta del proyecto, seleccione la facultad de la persona y luego su nombre.

---

## Consejos de Uso
- **Refrescar Información:** En las listas (como la de facultades), puede deslizar el dedo hacia abajo para actualizar los datos desde el servidor.
- **Campos Obligatorios (*):** Si intenta guardar y la app no se lo permite, revise que todos los espacios con asterisco estén llenos correctamente.
- **Fechas:** Ingrese las fechas siempre en formato de día, mes y año (ejemplo: 25/12/1985). La aplicación le ayudará automáticamente con las barras divisorias.
- **CUI:** Este campo siempre debe tener 13 números exactos.
