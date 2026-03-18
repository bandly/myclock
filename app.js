// 时间显示
const timeEl = document.getElementById('time');
const dateEl = document.getElementById('date');
const themeToggle = document.getElementById('themeToggle');

// 星期几
const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

// 更新时间
function updateTime() {
    const now = new Date();

    // 时间 HH:MM:SS
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    timeEl.textContent = `${hours}:${minutes}:${seconds}`;

    // 日期
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const weekday = weekdays[now.getDay()];
    dateEl.textContent = `${year}年${month}月${day}日 ${weekday}`;
}

// 主题切换
function initTheme() {
    const saved = localStorage.getItem('theme');
    if (saved === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
    }
}

function toggleTheme() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
    }
}

// 常亮功能
async function enableWakeLock() {
    // 方法1: Wake Lock API (iOS 16.4+)
    if ('wakeLock' in navigator) {
        try {
            const wakeLock = await navigator.wakeLock.request('screen');
            console.log('Wake Lock 已启用');

            // 页面重新可见时重新获取
            document.addEventListener('visibilitychange', async () => {
                if (document.visibilityState === 'visible') {
                    try {
                        await navigator.wakeLock.request('screen');
                    } catch (e) {
                        console.log('Wake Lock 重新获取失败');
                    }
                }
            });
        } catch (e) {
            console.log('Wake Lock API 不可用，使用视频方案');
            startWakeVideo();
        }
    } else {
        // 方法2: 隐藏视频循环播放 (兼容旧iOS)
        startWakeVideo();
    }
}

function startWakeVideo() {
    // 使用Canvas动态生成视频流实现常亮
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    canvas.style.position = 'fixed';
    canvas.style.top = '-1000px';
    canvas.style.left = '-1000px';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    // 创建视频流
    try {
        const stream = canvas.captureStream(1);
        const video = document.createElement('video');
        video.srcObject = stream;
        video.playsInline = true;
        video.muted = true;
        video.style.position = 'fixed';
        video.style.top = '-1000px';
        video.style.left = '-1000px';
        video.style.width = '1px';
        video.style.height = '1px';
        document.body.appendChild(video);

        video.play().then(() => {
            console.log('Canvas视频常亮已启用');
        }).catch(e => {
            console.log('视频常亮需要用户点击激活');
        });

        // 持续更新canvas
        setInterval(() => {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, 1, 1);
        }, 10000);
    } catch (e) {
        console.log('Canvas视频方案不可用，请点击屏幕激活常亮');
    }
}

// 点击屏幕常亮
document.body.addEventListener('click', () => {
    enableWakeLock();
});

// 初始化
function init() {
    initTheme();
    updateTime();
    setInterval(updateTime, 1000);

    // 尝试自动启用常亮
    enableWakeLock();

    // 主题切换
    themeToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleTheme();
    });
}

init();