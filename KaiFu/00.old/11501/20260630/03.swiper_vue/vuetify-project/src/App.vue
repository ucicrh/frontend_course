<template>
	<v-app>
		<v-main>
			<v-container>
				<swiper
					class="mySwiper"
					:modules="modules"
					:navigation="true"
					:pagination="pagination"
					:effect="'coverflow'"
					:coverflowEffect="coverflowEffect"
					:slidesPerView="1"
					:breakpoints="{
						'576': {
							slidesPerView: 2,
						},
						'768': {
							slidesPerView: 3,
						},
						'992': {
							slidesPerView: 4,
						},
						'1200': {
							slidesPerView: 5,
						},
					}"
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
import { EffectCoverflow, Navigation, Pagination } from 'swiper/modules'
// 引用 Swiper 的元件，Swiper、SwiperSlide
import { Swiper, SwiperSlide } from 'swiper/vue'

// 組件功能的樣式
import 'swiper/css'
import 'swiper/css/effect-coverflow'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

const pagination = {
	clickable: true,
	renderBullet(index, className) {
		return `<span class="${className}">${index + 1}</span>`
	},
}

const coverflowEffect = {
	rotate: 50,
	stretch: 0,
	depth: 100,
	modifier: 1,
	slideShadows: true,
}

/* 註冊並公開模組給模板使用 */
const modules = [Navigation, Pagination, EffectCoverflow]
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

.swiper-pagination-bullet {
	width: 20px;
	height: 20px;
	text-align: center;
	line-height: 20px;
	font-size: 12px;
	color: #000;
	opacity: 1;
	background: rgba(0, 0, 0, 0.2);
}

.swiper-pagination-bullet-active {
	color: #fff;
	background: #007aff;
}
</style>
