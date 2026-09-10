// ═══════════════════════════════════════════════════════════════════════
// Effect.ts-style pipeline primitives
// Lightweight subset: typed, composable, error-channel-in-type
// ═══════════════════════════════════════════════════════════════════════

export class Effect<A, E = never> {
  constructor(readonly run: () => Promise<A>) {}

  static succeed<A>(value: A): Effect<A, never> {
    return new Effect(() => Promise.resolve(value))
  }

  static fail<E>(error: E): Effect<never, E> {
    return new Effect(() => Promise.reject(error))
  }

  static fromPromise<A>(promise: Promise<A>): Effect<A, never> {
    return new Effect(() => promise)
  }

  static delay<A>(ms: number, value: A): Effect<A, never> {
    return new Effect(
      () => new Promise((resolve) => setTimeout(() => resolve(value), ms)),
    )
  }

  static all<Effects extends readonly Effect<any, any>[]>(
    effects: Effects,
  ): Effect<
    { [K in keyof Effects]: Effects[K] extends Effect<infer A, any> ? A : never },
    Effects[number] extends Effect<any, infer E> ? E : never
  > {
    return new Effect(() =>
      Promise.all(effects.map((e) => e.run())) as any,
    )
  }

  map<B>(fn: (a: A) => B): Effect<B, E> {
    return new Effect(async () => fn(await this.run()))
  }

  flatMap<B, F>(fn: (a: A) => Effect<B, F>): Effect<B, E | F> {
    return new Effect(async () => fn(await this.run()).run()) as Effect<B, E | F>
  }

  catch<F>(fn: (e: E) => Effect<A, F>): Effect<A, F> {
    return new Effect(async () => {
      try {
        return await this.run()
      } catch (e) {
        return fn(e as E).run()
      }
    })
  }

  tap(fn: (a: A) => void): Effect<A, E> {
    return new Effect(async () => {
      const a = await this.run()
      fn(a)
      return a
    })
  }
}

// ─── Observable effect — emits progress ──────────────────────────────

export class ObservableEffect<A, E = never> extends Effect<A, E> {
  private listeners: Array<(progress: number, stage: string) => void> = []

  constructor(
    run: () => Promise<A>,
    private stages: Array<{ name: string; weight: number }>,
  ) {
    super(run)
  }

  onProgress(fn: (progress: number, stage: string) => void): this {
    this.listeners.push(fn)
    return this
  }

  emit(progress: number, stage: string): void {
    this.listeners.forEach((fn) => fn(progress, stage))
  }

  getStages(): Array<{ name: string; weight: number }> {
    return [...this.stages]
  }
}

// ─── Error types ─────────────────────────────────────────────────────

export class ScrapeError extends Error {
  readonly _tag = 'ScrapeError'
  constructor(message: string) {
    super(message)
  }
}

export class CleanError extends Error {
  readonly _tag = 'CleanError'
  constructor(message: string) {
    super(message)
  }
}

export class AnalyzeError extends Error {
  readonly _tag = 'AnalyzeError'
  constructor(message: string) {
    super(message)
  }
}

export type PipelineError = ScrapeError | CleanError | AnalyzeError
