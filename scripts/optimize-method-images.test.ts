import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { copyFile, readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const inspirationDirectory = path.join(
  repositoryRoot,
  'src',
  'assets',
  'images',
  'inspiration',
)
const outputDirectory = path.join(inspirationDirectory, 'optimized')
const optimizer = path.join(
  repositoryRoot,
  'scripts',
  'optimize-method-images.mjs',
)
const execFileAsync = promisify(execFile)
const names = Array.from(
  { length: 6 },
  (_, index) => `inspiration${String(index + 1).padStart(2, '0')}`,
)
const expectedFilenames = names
  .flatMap((name) => [`${name}-640.webp`, `${name}-1280.webp`])
  .sort()
const artifacts = names.flatMap((name) =>
  [640, 1280].map((targetWidth) => ({ name, targetWidth })),
)

const artifactHashes = async () =>
  Promise.all(
    expectedFilenames.map(async (filename) => {
      const contents = await readFile(path.join(outputDirectory, filename))
      return createHash('sha256').update(contents).digest('hex')
    }),
  )

describe('optimized homepage method materials', () => {
  it('defines the exact twelve-file responsive manifest', () => {
    expect(expectedFilenames).toEqual([
      'inspiration01-1280.webp',
      'inspiration01-640.webp',
      'inspiration02-1280.webp',
      'inspiration02-640.webp',
      'inspiration03-1280.webp',
      'inspiration03-640.webp',
      'inspiration04-1280.webp',
      'inspiration04-640.webp',
      'inspiration05-1280.webp',
      'inspiration05-640.webp',
      'inspiration06-1280.webp',
      'inspiration06-640.webp',
    ])
  })

  it.each(artifacts)(
    '$name-$targetWidth.webp is valid, accurately bounded, and smaller than its original',
    async ({ name, targetWidth }) => {
      const source = path.join(inspirationDirectory, `${name}.jpg`)
      const output = path.join(
        outputDirectory,
        `${name}-${targetWidth}.webp`,
      )
      const [sourceStats, outputStats, metadata] = await Promise.all([
        stat(source),
        stat(output),
        sharp(output).metadata(),
      ])

      expect(metadata.format).toBe('webp')
      expect(metadata.width).toBe(targetWidth)
      expect(outputStats.size).toBeLessThan(sourceStats.size)
    },
  )

  it(
    'atomically replaces artifacts, removes stale files, and reruns deterministically',
    async () => {
      const stale = path.join(outputDirectory, 'stale.webp')
      await copyFile(
        path.join(outputDirectory, 'inspiration01-640.webp'),
        stale,
      )

      const firstRun = await execFileAsync(process.execPath, [optimizer])
      const firstHashes = await artifactHashes()
      const secondRun = await execFileAsync(process.execPath, [optimizer])
      const secondHashes = await artifactHashes()

      expect((await readdir(outputDirectory)).sort()).toEqual(expectedFilenames)
      expect(secondHashes).toEqual(firstHashes)
      expect(firstRun.stdout).toMatch(
        /^Generated 12 WebP files: \d+ original bytes -> \d+ responsive bytes\n$/,
      )
      expect(secondRun.stdout).toBe(firstRun.stdout)
    },
    30_000,
  )
})
