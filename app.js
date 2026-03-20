// 时间显示
const timeEl = document.getElementById('time');
const dateEl = document.getElementById('date');
const themeToggle = document.getElementById('themeToggle');
const weatherIconEl = document.getElementById('weatherIcon');
const weatherTempEl = document.getElementById('weatherTemp');
const settingsBtn = document.getElementById('settingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const speechToggle = document.getElementById('speechToggle');
const speechLangSelect = document.getElementById('speechLang');
const ttsEngineSelect = document.getElementById('ttsEngine');
const apiKeyInput = document.getElementById('apiKey');
const apiKeyItem = document.getElementById('apiKeyItem');
const testSpeechBtn = document.getElementById('testSpeechBtn');

// 语音报时设置
let speechEnabled = localStorage.getItem('speechEnabled') === 'true';
let speechLang = localStorage.getItem('speechLang') || 'zh';
let ttsEngine = localStorage.getItem('ttsEngine') || 'browser';
let apiKey = localStorage.getItem('ttsApiKey') || '';
let lastHour = -1;

// 初始化语音设置 UI
speechToggle.checked = speechEnabled;
speechLangSelect.value = speechLang;
ttsEngineSelect.value = ttsEngine;
apiKeyInput.value = apiKey;
updateApiKeyVisibility();

// 星期几
const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

// 天气代码对应的图标
const weatherIcons = {
    0: '☀️',  // 晴天
    1: '🌤️',  // 主要晴
    2: '⛅',  // 多云
    3: '☁️',  // 阴天
    45: '🌫️', // 雾
    48: '🌫️', // 冻雾
    51: '🌦️', // 小毛毛雨
    53: '🌦️', // 中毛毛雨
    55: '🌧️', // 大毛毛雨
    61: '🌧️', // 小雨
    63: '🌧️', // 中雨
    65: '🌧️', // 大雨
    71: '🌨️', // 小雪
    73: '🌨️', // 中雪
    75: '❄️',  // 大雪
    77: '❄️',  // 雪粒
    80: '🌦️', // 小阵雨
    81: '🌧️', // 中阵雨
    82: '⛈️',  // 大阵雨
    85: '🌨️', // 小阵雪
    86: '🌨️', // 大阵雪
    95: '⛈️',  // 雷暴
    96: '⛈️',  // 雷暴+小冰雹
    99: '⛈️',  // 雷暴+大冰雹
};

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

    // 整点报时
    const currentHour = now.getHours();
    if (minutes === '00' && seconds === '00' && currentHour !== lastHour) {
        lastHour = currentHour;
        speakTime();
    }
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

// 语音报时
async function speakTime() {
    if (!speechEnabled) return;

    const now = new Date();
    const hour = now.getHours();

    const text = speechLang === 'zh'
        ? `现在是${hour}点整`
        : `It's ${hour} o'clock`;

    try {
        switch (ttsEngine) {
            case 'azure':
                await speakAzure(text, speechLang, apiKey);
                break;
            case 'google':
                await speakGoogle(text, speechLang, apiKey);
                break;
            default:
                speakBrowser(text, speechLang);
        }
    } catch (e) {
        console.error('语音播报失败:', e.message);
        // 失败时回退到浏览器内置
        speakBrowser(text, speechLang);
    }
}

// 浏览器内置 TTS
function speakBrowser(text, lang) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
    utterance.rate = 0.9;
    speechSynthesis.speak(utterance);
}

