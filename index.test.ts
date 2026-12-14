import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const title = 'Dilly Chen — Product Design Team Lead'
const description =
  'Product Design Team Lead in Taipei leading eight designers across four SaaS products and building AI tools for design teams.'

describe('document metadata', () => {
  it('uses one exact title and description for primary, Open Graph, and Twitter metadata', () => {
    const source = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')
    const titleMatches = [...source.matchAll(/<title>(.*?)<\/title>/gs)]

    expect(titleMatches).toHaveLength(1)
    expect(titleMatches[0]?.[1]).toBe(title)

    const metadata = [
      ['name', 'description', description],
      ['property', 'og:title', title],
      ['property', 'og:description', description],
      ['name', 'twitter:title', title],
      ['name', 'twitter:description', description],
    ] as const

    metadata.forEach(([attribute, key, content]) => {
      const matches = [
        ...source.matchAll(
          new RegExp(
            `<meta\\s+(?=[^>]*${attribute}="${key}")(?=[^>]*content="([^"]*)")[^>]*>`,
            'g',
          ),
        ),
      ]
      expect(matches).toHaveLength(1)
      expect(matches[0]?.[1]).toBe(content)
    })
  })
})
