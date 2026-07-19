import { stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)

const groups = [
  {
    folder: 'visual-design',
    names: Array.from({ length: 6 }, (_, index) =>
      `visual${String(index + 1).padStart(2, '0')}`,
    ),
  },
  {
    folder: 'photography',
    names: Array.from({ length: 6 }, (_, index) =>
      `photography${String(index + 1).padStart(2, '0')}`,
    ),
  },
  {
    folder: 'ui-design',
    names: [
      ...Array.from({ length: 6 }, (_, index) => `ui-reserve0${index + 1}`),
      ...Array.from({ length: 6 }, (_, index) => `ui-pomodoro0${index + 1}`),
      ...Array.from({ length: 4 }, (_, index) => `ui-coffee0${index + 1}`),
      ...Array.from({ length: 6 }, (_, index) => `ui-payment0${index + 1}`),
    ],
  },
] as const

const artifacts = groups.flatMap(({ folder, names }) =>
  names.flatMap((name) =>
    [640, 1280].map((targetWidth) => ({ folder, name, targetWidth })),
  ),
)

describe('optimized side-work media', () => {
  it('contains every required responsive artifact', () => {
    expect(artifacts).toHaveLength(68)
  })

  it.each(artifacts)(
    '$folder/$name-$targetWidth.webp is valid, bounded, and smaller',
    async ({ folder, name, targetWidth }) => {
      const directory = path.join(
        repositoryRoot,
        'src',
        'assets',
        'images',
        folder,
      )
      const source = path.join(directory, `${name}.jpg`)
      const output = path.join(
        directory,
        'optimized',
        `${name}-${targetWidth}.webp`,
      )
      const [sourceStats, outputStats, metadata] = await Promise.all([
        stat(source),
        stat(output),
        sharp(output).metadata(),
      ])

      expect(metadata.format).toBe('webp')
      expect(metadata.width).toBeDefined()
      expect(metadata.width).toBeLessThanOrEqual(targetWidth)
      expect(outputStats.size).toBeLessThan(sourceStats.size)
    },
  )
})
