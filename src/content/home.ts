export interface ProjectSummary {
  id: string;
  number: string;
  title: string;
  type: string;
  focus: string;
  cover: string;
  coverWidth: number;
  coverHeight: number;
  to: string;
}

export interface PracticeItem {
  number: string;
  title: string;
  description: string;
}

export interface MethodStage {
  number: string;
  label: string;
  title: string;
  description: string;
  to: string;
}

export const projects: ProjectSummary[] = [
  {
    id: 'moodzine',
    number: '01',
    title: 'MOODZiNE',
    type: 'Mobile product',
    focus: 'Research, product framing, and an emotional tracking experience.',
    cover: new URL(
      '../assets/images/projects/project-1/cover/projectCover-moodzine.webp',
      import.meta.url
    ).href,
    coverWidth: 1600,
    coverHeight: 1067,
    to: '/project/moodzine'
  },
  {
    id: 'firefoxlite',
    number: '02',
    title: 'Firefox Lite',
    type: 'Browser UX',
    focus: 'Reader mode, sharing flow, and usability redesign.',
    cover: new URL(
      '../assets/images/projects/project-2/cover/projectCover-firefoxLite.webp',
      import.meta.url
    ).href,
    coverWidth: 1600,
    coverHeight: 1066,
    to: '/project/firefoxlite'
  },
  {
    id: 'iotion',
    number: '03',
    title: 'IOTION',
    type: 'Dating product',
    focus: 'User research, product direction, and interaction design.',
    cover: new URL(
      '../assets/images/projects/project-3/cover/projectCover-iotion.webp',
      import.meta.url
    ).href,
    coverWidth: 1449,
    coverHeight: 966,
    to: '/project/iotion'
  },
  {
    id: 'blossom',
    number: '04',
    title: 'Blossom',
    type: 'Service design',
    focus: 'Research and wearable-product planning for older adults.',
    cover: new URL(
      '../assets/images/projects/project-4/cover/projectCover-blossom.webp',
      import.meta.url
    ).href,
    coverWidth: 1600,
    coverHeight: 1067,
    to: '/project/blossom'
  }
];

export const practiceItems: PracticeItem[] = [
  {
    number: '01',
    title: 'Product framing',
    description:
      'Clarify the problem, scope, constraints, and decision criteria before moving into solutions.'
  },
  {
    number: '02',
    title: 'Systems & operations',
    description: 'Build reusable patterns, templates, and workflows that reduce repeated work.'
  },
  {
    number: '03',
    title: 'Scrum delivery',
    description: 'Stay involved with product owners and developers through refinement, implementation, and release.'
  }
];

export const methodStages: MethodStage[] = [
  {
    number: '01 / Frame',
    label: 'Inspiration',
    title: 'Business context and user evidence',
    description: 'Make the problem, assumptions, and constraints visible.',
    to: '/design-methods/inspiration'
  },
  {
    number: '02 / Explore',
    label: 'Ideation',
    title: 'Options and trade-offs',
    description: 'Compare directions and make product choices discussable.',
    to: '/design-methods/ideation'
  },
  {
    number: '03 / Validate',
    label: 'Implementation',
    title: 'Prototype, test, and release',
    description: 'Work with the team to validate and deliver the chosen direction.',
    to: '/design-methods/implementation'
  }
];

export const contact = {
  heading: 'Speaking invitations, product design consultations, or coffee chats',
  email: 'byby325@gmail.com',
  linkedin: 'https://www.linkedin.com/in/dilly-chen/'
};
