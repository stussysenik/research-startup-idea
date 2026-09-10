// ─── Minimal Effect.ts-style pipeline ──────────────────────────────
// A typed, composable, lazy computation that can fail explicitly.
// This is the core abstraction: every step is an Effect that declares
// its success and error types in the type system.

export type EffectSuccess<E> = E extends Effect<infer A, infer _> ? A : never
export type EffectError<E> = E extends Effect<infer _, infer B> ? B : never

export class Effect<A, E> {
  constructor(readonly run: () => Promise<A> | A) {}

  static succeed<A>(value: A): Effect<A, never> {
    return new Effect(() => value)
  }

  static fail<E>(error: E): Effect<never, E> {
    return new Effect(() => { throw error })
  }

  static tryPromise<A>(thunk: () => Promise<A>, onErr: (e: unknown) => never): Effect<A, never> {
    return new Effect(() => thunk().catch((e) => { throw onErr(e) }))
  }

  static delay<A>(ms: number, value: A): Effect<A, never> {
    return new Effect(() => new Promise((res) => setTimeout(() => res(value), ms)))
  }

  static all<Effects extends Effect<any, any>[]>(
    effects: Effects,
  ): Effect<{ [K in keyof Effects]: EffectSuccess<Effects[K]> }, EffectError<Effects[number]>> {
    return new Effect(async () => {
      const results = await Promise.all(effects.map((e) => e.run()))
      return results as any
    })
  }

  map<B>(fn: (a: A) => B): Effect<B, E> {
    return new Effect(async () => fn(await this.run()))
  }

  flatMap<B, F>(fn: (a: A) => Effect<B, F>): Effect<B, E | F> {
    return new Effect(async () => {
      const a = await this.run()
      return fn(a).run() as Promise<B>
    })
  }

  catch<F, B>(fn: (e: E) => Effect<B, F>): Effect<A | B, F> {
    return new Effect(async () => {
      try {
        return (await this.run()) as A
      } catch (e) {
        return fn(e as E).run() as Promise<B>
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

// ─── Observable effect — emits progress as it runs ──────────────────

export class ObservableEffect<A, E> extends Effect<A, E> {
  private listeners: Array<(progress: number, stage: string) => void> = []

  constructor(
    run: () => Promise<A> | A,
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

  getStageNames(): string[] {
    return this.stages.map((s) => s.name)
  }
}
