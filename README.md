# Stack

Eleven independent starters. Pick a web frontend, a backend or a mobile app. Each starter owns its code, dependencies, checks and releases. A new project needs only its own repository.

## Active

| Frontend | Choose it for | Backend | Choose it for |
| --- | --- | --- | --- |
| [Next.js](https://github.com/teo-garcia/next-template-fullstack) | A React app with server rendering | [NestJS](https://github.com/teo-garcia/nest-template-monolith) | TypeScript with modules and dependency injection |
| [React Router](https://github.com/teo-garcia/react-router-template-fullstack) | React with route loaders and actions | [FastAPI](https://github.com/teo-garcia/fastapi-template-monolith) | A Python API with typed request models |
| [TanStack Start](https://github.com/teo-garcia/tanstack-template-fullstack) | React with typed routing | [Django](https://github.com/teo-garcia/django-template-monolith) | Python with Django's ORM and admin tools |
| [Angular](https://github.com/teo-garcia/angular-template-fullstack) | An Angular app with server rendering | [Gin](https://github.com/teo-garcia/gin-template-monolith) | A small Go service with PostgreSQL |
| [Astro](https://github.com/teo-garcia/astro-template-fullstack) | Static sites and content | [Spring Boot](https://github.com/teo-garcia/spring-template-monolith) | A Java API with Spring Data |

**Mobile** · [Expo](https://github.com/teo-garcia/expo-template-mobile) runs on Android, iOS and web with React Native styles and the system theme. It checks the API’s `/health` endpoint directly.

**Start a project.** Open a starter above, select **Use this template**, then follow its README. Record the source revision when you copy it. Each new project controls its own upgrades.

**Try a pair locally.** Use Node 24, Docker and the tools in each starter’s README. Start here for Next.js and NestJS.

```sh
git clone https://github.com/teo-garcia/stack.git
cd stack
node scripts/checkout.mjs next nest
pnpm --dir next-template-fullstack install --frozen-lockfile
pnpm --dir nest-template-monolith install --frozen-lockfile
node scripts/dev.mjs next nest
```

The launcher checks prerequisites, starts PostgreSQL and Redis, applies migrations and serves the frontend on port 3000 and the backend on 3001. Ctrl+C stops the pair and keeps the database volumes. Use a development database.

Run `node scripts/checkout.mjs gin` for one starter or `node scripts/checkout.mjs --all` for all eleven. Existing checkouts stay untouched. No submodule updates or catalog commits are needed when a starter changes.

**Try Expo.** Run `node scripts/checkout.mjs expo`, then follow the starter’s Quick Start. Set `EXPO_PUBLIC_API_BASE_URL` to a reachable API origin before starting Expo. Tap the health indicator to see the status. Use HTTPS on a physical device.

The four server-rendered frontends forward `/api/v1` to any of the five backends. Astro runs independently. See [standards and verification](STANDARDS.md) for tested combinations and [the roadmap](ROADMAP.md) for the remaining work.

### Shared packages

Versioned separately. Check other consumers before changing a package’s support or release policy.

- TypeScript — [ESLint](https://github.com/teo-garcia/eslint-config-shared), [Prettier](https://github.com/teo-garcia/prettier-config-shared), [TSConfig](https://github.com/teo-garcia/tsconfig-shared), [Vitest](https://github.com/teo-garcia/vitest-config-shared)
- Python — [Ruff](https://github.com/teo-garcia/ruff-config-shared), [mypy](https://github.com/teo-garcia/mypy-config-shared), [pytest](https://github.com/teo-garcia/pytest-config-shared)
- Go — [golangci-lint](https://github.com/teo-garcia/golangci-config-shared), [Go test tooling](https://github.com/teo-garcia/gotest-config-shared)

## Inactive

Historical references only. Actions are disabled and these repositories are outside routine checks and updates.

- Starters — [Adonis](https://github.com/teo-garcia/adonis-template-monolith), [Laravel Go](https://github.com/teo-garcia/laravel-go-template-monolith)
- Microservices — [NestJS](https://github.com/teo-garcia/nest-template-microservice), [FastAPI](https://github.com/teo-garcia/fastapi-template-microservice), [Spring Boot](https://github.com/teo-garcia/spring-template-microservice), [orchestration](https://github.com/teo-garcia/microservices-template-stack)
- Infrastructure — [Observability](https://github.com/teo-garcia/observability-template-stack), [Terraform](https://github.com/teo-garcia/terraform-template-baseline), [Helm](https://github.com/teo-garcia/helm-template-baseline)
- Earlier libraries — [Python core](https://github.com/teo-garcia/python-core), [React Native](https://github.com/teo-garcia/react-native-shared), [React](https://github.com/teo-garcia/react-shared), [TypeScript core](https://github.com/teo-garcia/ts-core)
