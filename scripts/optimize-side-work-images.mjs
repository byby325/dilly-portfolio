import { mkdir, readdir, rename, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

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
]

let originalBytes = 0
let optimizedBytes = 0
let generatedCount = 0

for (const { folder, names } of groups) {
  const directory = path.join(
    repositoryRoot,
    'src',
    'assets',
    'images',
    folder,
  )
  const outputDirectory = path.join(directory, 'optimized')
  await mkdir(outputDirectory, { recursive: true })

  for (const name of names) {
    const source = path.join(directory, `${name}.jpg`)
    const sourceStats = await stat(source)
    originalBytes += sourceStats.size

    for (const width of [640, 1280]) {
      const output = path.join(outputDirectory, `${name}-${width}.webp`)
      const temporaryOutput = path.join(
        outputDirectory,
        `.${name}-${width}.${process.pid}.tmp.webp`,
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
}

for (const { folder, names } of groups) {
  const outputDirectory = path.join(
    repositoryRoot,
    'src',
    'assets',
    'images',
    folder,
    'optimized',
  )
  const expected = new Set(
    names.flatMap((name) => [
      `${name}-640.webp`,
      `${name}-1280.webp`,
    ]),
  )
  const files = await readdir(outputDirectory)
  await Promise.all(
    files
      .filter((file) => file.endsWith('.webp') && !expected.has(file))
      .map((file) => rm(path.join(outputDirectory, file))),
  )
}

process.stdout.write(
  `Generated ${generatedCount} WebP files: ${originalBytes} original bytes -> ${optimizedBytes} responsive bytes\n`,
)
