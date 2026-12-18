function updateClock() {
    const now = new Date();

    // 获取小时、分钟、秒
    let hours = now.getHours();
    let minutes = now.getMinutes();
    let seconds = now.getSeconds();

    // 格式化时间（确保两位数，前面补0）
    hours = String(hours).padStart(2, '0');
    minutes = String(minutes).padStart(2, '0');
    seconds = String(seconds).padStart(2, '0');

    // 组合成时间字符串
    const timeString = `${hours}:${minutes}:${seconds}`;

    // 更新 HTML 元素
    document.getElementById('clock').textContent = timeString;
}

// 每隔1000毫秒（1秒）调用一次 updateClock 函数
setInterval(updateClock, 1000);

// 页面加载时立即更新一次时钟，避免显示初始的 '--:--:--'
updateClock();