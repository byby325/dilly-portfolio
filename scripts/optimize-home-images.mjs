import { rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const covers = [
  ['project-1', 'projectCover-moodzine'],
  ['project-2', 'projectCover-firefoxLite'],
  ['project-3', 'projectCover-iotion'],
  ['project-4', 'projectCover-blossom']
];

for (const [folder, name] of covers) {
  const directory = path.join(
    repositoryRoot,
    'src',
    'assets',
    'images',
    'projects',
    folder,
    'cover'
  );
  const source = path.join(directory, `${name}.jpg`);
  const output = path.join(directory, `${name}.webp`);
  const temporaryOutput = path.join(directory, `.${name}.${process.pid}.tmp.webp`);

  try {
    await sharp(source)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(temporaryOutput);

    const [sourceSize, outputSize, metadata] = await Promise.all([
      stat(source),
      stat(temporaryOutput),
      sharp(temporaryOutput).metadata()
    ]);
    if (metadata.format !== 'webp') {
      throw new Error(`${temporaryOutput} is not a WebP image`);
    }
    if (metadata.width === undefined || metadata.width > 1600) {
      throw new Error(`${temporaryOutput} exceeds the maximum width`);
    }
    if (outputSize.size >= sourceSize.size) {
      throw new Error(`${temporaryOutput} is not smaller than its source`);
    }

    await rename(temporaryOutput, output);
    process.stdout.write(`${name}: ${sourceSize.size} -> ${outputSize.size}\n`);
  } catch (error) {
    await rm(temporaryOutput, { force: true });
    throw error;
  }
}
