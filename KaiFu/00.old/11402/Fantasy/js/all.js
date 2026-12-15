// 解決 Modal 開啟導覽列背景會 15px 移動
$('#reg_btn, #login_btn').on('click', function () {
	$('body, #navbar').css({
		overflow: 'auto',
		'padding-right': 0,
	})
})

// section03 active 問題
$('#race a').on('click', function () {
	$('#race a').removeClass('active')
	$(this).addClass('active')
})

// swiper
new Swiper('.swiper', {
	direction: 'horizontal',
	loop: true,
	speed: 1000,
	spaceBetween: 15,
	centeredSlides: true,

	autoplay: {
		delay: 5000, // 設定幾秒播放下一張
	},

	slidesPerView: 'auto',
	effect: 'coverflow',

	coverflowEffect: {
		rotate: 50,
		stretch: 0,
		depth: 100,
		modifier: 1,
		slideShadows: false,
	},

	// 導航箭頭
	navigation: {
		nextEl: '.swiper-button-next',
		prevEl: '.swiper-button-prev',
	},

	// 分頁
	pagination: {
		el: '.swiper-pagination',
		dynamicBullets: false,
		clickable: true,
	},

	// 響應式斷點顯示張數
	breakpoints: {
		576: {
			slidesPerView: 2,
		},
		768: {
			slidesPerView: 3,
		},
		920: {
			slidesPerView: 3,
		},
		1200: {
			slidesPerView: 4,
		},
	},
})

// GSAP 動畫 ------------------------------------------------------------------------
// 註冊 GSAP 插件
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText)
// 導覽列滾動收合 ------------------------------------------------------------------------
gsap.from('#navbar', {
	yPercent: -100, // translateY(-100%)
	paused: false,
	duration: 0.5,
	scrollTrigger: {
		start: 'top 60',
		end: () => `+=` + document.documentElement.scrollHeight, // end 設定為網頁文件最底部
		onEnter(self) {
			// console.log(self) // self 指的是該捲動軸實體
			// console.log(self.animation) // self.animation 指的是該捲動軸所觸發的動畫實體
			self.animation.play()
		},
		onUpdate(self) {
			// console.log(self)
			// console.log(self.direction)
			// if (self.direction === -1) {
			// 	self.animation.play() // 往上捲時展開
			// } else {
			// 	self.animation.reverse() // 往下捲時收合
			// }
			self.direction === -1 ? self.animation.play() : self.animation.reverse()
		},
		markers: false,
	},
})

// 導覽列連結加上 active 類別 ---------------------------------------------------------
$('.main-link').each(function (index, link) {
	let href = $(link).attr('href') // 取得 href 的 #id
	gsap.to(link, {
		scrollTrigger: {
			trigger: `${href}`, // 滑動到該區塊作為觸發點，#section01、#section02、#section03...
			start: 'top center', // 設定每一個區塊開始觸發的點(top)，center 為視窗中間
			end: 'bottom center', // 設定每一個區塊結束觸發的點(bottom)，center 為視窗中間
			toggleClass: {
				targets: link,
				className: 'active',
			},
			// markers: true,
		},
	})
})

// ScrollToPlugin 滾動動畫 -----------------------------------------------------------
$('#navbar .main-link, .backtop a').each(function (index, link) {
	$(this).on('click', function (e) {
		e.preventDefault() // 阻止 a 連結預設的動作
		if ($(this).attr('href') === '#section04' || $(this).attr('href') === '#section05') {
			gsap.to(window, {
				// 綁定 scrollTo，設定滾動目標
				scrollTo: {
					y: `#section0${index + 1}`,
				},
				duration: 2,
				ease: 'back.inOut',
			})
		} else {
			gsap.to(window, {
				scrollTo: {
					y: `#section0${index + 1}`,
					offsetY: 150, // 偏移量，避免被導覽列蓋住
				},
				duration: 2,
				ease: 'back.inOut',
			})
		}
	})
})

gsap.to('.backtop', {
	scrollTrigger: {
		trigger: '#footer',
		start: 'top bottom',
		end: 'bottom bottom',
		toggleActions: 'play none none reverse',
		// markers: true,
	},
	display: 'block',
	opacity: 1,
	duration: 1,
})

// 視差效果 --------------------------------------------------------------------------
// 星空背景
gsap.to('body', {
	scrollTrigger: {
		trigger: 'body',
		start: 'top 0%',
		end: 'bottom 0%',
		scrub: 5,
		markers: false,
	},
	backgroundPosition: '50% 100%', // 控制星空背景垂直的位置
	// scale: 1.5,
	// rotation: 720,
	ease: 'none',
})

// 浮空島
const float_tl = gsap.timeline({
	scrollTrigger: {
		trigger: 'body',
		start: 'top 100%',
		end: 'bottom 100%',
		scrub: 5,
		markers: false,
	},
})

float_tl
	.from('.float-wrap-01', {
		left: '-30%',
	})
	.from(
		'.float-wrap-02',
		{
			right: '-30%',
		},
		'<', // 對齊前一組動畫的起始位置，與前一個動畫同時開始
	)
	.from(
		'.float-wrap-03',
		{
			bottom: '-100%',
		},
		'<', // 對齊前一組動畫的起始位置，與前一個動畫同時開始
	)

