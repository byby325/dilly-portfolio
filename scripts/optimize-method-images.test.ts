import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import sharp from 'sharp'
import { afterEach, describe, expect, it } from 'vitest'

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
const temporaryRoots: string[] = []

const hash = (contents: Buffer) =>
  createHash('sha256').update(contents).digest('hex')

const directoryHashes = async (directory: string) =>
  Object.fromEntries(
    await Promise.all(
      (await readdir(directory)).sort().map(async (filename) => [
        filename,
        hash(await readFile(path.join(directory, filename))),
      ]),
    ),
  )

const createFixture = async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'method-images-'))
  temporaryRoots.push(root)

  await Promise.all(
    names.map((name) =>
      copyFile(
        path.join(inspirationDirectory, `${name}.jpg`),
        path.join(root, `${name}.jpg`),
      ),
    ),
  )

  const target = path.join(root, 'optimized')
  await mkdir(target)
  await Promise.all(
    expectedFilenames.map((filename) =>
      writeFile(path.join(target, filename), `previous:${filename}`),
    ),
  )
  await writeFile(path.join(target, 'stale.webp'), 'stale artifact')

  return { root, target }
}

const runFixtureOptimizer = (
  root: string,
  extraEnvironment: Record<string, string> = {},
) =>
  execFileAsync(process.execPath, [optimizer], {
    env: {
      ...process.env,
      METHOD_IMAGE_ROOT: root,
      ...extraEnvironment,
    },
  })

const transactionResidue = async (root: string) =>
  (await readdir(root))
    .filter(
      (filename) =>
        filename.startsWith('.optimized-staging-') ||
        filename.startsWith('.optimized-backup-'),
    )
    .sort()

afterEach(async () => {
  await Promise.all(
    temporaryRoots.splice(0).map((root) =>
      rm(root, { recursive: true, force: true }),
    ),
  )
})

describe('optimized homepage method materials', () => {
  it('contains exactly the expected committed artifact manifest', async () => {
    expect((await readdir(outputDirectory)).sort()).toEqual(expectedFilenames)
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
    'committed artifacts are fresh for the pinned Sharp settings',
    async () => {
      for (const { name, targetWidth } of artifacts) {
        const generated = await sharp(
          path.join(inspirationDirectory, `${name}.jpg`),
        )
          .rotate()
          .resize({ width: targetWidth, withoutEnlargement: true })
          .webp({ quality: 82, effort: 5 })
          .toBuffer()
        const committed = await readFile(
          path.join(
            outputDirectory,
            `${name}-${targetWidth}.webp`,
          ),
        )

        expect(hash(committed)).toBe(hash(generated))
        expect(committed.equals(generated)).toBe(true)
      }
    },
    30_000,
  )

  it(
    'keeps the prior full target set intact when generation fails late',
    async () => {
      const { root, target } = await createFixture()
      const before = await directoryHashes(target)

      await expect(
        runFixtureOptimizer(root, {
          METHOD_IMAGE_TEST_FAIL_AFTER: '11',
        }),
      ).rejects.toMatchObject({
        stderr: expect.stringContaining(
          'Injected method image failure after 11 artifacts',
        ),
      })

      expect(await directoryHashes(target)).toEqual(before)
      expect(await transactionResidue(root)).toEqual([])
    },
    30_000,
  )

  it(
    'publishes an exact fresh set atomically and reruns deterministically',
    async () => {
      const { root, target } = await createFixture()

      const firstRun = await runFixtureOptimizer(root)
      const firstHashes = await directoryHashes(target)
      await writeFile(path.join(target, 'stale.webp'), 'stale artifact')
      const secondRun = await runFixtureOptimizer(root)
      const secondHashes = await directoryHashes(target)

      expect((await readdir(target)).sort()).toEqual(expectedFilenames)
      expect(secondHashes).toEqual(firstHashes)
      expect(await transactionResidue(root)).toEqual([])
      expect(firstRun.stdout).toMatch(
        /^Generated 12 WebP files: \d+ original bytes -> \d+ responsive bytes\n$/,
      )
      expect(secondRun.stdout).toBe(firstRun.stdout)
    },
    30_000,
  )
})
