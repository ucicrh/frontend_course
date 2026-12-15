/* particlesJS.load(@dom-id, @path-json, @callback (optional)); */

// 參數1: 指定是誰，哪個 id
// 參數2: json 檔案路徑
// 參數3: callback function(可不寫)
particlesJS.load('particles-js', 'particlesjs-config.json', function () {
	console.log('載入成功')
})
