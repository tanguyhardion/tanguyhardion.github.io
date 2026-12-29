<template>
  <div class="page-wrapper projects-page">
    <TableOfContents :items="tocItems" accent-color="light-blue" />

    <div class="container">
      <header class="page-header" v-reveal:fade-up>
        <span class="page-tag" style="color: #38BDF8; border-color: rgba(56, 189, 248, 0.25);">
          <Icon icon="ph:rocket-launch-bold" class="tag-icon" /> {{ t.nav.projects }}
        </span>
        <h1 class="page-title">{{ t.projects.title }}</h1>
        <p class="page-subtitle">{{ t.projects.subtitle }}</p>
      </header>

      <!-- Language Filter Buttons -->
      <div id="filter-bar" class="filter-bar" v-reveal:fade-up="100">
        <button
          class="filter-btn"
          :class="{ active: activeFilter === 'ALL' }"
          @click="activeFilter = 'ALL'"
        >
          {{ t.projects.allLanguages }}
        </button>
        <button
          v-for="lang in languages"
          :key="lang"
          class="filter-btn"
          :class="{ active: activeFilter === lang }"
          @click="activeFilter = lang"
        >
          {{ lang }}
        </button>
      </div>

      <!-- Projects Grid -->
      <div class="projects-grid">
        <ProjectCard
          v-for="(repo, idx) in filteredRepos"
          :key="repo.name"
          :id="'proj-' + repo.name"
          :repo="repo"
          v-reveal:fade-up="(idx % 2) * 120"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { Icon } from '@iconify/vue/offline';
import { useLanguage } from '~/composables/useLanguage';
import { repos, refreshRepos } from '~/data/githubRepos';
import ProjectCard from '~/components/ProjectCard.vue';
import TableOfContents, { type TocItem } from '~/components/TableOfContents.vue';

const { t } = useLanguage();
const activeFilter = ref<string>('ALL');

onMounted(refreshRepos);

/** Languages present in the repos, most used first. */
const languages = computed(() => {
  const counts = new Map<string, number>();
  for (const r of repos.value) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([l]) => l);
});

const filteredRepos = computed(() =>
  activeFilter.value === 'ALL'
    ? repos.value
    : repos.value.filter(r => r.language === activeFilter.value)
);

const tocItems = computed<TocItem[]>(() =>
  filteredRepos.value.map(r => ({
    id: `proj-${r.name}`,
    label: r.name,
    icon: 'ph:code-bold'
  }))
);
</script>

<style lang="scss" scoped>
@use '~/assets/scss/variables' as *;

.filter-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 2.5rem;
  flex-wrap: wrap;

  .filter-btn {
    padding: 0.45rem 1rem;
    border-radius: $radius-full;
    font-size: 0.875rem;
    font-weight: 600;
    color: $text-muted;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid $border-subtle;
    transition: all $transition-fast;

    &:hover {
      color: #FFF;
      background: rgba(255, 255, 255, 0.08);
    }

    &.active {
      color: #38BDF8;
      background: rgba(56, 189, 248, 0.12);
      border-color: rgba(56, 189, 248, 0.3);
    }
  }
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.75rem;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
  }
}
</style>
