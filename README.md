# ✨ KILLA - Sistema de Gestión de Joyas Personalizadas# Sistema de Registro de Personas - Supabase



Un sistema completo para el registro, edición y eliminación de joyas personalizadas usando Supabase como base de datos. Ideal para tiendas de joyería que ofrecen piezas exclusivas y personalizadas.Un sistema completo para el registro, edición y eliminación de personas usando Supabase como base de datos.



## 🚀 Características## 🚀 Características



- ✅ **Formulario de registro** con validación completa para joyas- ✅ **Formulario de registro** con validación completa

- ✅ **Tabla dinámica** con catálogo completo de joyas  - ✅ **Tabla dinámica** con todas las personas registradas  

- ✅ **Modal de edición** para actualizar datos de productos- ✅ **Modal de edición** para actualizar datos

- ✅ **Confirmación de eliminación** con modal de seguridad- ✅ **Confirmación de eliminación** con modal

- ✅ **Búsqueda en tiempo real** por nombre, tipo o material- ✅ **Búsqueda en tiempo real** por cualquier campo

- ✅ **Notificaciones** de éxito y error- ✅ **Notificaciones** de éxito y error

- ✅ **Diseño responsive** para móviles y desktop- ✅ **Diseño responsive** para móviles y desktop

- ✅ **Conexión Ajax** con Supabase- ✅ **Conexión Ajax** con Supabase

- ✅ **Validación de datos** en frontend y backend- ✅ **Validación de datos** en frontend y backend

- ✅ **Gestión de stock** en tiempo real

- ✅ **Opciones de personalización** para cada joya## 📋 Campos de Persona



## 💎 Campos de Joya- **Nombres** (obligatorio, 2-50 caracteres)

- **Apellidos** (obligatorio, 2-50 caracteres)  

- **Nombre del Producto** (obligatorio, 3-100 caracteres)- **Cédula de Identidad** (obligatorio, único, 7-10 dígitos)

- **Tipo de Joya** (obligatorio: Collar, Manilla, Arete, Accesorio Personalizado)- **Email** (obligatorio, único, formato válido)

- **Material** (obligatorio: Oro, Plata, Acero Inoxidable, etc.)- **Teléfono** (obligatorio, formato válido)

- **Precio en Bolívares** (obligatorio, valor decimal)- **Fecha de Nacimiento** (obligatorio, no futura)

- **Stock Disponible** (obligatorio, cantidad numérica)- **Dirección** (obligatorio, mínimo 10 caracteres)

- **Descripción Detallada** (obligatorio, características y detalles)

- **Opciones de Personalización** (opcional, grabados, colores, tamaños)## 🛠️ Tecnologías Utilizadas



## 🛠️ Tecnologías Utilizadas- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)

- **Backend**: Supabase (PostgreSQL)

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)- **Estilos**: CSS moderno con gradientes y animaciones

- **Backend**: Supabase (PostgreSQL)- **Base de Datos**: PostgreSQL con triggers y funciones

- **Estilos**: CSS moderno con gradientes y animaciones

- **Base de Datos**: PostgreSQL con triggers y funciones## 📁 Estructura del Proyecto



## 📁 Estructura del Proyecto```

RegistroPersonas/

```├── index.html              # Página principal

RegistroPersonas/├── styles.css              # Estilos y diseño

├── index.html              # Página principal - KILLA Joyas├── config.js               # Configuración de Supabase

├── styles.css              # Estilos y diseño elegante├── supabaseConnection.js   # Módulo de conexión y CRUD

├── config.js               # Configuración de Supabase├── app.js                  # Lógica principal de la aplicación

├── supabaseConnection.js   # Módulo de conexión y CRUD├── database_setup.sql      # Scripts de creación de BD

├── app.js                  # Lógica principal de la aplicación└── README.md              # Documentación

├── database_setup.sql      # Scripts de creación de BD para joyas```

└── README.md              # Documentación

```## ⚙️ Configuración



## ⚙️ Configuración### 1. Configurar Supabase



### 1. Configurar Supabase1. **Crear cuenta en Supabase**: [https://supabase.com](https://supabase.com)

2. **Crear nuevo proyecto**

1. **Crear cuenta en Supabase**: [https://supabase.com](https://supabase.com)3. **Obtener credenciales**:

2. **Crear nuevo proyecto**   - URL del proyecto

3. **Obtener credenciales**:   - Clave anónima (anon key)

   - URL del proyecto

   - Clave anónima (anon key)### 2. Configurar Base de Datos



### 2. Configurar Base de Datos1. **Ejecutar script SQL**:

   - Copia el contenido de `database_setup.sql`

1. **Ejecutar script SQL**:   - Pega en el SQL Editor de Supabase

   - Copia el contenido de `database_setup.sql`   - Ejecuta el script

   - Pega en el SQL Editor de Supabase

   - Ejecuta el script2. **Verificar tabla creada**:

   - Ve a "Table Editor" en Supabase

2. **Verificar tabla creada**:   - Confirma que existe la tabla `personas`

   - Ve a "Table Editor" en Supabase

   - Confirma que existe la tabla `joyas`### 3. Configurar Aplicación



### 3. Configurar Aplicación1. **Editar `config.js`**:

```javascript

