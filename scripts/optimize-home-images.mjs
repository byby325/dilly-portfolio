import { stat } from 'node:fs/promises';
import path from 'node:path';

import sharp from 'sharp';

const covers = [
  ['project-1', 'projectCover-moodzine'],
  ['project-2', 'projectCover-firefoxLite'],
  ['project-3', 'projectCover-iotion'],
  ['project-4', 'projectCover-blossom']
];

for (const [folder, name] of covers) {
  const directory = path.resolve('src/assets/images/projects', folder, 'cover');
  const source = path.join(directory, `${name}.jpg`);
  const output = path.join(directory, `${name}.webp`);

  await sharp(source)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(output);

  const [sourceSize, outputSize] = await Promise.all([stat(source), stat(output)]);
  if (outputSize.size >= sourceSize.size) {
    throw new Error(`${output} is not smaller than its source`);
  }
  console.log(`${name}: ${sourceSize.size} -> ${outputSize.size}`);
}
