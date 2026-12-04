---
id: profile-edit
title: "Edit profile: photo with a round crop, personal fields, save only what changed"
devices: [phone, tablet, desktop]
components: [MAvatar, MImageCropper, MDialog, MForm, MTextField, MButton, MConfirmDialog]
composables: [useToast]
guidelines: [accessibility, interaction-states]
keywords: [profile, edit profile, account settings, user profile, avatar upload, profile photo, crop image, change photo, personal data, unsaved changes]
sources:
  - "pkg:src/components/MAvatar.vue:3-60"
  - "pkg:src/components/MImageCropper.vue:2-14"
  - "pkg:src/components/MImageCropper.vue:29-37"
  - "pkg:src/components/MImageCropper.vue:386-390"
  - "pkg:src/components/MImageCropper.vue:437"
  - "pkg:src/components/MForm.vue:2-37"
  - "pkg:src/components/MTextField.vue:250-287"
verified:
  by: "update-1.11.0"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for the "Mój profil" screen: the person's photo (initials while there is none) with a "change photo" action that crops it to a circle, the name, e-mail, phone and a short bio, and one "Zapisz" that is enabled only when something changed.

For app preferences (theme, notifications, language) see the `settings-page` recipe; they save at once and need no "Zapisz".

## Components

- `MAvatar` (`src`, `name`, `size`): the photo in a circle; with no `src`, or when the image fails to load, the initials of `name` (since 1.11.0) (source: pkg:src/components/MAvatar.vue:3-23; pkg:src/components/MAvatar.vue:35-58).
- `MImageCropper` with `shape="circle"` and `:aspect="1"`: drag and resize a frame on the picked picture, rotate and flip. `src` takes the `File` itself; the template ref's `toBlob({ width, height, type, quality })` draws the result, round with a transparent outside for a circle (source: pkg:src/components/MImageCropper.vue:2-14; pkg:src/components/MImageCropper.vue:29-37; pkg:src/components/MImageCropper.vue:386-390; pkg:src/components/MImageCropper.vue:437).
- `MDialog` holds the cropper; `MForm` and `MTextField` (`multiline` for the bio) the fields; `MButton` save and cancel (source: pkg:src/components/MForm.vue:2-37).
- `useToast` confirms the save; `MConfirmDialog` asks before leaving with unsaved changes.

## M3 guideline

Show the current state first (the photo and the data as they are), edit in place, and make the save action reflect reality: disabled while nothing changed, busy while it saves, confirmed when done. A destructive or lossy step (leaving with unsaved changes) asks first.

## Code

### Profile with photo crop and dirty tracking

