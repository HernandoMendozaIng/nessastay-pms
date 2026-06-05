# NessaStay PMS 🏨

NessaStay es un **Property Management System (PMS)** moderno y Multi-Tenant (SaaS) diseñado para la gestión integral de hoteles y propiedades. 

El sistema está construido con un enfoque en la experiencia de usuario (UX/UI), utilizando tecnologías modernas para ofrecer una interfaz fluida, rápida y accesible.

## 🚀 Tecnologías Principales
- **Framework:** React + Vite
- **Lenguaje:** TypeScript
- **Estilos:** Tailwind CSS + Variables CSS personalizadas (Glassmorphism & iOS Design)
- **Componentes:** Shadcn UI + Radix UI
- **Animaciones:** Framer Motion
- **Iconografía:** Lucide React

## 📋 Módulos y Estado Actual del Proyecto

El sistema ya cuenta con una arquitectura base muy sólida de Control de Acceso Basado en Roles (RBAC) y múltiples módulos operativos y de configuración.

### 1. Sistema de Autenticación y Roles (Implementado)
Cuenta con una matriz de permisos robusta (`ProtectedRoute`) y diferentes tipos de usuarios:
- **Super Admin (Desarrollador)**: Gestión global del SaaS.
- **Tenant Admin (Administrador de Hotel)**: Gestión total de una propiedad.
- **Sub-Administrador**: Operaciones restringidas por sede.
- **Roles Operativos**: Recepcionista, Ama de Llaves, Mesero, Chef.

### 2. Módulos Operativos (Vistas/Interfaces implementadas)
- **Dashboard (Centro de Mando)**: KPIs, gráficas y resumen operativo.
- **Check-in y Reservas**: Gestión de llegadas, asignación de habitaciones.
- **Housekeeping (Limpieza)**: Control de estado de habitaciones.
- **Restaurant POS**: Punto de venta para el restaurante del hotel.
- **Caja (Cashier)**: Gestión de pagos y facturación.
- **Logbook (Bitácora)**: Registro de novedades del turno.
- **Tickets**: Sistema de soporte y mantenimiento interno.
- **Settings**: Configuración de propiedades, tarifas, usuarios y documentos.

### 3. Módulos de Super Admin (SaaS)
- **Panel de Super Admin**: Gestión de inquilinos (Tenants), suscripciones, planes de pago y auditoría global.

## 🛠️ Puntos a Mejorar y Próximos Pasos (Deuda Técnica / UX)

A continuación, se listan las oportunidades de mejora detectadas en la base de código actual:

1. **Optimización de Pantalla de Login**: Las cuentas "Demo" (acceso rápido) ocupan demasiado espacio visual. En producción, estas deben ser removidas u ocultadas detrás de un modo "Desarrollador" para no abrumar al usuario final.
2. **Accesibilidad (Contraste de Colores)**: El azul primario (`hsl(215 90% 56%)`) es muy vibrante. Hay que verificar que el texto blanco sobre este fondo pase las pruebas de accesibilidad (WCAG AA).
3. **Rendimiento Visual (Glassmorphism)**: Los efectos de desenfoque (`backdrop-filter`) pueden causar lentitud en dispositivos antiguos. Se debe asegurar un color de fondo sólido como plan de contingencia (fallback).
4. **Diseño en Pantallas Extra Anchas**: El `Dashboard` tiene un límite de `1600px`. Sería útil revisar cómo se adaptan las gráficas para que no se vean demasiado estiradas en monitores ultra-wide.
5. **Conexión con el Backend**: Gran parte de la lógica actual está en contextos (`AuthContext`, etc.) y mocks. El siguiente paso crítico es conectar los módulos con una base de datos real y un API Backend.

## 👨‍💻 Colaboradores
- **@Juanj020** (Colaborador / Desarrollador)
