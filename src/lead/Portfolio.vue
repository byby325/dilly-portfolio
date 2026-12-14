<script setup lang="ts">
import { computed, ref } from 'vue'
import { stories, t, zh, toggleLanguage } from './stories'
const props = defineProps<{ story?: string }>()
const work = computed(stories)
const current = computed(() => work.value.find((s) => s.id === props.story))
const state = ref(0)
const scenarios = computed(() => [
  [
    t('Partial success', '部分成功'),
    t('Which items are already confirmed?', '哪些項目已經成交？'),
    t(
      'Show the result for each item before offering another attempt.',
      '先逐項顯示結果，再提供重試選項。'
    )
  ],
  [
    t('Price change', '價格變動'),
    t('What changed since I reviewed the order?', '和我確認時有什麼不同？'),
    t(
      'Compare the original and current prices before asking for confirmation.',
      '並列原價和最新價格，再請使用者確認。'
    )
  ],
  [
    t('System error', '系統錯誤'),
    t('Could a retry create a duplicate?', '重試會不會重複下單？'),
    t('Check the order status before suggesting a retry.', '先確認訂單狀態，再決定是否提示重試。')
  ]
])
const projects = computed(() => [
  [
    'hr',
    'hr-system',
    'HR System',
    t('9 review forms, one configurable flow', '從九張考核表到一套可配置流程'),
    t(
      'I simplified 30+ statuses to four and designed controls for HR to change questions, reviewers and approvals.',
      '我將 30 多種狀態精簡為四種，讓 HR 能自行設定題目、考核人員和簽核流程。'
    ),
    t('In development · Passcode required', '開發中 · 完整案例需密碼')
  ],
  [
    'interior',
    'interior-ops',
    'Interior Ops',
    t('Which quote did the client approve?', '客戶核准的是哪一版報價？'),
    t(
      'For a ten-person studio, approval locks the quote. Changes start a new version so the site team can trace the agreed scope.',
      '為十人室內設計工作室打造。核准後鎖定報價，變更時建立新版本，讓現場人員能追溯確認過的範圍。'
    ),
    t('Side project · Interactive demo', '個人專案 · 互動展示')
  ],
  [
    'lifelio',
    'lifelio',
    'Lifelio',
    t('Why did my net worth change?', '我的淨資產為什麼變了？'),
    t(
      'I built a tool that turns card and brokerage statements into a view of spending and investment returns, down to individual holdings.',
      '我把信用卡與券商對帳單轉成消費和投資報酬分析，從資產總覽一路查看個別持倉。'
    ),
    t('Side project · Live demo', '個人專案 · 線上試用')
  ]
])
</script>
<template>
  <div class="folio shell" :lang="zh ? 'zh-Hant' : 'en'">
    <div class="bar">
      <RouterLink v-if="current" to="/">← {{ t('All work', '所有作品') }}</RouterLink
      ><span v-else> Dilly Chen　/　Taiwan</span
      ><button @click="toggleLanguage">{{ t('繁體中文', 'English') }}</button>
    </div>
    <article v-if="current" class="reading">
      <small>{{ current.label }}　·　{{ current.metric }}</small>
      <h1>{{ current.title }}</h1>
      <p class="intro">{{ current.intro }}</p>
      <template v-for="([heading, copy], i) in current.sections" :key="heading">
        <h2>{{ heading }}</h2>
        <p>{{ copy }}</p>
        <aside v-if="i === 0 && story === 'orders'">
          <small>{{
            t('Illustrative interaction · Reconstructed example', '互動示意 · 非實際產品畫面')
          }}</small>
          <div class="choices">
            <button
              v-for="(item, j) in scenarios"
              :key="j"
              :aria-pressed="state === j"
              @click="state = j"
            >
              {{ item[0] }}
            </button>
          </div>
          <div aria-live="polite">
            <b>{{ scenarios[state][1] }}</b>
            <p>{{ scenarios[state][2] }}</p>
          </div>
        </aside>
        <aside v-if="i === 0 && current.link">
          <small>{{ t('Handoff workflow', '交付流程') }}</small>
          <p>
            {{
              t(
                'Before · Prototype → Manually collect and arrange states',
                '原流程 · 原型 → 手動整理與排列狀態'
              )
            }}
          </p>
          <p>
            {{
              t(
                'Now · Code + spec → State inventory → Figma board → Designer review',
                '新流程 · 程式碼與規格 → 狀態清單 → Figma 畫布 → 設計師審查'
              )
            }}
          </p>
        </aside>
      </template>
      <a v-if="current.link" :href="current.link" class="pill">GitHub →</a>
      <RouterLink class="pill" to="/experience">{{ t('View résumé', '查看履歷') }} →</RouterLink>
    </article>
    <template v-else>
      <header>
        <div>
          <div class="identity"><img src="/lead/dilly.webp" alt="" />Product Design Team Lead</div>
          <h1>
            {{
              t(
                'I simplify complex products and help design teams work better.',
                '讓複雜的產品更好用，讓設計團隊更有效率。'
              )
            }}
          </h1>
          <p class="intro">
            {{
              t(
                'I’m Dilly. I lead eight designers across four SaaS products, design enterprise workflows and build tools that turn prototypes into engineering handoffs.',
                '我是 Dilly，擁有五年以上產品設計經驗。目前帶領八位設計師，負責四個 SaaS 產品，設計企業流程，也開發從原型到工程交付的工具。'
              )
            }}
          </p>
          <RouterLink class="pill" to="/experience"
            >{{ t('View résumé', '查看履歷') }} →</RouterLink
          >
        </div>
        <img class="hero" src="/lead/interior.webp" alt="Interior Ops" />
      </header>
      <h2>{{ t('Selected work', '精選作品') }}</h2>
      <div class="grid3">
        <RouterLink v-for="s in work" :key="s.id" class="case" :to="'/work/' + s.id"
          ><small>{{ s.label }} →</small><strong>{{ s.metric }}</strong>
          <h3>{{ s.title }}</h3></RouterLink
        >
      </div>
      <h2>{{ t('Product builds', '產品實作') }}</h2>
      <div class="grid3">
        <a
          v-for="[image, slug, name, title, copy, status] in projects"
          :key="slug"
          :href="'https://dillychen.com/project/' + slug"
          ><img :src="'/lead/' + image + '.webp'" alt="" loading="lazy" /><small
            >{{ name }} →</small
          >
          <h3>{{ title }}</h3>
          <p>{{ copy }}</p>
          <small>{{ status }}</small></a
        >
      </div>
      <details>
        <summary>{{ t('Earlier work & design methods', '早期作品與設計方法') }}</summary>
        <RouterLink
          v-for="(name, key) in {
            moodzine: 'MOODZiNE',
            firefoxlite: 'Firefox Lite',
            iotion: 'IOTION',
            blossom: 'Blossom'
          }"
          :key="key"
          :to="'/project/' + key"
          >{{ name }} →</RouterLink
        ><RouterLink to="/design-methods">{{ t('Methods', '設計方法') }} →</RouterLink>
      </details>
    </template>
  </div>