```vue
<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, useTemplateRef } from 'vue'
import { MAvatar, MButton, MDialog, MForm, MImageCropper, MTextField, email, required, useToast } from '@m3ui-vue/m3ui-vue'

interface Profile { name: string, email: string, phone: string, bio: string }

// What the server has: the form compares against it
const saved = ref<Profile>({ name: 'Anna Kowalska', email: 'anna@firma.pl', phone: '', bio: '' })
const form = reactive<Profile>({ ...saved.value })
const photoUrl = ref<string | null>(null)
const newPhoto = ref<Blob | null>(null)

const dirty = computed(() => newPhoto.value !== null || (Object.keys(form) as (keyof Profile)[]).some((k) => form[k] !== saved.value[k]))
const saving = ref(false)
const toast = useToast()

// Photo: native file input → cropper in a dialog → a 256 px round PNG
const fileInput = useTemplateRef<HTMLInputElement>('fileInput')
const cropper = useTemplateRef<InstanceType<typeof MImageCropper>>('cropper')
const picked = ref<File | null>(null)
const cropOpen = ref(false)

function onFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  ;(event.target as HTMLInputElement).value = '' // picking the same file again fires change again
  if (!file) return
  picked.value = file
  cropOpen.value = true
}

async function applyCrop() {
  const blob = await cropper.value?.toBlob({ width: 256, height: 256, type: 'image/png' })
  if (!blob) return
  if (photoUrl.value) URL.revokeObjectURL(photoUrl.value)
  photoUrl.value = URL.createObjectURL(blob)
  newPhoto.value = blob
  cropOpen.value = false
}

async function onSubmit() {
  saving.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 600)) // your PATCH with form + newPhoto (FormData)
    saved.value = { ...form }
    newPhoto.value = null
    toast.success('Zapisano profil')
  } catch {
    toast.error('Nie udało się zapisać profilu. Spróbuj ponownie.')
  } finally {
    saving.value = false
  }
}

function cancel() {
  Object.assign(form, saved.value)
  newPhoto.value = null
}

onBeforeUnmount(() => { if (photoUrl.value) URL.revokeObjectURL(photoUrl.value) })
</script>

<template>
  <main class="mx-auto flex max-w-lg flex-col gap-6 bg-surface p-4">
    <h1 class="text-headline-small text-on-surface">Mój profil</h1>

    <section class="flex items-center gap-4">
      <MAvatar :src="photoUrl ?? undefined" :name="form.name" :size="80" />
      <div class="flex flex-col items-start gap-1">
        <MButton variant="tonal" icon="photo_camera" @click="fileInput?.click()">Zmień zdjęcie</MButton>
        <span class="text-body-small text-on-surface-variant">JPG lub PNG, przytniesz je do koła</span>
      </div>
      <input ref="fileInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onFile">
    </section>

    <MForm class="flex flex-col gap-4" @submit="onSubmit">
      <MTextField v-model="form.name" name="name" label="Imię i nazwisko" autocomplete="name" required :rules="[required('Wpisz imię i nazwisko')]" />
      <MTextField v-model="form.email" name="email" label="E-mail" type="email" autocomplete="email" required :rules="[email('Wpisz poprawny adres e-mail')]" />
      <MTextField v-model="form.phone" name="phone" label="Telefon" type="tel" autocomplete="tel" hint="Opcjonalnie" />
      <MTextField v-model="form.bio" name="bio" label="O mnie" multiline auto-grow :max-rows="6" hint="Kilka zdań widocznych dla zespołu" />

      <div class="flex justify-end gap-2">
        <MButton variant="text" :disabled="!dirty || saving" @click="cancel">Anuluj</MButton>
        <MButton type="submit" :disabled="!dirty" :loading="saving">Zapisz</MButton>
      </div>
    </MForm>

    <MDialog v-model="cropOpen" title="Przytnij zdjęcie" max-width="max-w-md">
      <MImageCropper v-if="picked" ref="cropper" :src="picked" shape="circle" :aspect="1" alt="Wybrane zdjęcie" class="h-80" />
      <template #actions>
        <MButton variant="text" @click="cropOpen = false">Anuluj</MButton>
        <MButton @click="applyCrop">Użyj zdjęcia</MButton>
      </template>
    </MDialog>
  </main>
</template>
```

## Phone

One column with the photo block on top; the cropper dialog takes most of the screen, and the frame is moved by dragging (with arrows on a keyboard). Keep "Anuluj" and "Zapisz" at the end of the form; on a long form a bottom bar with them saves scrolling.

## Wide window

The same narrow column (`max-w-lg`), optionally with a side navigation of account sections (Profil, Bezpieczeństwo, Powiadomienia). Do not spread the fields into two columns: a profile is short, and one column reads faster.

## Pitfalls

- The photo's `alt` defaults to `name`; next to a visible name heading that is read twice, so pass `alt=""` there. A broken URL quietly falls back to the initials, so report a failed upload yourself (source: pkg:src/components/MAvatar.vue:35-58).
- `MImageCropper` has no height of its own: without a height class (`h-80` above) its stage collapses to 0 and the dialog shows no picture (source: pkg:src/components/MImageCropper.vue:441-442).
- `toBlob()` resolves to `null` when there is nothing to draw (no picture loaded yet); check it, as above (source: pkg:src/components/MImageCropper.vue:386-390).
- A picture from another origin can be cropped for export only if its server allows CORS; a picked `File` always works (source: pkg:src/components/MImageCropper.vue:2-14).
- Revoke object URLs you create (`URL.revokeObjectURL`) when you replace or unmount them, or every new photo stays in memory.
- Clear the file input's value after reading it, or choosing the same file again does not fire `change`.
- `MTextField` is a text field: an `accept` attribute now reaches its `<input>` but does nothing on a text input. A file picker is a native `<input type="file">` or `MFileUpload` (source: pkg:src/components/MTextField.vue:250-287).
- Leaving the page with `dirty` true loses the edits silently; ask with an `MConfirmDialog` from your router's leave guard, and with `beforeunload` for closing the tab.
