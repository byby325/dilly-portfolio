import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'

import About from './About.vue'
import Resume from './Resume.vue'

const wrappers: VueWrapper[] = []

function mountView(component: typeof About | typeof Resume) {
  const wrapper = mount(component, {
    global: {
      directives: {
        reveal: {},
      },
    },
  })
  wrappers.push(wrapper)
  return wrapper
}

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
})

describe('About editorial copy', () => {
  it('renders the approved introduction and section headings', () => {
    const wrapper = mountView(About)

    expect(
      wrapper.findAll('.about > section:first-child .space-y-4 p').map((paragraph) => paragraph.text()),
    ).toEqual([
      '我具備五年以上的產品設計經驗。主要參與 SaaS 產品，經歷成熟產品持續改善、從零到一打造新產品的經驗，工作範圍從需求探索、產品策略規劃、執行設計與前端切版，至上線持續改善。也持續投入 Design System、Workflow automation、Scrum collaboration。',
      '近一年工作持續致力於 DesignOps：建立 AI Agent 規劃設計師 Training Courses 幫助成員成長、建立 Figma Working Framework 與 AI Agent Refinement 改善流程、運用 AI 改善 Designers’ Scrum Collaboration。',
    ])

    const headings = wrapper.findAll('h2').map((heading) => heading.text())
    expect(headings).toEqual(expect.arrayContaining([
      'Product practice',
      'Working tools',
      'Talks & writing',
    ]))
    expect(wrapper.text()).not.toMatch(
      /👋|What I bring to the table|Tools of the trade|Sharing what I learn/,
    )
  })
})

describe('Experience contact purpose', () => {
  it('invites speaking, consulting, and professional conversations without recruiting language', () => {
    const wrapper = mountView(Resume)

    expect(wrapper.findAll('h3').map((heading) => heading.text())).toContain(
      'Speaking, consulting, and professional conversations',
    )
    expect(wrapper.text()).toContain(
      'For speaking invitations, product design consultations, or coffee chats, reach me by email or LinkedIn.',
    )
    expect(wrapper.text()).not.toMatch(
      /Available for SaaS product collaborations|Hiring a senior product designer|Open to opportunities|full-time SaaS product roles|Let's get the kick-off scheduled/i,
    )
  })

  it('uses purpose-specific contact details without availability or response-time claims', () => {
    const wrapper = mountView(Resume)
    const contactCard = wrapper.get('.resume .mt-14.relative.card')
    const email = contactCard.get<HTMLAnchorElement>('a[href^="mailto:"]')
    const details = contactCard.findAll('dl > div').map((item) => ({
      term: item.get('dt').text(),
      description: item.get('dd').text(),
    }))

    expect(email.attributes('href')).toBe(
      'mailto:byby325@gmail.com?subject=Hi%20Dilly%20%E2%80%94%20Speaking%2C%20consulting%2C%20or%20coffee%20chat',
    )
    expect(email.attributes('href')).not.toContain('%5BProject%5D')
    expect(details).toEqual([
      { term: 'Tenure', description: expect.stringMatching(/^\d+ 年 \d+ 個月$/) },
      { term: 'Based in', description: 'Taiwan' },
      {
        term: 'Conversations',
        description: 'Speaking · Consulting · Coffee chat',
      },
    ])
    expect(contactCard.text()).not.toMatch(
      /Remote|GMT\+8|flexible|Reply|Within 24h|availability|response time/i,
    )
  })
})