</template>
<style scoped>
.folio {
  padding-top: 24px;
  padding-bottom: 90px;
  color: #171916;
}
.bar,
.identity,
.choices {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.bar {
  justify-content: space-between;
  border-bottom: 1px solid #ddd;
  padding-bottom: 15px;
  font-size: 14px;
}
button,
summary {
  cursor: pointer;
}
.bar button:hover,
a:hover h3,
details a:hover {
  text-decoration: underline;
}
header {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  align-items: center;
  gap: 5%;
  margin: 34px 0;
}
.identity {
  font-size: 15px;
  font-weight: 600;
}
.identity img {
  width: 42px;
  border-radius: 50%;
}
h1 {
  font-size: clamp(36px, 3.8vw, 68px);
  letter-spacing: -0.048em;
  line-height: 1.06;
  font-weight: 550;
  margin: 24px 0;
  text-wrap: balance;
}
:lang(zh-Hant) h1 {
  line-height: 1.3;
  letter-spacing: 0;
}
.intro {
  font-size: clamp(17px, 1.4vw, 21px);
  max-width: 56ch;
}
.pill {
  display: inline-block;
  background: #191b18;
  color: white;
  border-radius: 30px;
  padding: 12px 22px;
  margin: 24px 12px 0 0;
}
.pill:hover {
  background: #344b36;
}
.grid3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}
.grid3 img,
.hero {
  border-radius: 16px;
  width: 100%;
  aspect-ratio: 1.5;
  object-fit: cover;
}
.grid3 img {
  margin-bottom: 18px;
}
h2,
summary {
  font-size: 26px;
  letter-spacing: -0.03em;
  font-weight: 550;
  margin: 32px 0 20px;
}
.case,
aside {
  border-radius: 16px;
  background: #f2f3f0;
  padding: clamp(20px, 2.3vw, 36px);
}
.case:hover,
.case:focus-visible {
  background: #e2ebde;
}
strong {
  display: block;
  font-size: clamp(34px, 4vw, 60px);
  letter-spacing: -0.055em;
  font-weight: 500;
  margin: 20px 0;
}
small {
  font-size: 14px;
  color: #51574e;
}
h3 {
  font-size: 22px;
  font-weight: 550;
  line-height: 1.25;
  margin: 10px 0;
}
.grid3 p {
  margin-bottom: 12px;
}
details {
  border-top: 1px solid #ddd;
  margin-top: 64px;
}
details a {
  display: inline-block;
  margin: 10px 25px 10px 0;
}
.reading {
  max-width: 760px;
  margin: 60px auto;
}
.reading p {
  font-size: 18px;
  line-height: 1.75;
}
.reading .intro {
  font-size: 22px;
}
aside {
  margin-top: 30px;
}
.choices {
  margin: 20px 0;
}
.choices button {
  border-radius: 22px;
  border: 1px solid;
  padding: 7px 12px;
}
.choices [aria-pressed='true'] {
  background: #172619;
  color: white;
}
@media (max-width: 800px) {
  header,
  .grid3 {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  header {
    margin: 34px 0;
  }
  .hero {
    max-height: 330px;
  }
  .reading {
    margin: 34px auto;
  }
  strong {
    margin: 10px 0;
  }
}
</style>
