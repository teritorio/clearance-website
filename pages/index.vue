<script setup lang="ts">
const { t, tm, locale } = useI18n()

const collectionName = computed(() => `content_${locale.value}` as const)

const { data: page } = await useAsyncData(
  `index-${locale.value}`,
  () => queryCollection(collectionName.value).path(`/${locale.value}`).first(),
)

useHead({
  title: () => page.value?.seoTitle ?? page.value?.title,
  meta: [
    { name: 'description', content: () => page.value?.description },
  ],
})

const faqItems = computed(() => {
  const raw = tm('faq.items') as unknown
  return Array.isArray(raw) ? raw as { question: string, answer: string }[] : []
})

// Manual JSON-LD injection — useSchemaOrg() composable is not executed during SSG prerender
useHead(() => ({
  script: faqItems.value.length > 0
    ? [{
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          'mainEntity': faqItems.value.map(item => ({
            '@type': 'Question',
            'name': item.question,
            'acceptedAnswer': { '@type': 'Answer', 'text': item.answer },
          })),
        }),
      }]
    : [],
}))
</script>

<template>
  <div v-if="page">
    <ContentRenderer :value="page">
      <template #empty>
        <p class="text-muted">
          {{ t('page.empty') }}
        </p>
      </template>
    </ContentRenderer>
  </div>
</template>
