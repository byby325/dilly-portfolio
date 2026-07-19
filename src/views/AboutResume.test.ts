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
      '我是擁有五年產品設計經驗的 Senior Product Designer，主要參與 SaaS 產品。工作範圍從需求探索、產品策略、interaction design 到 release，也持續投入 Design System 與 workflow improvement。',
      '我長期在 Scrum team 中與 PM、engineer、QA 協作，從 refinement、設計驗證到 implementation review 都保持參與。研究與商業限制會一起進入設計判斷，而不是在完成畫面後才補充。',
      '近年的工作也包含 design workflow automation、Figma templates 與 sprint communication improvement，讓團隊流程效率提升至少 20%。',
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
})