1. **Editar `config.js`**:const SUPABASE_CONFIG = {

```javascript    url: 'https://tu-proyecto.supabase.co',

const SUPABASE_CONFIG = {    key: 'tu-clave-anonima-aquí',

    url: 'https://tu-proyecto.supabase.co',    // ... resto de la configuración

    key: 'tu-clave-anonima-aquí',};

    // ... resto de la configuración```

};

```2. **Configurar RLS (Row Level Security)**:

   - En Supabase ve a "Authentication" → "Policies"

2. **Configurar RLS (Row Level Security)**:   - Configura políticas según tus necesidades de seguridad

   - En Supabase ve a "Authentication" → "Policies"

   - Configura políticas según tus necesidades de seguridad## 🚀 Instalación y Uso



## 🚀 Instalación y Uso### Opción 1: Servidor Local

```bash

### Opción 1: Servidor Local# Usar Python 3

```bashpython -m http.server 8000

# Usar Python 3

python -m http.server 8000# Usar Node.js (si tienes http-server instalado)

npx http-server

# Usar Node.js (si tienes http-server instalado)

npx http-server# Usar PHP

php -S localhost:8000

# Usar PHP```

php -S localhost:8000

```### Opción 2: Abrir Directamente

- Simplemente abre `index.html` en tu navegador

### Opción 2: Abrir Directamente- **Nota**: Algunas funciones pueden no funcionar debido a CORS

- Simplemente abre `index.html` en tu navegador

- **Nota**: Algunas funciones pueden no funcionar debido a CORS### Opción 3: Deploy en Vercel/Netlify

1. Sube el proyecto a GitHub

### Opción 3: Deploy en Vercel/Netlify2. Conecta con Vercel o Netlify

1. Sube el proyecto a GitHub3. Configura las variables de entorno si es necesario

2. Conecta con Vercel o Netlify

3. Configura las variables de entorno si es necesario## 📖 Uso de la Aplicación



## 📖 Uso de la Aplicación### Registrar Persona

1. Llena el formulario con todos los campos requeridos

### Agregar Nueva Joya2. Haz clic en "Registrar Persona"

1. Llena el formulario con todos los campos requeridos3. Verifica la notificación de éxito

2. Especifica el tipo, material y opciones de personalización4. La tabla se actualizará automáticamente

3. Haz clic en "Registrar Joya"

4. Verifica la notificación de éxito### Editar Persona

5. El catálogo se actualizará automáticamente1. En la tabla, haz clic en "✏️ Editar"

2. Se abrirá un modal con los datos actuales

### Editar Joya3. Modifica los campos necesarios

1. En la tabla, haz clic en "✏️ Editar"4. Haz clic en "Guardar Cambios"

2. Se abrirá un modal con los datos actuales de la joya

3. Modifica los campos necesarios### Eliminar Persona

4. Haz clic en "Guardar Cambios"1. En la tabla, haz clic en "🗑️ Eliminar"

2. Confirma la eliminación en el modal

### Eliminar Joya3. La persona será eliminada permanentemente

1. En la tabla, haz clic en "🗑️ Eliminar"

2. Confirma la eliminación en el modal de seguridad### Buscar Personas

3. La joya será eliminada permanentemente del catálogo1. Usa la caja de búsqueda en la parte superior de la tabla

2. La búsqueda es en tiempo real

### Buscar Joyas3. Busca por nombres, apellidos, cédula o email

1. Usa la caja de búsqueda en la parte superior de la tabla

2. La búsqueda es en tiempo real## 🔧 Personalización

3. Busca por nombre, tipo de joya o material

### Cambiar Campos de Validación

## 🔧 PersonalizaciónEdita `APP_CONFIG.validation` en `config.js`:

```javascript

### Tipos de Joyas Disponiblesvalidation: {

- **Collar**: Piezas para el cuello    minNameLength: 2,

- **Manilla**: Brazaletes y pulseras    maxNameLength: 50,

- **Arete**: Accesorios para orejas    cedulaPattern: /^[0-9]{7,10}$/,

- **Accesorio Personalizado**: Otras piezas personalizadas    phonePattern: /^[0-9+\-\s()]+$/,

    emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/

### Materiales Comunes}

