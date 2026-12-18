<template>
  <table>
    <template v-for="link in links" :key="link.name">
      <tr>
        <td>
          <!-- 路由連結，用 to 指定去哪裡 -->
          <router-link :to="link.to">
            <img :src="link.image" />
          </router-link>
        </td>
      </tr>
      <tr>
        <td>
          <br />
        </td>
      </tr>
    </template>
  </table>
</template>

<script setup>
const links = [
  {
    image: new URL('@/assets/park0302.jpg', import.meta.url).href,
    name: '陽明山國家公園',
    to: '/yangmingshan',
  },
  {
    image: new URL('@/assets/park0303.jpg', import.meta.url).href,
    name: '雪霸國家公園',
    to: '/shiepa',
  },
]
</script>

<style scoped>
table {
  width: 100%;
  text-align: center;
}

img {
  width: 120px;
  height: 40px;
}

img:hover {
  filter: hue-rotate(120deg);
}
</style>
