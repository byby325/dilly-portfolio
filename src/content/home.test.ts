import { describe, expect, it, vi } from 'vitest';

import router from '../router';
import { contact, methodStages, practiceItems, projects } from './home';

vi.mock('../views/Home.vue', () => ({ default: {} }));

describe('homepage content', () => {
  it('publishes four unique internal case studies', () => {
    expect(projects).toHaveLength(4);
    expect(new Set(projects.map((project) => project.id)).size).toBe(4);
    expect(projects.every((project) => project.to.startsWith('/project/'))).toBe(true);
    for (const project of projects) {
      expect(router.resolve(project.to).matched.length, project.to).toBeGreaterThan(0);
    }
  });

  it('represents strategy, systems, and delivery', () => {
    expect(practiceItems.map((item) => item.title)).toEqual([
      'Product framing',
      'Systems & operations',
      'Scrum delivery'
    ]);
  });

  it('links every method stage to its existing route', () => {
    expect(methodStages.map((stage) => stage.to)).toEqual([
      '/design-methods/inspiration',
      '/design-methods/ideation',
      '/design-methods/implementation'
    ]);
    for (const stage of methodStages) {
      expect(router.resolve(stage.to).matched.length, stage.to).toBeGreaterThan(0);
    }
  });

  it('uses the approved contact purpose and excludes template phrases', () => {
    expect(contact.heading).toBe(
      'Speaking invitations, product design consultations, or coffee chats'
    );
    expect(JSON.stringify({ contact, projects, practiceItems, methodStages })).not.toMatch(
      /Let's talk|Let's collaborate|memorable|built with care|available for/i
    );
  });
});
