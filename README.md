

# ✨ Proyecto Base: Template de API con NestJS, TypeORM y Autenticación Completa


Este proyecto sirve como una plantilla (template) robusta y bien estructurada para el desarrollo de APIs RESTful utilizando NestJS, TypeORM y PostgreSQL. Ha sido diseñado siguiendo las mejores prácticas en el desarrollo de aplicaciones del lado del servidor

# 🚀 Características y Tecnologías Principales
Este template integra y demuestra el uso de las siguientes características, basado en las secciones de aprendizaje:

Base de Datos y ORM (TypeORM - PostgreSQL)
Configuración y Gestión de Base de Datos: Establece la conexión y el manejo con PostgreSQL.

Diseño y Gestión de Relaciones: Implementa y gestiona relaciones complejas entre entidades utilizando TypeORM, asegurando la integridad de los datos.

Estrategias de Carga de Archivos: Incluye mecanismos para la gestión y carga de archivos, ideal para subir imágenes de productos, avatares, etc.

Autenticación y Autorización Avanzada
Gestión de Usuarios: Creación y almacenamiento seguro de usuarios, incluyendo cifrado de contraseñas.

Autenticación de Usuarios: Implementación de un flujo de login seguro.

Nest Authentication con Passport & JWT: Utiliza la estrategia Passport-JWT para la autenticación basada en tokens.

JWTStrategy: Configuración de la estrategia JWT para la validación y extracción de información del token.

Generación de JWT: Mecanismos para la emisión y refresco de JSON Web Tokens.

Rutas Privadas (Guards): Protección de endpoints mediante guards personalizados para asegurar que solo usuarios autenticados y autorizados puedan acceder.

Decoradores Personalizados (GetUser): Creación de decoradores para extraer fácilmente la información del usuario autenticado en los controladores, promoviendo un código más limpio y reutilizable.

Módulos Asíncronos: Configuración de módulos asíncronos para una inicialización más flexible y eficiente de servicios (ej. JwtModule.registerAsync).

---

## 💻 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

* **Node.js** (versión LTS recomendada)
* **npm** (o Yarn/pnpm)
* **Docker** y **Docker Compose** (para levantar la base de datos)

---

## 🛠️ Configuración Inicial

Sigue estos pasos para obtener una copia funcional del proyecto en tu máquina local.

### 1. Clonar el Repositorio
*(Este paso es implícito, se asume que ya lo tienes)*

### 2. Instalación de Dependencias

Instala todas las dependencias del proyecto:

```bash
npm install

cp .env.template .env
```


4. Levantar la Base de Datos
Usa docker-compose para iniciar el contenedor de la base de datos PostgreSQL:
```bash
docker-compose up -d
```

5. Inicializar con Datos de Prueba (SEED)
Para poblar la base de datos con datos iniciales (usuarios, productos, etc.), accede al endpoint del seed una vez que el servidor esté en funcionamiento:
```bash
GET http://localhost:3000/api/seed
```

6. Ejecutar el Servidor
Inicia la aplicación en modo desarrollo. Esto incluye observación de archivos (hot-reload):
```bash
npm run start:dev
```
La API estará disponible en http://localhost:3000/api.

⚙️ Gestión de Migraciones (TypeORM)
Las migraciones son esenciales para gestionar cambios en la estructura de la base de datos de manera controlada.

1. Scripts de TypeORM
Para poder ejecutar los comandos de migración, asegúrate de que tu archivo package.json contenga los siguientes scripts en la sección "scripts":

// En tu package.json, dentro de la sección "scripts":
```bash
"typeorm": "ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js -d ./src/orm.config.ts",
"migration:generate": "npm run typeorm migration:generate",
"migration:run": "npm run typeorm migration:run",
"migration:revert": "npm run typeorm migration:revert"
```

2. Archivo de Configuración (orm.config.ts)
Asegúrate de tener un archivo de configuración (orm.config.ts o similar) en la raíz de tu proyecto para que TypeORM CLI sepa cómo conectarse.

Importante: Asegúrate de que synchronize esté en false para entornos de producción.

3. Ejemplo: Renombrar una Tabla
Si, por ejemplo, necesitas renombrar una tabla (ej. de product a products):

a. Generar la Migración
Este comando crea un archivo que contiene el código SQL necesario:
```bash
npm run migration:generate ./src/migration/RenameProductTable
```
b. Ejecutar la Migración
Aplica el cambio a la base de datos:
```bash
npm run migration:run
```