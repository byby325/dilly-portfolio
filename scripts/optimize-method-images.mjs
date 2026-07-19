import { mkdir, readdir, rename, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const sourceDirectory = path.join(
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
const expected = new Set(
  names.flatMap((name) => widths.map((width) => `${name}-${width}.webp`)),
)

await mkdir(outputDirectory, { recursive: true })

let originalBytes = 0
let optimizedBytes = 0
let generatedCount = 0

for (const name of names) {
  const source = path.join(sourceDirectory, `${name}.jpg`)
  const sourceStats = await stat(source)
  originalBytes += sourceStats.size

  for (const width of widths) {
    const filename = `${name}-${width}.webp`
    const output = path.join(outputDirectory, filename)
    const temporaryOutput = path.join(
      outputDirectory,
      `.${filename}.${process.pid}.tmp`,
    )

    try {
      await sharp(source)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 82, effort: 5 })
        .toFile(temporaryOutput)

      const [outputStats, metadata] = await Promise.all([
        stat(temporaryOutput),
        sharp(temporaryOutput).metadata(),
      ])
      if (metadata.format !== 'webp') {
        throw new Error(`${temporaryOutput} is not a WebP image`)
      }
      if (metadata.width === undefined || metadata.width > width) {
        throw new Error(`${temporaryOutput} exceeds ${width}px`)
      }
      if (outputStats.size >= sourceStats.size) {
        throw new Error(`${temporaryOutput} is not smaller than its source`)
      }

      await rename(temporaryOutput, output)
      optimizedBytes += outputStats.size
      generatedCount += 1
    } catch (error) {
      await rm(temporaryOutput, { force: true })
      throw error
    }
  }
}

const outputEntries = await readdir(outputDirectory, { withFileTypes: true })
await Promise.all(
  outputEntries
    .filter((entry) => !expected.has(entry.name))
    .map((entry) =>
      rm(path.join(outputDirectory, entry.name), {
        force: true,
        recursive: entry.isDirectory(),
      }),
    ),
)

process.stdout.write(
  `Generated ${generatedCount} WebP files: ${originalBytes} original bytes -> ${optimizedBytes} responsive bytes\n`,
)
