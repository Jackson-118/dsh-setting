/**
 * Host half of the DSH settings-gear plugin (dsh-setting).
 *
 * The gear is drawn entirely by the client half and opens the shell's own
 * settings window through the launcher's React `openSettings`, so there is no
 * host route to register. This entry exists so the bundle has a main module and
 * a stable plugin id.
 */
export const name = 'dsh-setting'

export function apply() {}
