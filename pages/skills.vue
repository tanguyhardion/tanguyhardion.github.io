<template>
  <div class="page-wrapper skills-page">
    <TableOfContents :items="tocItems" accent-color="purple" />

    <div class="container">
      <header class="page-header" v-reveal:fade-up>
        <span class="page-tag" style="color: #A855F7; border-color: rgba(168, 85, 247, 0.25);">
          <Icon icon="ph:lightning-bold" class="tag-icon" /> {{ t.nav.skills }}
        </span>
        <h1 class="page-title">{{ t.skills.title }}</h1>
        <p class="page-subtitle">{{ t.skills.subtitle }}</p>
      </header>

      <div class="skills-grid">
        <SkillGrid
          v-for="(cat, idx) in skillCategoriesData"
          :key="cat.id"
          :id="'skill-' + cat.id"
          :category="cat"
          v-reveal:scale="(idx % 2) * 120"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Icon } from '@iconify/vue/offline';
import { useLanguage } from '~/composables/useLanguage';
import { skillCategoriesData } from '~/data/portfolioData';
import SkillGrid from '~/components/SkillGrid.vue';
import TableOfContents, { type TocItem } from '~/components/TableOfContents.vue';

const { currentLang, t } = useLanguage();

const tocItems = computed<TocItem[]>(() =>
  skillCategoriesData.map(cat => ({
    id: `skill-${cat.id}`,
    label: cat.name[currentLang.value],
    icon: cat.icon
  }))
);
</script>

<style lang="scss" scoped>
.skills-grid {
  // Masonry-style: two columns, cards flow under each other with no row gaps
  column-count: 2;
  column-gap: 1.75rem;

  > * {
    break-inside: avoid;
    margin-bottom: 1.75rem;
  }

  @media (max-width: 820px) {
    column-count: 1;
  }
}
</style>
