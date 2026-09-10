// ═══════════════════════════════════════════════════════════════════════
// @auditfn/api — NestJS + Fastify
// Runs the audit pipeline, exposes REST + WebSocket for real-time status
// ═══════════════════════════════════════════════════════════════════════

import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: true }),
  )

  app.enableCors({
    origin: true,
    methods: ['GET', 'POST'],
  })

  const port = Number(process.env.PORT) || 3000
  await app.listen(port, '0.0.0.0')
  // eslint-disable-next-line no-console
  console.log(`→ API running on http://localhost:${port}`)
}

bootstrap()
