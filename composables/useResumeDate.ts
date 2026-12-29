import { ref } from 'vue';
import type { Language } from '~/types/portfolio';

export const useResumeDate = () => {
  const dates = ref<Record<string, string>>({});
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  // Shown until GitHub answers, or if it doesn't (rate limit, offline)
  const FALLBACK_DATE = '2026-07-01T12:00:00Z';

  /** "July 26, 2026" / "26 juillet 2026", or just the month and year for the fallback. */
  const formatResumeDate = (repoFilePath: string, lang: Language) => {
    const date = dates.value[repoFilePath];
    return new Date(date ?? FALLBACK_DATE).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: date ? 'numeric' : undefined
    });
  };

  const fetchResumeDate = async (repoFilePath: string, ownerRepo: string = 'tanguyhardion/tanguyhardion.github.io') => {
    if (dates.value[repoFilePath]) {
      return;
    }

    try {
      loading.value = true;
      const url = `https://api.github.com/repos/${ownerRepo}/commits?path=${encodeURIComponent(repoFilePath)}&page=1&per_page=1`;
      const res = await fetch(url, {
        headers: {
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!res.ok) {
        throw new Error(`GitHub API HTTP ${res.status}`);
      }

      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const commitDateRaw = data[0].commit?.committer?.date || data[0].commit?.author?.date;
        if (commitDateRaw) {
          dates.value[repoFilePath] = commitDateRaw;
        }
      }
    } catch (e: any) {
      console.warn(`Could not fetch GitHub commit date for ${repoFilePath}, using fallback.`, e);
    } finally {
      loading.value = false;
    }
  };

  return {
    dates,
    loading,
    error,
    formatResumeDate,
    fetchResumeDate
  };
};
