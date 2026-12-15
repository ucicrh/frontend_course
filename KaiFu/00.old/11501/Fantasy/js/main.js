$('#race a').on('click', function () {
	// 對所有的 a 先清掉 .active
	$('#race a').removeClass('active')
	// 對當下點擊加上 .active
	$(this).addClass('active')
})

// swiper --------------------------------------------------------------------------------------------------
const swiper = new Swiper('.swiper', {
	direction: 'horizontal',
	loop: true,
	speed: 1000,
	spaceBetween: 15,
	centeredSlides: true,
	autoplay: {
		delay: 5000,
	},
	slidesPerView: 'auto',

	// effect
	effect: 'coverflow',
	coverflowEffect: {
		rotate: 50,
		stretch: 0,
		depth: 100,
		modifier: 1,
		slideShadows: true,
	},

	// breakpoint
	breakpoints: {
		576: {
			slidesPerView: 2,
		},
		768: {
			slidesPerView: 3,
		},
		992: {
			slidesPerView: 3,
		},
		1200: {
			slidesPerView: 4,
		},
	},

	// pagination
	pagination: {
		el: '.swiper-pagination',
		dynamicBullets: true,
		clickable: true,
	},
	// navigation
	navigation: {
		nextEl: '.swiper-button-next',
		prevEl: '.swiper-button-prev',
	},
})

// GSAP ----------------------------------------------------------------------------------------------------------------
// 註冊 plugin
gsap.registerPlugin(ScrollToPlugin, ScrollTrigger, SplitText)

// ScrollToPlugin 效果 ----------------------------------------------------------------------------
// Bootstrap 5 要將 _variables.scss 的 $enable-smooth-scroll 設定為 false，它會影響套件的滑動
$('#navbar .main-link').each(function (index, link) {
	// e => event object
	$(this).on('click', function (e) {
		e.preventDefault()
		if ($(this).attr('href') == '#section04' || $(this).attr('href') == '#section05') {
			gsap.to($(window), {
				scrollTo: {
					y: `#section0${index + 1}`,
				},
				duration: 1.5,
				ease: 'back.inOut',
			})
		} else {
			gsap.to($(window), {
				scrollTo: {
					y: `#section0${index + 1}`,
					offsetY: 150,
				},
				duration: 1.5,
				ease: 'back.inOut',
			})
		}
	})
})

$('.backtop a').on('click', function (e) {
	e.preventDefault()
	gsap.to($(window), {
		scrollTo: {
			y: `#home`,
		},
		duration: 1.5,
		ease: 'back.inOut',
	})
})

// ScrollTrigger 滾動軸 ------------------------------------------------------------------------
// backtop 顯示隱藏
gsap.to('.backtop', {
	scrollTrigger: {
		trigger: '#footer',
		start: 'top bottom',
		end: '100% bottom',
		toggleActions: 'play none none reverse',
		// markers: true,
	},
	display: 'block',
	opacity: 1,
	duration: 1,
})

// 導覽列連結 active 狀態
$('.main-link').each(function (index, link) {
	let link_id = $(link).attr('href')
	// console.log(link_id)
	gsap.to(link, {
		scrollTrigger: {
			trigger: `${link_id}`,
			start: 'top center',
			end: 'bottom center',
			toggleClass: {
				targets: link,
				className: 'active',
			},
			// markers: true,
		},
	})
})

// 導覽列滾動收合
gsap.from('#navbar', {
	scrollTrigger: {
		// 如果沒寫 trigger，預設是 window
		start: 'top 60',
		end: () => '+=' + document.documentElement.scrollHeight, // 讓整個 ScrollTrigger 的範圍是整個文件的高度
		onEnter(self) {
			// console.log(self)
			self.animation.play()
		},
		onUpdate(self) {
			// console.log(self)
			// self.direction === -1 ? self.animation.play() : self.animation.reverse()
			if (self.direction === -1) {
				self.animation.play()
			} else {
				self.animation.reverse()
			}
		},
		// markers: true,
	},
	yPercent: -100,
	paused: false,
	duration: 0.5,
})

// 流星
// 01.創建流星
function createStar(starNumber) {
	for (let i = 0; i < starNumber; i++) {
		$('.shooting_star').append('<div class=star></div>')
	}
	const stars = gsap.utils.toArray('.star')
	// console.log(stars)
	return stars
}

