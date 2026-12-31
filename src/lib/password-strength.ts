/**
 * Guessability estimate (zxcvbn). The dictionaries are large, so they load only when
 * someone types a new password. The API runs its own copy of this check.
 */

export const MIN_PASSWORD_SCORE = 3

export type PasswordEstimate = { score: 0 | 1 | 2 | 3 | 4; crackTime: string }

async function load() {
  const [{ ZxcvbnFactory }, common, english] = await Promise.all([
    import("@zxcvbn-ts/core"),
    import("@zxcvbn-ts/language-common"),
    import("@zxcvbn-ts/language-en"),
  ])
  return new ZxcvbnFactory({
    dictionary: { ...common.dictionary, ...english.dictionary },
    graphs: common.adjacencyGraphs,
    translations: english.translations,
  })
}

let estimator: ReturnType<typeof load> | undefined

export async function estimatePassword(
  password: string,
  about: string[] = [],
): Promise<PasswordEstimate> {
  estimator ??= load()
  const words = about.flatMap((item) => [item, ...item.split(/[\s@._-]+/)]).filter(Boolean)
  const result = (await estimator).check(password.slice(0, 72), words)
  return { score: result.score, crackTime: result.crackTimes.offlineSlowHashingXPerSecond.display }
}

/** The message to put under a new password that is too easy to guess, if it is. */
export async function weakPasswordMessage(password: string, about: string[] = []) {
  const { score } = await estimatePassword(password, about)
  return score < MIN_PASSWORD_SCORE
    ? "This password is too easy to guess. Try a few unrelated words"
    : null
}
