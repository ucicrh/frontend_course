<template>
  <v-app>
    <v-main>
      <v-container>
        <swiper
          :autoplay="{
            delay: 2500,
            disableOnInteraction: false,
          }"
          :breakpoints="{
            '640': {
              slidesPerView: 2,
              spaceBetween: 20,
            },
            '768': {
              slidesPerView: 4,
              spaceBetween: 40,
            },
            '1024': {
              slidesPerView: 5,
              spaceBetween: 50,
            },
          }"
          class="mySwiper"
          :coverflow-effect="{
            rotate: 50,
            stretch: 0,
            depth: 100,
            modifier: 1,
            slideShadows: true,
          }"
          :effect="'coverflow'"
          :loop="true"
          :modules="modules"
          :navigation="true"
          :pagination="{
            clickable: true,
          }"
          :slides-per-view="1"
          :space-between="30"
        >
          <swiper-slide><img src="https://picsum.photos/1920/1080/?random=1" /></swiper-slide>
          <swiper-slide><img src="https://picsum.photos/1920/1080/?random=2" /></swiper-slide>
          <swiper-slide><img src="https://picsum.photos/1920/1080/?random=3" /></swiper-slide>
          <swiper-slide><img src="https://picsum.photos/1920/1080/?random=4" /></swiper-slide>
          <swiper-slide><img src="https://picsum.photos/1920/1080/?random=5" /></swiper-slide>
          <swiper-slide><img src="https://picsum.photos/1920/1080/?random=6" /></swiper-slide>
          <swiper-slide><img src="https://picsum.photos/1920/1080/?random=7" /></swiper-slide>
          <swiper-slide><img src="https://picsum.photos/1920/1080/?random=8" /></swiper-slide>
          <swiper-slide><img src="https://picsum.photos/1920/1080/?random=9" /></swiper-slide>
        </swiper>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
// 引用需要的功能模組
import { Autoplay, EffectCoverflow, Navigation, Pagination } from 'swiper/modules'
// 引用 Swiper 的元件，Swiper、SwiperSlide
import { Swiper, SwiperSlide } from 'swiper/vue'

// 組件功能的樣式
import 'swiper/css'
import 'swiper/css/effect-coverflow'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

/* 註冊並公開模組給模板使用 */
const modules = [Autoplay, Navigation, Pagination, EffectCoverflow]
</script>

<style lang="scss">
.mySwiper {
  height: 300px;
}

.mySwiper img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
