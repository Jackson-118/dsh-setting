/**
 * Client half of the DSH settings-gear plugin (dsh-setting).
 *
 * Adds a 28x28 gear beside the sidebar account row. Clicking it presses in,
 * spins with inertia, and opens the shell's own native settings window via the
 * launcher's React `openSettings` (fallback: replay the account-menu gesture).
 * A shell-style dark tooltip with the Ctrl+, chip appears after a 500ms hover.
 *
 * Split out of dsh-menu 1.5.1 so the title-bar menu and the gear ship as two
 * independent plugins.
 */
window.__ModuleLoader__.load({
  id: '@manbaout-08/dsh-setting',
  factory(require) {
    const STYLE_ID = 'dsh-setting-style'
    const ACCOUNT_ID = 'dsh-account-settings'
    const ACCOUNT_TIP_ID = 'dsh-account-settings-tip'
    const ACCOUNT_TIP_DELAY = 500
    const GEAR_SRC = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEE0lEQVR42u2bTUhVQRTHf0/cJCKItQgfwVMJJPsE+zKFIigobBFtC6IWQYtoEwiCG1sIhS7btGiTUC1K08CoQDPUcGGJUIlYQYtKJT8QQm+bI4TO3Dvnvnft2bsHBnxz7/nPOX/nzsyZM5PwPI9cljxyXPJNlYlEIup2twOngVPy+ynQCXyIslFjb/c8b02JUI4CXYBnKV3yTmQErPF1HQlo83F8dWn7nwgoAXoVzq+UXtHd0ASUAh9DOL9SPgrGhiRgGzCZhvMrZVKwNhQBO4CvGXB+pXwVzIwTkDA5nOY0eBa4BxRYnv8CHgMDwOe/essB4AxQZNFbAM4Dj7J1GtwDtPv8F2eAhoCBrUTemfHBaZe2suITKAOuAt0BXfi+cjArFR0/zG5pu2y9CTgE3ATeAksBRn4HzqXxOZ0TDL82lsSWm2JbZARcAAYVA9eDDE1hpYLl2u6g2JoxAqqAfuUC5mQEC7mTygVVv9ieFgG1wKJjg8+B+nUI4OqlLRebFsWHUAQkHZ1/CZz4B5HsCWnbhYRkGAJ6AoCXgStZENJfEVv8bO3RElDpMLrvzaJ9jb0Os0WlhoAWH6DfQlC2SaXYZrO7xeRrvgXsoE9DN4CxNAw9BhwHKoCtUvcN+CSD24uQuGNi2y2VT5YeMOwTlISVi8B7h0HrvbwbVmxB2LDmExiwgDSHMKgC6AsRAfaJrlaaLXgDGgI6LSDaBc4uYCqNMHhKMLQLJhNWp8lX27b4gE/3cpUk8BooTqM7FwtGUvkJOPtkGwRfGeqWgXmFIU+AQp/nb4B38vdOn0CmULD2ObY7L7bmOfhk/QQ2AdOGqCvlaMQln279ENht0Nktz2x6lx3bThmi1Glgk3YlaNq/d92W+mJxoslBt8mi+1mxHWfKN6iXwg0GoBoHA+osDnQoPp8OC0adg26NQa/BRoBfbnDIsmXlMgqb5JqCgGtK7CAbhwiRHJ0w1BU5LklXSz8wriBgXHRcsF1snAhDwE9gblVdgYMBmw11oyGmwFFHbAJsnBNf4vS4loASwzy+4ID5wzIyEyK54oJNgI2FfmNXXsB8iiGp4RKVrZbDQLnC+XLRccF2sTEVhoBqy7gQJM8s9a0KAlqV2EE2Vuv2yuOFULwUPoI5A5NSdONhh337O1KC8g7DinZTloxVrYaARoshVcpweDYDqfFZZThcZcFp1CyFD/g4pYnLa6T7hZVpwdDuQzj7ZCNgi6W+VunACLBfNjW08lp0R5R6tSqfcn1T1LYjNIc9U3sduB3CsLtSotoWR2wrVfmU64mRODUWJ0e9OD1uIyDnD0jER2SID0kRH5MjPijJf31UNj4s7eX4cfn4wkSEBOT8lZn40hTxtTmy/uJkFNMgG+nqbMKLb4/ntvwBG+PBieqQpHUAAAAASUVORK5CYII='

    const CSS = `
#dsh-setting-toast {
  position: fixed;
  left: 50%;
  bottom: 56px;
  top: auto;
  transform: translateX(-50%);
  z-index: 2147483002;
  padding: 8px 14px;
  border-radius: 8px;
  background: rgba(24, 28, 36, .88);
  color: #f5f7fa;
  font-family: var(--dsw-font-family, 'Microsoft YaHei UI', 'Segoe UI', system-ui, sans-serif);
  font-size: 12px;
  pointer-events: none;
  -webkit-app-region: no-drag;
}

/* The native account row already owns the whole footer. Put the gear beside
   the avatar/name inside that same row, right-aligned like a workbench action,
   instead of adding a second footer bar. */
#dsh-account-settings {
  position: absolute;
  top: 50%;
  right: 9px;
  z-index: 2;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  display: grid;
  place-items: center;
  appearance: none;
  -webkit-appearance: none;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 0;
  cursor: pointer;
  pointer-events: auto;
  user-select: none;
  -webkit-app-region: no-drag;
  transform: translateY(-50%);
  opacity: .68;
  transition: opacity .16s ease, background-color .16s ease, transform .12s ease;
}
#dsh-account-settings:hover,
#dsh-account-settings:focus-visible {
  opacity: .92;
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, .05));
}
#dsh-account-settings:active {
  transform: translateY(-50%) scale(.94);
}
#dsh-account-settings:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe);
  outline-offset: 2px;
}
html[data-ds-dark-theme] #dsh-account-settings:hover,
html[data-ds-dark-theme] #dsh-account-settings:focus-visible {
  background: rgba(255, 255, 255, .08);
}
#dsh-account-settings .dsh-gear-img {
  display: block;
  width: 18px;
  height: 18px;
  pointer-events: none;
  user-select: none;
  transform-origin: 50% 50%;
  transition: transform .12s cubic-bezier(.2, .8, .2, 1);
}
html[data-ds-dark-theme] #dsh-account-settings .dsh-gear-img {
  filter: invert(1);
}
#dsh-account-settings .dsh-gear-img.dsh-gear-pressed {
  transform: rotate(-11deg) scale(.94);
  transition-duration: .08s;
}
#dsh-account-settings .dsh-gear-img.dsh-gear-spinning {
  animation: dsh-account-gear-spin 1.75s linear both;
}
@keyframes dsh-account-gear-spin {
  0% { transform: rotate(-11deg); animation-timing-function: cubic-bezier(.42, .05, .62, 1); }
  17% { transform: rotate(-40deg); animation-timing-function: cubic-bezier(.30, .02, .16, 1); }
  100% { transform: rotate(720deg); }
}
@media (prefers-reduced-motion: reduce) {
  #dsh-account-settings .dsh-gear-img.dsh-gear-spinning { animation-duration: .01ms; }
}

/* The shell's own tooltip is a 26px #2c2c2e pill with 13px white text,
   an 8px radius and a #525254 shortcut chip. Render the gear's hover hint in
   the same language instead of falling back to the browser's square title. */
.dsh-account-tip {
  position: fixed;
  z-index: 2147483003;
  display: none;
  align-items: center;
  gap: 8px;
  height: 26px;
  box-sizing: border-box;
  padding: 3px 5px 3px 7px;
  border: 0;
  border-radius: 8px;
  background: #2c2c2e;
  color: #fff;
  font-family: var(--dsw-font-family, 'Segoe UI', 'Microsoft YaHei UI', sans-serif);
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  white-space: nowrap;
  pointer-events: none;
  -webkit-app-region: no-drag;
}
.dsh-account-tip .dsh-account-tip-label { display: block; }
.dsh-account-tip .dsh-account-tip-keys {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 16px;
  padding: 0 4px;
  border-radius: 4px;
  background: #525254;
  color: #fff;
  font-family: inherit;
  font-size: 11px;
  font-weight: 400;
  line-height: 16px;
}
.dsh-account-tip kbd {
  display: inline-flex;
  align-items: center;
  height: 16px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 14px;
}
button.dsh-account-menu-has-gear[data-signed-out="false"]:not([data-collapsed="true"]) { padding-right: 38px; }
`

    function ensureStyle() {
      if (document.getElementById(STYLE_ID) !== null) return
      const style = document.createElement('style')
      style.id = STYLE_ID
      style.textContent = CSS
      document.head.append(style)
    }

    function toast(message) {
      const old = document.getElementById('dsh-setting-toast')
      if (old !== null) old.remove()
      const node = document.createElement('div')
      node.id = 'dsh-setting-toast'
      node.textContent = message
      document.body.append(node)
      setTimeout(() => node.remove(), 2200)
    }

    function deepRoots() {
      const roots = [document]
      const walk = (root) => {
        for (const node of root.querySelectorAll('*')) {
          const shadow = node.shadowRoot
          if (shadow === null) continue
          roots.push(shadow)
          walk(shadow)
        }
      }
      walk(document)
      return roots
    }

    function labelOf(node) {
      return (node.getAttribute('aria-label') ?? node.getAttribute('title') ?? node.textContent ?? '').trim()
    }

    function visible(node) {
      const rect = node.getBoundingClientRect()
      if (rect.width <= 2 || rect.height <= 2) return false
      // Parked copies (virtual-desktop mirrors, collapsed panes) keep a real
      // size while sitting off-screen. Counting one of those as "settings is
      // already open" turns every later click into a silent no-op, which is
      // exactly the "gear does nothing" report, so require an on-screen hit.
      if (rect.right <= 0 || rect.bottom <= 0) return false
      if (rect.left >= window.innerWidth || rect.top >= window.innerHeight) return false
      return true
    }

    function findByText(pattern, selector) {
      for (const root of deepRoots()) {
        for (const node of root.querySelectorAll(selector)) {
          if (pattern.test(labelOf(node)) && visible(node)) return node
        }
      }
      return null
    }

    /* ------------------------------------------------------------- settings */

    // Settings is a dialog owned by the shell's sidebar launcher. It has no URL
    // and no public opener, but the launcher's React props carry the shell's own
    // `openSettings`; calling it opens the dialog directly. Replaying the
    // avatar-menu gesture instead would flash that menu for a moment first, so
    // the click dance stays only as a fallback for a shell build whose React
    // fiber we cannot read.
    function settingsOpen() {
      return findByText(/账号与余额/, 'div,p,span,button,h1,h2,h3') !== null
    }

    function settingsOpener() {
      // The launcher's `data-inset` flag is false whenever the sidebar is
      // narrow or the user is signed out, and false means React writes no
      // attribute at all. The account trigger itself is then the only seed
      // left, so probe both instead of relying on the flag alone.
      const seeds = [...document.querySelectorAll('[data-inset]')]
      try {
        for (const entry of footerTargets()) seeds.push(entry.node)
      } catch (error) {
        console.warn('[dsh-setting] footer probe failed', error)
      }
      for (const seed of seeds) {
        const key = Object.keys(seed).find((name) => name.startsWith('__reactFiber$'))
        if (key === undefined) continue
        let fiber = seed[key]
        for (let depth = 0; fiber !== null && fiber !== undefined && depth < 30; depth += 1) {
          const props = fiber.memoizedProps
          if (props !== null && typeof props === 'object' && typeof props.openSettings === 'function') return props.openSettings
          fiber = fiber.return
        }
      }
      return null
    }

    function menuEntry() {
      const wanted = '设置'
      for (const node of document.querySelectorAll('button,[role=menuitem],li,div,span')) {
        // The account menu renders the accelerator inline ("设置Ctrl+,"), so
        // exact equality misses the row on any shell that shows a shortcut.
        const text = (node.textContent ?? '').replace(/\s+/g, '')
        if (!text.startsWith(wanted) || text.length > wanted.length + 8) continue
        if (node.querySelector('button,[role=menuitem],li')) continue
        const rect = node.getBoundingClientRect()
        if (rect.width < 20 || rect.height < 12) continue
        return node
      }
      return null
    }

    // The account row is the last thing in the left sidebar. Probe that band
    // instead of guessing at class names, innermost element first, so a wrapper
    // is never clicked in place of the button.
    function footerTargets() {
      const found = []
      for (const node of document.querySelectorAll('button,[role=button],a,div')) {
        const rect = node.getBoundingClientRect()
        if (rect.width < 30 || rect.height < 14) continue
        if (rect.left < 0 || rect.left > 220) continue
        if (rect.top < window.innerHeight - 90) continue
        found.push({ node, rect })
      }
      return found.filter((entry) => !found.some((other) => other !== entry && entry.node.contains(other.node))).slice(0, 6)
    }

    function press(node) {
      const rect = node.getBoundingClientRect()
      const clientX = rect.left + Math.min(rect.width / 2, 40)
      const clientY = rect.top + rect.height / 2
      for (const type of ['pointerdown', 'pointerup']) {
        node.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX, clientY, pointerId: 1, isPrimary: true }))
      }
      node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY }))
    }

    // The shell binds this accelerator itself, so it survives any DOM or React
    // shape we cannot read. It is the one route that stays valid when neither
    // the fiber lookup nor the avatar gesture lands.
    function shortcutSettings() {
      for (const type of ['keydown', 'keyup']) {
        document.dispatchEvent(new KeyboardEvent(type, {
          key: ',', code: 'Comma', keyCode: 188, which: 188, ctrlKey: true, bubbles: true, cancelable: true
        }))
      }
    }

    let lastSettingsAt = 0
    async function openSettings() {
      if (settingsOpen()) return
      // Two clicks landing within one gesture would open two dialogs.
      if (Date.now() - lastSettingsAt < 400) return
      lastSettingsAt = Date.now()

      const direct = settingsOpener()
      if (direct !== null) {
        try {
          direct()
          for (let attempt = 0; attempt < 8; attempt += 1) {
            await sleep(100)
            if (settingsOpen()) return
          }
        } catch (error) {
          console.warn('[dsh-setting] direct settings open failed', error)
        }
      }

      shortcutSettings()
      for (let attempt = 0; attempt < 6; attempt += 1) {
        await sleep(100)
        if (settingsOpen()) return
      }

      const targets = footerTargets()
      for (const entry of targets) {
        press(entry.node)
        await sleep(280)
        if (settingsOpen()) return
        const item = menuEntry()
        if (item !== null) {
          press(item)
          await sleep(340)
          if (settingsOpen()) return
          return
        }
        press(entry.node)
        await sleep(160)
      }
      toast('没找到设置入口，先在左下角点一下头像。')
    }

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

    let accountMounted = null
    let accountObserver = null
    let gearSpinTimer = 0
    let accountTipTimer = 0
    let accountTipSuppressed = false
    let settingsTipMonitor = 0
    let settingsWasOpen = false

    function ensureAccountTip() {
      let tip = document.getElementById(ACCOUNT_TIP_ID)
      if (tip !== null) return tip
      tip = document.createElement('span')
      tip.id = ACCOUNT_TIP_ID
      tip.className = 'dsh-account-tip'
      tip.setAttribute('role', 'tooltip')
      tip.setAttribute('aria-label', '设置 Ctrl + ,')

      const label = document.createElement('span')
      label.className = 'dsh-account-tip-label'
      label.textContent = '设置'

      const keys = document.createElement('span')
      keys.className = 'dsh-account-tip-keys'
      for (const value of ['Ctrl', '+', ',']) {
        const key = document.createElement('kbd')
        key.textContent = value
        keys.append(key)
      }
      tip.append(label, keys)
      ;(document.body ?? document.documentElement).append(tip)
      return tip
    }

    function hideAccountTip() {
      clearTimeout(accountTipTimer)
      accountTipTimer = 0
      const tip = document.getElementById(ACCOUNT_TIP_ID)
      if (tip !== null) tip.style.display = 'none'
    }

    function suppressAccountTip() {
      accountTipSuppressed = true
      hideAccountTip()
    }

    function showAccountTip() {
      accountTipTimer = 0
      if (accountTipSuppressed || settingsOpen()) return
      if (accountMounted === null || accountMounted.hidden || !document.contains(accountMounted)) return
      const tip = ensureAccountTip()
      const rect = accountMounted.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) return

      // The gear sits on the last row of the window, so the shell-style tip
      // flips above it. Keep the bubble centered over the 28px button and clamp
      // it into the viewport; portal it to <body> so the sidebar cannot crop it.
      tip.style.display = 'flex'
      tip.style.visibility = 'hidden'
      const width = tip.offsetWidth
      const height = tip.offsetHeight
      let left = Math.round(rect.left + rect.width / 2 - width / 2)
      left = Math.max(8, Math.min(window.innerWidth - width - 8, left))
      let top = Math.round(rect.top - height - 8)
      let side = 'top'
      if (top < 8) {
        top = Math.round(rect.bottom + 8)
        side = 'bottom'
      }
      tip.dataset.side = side
      tip.style.left = `${left}px`
      tip.style.top = `${top}px`
      tip.style.visibility = 'visible'
    }

    function scheduleAccountTip() {
      if (accountTipSuppressed) return
      clearTimeout(accountTipTimer)
      accountTipTimer = setTimeout(showAccountTip, ACCOUNT_TIP_DELAY)
    }

    function watchSettingsTip() {
      if (settingsTipMonitor !== 0) return
      settingsWasOpen = settingsOpen()
      settingsTipMonitor = setInterval(() => {
        const open = settingsOpen()
        if (open) suppressAccountTip()
        else if (settingsWasOpen) suppressAccountTip()
        settingsWasOpen = open
      }, 250)
    }

    function wireAccountTip(button) {
      if (button.dataset.dshAccountTipWired === '1') return
      button.dataset.dshAccountTipWired = '1'
      button.addEventListener('pointerenter', () => {
        if (!accountTipSuppressed) scheduleAccountTip()
      })
      button.addEventListener('pointerleave', () => {
        accountTipSuppressed = false
        hideAccountTip()
      })
      button.addEventListener('focus', () => {
        if (!accountTipSuppressed) scheduleAccountTip()
      })
      button.addEventListener('blur', hideAccountTip)
    }

    function accountTrigger() {
      return document.querySelector('button[aria-label="账号菜单"]') ??
        document.querySelector('button[title="账号菜单"]') ??
        null
    }

    function spinGear(image) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        image.classList.remove('dsh-gear-spinning')
        return
      }
      image.classList.remove('dsh-gear-spinning')
      void image.offsetWidth
      image.classList.add('dsh-gear-spinning')
      clearTimeout(gearSpinTimer)
      gearSpinTimer = setTimeout(() => image.classList.remove('dsh-gear-spinning'), 1900)
    }

    function installAccountSettings() {
      const trigger = accountTrigger()
      if (trigger === null) return false
      const root = trigger.closest('[data-inset="true"]') ?? trigger.parentElement?.parentElement ?? null
      if (root === null) return false
      ensureStyle()
      hideAccountTip()

      const existing = root.querySelector('#' + ACCOUNT_ID)
      if (existing !== null) {
        accountMounted = existing
        existing.removeAttribute('title')
        existing.setAttribute('aria-label', '设置 (Ctrl+,)')
        existing.setAttribute('aria-describedby', ACCOUNT_TIP_ID)
        ensureAccountTip()
        wireAccountTip(existing)
        trigger.classList.add('dsh-account-menu-has-gear')
        return true
      }

      const button = document.createElement('button')
      button.id = ACCOUNT_ID
      button.type = 'button'
      button.setAttribute('aria-label', '设置 (Ctrl+,)')
      button.setAttribute('aria-describedby', ACCOUNT_TIP_ID)
      ensureAccountTip()
      wireAccountTip(button)

      const image = document.createElement('img')
      image.className = 'dsh-gear-img'
      image.src = GEAR_SRC
      image.alt = ''
      image.draggable = false
      button.append(image)

      const release = () => image.classList.remove('dsh-gear-pressed')
      button.addEventListener('pointerdown', (event) => {
        event.stopPropagation()
        suppressAccountTip()
        image.classList.remove('dsh-gear-spinning')
        image.classList.add('dsh-gear-pressed')
      })
      button.addEventListener('pointerup', (event) => {
        event.stopPropagation()
        release()
      })
      button.addEventListener('pointercancel', release)
      button.addEventListener('pointerleave', release)
      button.addEventListener('click', (event) => {
        event.preventDefault()
        event.stopPropagation()
        suppressAccountTip()
        release()
        spinGear(image)
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        setTimeout(() => { openSettings() }, reduced ? 0 : 520)
      })
      image.addEventListener('animationend', () => image.classList.remove('dsh-gear-spinning'))

      trigger.classList.add('dsh-account-menu-has-gear')
      root.append(button)
      accountMounted = button
      watchSettingsTip()

      const syncVisibility = () => {
        button.hidden = root.clientWidth < 140
        if (button.hidden) hideAccountTip()
      }
      syncVisibility()
      accountObserver?.disconnect()
      if (typeof ResizeObserver === 'function') {
        accountObserver = new ResizeObserver(syncVisibility)
        accountObserver.observe(root)
      }
      return true
    }

    return {
      apply(ctx) {
        ctx.effect(() => {
          // The footer account row can be rebuilt when the sidebar toggles, so
          // keep the gear attached rather than mounting it once.
          const ensureAccount = () => {
            if (accountMounted !== null && document.contains(accountMounted)) return true
            return installAccountSettings()
          }
          ensureAccount()
          const accountRetry = setInterval(ensureAccount, 800)

          return () => {
            clearInterval(accountRetry)
            if (accountObserver !== null) {
              accountObserver.disconnect()
              accountObserver = null
            }
            if (accountMounted !== null) accountMounted.remove()
            accountMounted = null
            clearTimeout(gearSpinTimer)
            clearTimeout(accountTipTimer)
            clearInterval(settingsTipMonitor)
            settingsTipMonitor = 0
            document.getElementById(ACCOUNT_TIP_ID)?.remove()
            for (const node of document.querySelectorAll('.dsh-account-menu-has-gear')) {
              node.classList.remove('dsh-account-menu-has-gear')
            }
            const style = document.getElementById(STYLE_ID)
            if (style !== null) style.remove()
          }
        }, 'dsh-setting: account row gear')
      },
    }
  },
})
