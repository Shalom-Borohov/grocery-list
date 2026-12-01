import { afterEach, describe, expect, it } from 'vitest'
import { bottomToastAnchor } from '../../src/components/toastAnchor'

function buildScreen(markup: string) {
  document.body.innerHTML = markup
}

const element = (selector: string) => document.querySelector(selector)

describe('where a message shows', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('sits above the shown page footer, ahead of the update bar and the tab bar', () => {
    buildScreen(`
      <div class="ion-page ion-page-hidden"><ion-footer id="hidden-footer"></ion-footer></div>
      <div class="ion-page"><ion-footer id="shown-footer"></ion-footer></div>
      <div class="update-bar"></div>
      <ion-tab-bar></ion-tab-bar>
    `)

    expect(bottomToastAnchor()).toBe(element('#shown-footer'))
  })

  it('skips a footer on a page that is not shown', () => {
    buildScreen(`
      <div class="ion-page ion-page-hidden"><ion-footer></ion-footer></div>
      <div class="ion-page"></div>
      <div class="update-bar"></div>
      <ion-tab-bar></ion-tab-bar>
    `)

    expect(bottomToastAnchor()).toBe(element('.update-bar'))
  })

  it('sits above the tab bar when nothing else is at the bottom', () => {
    buildScreen('<div class="ion-page"></div><ion-tab-bar></ion-tab-bar>')

    expect(bottomToastAnchor()).toBe(element('ion-tab-bar'))
  })

  it('has no bottom place while the keyboard hides the tab bar', () => {
    buildScreen('<div class="ion-page"></div><ion-tab-bar class="tab-bar-hidden"></ion-tab-bar>')

    expect(bottomToastAnchor()).toBeUndefined()
  })

  it('stays above the tab bar while a sheet is open or closing', () => {
    buildScreen('<div class="ion-page"></div><ion-tab-bar></ion-tab-bar><ion-modal class="show-modal"></ion-modal>')

    expect(bottomToastAnchor()).toBe(element('ion-tab-bar'))
  })
})
