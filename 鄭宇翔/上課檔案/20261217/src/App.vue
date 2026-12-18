<template>
  <div id="top">
    <top-image></top-image>
  </div>
  <div id="left">
    <left-menu></left-menu>
  </div>
  <div id="right">
    <right-marquee></right-marquee>
    <!-- 路由元件，根據網址顯示不同的元件 -->
    <router-view></router-view>
  </div>
  <div id="footer">
    <bottom-footer></bottom-footer>
  </div>
</template>

<script setup>
import TopImage from '@/components/TopImage.vue'
import LeftMenu from '@/components/LeftMenu.vue'
import RightMarquee from '@/components/RightMarquee.vue'
import BottomFooter from '@/components/BottomFooter.vue'
</script>

<style>
#app {
  width: 1024px;
  height: 768px;
  margin: auto;
}
</style>

<style scoped>
#top {
  width: 1000px;
  height: 65px;
  margin: auto;
  text-align: center;
  background: #0000ff;
}

#left {
  width: 200px;
  height: calc(768px - 65px - 20px);
  margin-left: 12px;
  float: left;
  background: #00ffff;
}

#right {
  width: 800px;
  height: calc(768px - 65px - 20px);
  margin-right: 12px;
  float: right;
  /* background: lightseagreen; */
}

#footer {
  width: 1000px;
  height: 20px;
  margin: auto;
  /* 清除浮動，沒有這區塊會跑到上面被左、右遮蓋 */
  clear: both;
  font-size: 16px;
  font-family: '標楷體';
  text-align: center;
  color: #000;
  /* background: lightpink; */
}
</style>
