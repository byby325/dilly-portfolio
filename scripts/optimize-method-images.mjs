import { mkdir, mkdtemp, readdir, rename, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const sourceDirectory = process.env.METHOD_IMAGE_ROOT
  ? path.resolve(process.env.METHOD_IMAGE_ROOT)
  : path.join(
      repositoryRoot,
      'src',
      'assets',
      'images',
      'inspiration',
    )
const outputDirectory = path.join(sourceDirectory, 'optimized')
const names = Array.from(
  { length: 6 },
  (_, index) => `inspiration${String(index + 1).padStart(2, '0')}`,
)
const widths = [640, 1280]
const expectedFilenames = names
  .flatMap((name) => widths.map((width) => `${name}-${width}.webp`))
  .sort()
const failureValue = process.env.METHOD_IMAGE_TEST_FAIL_AFTER
const failAfter =
  failureValue === undefined ? undefined : Number.parseInt(failureValue, 10)

if (
  failureValue !== undefined &&
  (!Number.isInteger(failAfter) || failAfter < 1)
) {
  throw new Error('METHOD_IMAGE_TEST_FAIL_AFTER must be a positive integer')
}

await mkdir(sourceDirectory, { recursive: true })

const stagingDirectory = await mkdtemp(
  path.join(sourceDirectory, '.optimized-staging-'),
)
const backupDirectory = path.join(
  sourceDirectory,
  `.optimized-backup-${process.pid}-${Date.now()}`,
)

let originalBytes = 0
let optimizedBytes = 0
let generatedCount = 0
let targetMovedToBackup = false

const pathExists = async (candidate) => {
  try {
    await stat(candidate)
    return true
  } catch (error) {
    if (error?.code === 'ENOENT') return false
    throw error
  }
}

try {
  for (const name of names) {
    const source = path.join(sourceDirectory, `${name}.jpg`)
    const sourceStats = await stat(source)
    originalBytes += sourceStats.size

    for (const width of widths) {
      const filename = `${name}-${width}.webp`
      const stagedOutput = path.join(stagingDirectory, filename)

      await sharp(source)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 82, effort: 5 })
        .toFile(stagedOutput)

      const [outputStats, metadata] = await Promise.all([
        stat(stagedOutput),
        sharp(stagedOutput).metadata(),
      ])
      if (metadata.format !== 'webp') {
        throw new Error(`${stagedOutput} is not a WebP image`)
      }
      if (metadata.width === undefined || metadata.width > width) {
        throw new Error(`${stagedOutput} exceeds ${width}px`)
      }
      if (outputStats.size >= sourceStats.size) {
        throw new Error(`${stagedOutput} is not smaller than its source`)
      }

      optimizedBytes += outputStats.size
      generatedCount += 1

      if (failAfter !== undefined && generatedCount >= failAfter) {
        throw new Error(
          `Injected method image failure after ${generatedCount} artifacts`,
        )
      }
    }
  }

  const stagedFilenames = (await readdir(stagingDirectory)).sort()
  if (
    stagedFilenames.length !== expectedFilenames.length ||
    stagedFilenames.some(
      (filename, index) => filename !== expectedFilenames[index],
    )
  ) {
    throw new Error('Staged method image manifest is incomplete')
  }

  if (await pathExists(outputDirectory)) {
    await rename(outputDirectory, backupDirectory)
    targetMovedToBackup = true
  }

  try {
    await rename(stagingDirectory, outputDirectory)
  } catch (publishError) {
    if (targetMovedToBackup) {
      await rename(backupDirectory, outputDirectory)
      targetMovedToBackup = false
    }
    throw publishError
  }

  if (targetMovedToBackup) {
    await rm(backupDirectory, { recursive: true, force: true })
    targetMovedToBackup = false
  }
} finally {
  await rm(stagingDirectory, { recursive: true, force: true })
}

process.stdout.write(
  `Generated ${generatedCount} WebP files: ${originalBytes} original bytes -> ${optimizedBytes} responsive bytes\n`,
)
