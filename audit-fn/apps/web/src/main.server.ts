import 'zone.js/node'
import { enableProdMode } from '@angular/core'
import { renderApplication } from '@angular/platform-server'
import { AppComponent } from './app/app.component'
import { provideRouter } from '@angular/router'
import { provideHttpClient, withFetch } from '@angular/common/http'
import { routes } from './app/app.routes'

enableProdMode()

export default async function render(url: string, document: string) {
  const html = await renderApplication(AppComponent, {
    document,
    url,
    providers: [
      provideRouter(routes),
      provideHttpClient(withFetch()),
    ],
  })
  return html
}
