# Task Management Application

A full-stack task management app built with **Angular 17** (frontend) and **.NET 8 Web API** (backend) backed by **SQL Server**.

---

## Project Structure

```
task-management/
├── backend/                  # .NET 8 Web API
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   └── TasksController.cs
│   ├── Data/
│   │   └── AppDbContext.cs
│   ├── Models/
│   │   ├── Entities.cs
│   │   └── DTOs.cs
│   ├── Services/
│   │   ├── AuthService.cs
│   │   └── TaskService.cs
│   ├── Program.cs
│   ├── appsettings.json
│   └── TaskManagement.API.csproj
│
├── frontend/                 # Angular 17 (standalone components)
│   └── src/app/
│       ├── components/
│       │   ├── login/
│       │   ├── task-list/
│       │   └── task-form/
│       ├── services/
│       │   ├── auth.service.ts
│       │   └── task.service.ts
│       ├── guards/auth.guard.ts
│       ├── interceptors/auth.interceptor.ts
│       └── models/task.model.ts
│
└── database/
    └── setup.sql             # DB creation + seed script
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| .NET SDK | 8.0+ |
| Node.js | 18+ |
| Angular CLI | 17+ |
| SQL Server | 2019+ / Express |

---

## Quick Start

### 1. Database

Open **SQL Server Management Studio (SSMS)** or run via `sqlcmd`:

```bash
sqlcmd -S (localdb)\\MSSQLLocalDB -E -i database/setup.sql
```

This creates the `TaskManagementDB` database with seeded users and sample tasks.

**Default credentials** (password: `password123`):
- `admin` / `password123`
- `john`  / `password123`
- `jane`  / `password123`

---

### 2. Backend (.NET API)

```bash
cd backend

# Restore packages
dotnet restore

# Update connection string in appsettings.json if needed:
# "Server=(localdb)\\MSSQLLocalDB;Database=TaskManagementDB;..."

# Run the API
dotnet run
```

API runs at: `https://localhost:58435`  
Swagger UI:  `https://localhost:58435/swagger`

---

### 3. Frontend (Angular)

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
ng serve
```

App runs at: `http://localhost:4200`


---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | ❌ | Login and get JWT |
| GET | `/api/tasks` | ✅ | List tasks (filter/sort) |
| GET | `/api/tasks/{id}` | ✅ | Get task by ID |
| POST | `/api/tasks` | ✅ | Create task |
| PUT | `/api/tasks/{id}` | ✅ | Update task |
| DELETE | `/api/tasks/{id}` | ✅ | Delete task |
| PATCH | `/api/tasks/{id}/toggle` | ✅ | Toggle complete |

### Query Parameters (GET /api/tasks)

| Param | Values | Description |
|-------|--------|-------------|
| `priority` | `Low`, `Medium`, `High` | Filter by priority |
| `isCompleted` | `true`, `false` | Filter by status |
| `sortBy` | `title`, `priority`, `dueDate`, `isCompleted`, `createdAt` | Sort field |
| `sortDir` | `asc`, `desc` | Sort direction |

---

## Features

- **Authentication** — JWT-based login, route guards, token stored in localStorage
- **CRUD Tasks** — Create, read, update, delete tasks
- **Side-by-side layout** — Task list and form visible simultaneously
- **Sorting** — Click column headers to sort (toggle asc/desc)
- **Filtering** — Filter by priority and completion status
- **Toggle complete** — Checkbox on each row
- **Overdue indicator** — Past-due tasks highlighted in red
- **Toast notifications** — Brief success/info messages
- **Form validation** — Both client-side (Angular) and server-side (.NET)
 
---

## Changing the Connection String

Edit `backend/appsettings.json`:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=SERVER;Database=TaskManagementDB;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

For SQL auth (username/password):
```
Server=SERVER;Database=TaskManagementDB;User Id=sa;Password=password;TrustServerCertificate=True;
```

---

## Tech Stack

**Backend**
- ASP.NET Core 8 Web API
- Entity Framework Core 8 (SQL Server)
- JWT Bearer Authentication
- Swagger / OpenAPI

**Frontend**
- Angular 17 (standalone components)
- Reactive Forms
- HttpClient with interceptors
- Route guards

**Database**
- SQL Server / SQL Server Express
