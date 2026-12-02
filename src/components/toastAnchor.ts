const KEYBOARD_UP = 'ion-tab-bar.tab-bar-hidden'

const PAGE_FOOTER = 'ion-footer'

const PAGE = '.ion-page'

const HIDDEN_PAGE_CLASS = 'ion-page-hidden'

const BARS_ABOVE_TAB_BAR = ['.update-bar', 'ion-tab-bar']

const isOnShownPage = (footer: HTMLElement) => !footer.closest(PAGE)?.classList.contains(HIDDEN_PAGE_CLASS)

export function bottomToastAnchor(): HTMLElement | undefined {
  if (document.querySelector(KEYBOARD_UP)) {
    return undefined
  }

  const footer = Array.from(document.querySelectorAll<HTMLElement>(PAGE_FOOTER)).find(isOnShownPage)

  if (footer) {
    return footer
  }

  for (const selector of BARS_ABOVE_TAB_BAR) {
    const bar = document.querySelector<HTMLElement>(selector)

    if (bar) {
      return bar
    }
  }

  return undefined
}