// Azure TTS
async function speakAzure(text, lang, key) {
    if (!key) throw new Error('请输入 Azure API Key');

    const region = 'eastasia';
    const voice = lang === 'zh' ? 'zh-CN-XiaoxiaoNeural' : 'en-US-JennyNeural';
    const langCode = lang === 'zh' ? 'zh-CN' : 'en-US';

    const response = await fetch(
        `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
        {
            method: 'POST',
            headers: {
                'Ocp-Apim-Subscription-Key': key,
                'Content-Type': 'application/ssml+xml',
                'X-Microsoft-OutputFormat': 'audio-16khz-32kbitrate-mono-mp3'
            },
            body: `<speak version="1.0" xml:lang="${langCode}">
                <voice name="${voice}">${escapeXml(text)}</voice>
            </speak>`
        }
    );

    if (!response.ok) throw new Error('Azure TTS 调用失败');

    const audioBlob = await response.blob();
    const audio = new Audio(URL.createObjectURL(audioBlob));
    await audio.play();
}

// Google Cloud TTS
async function speakGoogle(text, lang, key) {
    if (!key) throw new Error('请输入 Google API Key');

    const langCode = lang === 'zh' ? 'zh-CN' : 'en-US';
    const voice = lang === 'zh' ? 'zh-CN-Wavenet-A' : 'en-US-Wavenet-A';

    const response = await fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${key}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                input: { text },
                voice: { languageCode: langCode, name: voice },
                audioConfig: { audioEncoding: 'MP3' }
            })
        }
    );

    if (!response.ok) throw new Error('Google TTS 调用失败');

    const { audioContent } = await response.json();
    const audio = new Audio(`data:audio/mp3;base64,${audioContent}`);
    await audio.play();
}

// XML 转义
function escapeXml(text) {
    return text.replace(/[<>&'"]/g, c => ({
        '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;'
    }[c]));
}

// API Key 输入框显示/隐藏
function updateApiKeyVisibility() {
    if (ttsEngine === 'browser') {
        apiKeyItem.classList.add('hidden');
    } else {
        apiKeyItem.classList.remove('hidden');
    }
}

// 设置面板交互
settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    settingsPanel.classList.toggle('active');
});

// 点击其他地方关闭设置面板
document.addEventListener('click', (e) => {
    if (!settingsPanel.contains(e.target) && e.target !== settingsBtn) {
        settingsPanel.classList.remove('active');
    }
});

// 语音报时开关
speechToggle.addEventListener('change', () => {
    speechEnabled = speechToggle.checked;
    localStorage.setItem('speechEnabled', speechEnabled);
});

// 语言选择
speechLangSelect.addEventListener('change', () => {
    speechLang = speechLangSelect.value;
    localStorage.setItem('speechLang', speechLang);
});

// TTS 引擎选择
ttsEngineSelect.addEventListener('change', () => {
    ttsEngine = ttsEngineSelect.value;
    localStorage.setItem('ttsEngine', ttsEngine);
    updateApiKeyVisibility();
});

// API Key 输入
apiKeyInput.addEventListener('input', () => {
    apiKey = apiKeyInput.value;
    localStorage.setItem('ttsApiKey', apiKey);
});

// 测试语音按钮
testSpeechBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    testSpeechBtn.textContent = '播放中...';
    testSpeechBtn.disabled = true;

    try {
        await speakTime();
    } catch (err) {
        alert(err.message);
    }

    testSpeechBtn.textContent = '测试语音';
    testSpeechBtn.disabled = false;
});

// 初始化
function init() {
    initTheme();
    updateTime();
    setInterval(updateTime, 1000);

    // 获取天气
    fetchWeather();
    // 每30分钟更新天气
    setInterval(fetchWeather, 30 * 60 * 1000);

    // 尝试自动启用常亮
    enableWakeLock();

    // 主题切换
    themeToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleTheme();
    });
}

// 获取天气
async function fetchWeather() {
    try {
        // 获取位置
        const position = await getLocation();
        const { latitude, longitude } = position.coords;

        // 调用Open-Meteo API
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`
        );
        const data = await response.json();

        if (data.current_weather) {
            const { temperature, weathercode } = data.current_weather;
            const icon = weatherIcons[weathercode] || '🌡️';
            const temp = Math.round(temperature);

            weatherIconEl.textContent = icon;
            weatherTempEl.textContent = `${temp}°`;
        }
    } catch (e) {
        console.log('获取天气失败:', e.message);
        weatherIconEl.textContent = '🌡️';
        weatherTempEl.textContent = '--°';
    }
}

// 获取位置
function getLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('浏览器不支持定位'));
            return;
        }

        navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 600000 // 缓存10分钟
        });
    });
}

init();