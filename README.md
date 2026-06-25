# ERP — NestJS Starter

A production-ready [NestJS](https://nestjs.com) starter project with built-in security, rate limiting, validation, API documentation, database (PostgreSQL + Prisma), structured logging (Pino), and more.

---

## 📋 Tech Stack

| Category | Technology |
|---|---|
| **Framework** | NestJS 11 + Express (built-in) |
| **Language** | TypeScript 5 |
| **Database** | PostgreSQL + Prisma (ORM) |
| **Validation** | class-validator + class-transformer |
| **Security** | helmet, CORS, express-rate-limit |
| **Compression** | compression (gzip) |
| **Logging** | Pino + NestJS Logger + Logging Interceptor |
| **API Docs** | @nestjs/swagger (Swagger/OpenAPI) |
| **Config** | @nestjs/config (.env support) |
| **Testing** | Jest |
| **Linting** | ESLint + Prettier |

---

## 📁 Project Structure

```
erp/
├── prisma/
│   ├── schema.prisma                  # Database schema (models, relations)
│   └── migrations/                    # Auto-generated migration files
├── src/
│   ├── config/
│   │   └── logger.ts                  # Pino logger config
│   ├── interceptor/
│   │   └── logging.interceptor.ts     # Global request/response logging
│   ├── middleware/
│   │   ├── requestId.middleware.ts    # Adds x-request-id to requests
│   │   └── rateLimiter.middleware.ts  # Rate limiting (100 req/15min)
│   ├── prisma/
│   │   ├── prisma.service.ts          # Prisma client wrapper (connected to DB)
│   │   └── prisma.module.ts           # Global module exporting PrismaService
│   ├── app.controller.ts              # Root controller
│   ├── app.controller.spec.ts         # Controller tests
│   ├── app.service.ts                 # Root service
│   ├── app.module.ts                  # Root module (wires everything)
│   └── main.ts                        # Entry point
├── test/                              # E2E tests
├── .env                               # Environment variables (DB URL, etc.)
├── .prettierrc                        # Prettier config
├── eslint.config.mjs                  # ESLint config
├── nest-cli.json                      # NestJS CLI config
├── prisma.config.ts                   # Prisma CLI config
├── tsconfig.json                      # TypeScript config
├── tsconfig.build.json                # TypeScript build config
└── package.json
```

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development (watch mode)
npm run start:dev

# Build for production
npm run build

# Start production
npm run start:prod
```

Server runs at **http://localhost:3000**
Swagger docs at **http://localhost:3000/api-docs**

---

## 📜 Scripts

| Command | Description |
|---|---|
| `npm run start` | Start the app |
| `npm run start:dev` | Start with hot-reload (watch) |
| `npm run start:prod` | Start the built production app |
| `npm run build` | Compile TypeScript to `./dist` |
| `npm run lint` | Lint and fix source files |
| `npm run format` | Format code with Prettier |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run test:cov` | Run tests with coverage report |
| `npm run prisma:generate` | Generate Prisma client from schema |
| `npm run prisma:migrate` | Run Prisma migrations |
| `npm run prisma:studio` | Open Prisma Studio (GUI) |

---

## ✨ Installed Packages

### NestJS Core (built-in, no extra install)

| Package | Purpose |
|---|---|
| `@nestjs/core` | NestJS framework core |
| `@nestjs/common` | Decorators, pipes, guards, interceptors, filters |
| `@nestjs/platform-express` | Express HTTP adapter (comes with Express) |

### Extra Packages We Installed

| Package | What it does |
|---|---|
| **helmet** | Sets security HTTP headers (XSS, clickjacking, etc.) |
| **compression** | Enables gzip compression for faster responses |
| **express-rate-limit** | Rate limiting (100 requests per 15 min per IP) |
| **@nestjs/swagger** | Auto-generates Swagger/OpenAPI docs |
| **@nestjs/config** | Loads `.env` files into `process.env` |
| **class-validator** | Decorator-based request validation (`@IsString()`, `@IsEmail()`, etc.) |
| **class-transformer** | Transforms plain JSON to class instances |
| **nestjs-pino** | Structured JSON logging via Pino |
| **prisma / @prisma/client** | PostgreSQL ORM — schema, migrations, type-safe queries |
| **dotenv** | Loads `.env` for Prisma CLI |
| **uuid** | Generates unique IDs for request tracking |

---

## 🧩 Built-in NestJS Features (no install needed)

| Feature | What it does | How to use |
|---|---|---|
| **CORS** | Cross-Origin Resource Sharing | `app.enableCors()` in `main.ts` |
| **ValidationPipe** | Auto-validate all request bodies | `app.useGlobalPipes(new ValidationPipe())` |
| **Logger** | Built-in logging | `this.logger.log('message')` in services |
| **Exception Filters** | Centralized error handling | Create a class extending `ExceptionFilter` |
| **Guards** | Auth/role protection | `@UseGuards(AuthGuard)` on routes |
| **Interceptors** | Logging, transformation, caching | `@UseInterceptors(LoggingInterceptor)` |
| **Middleware** | Run code before route handlers | Implement `NestMiddleware` interface |

---

## 🔌 What's Configured in `main.ts`

The entry point (`src/main.ts`) sets up:

1. **Pino Logger** — Replaces NestJS default logger for structured JSON logging
2. **helmet** — Security HTTP headers
3. **CORS** — Controlled by `CORS_ORIGIN` env var (default `*`)
4. **compression** — Gzip compression on responses
5. **ValidationPipe** — Global request validation with:
   - `whitelist: true` — strips unknown properties
   - `forbidNonWhitelisted: true` — throws error on unknown properties
   - `transform: true` — auto-type conversion (e.g. `"5"` → `5`)
6. **Swagger** — Auto-generated API docs at `/api-docs`

---

## 🗄️ Database — PostgreSQL + Prisma

### Setup

1. **Ensure PostgreSQL is running** locally (or use a remote instance).

2. **Configure your connection string** in `.env`:

   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/erp?schema=public"
   ```

3. **Run migrations** to create tables:

   ```bash
   npm run prisma:migrate -- --name init
   ```

4. **Generate the Prisma client** (auto-run after migrate, or manually):

   ```bash
   npm run prisma:generate
   ```

5. **Explore your data** (optional GUI):

   ```bash
   npm run prisma:studio
   ```

### Usage

Inject `PrismaService` anywhere in your app:

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany();
  }
}
```

### Adding Models

Edit `prisma/schema.prisma` and run:

```bash
npm run prisma:migrate -- --name add_model_name
```

This generates a migration and updates the Prisma client automatically.

---

## ⚙️ Middleware

### Request ID (`src/middleware/requestId.middleware.ts`)

- Adds a unique `x-request-id` header to every response
- If the client sends `x-request-id`, it's preserved
- Access in controllers via: `req.requestId`

### Rate Limiter (`src/middleware/rateLimiter.middleware.ts`)

- Limits each IP to **100 requests per 15 minutes**
- Returns `429 Too Many Requests` when exceeded
- Configurable by editing the file

---

## 🪵 Logging

This project uses a **three-layer logging setup**:

| Layer | What it logs | Tech |
|---|---|---|
| **Pino (nestjs-pino)** | Structured JSON logs, auto-injected request ID | `PinoLogger` in services |
| **NestJS Logger** | NestJS internal logs (module init, lifecycle) | `Logger` via `app.useLogger()` |
| **Logging Interceptor** | Every incoming request + response + duration | `NestInterceptor` (global) |

- Development: colorized pretty-print via `pino-pretty`
- Production: raw JSON for log aggregators (Datadog, ELK, etc.)
- Sensitive data (`authorization`, `cookie`, `password`, `token`) is automatically redacted

---

## 🌐 Environment Variables

Create a `.env` file in the project root:

```env
NODE_ENV=development
PORT=3000
CORS_ORIGIN=*
DATABASE_URL="postgresql://user:password@localhost:5432/erp?schema=public"
```

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | Environment mode |
| `PORT` | `3000` | Server port |
| `CORS_ORIGIN` | `*` | Allowed CORS origins |
| `DATABASE_URL` | — | PostgreSQL connection string |

---

## 🧪 Adding a New Feature Example

### 1. Generate a module, controller, and service

```bash
npx nest g module users
npx nest g controller users
npx nest g service users
```

### 2. Add a DTO with validation

```typescript
// src/users/dto/create-user.dto.ts
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsEmail()
  email: string;
}
```

### 3. Use it in your controller

```typescript
// src/users/users.controller.ts
import { Controller, Post, Body, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }
}
```

### 4. Add database logic

```typescript
// src/users/users.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    return this.prisma.user.create({ data: dto });
  }

  async findAll() {
    return this.prisma.user.findMany();
  }
}
```

---

## 📚 Useful NestJS Commands

```bash
# Generate a module
npx nest g module <name>

# Generate a controller
npx nest g controller <name>

# Generate a service
npx nest g service <name>

# Generate a resource (CRUD module in one command)
npx nest g resource <name>

# Generate a middleware
npx nest g middleware <name>

# Generate a guard
npx nest g guard <name>

# Generate an interceptor
npx nest g interceptor <name>

# Generate a pipe
npx nest g pipe <name>
```

---

## 📖 Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [NestJS Swagger](https://docs.nestjs.com/openapi/introduction)
- [NestJS Config](https://docs.nestjs.com/techniques/configuration)
- [Prisma Documentation](https://www.prisma.io/docs)
- [class-validator docs](https://github.com/typestack/class-validator)
- [helmet docs](https://helmetjs.github.io/)
- [nestjs-pino](https://github.com/iamolegga/nestjs-pino)
- [express-rate-limit docs](https://express-rate-limit.mintlify.app/)
