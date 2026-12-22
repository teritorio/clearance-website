<script setup lang="ts">
import { en, es, fr } from '@nuxt/ui/locale'

const uiLocales: Record<string, typeof en> = { en, fr, es }

const { t, locale } = useI18n()
const uiLocale = computed(() => uiLocales[locale.value] || en)

useSeoMeta({
  description: () => t('seo.description'),
  ogImageAlt: () => t('seo.ogImageAlt'),
})

useHead({
  link: [
    { rel: 'manifest', href: () => `/site.${locale.value}.webmanifest` },
  ],
})

// Manual JSON-LD injection — useSchemaOrg() composable is not executed during SSG prerender
useHead(() => ({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      'name': 'Clearance',
      'operatingSystem': 'Any',
      'applicationCategory': 'DeveloperApplication',
      'offers': {
        '@type': 'Offer',
        'price': '0',
        'priceCurrency': 'EUR',
      },
    }),
  }],
}))
</script>

<template>
  <UApp :locale="uiLocale">
    <NuxtLayout>
      <NuxtPage :page-key="locale" />
    </NuxtLayout>
  </UApp>
</template>