- Oro (varios quilates)```

- Plata (Ley 925, 950)

- Acero Inoxidable### Modificar Estilos

- Platino- Edita `styles.css` para cambiar colores, fuentes y animaciones

- Otros materiales preciosos- Los gradientes están definidos en las clases `.btn-*`

- El responsive está configurado con media queries

### Cambiar Estilos

- Edita `styles.css` para cambiar colores, fuentes y animaciones### Agregar Nuevos Campos

- Los gradientes están definidos en las clases `.btn-*`1. Modifica la tabla en Supabase

- El responsive está configurado con media queries2. Actualiza `database_setup.sql`

3. Agrega campos en `index.html`

### Agregar Nuevos Campos4. Actualiza validaciones en `supabaseConnection.js`

1. Modifica la tabla en Supabase

2. Actualiza `database_setup.sql`## 🔒 Seguridad

3. Agrega campos en `index.html`

4. Actualiza validaciones en `supabaseConnection.js`### Validaciones Implementadas

- **Frontend**: Validación HTML5 + JavaScript

## 🔒 Seguridad- **Backend**: Constraints de PostgreSQL

- **Sanitización**: Escape de HTML para prevenir XSS

### Validaciones Implementadas- **Validación de tipos**: Patrones regex para email, teléfono, cédula

- **Frontend**: Validación HTML5 + JavaScript

- **Backend**: Constraints de PostgreSQL### Configuración RLS (Row Level Security)

- **Sanitización**: Escape de HTML para prevenir XSS```sql

- **Validación de tipos**: Patrones regex para precios y cantidades-- Ejemplo de política básica

ALTER TABLE personas ENABLE ROW LEVEL SECURITY;

### Configuración RLS (Row Level Security)

```sqlCREATE POLICY "Permitir operaciones autenticadas" ON personas

-- Ejemplo de política básica    FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE joyas ENABLE ROW LEVEL SECURITY;```



CREATE POLICY "Permitir operaciones en joyas" ON joyas## 🐛 Solución de Problemas

    FOR ALL USING (true);

```### Error: "Configuración de Supabase no encontrada"

- Verifica que `config.js` esté cargado correctamente

## 🐛 Solución de Problemas- Confirma que las credenciales son correctas



### Error: "Configuración de Supabase no encontrada"### Error: "tabla personas no existe"  

- Verifica que `config.js` esté cargado correctamente- Ejecuta el script `database_setup.sql` en Supabase

- Confirma que las credenciales son correctas- Verifica que el nombre de la tabla coincida en `config.js`



### Error: "tabla joyas no existe"  ### Error de CORS

- Ejecuta el script `database_setup.sql` en Supabase- Usa un servidor local (no abras index.html directamente)

- Verifica que el nombre de la tabla coincida en `config.js`- Configura CORS en Supabase si es necesario



### Error de CORS### La tabla no carga datos

- Usa un servidor local (no abras index.html directamente)- Abre las herramientas de desarrollador (F12)

- Configura CORS en Supabase si es necesario- Revisa errores en la consola

- Verifica la conexión a internet

### El catálogo no carga joyas

- Abre las herramientas de desarrollador (F12)## 📊 Funciones de Base de Datos

- Revisa errores en la consola

- Verifica la conexión a internet### Búsqueda Avanzada

```sql

## 📊 Operaciones Disponibles-- Buscar personas por texto

SELECT * FROM search_personas('juan');

### Agregar Joya

- Guardar nueva joya en la tabla `joyas`-- Obtener personas por rango de edad  

- Validar que no existan duplicados por nombreSELECT * FROM get_personas_by_age_range(18, 65);

- Actualizar stock automáticamente```



### Editar Joya### Estadísticas

- Modificar cualquier campo de la joya```sql

- Mantener histórico de cambios si es necesario-- Ver estadísticas generales

- Actualizar stock en tiempo realSELECT * FROM personas_stats;



### Eliminar Joya-- Ver personas con edad calculada

- Eliminar joya del catálogoSELECT * FROM personas_with_age;

- Confirmación de seguridad obligatoria```

- Actualización inmediata de la tabla

### Auditoría

### Buscar y Filtrar- Todos los cambios se registran en `personas_audit`

- Búsqueda por nombre completo o parcial- Incluye datos anteriores y nuevos

- Filtro por tipo de joya- Rastrea usuario y timestamp

- Filtro por material

- Orden por precio o fecha## 🤝 Contribución



## 🤝 Contribución1. Fork el proyecto

2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)

1. Fork el proyecto3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)

2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)4. Push a la rama (`git push origin feature/AmazingFeature`)

3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)5. Abre un Pull Request

4. Push a la rama (`git push origin feature/AmazingFeature`)

5. Abre un Pull Request## 📄 Licencia



## 📄 LicenciaEste proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.



Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.## 📞 Soporte



## 📞 SoporteSi tienes problemas o preguntas:

1. Revisa la documentación de [Supabase](https://supabase.com/docs)

Si tienes problemas o preguntas:2. Abre un issue en el repositorio

1. Revisa la documentación de [Supabase](https://supabase.com/docs)3. Consulta los logs en la consola del navegador

2. Abre un issue en el repositorio

3. Consulta los logs en la consola del navegador---



---**¡Desarrollado con ❤️ para el aprendizaje de nuevas tendencias en programación!**

**✨ KILLA - Joyas Personalizadas ✨**
**¡Lujo y elegancia en cada pieza! Desarrollado con ❤️**
