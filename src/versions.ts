export const CLI_VERSION = '0.10.0'
export const BROKER_VERSION = '0.14.0'

const VERSIONS = new Map([
  ['CLI_VERSION', CLI_VERSION],
  ['BROKER_VERSION', BROKER_VERSION],
])
const PLACEHOLDER = /\{\{([A-Z_]+)\}\}/g

export function withVersions(text: string, source: string): string {
  return text.replace(PLACEHOLDER, (placeholder, name: string) => {
    const version = VERSIONS.get(name)
    if (version === undefined) {
      throw new Error(`${source}: unknown placeholder ${placeholder}`)
    }
    return version
  })
}
