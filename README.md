# 📅 Horario App | Schedule Management System

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?style=for-the-badge&logo=prisma)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase)
![TailwindCSS](https://img.shields.io/badge/Tailwind-4-38B2AC?style=for-the-badge&logo=tailwind-css)

**Sistema de gestión de horarios y tareas con autenticación de usuarios**

[English](#english) | [Español](#español)

</div>

---

## Español

### 🚀 Descripción

**Horario App** es una aplicación web moderna para gestionar horarios, tareas y procesos de trabajo. Permite a los usuarios registrar actividades, generar reportes y exportar datos a Excel.

### ✨ Características

- 🔐 **Autenticación segura** - Sistema de login con roles (Admin/Usuario)
- 📋 **Gestión de horarios** - Crear, editar y eliminar registros de trabajo
- 📊 **Reportes con filtros** - Genera reportes por rango de fechas
- 🖨️ **Impresión profesional** - Exporta reportes en formato PDF
- 📁 **Exportación Excel** - Descarga datos en formato CSV
- 📱 **Diseño responsivo** - Funciona en desktop y móvil
- ☁️ **Base de datos en la nube** - PostgreSQL en Supabase

### 🛠️ Tecnologías

| Frontend | Backend | Base de Datos |
|----------|---------|---------------|
| Next.js 16 | Server Actions | PostgreSQL |
| TypeScript | Prisma ORM | Supabase |
| Tailwind CSS 4 | NextAuth.js | - |

### 📦 Instalación

```bash
# Clonar repositorio
git clone https://github.com/Isaacmirex/horario_app.git
cd horario_app

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Generar cliente Prisma
npx prisma generate

# Sincronizar base de datos
npx prisma db push

# Iniciar servidor de desarrollo
npm run dev
```

### ⚙️ Variables de Entorno

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
AUTH_SECRET="tu-secreto-seguro"
```

### 👤 Autor

**Isaac Romero** - [@Isaacmirex](https://github.com/Isaacmirex)

---

## English

### 🚀 Description

**Horario App** is a modern web application for managing schedules, tasks, and work processes. It allows users to record activities, generate reports, and export data to Excel.

### ✨ Features

- 🔐 **Secure Authentication** - Login system with roles (Admin/User)
- 📋 **Schedule Management** - Create, edit, and delete work records
- 📊 **Filtered Reports** - Generate reports by date range
- 🖨️ **Professional Printing** - Export reports in PDF format
- 📁 **Excel Export** - Download data in CSV format
- 📱 **Responsive Design** - Works on desktop and mobile
- ☁️ **Cloud Database** - PostgreSQL on Supabase

### 🛠️ Technologies

| Frontend | Backend | Database |
|----------|---------|----------|
| Next.js 16 | Server Actions | PostgreSQL |
| TypeScript | Prisma ORM | Supabase |
| Tailwind CSS 4 | NextAuth.js | - |

### 📦 Installation

```bash
# Clone repository
git clone https://github.com/Isaacmirex/horario_app.git
cd horario_app

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your credentials

# Generate Prisma client
npx prisma generate

# Sync database
npx prisma db push

# Start development server
npm run dev
```

### ⚙️ Environment Variables

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
AUTH_SECRET="your-secure-secret"
```

### 👤 Author

**Isaac Romero** - [@Isaacmirex](https://github.com/Isaacmirex)

---

<div align="center">

⭐ **¡Dale una estrella si te fue útil! | Star this repo if you found it useful!** ⭐

</div>
