<script setup lang="ts">
import { ref, computed } from 'vue'
import { zh, t, toggleLanguage } from './stories'
const ic = ref(false)
const pdf = computed(
  () => '/resume/Dilly-Chen-' + (ic.value ? 'IC' : 'Lead') + '-' + (zh.value ? 'ZH' : 'EN') + '.pdf'
)
const lead = computed(() => [
  t(
    'Lead eight designers across four SaaS products at Titansoft, overseeing planning, staffing and design quality.',
    '帶領八位設計師，負責四個 SaaS 產品的規劃、人力調度與設計品質。'
  ),
  t(
    'Built individual growth plans for junior designers. Three designers earned promotions. Interviewed 20+ candidates using a shared scorecard.',
    '建立初階設計師成長計畫，三位設計師獲得晉升。運用共用評分表面試超過 20 位候選人。'
  ),
  t(
    'Introduced shared terminology, AI-assisted story refinement and mock-data prototypes. Sprint goal completion stayed above 90%.',
    '導入團隊詞彙表、AI 需求細化與模擬資料原型，Sprint 目標達成率維持在 90% 以上。'
  )
])
const design = computed(() => [
  t(
    'Cut single-feature handoff from three days to under five hours using AI prototyping and my open-source plugin that rebuilds UI states in Figma.',
    '以 AI 原型製作與自行開發的開源工具在 Figma 重建介面狀態，將單一功能交付從三天縮短至五小時內。'
  ),
  t(
    'Redesigned performance reviews for an internal HR product in development, consolidating nine forms into one configurable flow and 30+ statuses into four.',
    '重新設計開發中的內部考核系統，整合九張表單為一套可配置流程，將 30 多種狀態簡化成四種。'
  )
])
</script>
<template>
  <div class="cv" :lang="zh ? 'zh-Hant' : 'en'">
    <div class="actions">
      <button :aria-pressed="!ic" @click="ic = false">Lead</button
      ><button :aria-pressed="ic" @click="ic = true">Senior IC</button
      ><button @click="toggleLanguage">{{ t('繁體中文', 'English') }}</button
      ><a :href="pdf" download>{{ t('Download', '下載') }} PDF ↓</a>
    </div>
    <article>
      <h1>Dilly Chen</h1>
      <h2>{{ ic ? 'Senior Product Designer' : 'Product Design Team Lead' }}</h2>
      <div class="contact">
        <a href="mailto:byby325@gmail.com">byby325@gmail.com</a
        ><a href="https://dillychen.com/">dillychen.com</a
        ><a href="https://www.linkedin.com/in/dilly-chen/">linkedin.com/in/dilly-chen</a>
      </div>
      <p>
        {{
          ic
            ? t(
                'Product designer with 5+ years in SaaS, working from user research to front-end implementation. I specialize in real-time transactions, configurable workflows and design systems.',
                '五年以上 SaaS 產品設計經驗，從使用者研究到前端實作，專注即時交易、可配置流程與設計系統。'
              )
            : t(
                'Hands-on design lead with 5+ years in SaaS. I develop designers, simplify enterprise workflows and build tools that help teams deliver production-ready designs.',
                '五年以上 SaaS 產品設計經驗。帶領團隊與培育設計師，同時投入企業流程設計，開發提升設計交付效率的工具。'
              )
        }}
      </p>
      <h3>Titansoft Pte Ltd　·　2021.06 – {{ t('Present', '至今') }}</h3>
      <h4>
        Product Design Team Lead <span>2026.07 – {{ t('Present', '至今') }}</span>
      </h4>
      <ul>
        <li v-for="line in ic ? [...design, lead[0]] : [...lead, ...design]" :key="line">
          {{ line }}
        </li>
      </ul>
      <h4>Senior Product Designer <span>2024.01 – 2026.06</span></h4>
      <ul>
        <li>
          {{
            t(
              'Led the redesign of a real-time order flow covering partial success, price changes and errors. Order conversion rose 30% after release.',
              '主導即時下單流程改版，涵蓋部分成功、價格異動與錯誤狀態，上線後下單轉換率提升 30%。'
            )
          }}
        </li>
        <li>
          {{
            t(
              'Tested two information layouts with eight participants. Used task completion and preference to choose the direction, then resolved five or more usability issues.',
              '邀請八位受測者比較兩種資訊架構，以任務完成率與偏好選定方向，改善至少五項易用性問題。'
            )
          }}
        </li>
        <li v-if="ic">
          {{
            t(
              'Designed desktop and mobile SaaS features for Europe and Southeast Asia, from discovery and prototyping through front-end implementation.',
              '為歐洲與東南亞市場設計桌面與行動版 SaaS 功能，從探索需求、原型製作到前端實作。'
            )
          }}
        </li>
        <li>
          {{
            t(
              'Trained 20+ designers in Figma and built a project template that cut handoff communication time by 50%.',
              '培訓超過 20 位設計師使用 Figma，建立專案範本，將交付溝通時間縮短 50%。'
            )
          }}
        </li>
      </ul>
      <h4>Product Designer <span>2021.06 – 2023.12</span></h4>
      <h3>{{ t('Skills & open source', '技能與開源專案') }}</h3>
      <p>UX research · Design systems · Figma · GA4 · Vue · HTML/CSS · Claude Code · Codex</p>
      <a href="https://github.com/byby325/code-to-figma-ui-states">Code to Figma UI States →</a>
      <h3>{{ t('Education', '學歷') }}</h3>
      <p>
        {{
          t(
            'M.F.A., Applied Arts · Fu Jen Catholic University · 2020',
            '輔仁大學應用美術研究所 碩士 · 2020'
          )
        }}<br />{{
          t(
            'B.S., Industrial Engineering and Systems Management · Feng Chia University · 2018',
            '逢甲大學工業工程與系統管理學系 學士 · 2018'
          )
        }}
      </p>
    </article>
  </div>
</template>
<style scoped>
.cv {
  max-width: 840px;
  margin: 36px auto 80px;
  padding: 0 24px;
}
.actions,
.contact,
h4 {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.actions {
  margin-bottom: 35px;
}
button,
.actions a {
  padding: 9px 14px;
  border-radius: 30px;
  background: #eee;
}
[aria-pressed='true'],
.actions a {
  background: #202420;
  color: white;
}
.actions a {
  margin-left: auto;
}
h1 {
  font-size: 38px;
  font-weight: 600;
}
h2 {
  font-size: 21px;
}
.contact {
  margin: 14px 0;
  font-size: 14px;
}
article a {
  text-decoration: underline;
}
h3 {
  margin: 24px 0 10px;
  padding-bottom: 5px;
  border-bottom: 1px solid #bbb;
  font-weight: 600;
}
h4 {
  justify-content: space-between;
  font-weight: 600;
  margin: 16px 0 8px;
}
span {
  font-weight: 400;
  font-size: 0.9em;
}
ul {
  list-style: disc;
  padding-left: 20px;
}
li {
  margin: 6px 0;
}
@page {
  size: A4;
  margin: 16mm;
}
@media print {
  :global(nav),
  :global(footer),
  .actions {
    display: none !important;
  }
  .cv {
    margin: 0;
    padding: 0;
    font:
      11pt/1.4 Arial,
      sans-serif;
  }
  .contact {
    font-size: 10pt;
    gap: 20px;
  }
  h3 {
    margin: 16px 0 6px;
  }
  h4 {
    margin: 12px 0 5px;
  }
  p {
    line-height: 1.4;
  }
}
</style>
