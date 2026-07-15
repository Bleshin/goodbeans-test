# GoodBeans

Proyecto de practica: un CRUD de productos de cafe con login y roles.
Backend en .NET 10 con Dapper, base de datos SQL Server y el frontend en React con DaisyUI.

Hay dos tipos de usuario: el Admin puede crear, editar y borrar productos, y el User normal solo ve el listado.

## Como correrlo

Necesitas tener instalado el SDK de .NET 10, Node y SQL Server (yo uso SQL Express).

**1.** Ejecuta `database/schema.sql` en tu SQL Server (con SSMS o como prefieras). Eso crea la base con todo y datos de prueba.

**2.** Levanta la API:

```
cd backend
dotnet run --project GoodBeans.API
```

Queda en http://localhost:5000. Si tu instancia de SQL no es `localhost\SQLEXPRESS`, ajusta la cadena de conexion en `GoodBeans.API/appsettings.json`.

**3.** En otra terminal, el frontend:

```
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173 y listo.

## Usuarios de prueba

- `admin@goodbeans.com` / `admin123` → Admin
- `user@goodbeans.com` / `user123` → solo lectura

Nota: las credenciales estan ahi solo porque es un proyecto de prueba, obviamente no se hace esto en algo real.
