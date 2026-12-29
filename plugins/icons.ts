import { addCollection } from '@iconify/vue/offline';
import iconSets from '~/data/icons.json';

// Registers the bundled icons (scripts/fetch-icons.mjs) for <Icon icon="set:name" />
export default defineNuxtPlugin(() => {
  Object.values(iconSets).forEach((set) => addCollection(set));
});
