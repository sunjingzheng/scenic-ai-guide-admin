<script setup lang="ts">
const antTheme = {
  token: {
    colorPrimary: '#328f62',
    borderRadius: 6,
  },
}
</script>

<template>
  <a-config-provider :theme="antTheme">
    <RouterView />
  </a-config-provider>
</template>
