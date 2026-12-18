<template>
  <v-app>
    <v-app-bar>
      <v-app-bar-title>
        Vuetify
      </v-app-bar-title>

      <template #append>
        <v-btn prepend-icon="mdi-home" to="/">首頁</v-btn>
        <v-btn prepend-icon="mdi-information" to="/about">關於</v-btn>
      </template>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
//
</script>
