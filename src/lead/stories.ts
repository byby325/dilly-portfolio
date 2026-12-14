import { ref } from 'vue'
export const zh = ref(false)
try {
  zh.value = localStorage.getItem('portfolio-lang') === 'zh'
} catch {
  // Storage may be disabled.
}
export function toggleLanguage() {
  zh.value = !zh.value
  try {
    localStorage.setItem('portfolio-lang', zh.value ? 'zh' : 'en')
  } catch {
    // Keep the in-memory preference.
  }
}
export const t = (en: string, tw: string) => (zh.value ? tw : en)
export const stories = () => [
  {
    id: 'orders',
    metric: '+30%',
    label: t('Order conversion', '下單轉換率'),
    title: t('When only part of an order goes through', '當一筆訂單只有部分成功'),
    intro: t(
      'Prices can change between review and submission. A single success or failure message can leave people unsure what they just bought.',
      '從確認到送出，價格可能已經改變。只顯示成功或失敗，使用者很難判斷哪些項目真的成交。'
    ),
    sections: [
      [
        t('Choosing a direction with limited data', '在資料有限時選擇方向'),
        t(
          'I led the redesign of a high-traffic ordering flow. Without behavioral data for the initial decision, I compared market conventions and competitors, then took two alternatives to senior management to agree on a direction.',
          '我主導高流量即時下單流程的改版。初期缺少行為資料，我從市場慣例與競品整理出兩個方向，和管理層討論證據後決定方案。'
        )
      ],
      [
        t('Designing for uncertainty', '拆解不確定的結果'),
        t(
          'I mapped partial success, full failure, price changes, suspension and system errors separately. Each state raises a different question. Which items went through? Is the original price still available? Is the outcome known at all?',
          '我將部分成功、全部失敗、價格異動、暫停交易與系統錯誤分開設計。每個狀態都需要釐清不同問題。哪些項目已成交？原價還有效嗎？系統能確定交易結果嗎？'
        )
      ],
      [
        t('After launch', '上線後'),
        t(
          'Order conversion rose 30% after release. This is a before-and-after observation. Other changes during the period could also have affected conversion.',
          '改版上線後，下單轉換率提升 30%。這是上線前後的觀察值，同期其他變化也可能影響轉換。'
        )
      ]
    ]
  },
  {
    id: 'handoff',
    metric: '3d → <5h',
    label: t('Single-feature handoff', '單一功能設計交付'),
    title: t('From working prototype to Figma handoff', '從可操作原型到 Figma 交付'),
    intro: t(
      'A working prototype shows one path at a time. Engineers need to see what happens on every path, including the ones the prototype still misses.',
      '操作原型一次只會看到一條路徑。工程師需要知道所有路徑會發生什麼，包含原型還沒做的狀態。'
    ),
    sections: [
      [
        t('Start with the gaps', '先找出缺口'),
        t(
          'I use Claude Code to build HTML or Vue prototypes. My open-source plugin compares code with the specification and separates implemented screens from missing loading, empty and error states. A gap stays visible even when there is no screen to capture.',
          '我用 Claude Code 製作 HTML 或 Vue 原型，再用自己開發的開源工具比對程式碼和規格，分開列出已實作畫面，以及缺少的載入、空白和錯誤狀態。沒有畫面可擷取的需求也能被看見。'
        )
      ],
      [
        t('Keep the handoff editable', '讓交付畫面可以繼續編輯'),
        t(
          'The plugin lays out states on one board, rebuilds screens as editable Figma layers and compares them with browser screenshots. Only exact token matches bind automatically. Unmatched values stay on a review list for the designer.',
          '工具將各狀態排在同一塊畫布，重建為可編輯的 Figma 圖層，再和瀏覽器截圖比對。只有完全相符的數值會自動綁定 token，其餘保留給設計師判斷。'
        )
      ],
      [
        t('Two measures of time saved', '兩種不同的時間指標'),
        t(
          'Laying out states took 80% less time. Across the broader workflow, AI-assisted requirement refinement and prototyping reduced handoff for a single feature from three days to under five hours.',
          '單看排列畫面狀態的工作，耗時減少 80%。整體流程加上 AI 輔助需求細化與原型製作後，單一功能的設計交付從三天縮短到五小時內。'
        )
      ]
    ],
    link: 'https://github.com/byby325/code-to-figma-ui-states'
  },
  {
    id: 'leadership',
    metric: '8 / 4',
    label: t('Designers / SaaS products', '設計師／SaaS 產品'),
    title: t('Leading eight designers across four products', '帶領八位設計師，負責四個產品'),
    intro: t(
      'I lead four senior and four junior designers at Titansoft. My responsibilities span planning, quality reviews, hiring and individual growth.',
      '我在 Titansoft 帶領四位資深與四位初階設計師，負責排程、品質審查、招募與個人成長。'
    ),
    sections: [
      [
        t('Make requirements concrete', '讓需求可以被檢驗'),
        t(
          'I reworked Scrum discussions around smaller user stories and prototypes with sample data. A shared glossary, templates and reusable AI skills help the team write acceptance criteria and plan sprints.',
          '我調整 Scrum 會議，把需求拆成更小的使用者故事，搭配模擬資料原型討論。團隊共用詞彙表、範本與 AI 技能，協助撰寫驗收條件與規劃 Sprint。'
        )
      ],
      [
        t('Build a shared standard', '建立共同標準'),
        t(
          'I interviewed over 20 design candidates using a reusable question bank and scorecard. On the team, I built individual growth plans for junior designers. Three designers earned promotions.',
          '我建立面試題庫和評分表，面試超過 20 位設計候選人。在團隊內，我為初階設計師制定個人成長計畫，已有三位設計師晉升。'
        )
      ],
      [
        t('Read delivery metrics in context', '如何解讀交付數據'),
        t(
          'Completed story points increased 83% compared with the previous six months. Estimates depend on how stories are split, so I also track sprint goals. The completion rate has stayed above 90%.',
          '團隊完成的故事點數比前半年增加 83%。拆分故事的方式會影響估點，因此我也追蹤 Sprint 目標達成率，這項指標維持在 90% 以上。'
        )
      ]
    ]
  }
]
