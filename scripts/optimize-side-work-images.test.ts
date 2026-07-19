import { copyFile, readdir, stat } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const execFileAsync = promisify(execFile)
const optimizer = path.join(
  repositoryRoot,
  'scripts',
  'optimize-side-work-images.mjs',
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

  it('contains exactly the expected filenames with no stale extras', async () => {
    for (const { folder, names } of groups) {
      const directory = path.join(
        repositoryRoot,
        'src',
        'assets',
        'images',
        folder,
        'optimized',
      )
      const expected = names
        .flatMap((name) => [`${name}-640.webp`, `${name}-1280.webp`])
        .sort()
      const actual = (await readdir(directory))
        .filter((name) => name.endsWith('.webp'))
        .sort()
      expect(actual).toEqual(expected)
    }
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

  it(
    'removes stale optimized WebP files without touching originals',
    async () => {
      const directory = path.join(
        repositoryRoot,
        'src',
        'assets',
        'images',
        'visual-design',
      )
      const source = path.join(directory, 'visual01.jpg')
      const sourceSize = (await stat(source)).size
      const stale = path.join(directory, 'optimized', 'stale.webp')
      await copyFile(
        path.join(directory, 'optimized', 'visual01-640.webp'),
        stale,
      )

      await execFileAsync(process.execPath, [optimizer])

      await expect(stat(stale)).rejects.toMatchObject({ code: 'ENOENT' })
      expect((await stat(source)).size).toBe(sourceSize)
    },
    15_000,
  )
})