// 02.設定流星的預設值
function setStarTween(stars) {
	gsap.set('.shooting_star', {
		perspective: 800,
	})
	stars.forEach(function (star, index) {
		gsap.set(star, {
			transformOrigin: '0 50%',
			position: 'absolute',
			// 確保在螢幕右上角外，才會出現流星，因為動畫是從右上角往左下角
			left: gsap.utils.random($(window).width() / 2, $(window).width() * 2),
			top: gsap.utils.random(-100, -200),
			rotation: -25,
		})
	})
	return stars
}

// 03.播放流星動畫
function playStarTimeline(stars) {
	const tl = gsap.timeline({
		repeat: -1,
	})
	tl.to(stars, {
		x: `-=${$(window).width() * 1.5}`, // 流星往左
		y: `+=${$(window).height() * 1.5}`, // 流星往下
		// 交錯動畫
		stagger: function (index, target, list) {
			return gsap.utils.random(index + 5, (index + 5) * 2, 1)
		},
		duation: 'random(0.5, 3, 0.1)',
		ease: 'none',
	})
}

// 管道函式，將三個函式串接起來，並執行
const playStar = gsap.utils.pipe(createStar, setStarTween, playStarTimeline)
playStar(30)

// 視差效果 -------------------------------------------------------------------------------------
// 星空背景
gsap.to('body', {
	scrollTrigger: {
		trigger: 'body',
		start: 'top 0%',
		bottom: 'bottom 0%',
		scrub: 5,
		// markers: true,
	},
	backgroundPosition: '50% 100%',
	ease: 'none',
})

// 島嶼
const float_tl = gsap.timeline({
	scrollTrigger: {
		trigger: 'body',
		start: 'top 100%',
		end: 'bottom 100%',
		scrub: 5,
		markers: true,
	},
	ease: 'none',
})

// 使用 timeline 去操作進場位置
float_tl
	.from('.float-wrap-01', {
		left: '-30%',
	})
	.from(
		'.float-wrap-02',
		{
			right: '-30%',
		},
		'<',
	)
	.from(
		'.float-wrap-03',
		{
			bottom: '-100%',
		},
		'<',
	)

$('.float-island').each(function (index, island) {
	gsap.to(island, {
		y: 50 * (index + 1),
		duration: 10 * (index + 1),
		repeat: -1,
		yoyo: true,
		ease: 'power1.inOut',
	})
})

// 霧
$('.fog').each(function (index, fog) {
	// 01.設置初始位置
	gsap.set(fog, {
		width: '100%',
		height: '100%',
		background: 'url("./images/fog.png") no-repeat center/80%',
		opacity: 0.8,
		position: 'absolute',
		top: 'random(0, 100)' + '%',
		x: function () {
			return index % 2 == 0 ? -$(window).width() : $(window).width()
		},
	})
	// 02.進行動畫
	gsap.to(fog, {
		x: function () {
			return index % 2 == 0 ? $(window).width() : -$(window).width()
		},
		onRepeat() {
			$(fog).css({
				top: gsap.utils.random(0, 100) + '%',
			})
		},
		repeat: -1,
		duration: 60,
		ease: 'none',
	})
})

// SplitText -------------------------------------------------------------------------------------
gsap.set('#splitText ', {
	perspective: 400,
})

const tl = gsap.timeline({
	repeat: -1,
	repeatDelay: 8,
})

// 將段落轉成陣列
const paragraphs = gsap.utils.toArray('#splitText p')
console.log(paragraphs)

// map 會回傳一個新的陣列，裡面的元素是每個段落的 SplitText 物件
const splitTexts = paragraphs.map(function (p) {
	return SplitText.create(p, {
		type: 'chars',
		charsClass: 'charBg',
	})
})

console.log(splitTexts)

splitTexts.forEach(function (splitText) {
	$('#splitText p').css('opacity', 1)
	const chars = splitText.chars
	console.log(chars)
	tl.from(
		chars,
		{
			y: 80,
			rotationX: 0,
			rotationY: 180,
			scale: 2,
			transformOrigin: '0% 50% -100', // x,y,z 原點位置
			opacity: 0,
			duration: 2,
			ease: 'back',
			stagger: 0.1,
			onComplete() {
				gsap.to(splitText.chars, {
					delay: 3,
					duration: 2,
					opacity: 0,
					y: 80,
					rotationX: 180,
					rotationY: 0,
					transformOrigin: '0% 50% -100',
					ease: 'back',
					stagger: 0.1,
				})
			},
		},
		'+=3',
	)
})