// $('.float-island').each(function (index, island) {
// 	gsap.to(island, {
// 		y: 50 * (index + 1),
// 		duration: 10 * (index + 1),
// 		repeat: -1, // 無限重複
// 		yoyo: true, // 往返動畫
// 		ease: 'power1.inOut',
// 	})
// })

gsap.to('.float-island', {
	y: function (index, island, islands) {
		return 50 * (index + 1)
	},
	duration: function (index, island, islands) {
		return 10 * (index + 1)
	},
	repeat: -1, // 無限重複
	yoyo: true, // 往返動畫
	ease: 'power1.inOut',
})

// 霧 --------------------------------------------------------------------------
$('.fog').each(function (index, fog) {
	// gsap.set() 建立一個具有樣式但是沒有任何動作的補間動畫
	gsap.set(fog, {
		width: '100%',
		height: '100%',
		background: 'url(./images/fog.png) no-repeat center/80%',
		opacity: 0.8,
		position: 'absolute',
		top: 'random(0, 100)' + '%',
		x: function () {
			return index % 2 === 0 ? -$(window).width() : $(window).width() // 偶數設定在視窗左邊外面，奇數設定在視窗右邊外面
		},
	})
	gsap.to(fog, {
		x: function () {
			return index % 2 === 0 ? $(window).width() : -$(window).width() // 偶數移動到視窗右邊外面，奇數移動到視窗左邊外面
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

// 流星 --------------------------------------------------------------------------
// 1.建立流星
function createStar(starNumber) {
	for (let i = 0; i < starNumber; i++) {
		$('.shooting_star').append('<div class="star"></div>')
	}
	const stars = gsap.utils.toArray('.star') // 將所有 .star 元素轉成陣列
	// console.log(stars)
	return stars
}
// 2.設定流星動畫(初始化)
function setStarTween(stars) {
	gsap.set('.shooting_star', {
		perspective: 800, // 設定舞台的透視距離
	})
	stars.forEach(function (star, index) {
		gsap.set(star, {
			transformOrigin: '0 50%',
			position: 'absolute',
			left: gsap.utils.random($(window).width() / 2, $(window).width() * 2), // 流星水平起始位置,
			top: gsap.utils.random(-100, -200), // 流星垂直起始位置
			rotation: -25, // 流星傾斜角度
		})
	})
	return stars
}

// 3.播放流星的時間軸
function playStarTimeline(stars) {
	const tl = gsap.timeline({
		repeat: -1,
	})
	// 除了合法的 CSS 選擇器可以當作目標，stars 是一個陣列，也可以當作 gsap 的選擇目標
	tl.to(stars, {
		x: `-=${$(window).width() * 1.5}`, // 流星水平往左移動距離
		y: `+=${$(window).height() * 1.5}`, // 流星垂直往下移動距離
		stagger: function (index, star, stars) {
			return gsap.utils.random(index + 5, (index + 5) * 2, 1) // 取出來的值會是 5、6、7、8...之間的隨機數
		},
		duration: 'random(0.5, 3, 0.1)', // 取出來的值會是 0.5、0.6、0.7、...、2.9、3 之間的隨機數
		ease: 'none',
	})
}

const playStar = gsap.utils.pipe(createStar, setStarTween, playStarTimeline)
playStar(30)

// SplitText Plugin ------------------------------------------------------------------
gsap.set('#splitText', {
	perspective: 400, // 設定舞台的透視距離
})

const tl = gsap.timeline({
	repeat: -1,
	repeatDelay: 8,
})

// 將段落轉陣列
const paragraphs = gsap.utils.toArray('#splitText p')
console.log(paragraphs) // [p, p, p, p, p]
// [p, p, p, p, p] => 某個陣列方法去操作每一個 p 元素 => 讓每個 p 元素變成 SplitText 物件 => 再將它們放到新的陣列中
const splitTexts = paragraphs.map(function (p) {
	return SplitText.create(p, {
		type: 'chars',
		charsClass: 'charBg', // 每個字元的 class 名稱
	})
})

console.log(splitTexts) // [SplitText, SplitText, SplitText, SplitText, SplitText]
// 每個 SplitText 物件都會有一個 chars 屬性，是一個字元陣列(存放很多字元)，SplitText.chars

// 對每一個 SplitText 物件做動畫
splitTexts.forEach(function (splitText) {
	$('#splitText p').css('opacity', 1) // 讓 p 元素顯示出來
	tl.from(
		splitText.chars,
		{
			y: 80,
			rotationX: 0,
			rotationY: 180,
			scale: 2,
			transformOrigin: '0% 50% -100',
			opacity: 0,
			duration: 2,
			ease: 'back',
			stagger: 0.1,
			onComplete() {
				gsap.to(splitText.chars, {
					delay: 3, // 延遲 3 秒後離場
					duration: 2,
					opacity: 0,
					scale: 2,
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
