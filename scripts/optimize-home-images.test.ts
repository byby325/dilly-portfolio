import { execFile } from 'node:child_process';
import { mkdtemp, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { projects } from '../src/content/home';

const execFileAsync = promisify(execFile);
const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const optimizer = path.join(repositoryRoot, 'scripts', 'optimize-home-images.mjs');
const covers = [
  ['moodzine', 'project-1', 'projectCover-moodzine'],
  ['firefoxlite', 'project-2', 'projectCover-firefoxLite'],
  ['iotion', 'project-3', 'projectCover-iotion'],
  ['blossom', 'project-4', 'projectCover-blossom']
] as const;

describe('optimized homepage covers', () => {
  it.each(covers)(
    '%s cover is a valid, smaller WebP artifact',
    async (_projectId, folder, name) => {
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

      const [sourceSize, outputSize, metadata] = await Promise.all([
        stat(source),
        stat(output),
        sharp(output).metadata()
      ]);

      expect(metadata.format).toBe('webp');
      expect(metadata.width).toBeDefined();
      expect(metadata.width).toBeLessThanOrEqual(1600);
      expect(outputSize.size).toBeLessThan(sourceSize.size);
    }
  );

  it.each(covers)(
    '%s content dimensions match the committed WebP metadata',
    async (projectId, folder, name) => {
      const project = projects.find((item) => item.id === projectId);
      const output = path.join(
        repositoryRoot,
        'src',
        'assets',
        'images',
        'projects',
        folder,
        'cover',
        `${name}.webp`
      );
      const metadata = await sharp(output).metadata();

      expect(project).toBeDefined();
      expect({
        width: project?.coverWidth,
        height: project?.coverHeight
      }).toEqual({
        width: metadata.width,
        height: metadata.height
      });
    }
  );

  it('runs independently of the current working directory', async () => {
    const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), 'home-image-optimizer-'));

    try {
      await expect(
        execFileAsync(process.execPath, [optimizer], { cwd: temporaryDirectory })
      ).resolves.toBeDefined();
    } finally {
      await rm(temporaryDirectory, { recursive: true, force: true });
    }
  });
});
