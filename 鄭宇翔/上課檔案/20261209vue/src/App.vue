<template>
  <div id="top">
    <top-image></top-image>
  </div>
  <div id="left">
    <left-menu></left-menu>
    <left-update></left-update>
  </div>
  <div id="right">
    <right-marquee></right-marquee>
    <page-index v-if="page === 'index'"></page-index>
    <page-guitar v-else-if="page === 'guitar'"></page-guitar>
  </div>
  <div id="bottom">
    <bottom-footer></bottom-footer>
  </div>
</template>

<script setup>
import TopImage from '@/components/TopImage.vue'
import LeftMenu from '@/components/LeftMenu.vue'
import LeftUpdate from '@/components/LeftUpdate.vue'
import RightMarquee from '@/components/RightMarquee.vue'
import BottomFooter from '@/components/BottomFooter.vue'
import PageIndex from '@/pages/PageIndex.vue'
import PageGuitar from '@/pages/PageGuitar.vue'
import { usePage } from '@/composables/page'

const { page } = usePage()
</script>

<style scoped>
#top {
  width: 1000px;
  height: 65px;
  margin: auto;
}

#left {
  width: 215px;
  height: calc(768px - 65px - 20px);
  float: left;
  margin-left: 12px;
}

#right {
  width: 770px;
  height: calc(768px - 65px - 20px);
  float: right;
  margin-right: 12px;
}
</style>

<style>
#app {
  width: 1024px;
  height: 768px;
  box-sizing: border-box;
  margin: auto;
}
</style>
