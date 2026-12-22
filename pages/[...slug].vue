<script setup lang="ts">
const { t, locale } = useI18n()
const route = useRoute()

const collectionName = computed(() => `content_${locale.value}` as const)

const slug = computed(() => (route.params.slug as string[]) || [])

const path = computed(() => {
  return `/${locale.value}/${slug.value.join('/')}`
})

const { data: page, status: pageStatus } = await useAsyncData(
  () => `slug-${locale.value}-${slug.value.join('/')}`,
  () => queryCollection(collectionName.value).path(path.value).first(),
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

watch(pageStatus, (status) => {
  if (status === 'success' && !page.value) {
    showError({ statusCode: 404, statusMessage: 'Page not found' })
  }
})

const { data: navigation } = await useAsyncData(
  () => `navigation-${locale.value}`,
  () => queryCollectionNavigation(collectionName.value),
)

const docsSections = computed(() => extractDocsSections(navigation.value ?? []))

const isDocsPage = computed(() => slug.value.length > 0 && docsSections.value.includes(slug.value[0] as string))

const sectionSlug = computed<string | undefined>(() => {
  return isDocsPage.value ? slug.value[0] as string : undefined
})

const { data: sectionIndex } = await useAsyncData(
  () => `breadcrumb-section-${locale.value}-${sectionSlug.value ?? ''}`,
  () => {
    const section = sectionSlug.value
    return section
      ? queryCollection(collectionName.value).path(`/${locale.value}/${section}`).first()
      : Promise.resolve(null)
  },
)

const { data: rawSurround } = await useAsyncData(
  () => `surround-${locale.value}-${slug.value.join('/')}`,
  () => isDocsPage.value
    ? queryCollectionItemSurroundings(collectionName.value, path.value, { before: 2, after: 2 })
    : Promise.resolve(null),
)

const surround = computed(() => {
  if (!rawSurround.value)
    return null
  const items = rawSurround.value as Array<{ path?: string, redirect?: string } | null>
  const section = sectionSlug.value
  const isDocsItem = (item: typeof items[number]) => item && !item.redirect && section && item.path?.includes(`/${section}/`)
  const prev = [...items.slice(0, 2)].reverse().find(isDocsItem) ?? null
  const next = items.slice(2).find(isDocsItem) ?? null
  return [prev, next] as typeof rawSurround.value
})

useHead({
  title: () => page.value?.seoTitle ?? page.value?.title,
  meta: [
    { name: 'description', content: () => page.value?.description },
  ],
})

// Manual JSON-LD injection — useSchemaOrg() composable is not executed during SSG prerender
const breadcrumbItems = computed(() => {
  const items: Array<{ '@type': string, 'position': number, 'name': string, 'item': string }> = [
    { '@type': 'ListItem', 'position': 1, 'name': 'Clearance', 'item': `/${locale.value}` },
  ]
  if (isDocsPage.value) {
    const parts = slug.value
    if (sectionIndex.value?.title)
      items.push({ '@type': 'ListItem', 'position': 2, 'name': sectionIndex.value.title, 'item': `/${locale.value}/${parts[0]}` })
    if (parts.length >= 2 && page.value?.title)
      items.push({ '@type': 'ListItem', 'position': items.length + 1, 'name': page.value.title, 'item': `/${locale.value}/${parts.join('/')}` })
  }
  return items
})

useHead(() => ({
  script: breadcrumbItems.value.length > 1
    ? [{
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          'itemListElement': breadcrumbItems.value,
        }),
      }]
    : [],
}))

definePageMeta({
  layout: false,
})
</script>

<template>
  <NuxtLayout :name="isDocsPage ? 'docs' : 'default'">
    <div class="prose dark:prose-invert max-w-none">
      <ContentRenderer :value="page!">
        <template #empty>
          <p class="text-muted">
            {{ t('page.empty') }}
          </p>
        </template>
      </ContentRenderer>
    </div>

    <UContentSurround
      v-if="isDocsPage && surround"
      :surround="surround"
      :ui="{
        root: 'grid grid-cols-2 gap-4 sm:gap-8 mt-8 sm:mt-12',
        link: 'px-4 py-4 sm:px-6 sm:py-8',
        linkLeading: 'mb-2 sm:mb-4',
      }"
    />

    <template v-if="isDocsPage && page?.body?.toc?.links?.length" #toc>
      <UContentToc :links="page.body.toc.links" :title="t('docs.toc')" highlight />
    </template>
  </NuxtLayout>
</template>
