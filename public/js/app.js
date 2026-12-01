// --- Elements ---
const chatContainer = document.getElementById('chatContainer');
const chatContent = document.getElementById('chatContent');
const messageInput = document.getElementById('messageInput');
const clearInputBtn = document.getElementById('clearInputBtn');
const sendBtn = document.getElementById('sendBtn');
const scrollToBottomBtn = document.getElementById('scrollToBottom');
const statusBadge = document.getElementById('statusBadge');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const chatTitleText = document.getElementById('chatTitleText');
const refreshBtn = document.getElementById('refreshBtn');
const stopBtn = document.getElementById('stopBtn');
const newChatBtn = document.getElementById('newChatBtn');
const historyBtn = document.getElementById('historyBtn');

const modeBtn = document.getElementById('modeBtn');
const modelBtn = document.getElementById('modelBtn');
const thinkingBtn = document.getElementById('thinkingBtn');
const modalOverlay = document.getElementById('modalOverlay');
const modalList = document.getElementById('modalList');
const modalTitle = document.getElementById('modalTitle');
const modeText = document.getElementById('modeText');
const modelText = document.getElementById('modelText');
const thinkingText = document.getElementById('thinkingText');
const historyLayer = document.getElementById('historyLayer');
const historyList = document.getElementById('historyList');
const historySearchInput = document.getElementById('historySearchInput');
const historyCountBadge = document.getElementById('historyCountBadge');

const pendingActionsBar = document.getElementById('pendingActionsBar');
const pendingActionsBtns = document.getElementById('pendingActionsBtns');
const toastContainer = document.getElementById('toastContainer');

const codeModalOverlay = document.getElementById('codeModalOverlay');
const codeModalTitle = document.getElementById('codeModalTitle');
const codeModalContent = document.getElementById('codeModalContent');
const codeModalCopyBtn = document.getElementById('codeModalCopyBtn');
const codeModalCloseBtn = document.getElementById('codeModalCloseBtn');

const windowBtn = document.getElementById('windowBtn');
const windowText = document.getElementById('windowText');
const quotaBtn = document.getElementById('quotaBtn');
const quotaText = document.getElementById('quotaText');
const gitDiffBtn = document.getElementById('gitDiffBtn');
const gitDiffText = document.getElementById('gitDiffText');
const notifyBtn = document.getElementById('notifyBtn');
const notifyText = document.getElementById('notifyText');
const attachImgBtn = document.getElementById('attachImgBtn');
const imageFileInput = document.getElementById('imageFileInput');
const attachmentPreview = document.getElementById('attachmentPreview');
const attachmentThumb = document.getElementById('attachmentThumb');
const attachmentName = document.getElementById('attachmentName');
const attachmentSize = document.getElementById('attachmentSize');
const removeAttachmentBtn = document.getElementById('removeAttachmentBtn');

const enableHttpsBtn = document.getElementById('enableHttpsBtn');
const dismissSslBtn = document.querySelector('.dismiss-btn');
const closeModalBtn = document.getElementById('closeModalBtn');
const supportBtn = document.getElementById('supportBtn');
const supportOverlay = document.getElementById('supportOverlay');
const closeSupportBtn = document.getElementById('closeSupportBtn');
const backHistoryBtn = document.querySelector('.history-header .icon-btn');
const quickActionChips = document.querySelectorAll('.action-chip');
const quickActionsBar = document.getElementById('quickActionsBar');
const filesBtn = document.getElementById('filesBtn');
const wakeLockBtn = document.getElementById('wakeLockBtn');
const wakeLockText = document.getElementById('wakeLockText');
const qrPairBtn = document.getElementById('qrPairBtn');
const queueBar = document.getElementById('queueBar');
const queueBarText = document.getElementById('queueBarText');
const filesLayer = document.getElementById('filesLayer');
const closeFilesBtn = document.getElementById('closeFilesBtn');
const filesSearchInput = document.getElementById('filesSearchInput');
const filesBreadcrumb = document.getElementById('filesBreadcrumb');
const filesList = document.getElementById('filesList');
const filesCountBadge = document.getElementById('filesCountBadge');

// --- State ---
let autoRefreshEnabled = true;
let userIsScrolling = false;
let userScrollLockUntil = 0;
let ws = null;
let wsConnected = false;
let idleTimer = null;
let currentMode = '极速 (Turbo)';
let currentModel = 'Gemini 4 Hydrogen High';
let isAgentBusy = false;
let chatIsOpen = true;
let cachedCssHash = '';
let cachedHtmlHash = '';
let hasRenderedFirstSnapshot = false;
let cachedHistoryChats = [];
let currentFullscreenCode = '';
let isFetchingAppState = false;

const USER_SCROLL_LOCK_DURATION = 3000;

const FALLBACK_MODELS = [
    { name: 'Gemini 4 Hydrogen', badge: 'High · 新', disabled: false },
    { name: 'Gemini 3.8 Flash', badge: 'Medium', disabled: false },
    { name: 'Claude Sonnet 4.6 (Thinking)', badge: '', disabled: false },
    { name: 'Claude Opus 4.6 (Thinking)', badge: '', disabled: false },
    { name: 'GPT-OSS 120B (Medium)', badge: '', disabled: false }
];

// --- Utilities: Toast & Haptic ---
function haptic(ms = 12) {
    try {
        if (navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {}
}

const UI_ICONS = {
    success: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="var(--success, #6EE7B7)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>',
    error: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="var(--coral-text, #FCA5A5)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    info: '<span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--accent, #8FA2FF);flex-shrink:0;"></span>',
    search: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    warn: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="var(--warning, #FDE68A)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    offline: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>',
    quota: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>'
};

function showToast(message, type = 'info', duration = 2400) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-icon" style="display:inline-flex;align-items:center;">${UI_ICONS[type] || UI_ICONS.info}</span><span>${escapeHtml(message)}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 220);
    }, duration);
}

let lastHttpOkAt = 0;

// --- Auth Utilities ---
async function fetchWithAuth(url, options = {}) {
    if (!options.headers) options.headers = {};
    options.headers['ngrok-skip-browser-warning'] = 'true';

    const res = await fetch(url, options);
    if (res.status === 401) {
        window.location.href = '/login.html';
        return new Promise(() => {});
    }
    if (res.ok) {
        lastHttpOkAt = Date.now();
    }
    return res;
}

const ALERTS_KEY = 'ag_alerts_enabled';
const BASE_DOC_TITLE = document.title;
let alertsEnabled = localStorage.getItem(ALERTS_KEY) !== 'false';
let prevIsBusy = null;
let prevPendingCount = 0;
let pendingAttachment = null;
let titleFlashTimer = null;

function applyNotifyUI() {
    if (notifyBtn) notifyBtn.classList.toggle('active', alertsEnabled);
    if (notifyText) notifyText.textContent = alertsEnabled ? '提醒:开' : '提醒:关';
}

function playAlertTone() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        [587.33, 880].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.11);
            gain.gain.setValueAtTime(0.001, now + i * 0.11);
            gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.11 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.22);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.11);
            osc.stop(now + i * 0.11 + 0.23);
        });
        setTimeout(() => { try { ctx.close(); } catch (e) {} }, 600);
    } catch (e) {}
}

function sendSystemNotification(title, body, type = 'success') {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = {
        body: body || '',
        icon: '/pet-sprite/celebrate-confetti.webp',
        tag: `ag-notify-${type}`,
        renotify: true
    };
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready
            .then((reg) => {
                if (reg && typeof reg.showNotification === 'function') {
                    return reg.showNotification(title, opts);
                }
                new Notification(title, opts);
            })
            .catch(() => {
                try { new Notification(title, opts); } catch (e) {}
            });
    } else {
        try { new Notification(title, opts); } catch (e) {}
    }
}

function triggerMobileAlert(title, body, type = 'success') {
    showToast(`${title}${body ? ' · ' + body : ''}`, type, 3200);
    if (!alertsEnabled) return;
    haptic([80, 40, 120]);
    playAlertTone();
    clearTimeout(titleFlashTimer);
    document.title = `[完成] ${title}`;
    titleFlashTimer = setTimeout(() => { document.title = BASE_DOC_TITLE; }, 5000);
    sendSystemNotification(title, body, type);
}

applyNotifyUI();

if (notifyBtn) {
    notifyBtn.addEventListener('click', () => {
        haptic(10);
        openNotifySettingsModal();
    });
}

let webhookEnabledFlag = false;
async function syncNotifyBadgeState() {
    try {
        const res = await fetchWithAuth('/webhook-config');
        if (res.ok) {
            const cfg = await res.json();
            webhookEnabledFlag = Boolean(cfg.enabled && cfg.url);
        }
    } catch {}
    if (notifyBtn) notifyBtn.classList.toggle('active', alertsEnabled || webhookEnabledFlag);
    if (notifyText) {
        if (alertsEnabled && webhookEnabledFlag) notifyText.textContent = '提醒:全开';
        else if (webhookEnabledFlag) notifyText.textContent = '推送:开';
        else notifyText.textContent = alertsEnabled ? '提醒:开' : '提醒:关';
    }
}

async function openNotifySettingsModal() {
    modalTitle.textContent = '提醒与离屏 Webhook 推送';
    modalList.innerHTML = '<div style="text-align:center;padding:18px;color:var(--text-muted)">正在读取配置...</div>';
    modalOverlay.classList.add('show');

    let cfg = { enabled: false, channel: 'auto', url: '', telegramChatId: '' };
    try {
        const res = await fetchWithAuth('/webhook-config');
        if (res.ok) cfg = await res.json();
    } catch {}

    modalList.innerHTML = `
        <div class="modal-section-card">
            <div class="modal-section-row">
                <div class="modal-option-main">
                    <span class="modal-option-name">手机前台声音与弹窗提醒</span>
                    <span class="modal-option-badge">任务完成或出现审批弹窗时响铃震动</span>
                </div>
                <button type="button" class="modal-mini-btn ${alertsEnabled ? 'primary' : ''}" id="toggleLocalAlertBtn">${alertsEnabled ? '已开启' : '已关闭'}</button>
            </div>
        </div>
        <div class="modal-section-card">
            <div class="modal-section-row">
                <div class="modal-option-main">
                    <span class="modal-option-name">离屏 Webhook 推送</span>
                    <span class="modal-option-badge">锁屏或切微信时接收飞书/钉钉/Bark/Telegram 提醒</span>
                </div>
                <button type="button" class="modal-mini-btn ${cfg.enabled ? 'primary' : ''}" id="toggleWebhookEnabledBtn">${cfg.enabled ? '已开启' : '已关闭'}</button>
            </div>
            <label class="modal-form-label" for="webhookChannelSelect">推送通道</label>
            <select id="webhookChannelSelect" class="modal-select">
                <option value="auto">自动识别 URL</option>
                <option value="feishu">飞书机器人 (Feishu)</option>
                <option value="dingtalk">钉钉机器人 (DingTalk)</option>
                <option value="wecom">企业微信机器人 (WeCom)</option>
                <option value="bark">iOS Bark</option>
                <option value="serverchan">Server 酱</option>
                <option value="pushplus">PushPlus</option>
                <option value="telegram">Telegram Bot</option>
                <option value="generic">通用 JSON Webhook</option>
            </select>
            <label class="modal-form-label" for="webhookUrlInput">Webhook 地址</label>
            <input id="webhookUrlInput" class="modal-input" type="url" placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/..." value="${escapeHtml(cfg.url || '')}">
            <div id="tgChatIdWrap" style="display: ${cfg.channel === 'telegram' ? 'block' : 'none'};">
                <label class="modal-form-label" for="webhookTgChatInput">Telegram Chat ID</label>
                <input id="webhookTgChatInput" class="modal-input" type="text" placeholder="例如 123456789" value="${escapeHtml(cfg.telegramChatId || '')}">
            </div>
            <div class="modal-btn-row">
                <button type="button" class="modal-mini-btn primary flex1" id="saveWebhookBtn">保存配置</button>
                <button type="button" class="modal-mini-btn flex1" id="testWebhookBtn">发送测试</button>
            </div>
        </div>
    `;

    let localWebhookEnabled = Boolean(cfg.enabled);
    const localAlertBtn = document.getElementById('toggleLocalAlertBtn');
    const whEnabledBtn = document.getElementById('toggleWebhookEnabledBtn');
    const chSelect = document.getElementById('webhookChannelSelect');
    const urlInput = document.getElementById('webhookUrlInput');
    const tgWrap = document.getElementById('tgChatIdWrap');
    const tgInput = document.getElementById('webhookTgChatInput');
    const saveBtn = document.getElementById('saveWebhookBtn');
    const testBtn = document.getElementById('testWebhookBtn');

    if (chSelect) chSelect.value = cfg.channel || 'auto';
    chSelect?.addEventListener('change', () => {
        if (tgWrap) tgWrap.style.display = chSelect.value === 'telegram' ? 'block' : 'none';
    });

    localAlertBtn?.addEventListener('click', async () => {
        alertsEnabled = !alertsEnabled;
        try { localStorage.setItem(ALERTS_KEY, String(alertsEnabled)); } catch {}
        localAlertBtn.textContent = alertsEnabled ? '已开启' : '已关闭';
        localAlertBtn.classList.toggle('primary', alertsEnabled);
        applyNotifyUI();
        syncNotifyBadgeState();
        if (alertsEnabled) {
            playAlertTone();
            if (!window.isSecureContext) {
                showToast('已开启页内铃声与横幅提醒（系统通知栏需 HTTPS 链接或开启 SSL）', 'info', 3000);
            } else if ('Notification' in window) {
                let perm = Notification.permission;
                if (perm === 'default') {
                    try { perm = await Notification.requestPermission(); } catch {}
                }
                if (perm === 'granted') {
                    sendSystemNotification('Antigravity 通知栏已开启', '任务完成或需要审批时将在此提醒你', 'info');
                }
            }
        }
    });

    whEnabledBtn?.addEventListener('click', () => {
        localWebhookEnabled = !localWebhookEnabled;
        whEnabledBtn.textContent = localWebhookEnabled ? '已开启' : '已关闭';
        whEnabledBtn.classList.toggle('primary', localWebhookEnabled);
    });

    saveBtn?.addEventListener('click', async () => {
        saveBtn.disabled = true;
        try {
            const res = await fetchWithAuth('/webhook-config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    enabled: localWebhookEnabled,
                    channel: chSelect?.value || 'auto',
                    url: urlInput?.value.trim() || '',
                    telegramChatId: tgInput?.value.trim() || ''
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                showToast(data.error || '保存失败', 'error');
            } else {
                await syncNotifyBadgeState();
                showToast('Webhook 推送配置已保存', 'success');
            }
        } catch {
            showToast('保存配置失败', 'error');
        } finally {
            saveBtn.disabled = false;
        }
    });

    testBtn?.addEventListener('click', async () => {
        testBtn.disabled = true;
        testBtn.textContent = '发送中...';
        try {
            const res = await fetchWithAuth('/webhook-test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    enabled: true,
                    channel: chSelect?.value || 'auto',
                    url: urlInput?.value.trim() || '',
                    telegramChatId: tgInput?.value.trim() || ''
                })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                showToast(`测试推送成功 (${data.channel || 'webhook'})`, 'success');
            } else {
                showToast(data.error || '测试推送失败', 'error', 2800);
            }
        } catch {
            showToast('测试请求发送失败', 'error');
        } finally {
            testBtn.disabled = false;
            testBtn.textContent = '发送测试';
        }
    });
}

// --- Sync State (Desktop is Always Priority) ---
async function fetchAppState() {
    if (document.hidden || isFetchingAppState) return;
    isFetchingAppState = true;
    try {
        const res = await fetchWithAuth('/app-state');
        const data = await res.json();

        // Mode Sync
        if (data.mode && data.mode !== 'Unknown') {
            currentMode = data.mode;
            const isReview = /审查|review|plan/i.test(data.mode);
            modeText.textContent = isReview ? '审查' : '极速';
            modeBtn.classList.toggle('active', isReview);
        }

        // Model & Thinking Level Sync
        if (data.model && data.model !== 'Unknown') {
            currentModel = data.model;
            let displayModel = data.model;
            if (data.thinkingLevel) {
                const escapedLevel = data.thinkingLevel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                displayModel = displayModel.replace(new RegExp(`\\s+${escapedLevel}$`, 'i'), '').trim() || data.model;
            }
            modelText.textContent = displayModel;
        }
        if (thinkingText) {
            const lvl = data.thinkingLevel || '';
            const shortMap = { 'extra high': 'XHigh', 'medium': 'Med', 'minimal': 'Min', 'low': 'Low', 'high': 'High', 'max': 'Max', 'off': 'Off' };
            thinkingText.textContent = lvl ? (shortMap[lvl.toLowerCase()] || lvl) : '思考';
            if (thinkingBtn) thinkingBtn.title = lvl ? `当前思考等级: ${lvl}（点击切换）` : '切换模型思考等级';
        }

        // Active Conversation Title
        if (chatTitleText) {
            chatTitleText.textContent = data.chatTitle ? data.chatTitle : 'Antigravity 2.0 桌面控制台';
        }

        // Busy / Idle Status & Completion Alert
        const nextBusy = !!data.isBusy;
        if (prevIsBusy === true && !nextBusy) {
            triggerMobileAlert('AI 生成已完成', data.chatTitle || '可查看最新回复', 'success');
            refreshGitBadge();
            fetchQuotaSummary(true);
            if (typeof handleLiveAgentFinished === 'function') handleLiveAgentFinished();
        } else if (typeof checkFastLiveCompletion === 'function') {
            checkFastLiveCompletion(nextBusy);
        }
        prevIsBusy = nextBusy;
        isAgentBusy = nextBusy;
        updateConnectionVisual();

        // Pending Approval Action Bar & Alert
        const actions = data.pendingActions || [];
        if (actions.length > 0 && prevPendingCount === 0) {
            triggerMobileAlert('需要手机审批确认', data.pendingPrompt || actions.map(a => a.text).join(' / '), 'info');
        }
        prevPendingCount = actions.length;
        renderPendingActions(actions, data.pendingPrompt || '');
        if (typeof syncLiveControlsState === 'function') syncLiveControlsState(nextBusy, actions, data.pendingPrompt || '');
    } catch (e) {
        console.error('[SYNC] Failed to sync state', e);
    } finally {
        isFetchingAppState = false;
    }
}

let lastPendingSignature = '';

function renderPendingActions(actions, pendingPrompt = '') {
    if (!pendingActionsBar || !pendingActionsBtns) return;
    if (!actions || actions.length === 0) {
        if (lastPendingSignature !== '') {
            lastPendingSignature = '';
            pendingActionsBar.style.display = 'none';
            pendingActionsBtns.innerHTML = '';
        }
        return;
    }

    const sig = JSON.stringify({ p: pendingPrompt, a: actions.map(a => [a.text, a.kind, a.scope, a.index]) });
    if (sig === lastPendingSignature) return;
    lastPendingSignature = sig;

    const promptEl = document.getElementById('pendingPromptText');
    if (promptEl) {
        promptEl.textContent = pendingPrompt ? `等待确认：${pendingPrompt}` : '等待远程确认';
    }

    pendingActionsBar.style.display = 'flex';
    pendingActionsBtns.innerHTML = '';
    actions.forEach(action => {
        const btn = document.createElement('button');
        btn.className = `pending-action-btn ${action.kind === 'reject' ? 'reject' : 'approve'}`;
        btn.textContent = action.text;
        btn.addEventListener('click', async () => {
            haptic(15);
            btn.disabled = true;
            btn.style.opacity = '0.6';
            try {
                const rcRes = await fetchWithAuth('/remote-click', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        selector: action.selector || 'button, [role="button"]',
                        index: action.index || 0,
                        textContent: action.text,
                        scope: action.scope || 'auto'
                    })
                });
                const rcData = await rcRes.json().catch(() => ({}));
                if (rcData.success) {
                    showToast(`已执行：${action.text}`, 'success');
                } else {
                    showToast(rcData.error || '未能点击该按钮，请稍后重试', 'error');
                    btn.disabled = false;
                    btn.style.opacity = '1';
                }
                setTimeout(loadSnapshot, 400);
                setTimeout(fetchAppState, 700);
            } catch (err) {
                showToast('远程点击失败', 'error');
                btn.disabled = false;
                btn.style.opacity = '1';
            }
        });
        pendingActionsBtns.appendChild(btn);
    });
}

// --- SSL Banner ---
const sslBanner = document.getElementById('sslBanner');

async function checkSslStatus() {
    if (window.location.protocol === 'https:') return;
    if (localStorage.getItem('sslBannerDismissed')) return;
    if (sslBanner) sslBanner.style.display = 'flex';
}

async function enableHttps() {
    const btn = document.getElementById('enableHttpsBtn');
    btn.textContent = '生成中...';
    btn.disabled = true;

    try {
        const res = await fetchWithAuth('/generate-ssl', { method: 'POST' });
        const data = await res.json();

        if (data.success) {
            sslBanner.innerHTML = `
                <span>证书已生成，重启服务后生效</span>
                <button id="sslReloadBtn">刷新页面</button>
            `;
            sslBanner.style.background = 'var(--success-bg)';
            sslBanner.style.color = 'var(--success)';
            const reloadBtn = document.getElementById('sslReloadBtn');
            if (reloadBtn) reloadBtn.addEventListener('click', () => location.reload());
        } else {
            btn.textContent = '生成失败 - 重试';
            btn.disabled = false;
        }
    } catch (e) {
        btn.textContent = '网络错误 - 重试';
        btn.disabled = false;
    }
}

function dismissSslBanner() {
    if (sslBanner) sslBanner.style.display = 'none';
    localStorage.setItem('sslBannerDismissed', 'true');
}

checkSslStatus();

// --- WebSocket ---
let isProgrammaticScroll = false;
let programmaticScrollTimer = null;
let pendingSnapshotUpdate = false;
let lastViewportChangeAt = 0;
let isLoadingSnapshot = false;
let queuedSnapshotReload = false;
let queuedForceBottom = false;
let lastSnapshotRenderAt = 0;
let snapshotThrottleTimer = null;
let isDraggingPet = false;

const STREAM_THROTTLE_MS = 320;

function scheduleSnapshotLoad(forceBottom = false) {
    if (document.hidden || isDraggingPet) {
        pendingSnapshotUpdate = true;
        return;
    }
    if (forceBottom) queuedForceBottom = true;
    const elapsed = Date.now() - lastSnapshotRenderAt;
    if (!isLoadingSnapshot && elapsed >= STREAM_THROTTLE_MS) {
        const fb = queuedForceBottom;
        queuedForceBottom = false;
        loadSnapshot(fb);
        return;
    }
    queuedSnapshotReload = true;
    if (!snapshotThrottleTimer) {
        const waitMs = Math.max(16, STREAM_THROTTLE_MS - elapsed);
        snapshotThrottleTimer = setTimeout(() => {
            snapshotThrottleTimer = null;
            if (!isLoadingSnapshot && queuedSnapshotReload) {
                const fb = queuedForceBottom;
                queuedSnapshotReload = false;
                queuedForceBottom = false;
                loadSnapshot(fb);
            }
        }, waitMs);
    }
}

let wsReconnectTimer = null;
let wsHeartbeatTimer = null;
let lastWsPongAt = Date.now();

function connectWebSocket() {
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        return;
    }
    clearTimeout(wsReconnectTimer);
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    try {
        ws = new WebSocket(`${protocol}//${window.location.host}`);
    } catch (err) {
        wsConnected = false;
        updateConnectionVisual();
        wsReconnectTimer = setTimeout(connectWebSocket, 4000);
        return;
    }

    ws.onopen = () => {
        wsConnected = true;
        lastWsPongAt = Date.now();
        updateConnectionVisual();
        loadSnapshot(true);
        clearInterval(wsHeartbeatTimer);
        wsHeartbeatTimer = setInterval(() => {
            if (!ws || ws.readyState !== WebSocket.OPEN) return;
            if (Date.now() - lastWsPongAt > 28000) {
                try { ws.close(); } catch (e) {}
                return;
            }
            try { ws.send(JSON.stringify({ type: 'ping' })); } catch (e) {}
        }, 12000);
    };

    ws.onmessage = (event) => {
        lastWsPongAt = Date.now();
        const data = JSON.parse(event.data);
        if (data.type === 'pong') return;
        if (data.type === 'error' && data.message === 'Unauthorized') {
            window.location.href = '/login.html';
            return;
        }
        if (data.type === 'snapshot_update' && autoRefreshEnabled) {
            if (userIsScrolling || isDraggingPet || document.hidden) {
                pendingSnapshotUpdate = true;
            } else {
                scheduleSnapshotLoad(false);
            }
        } else if (data.type === 'queue_update' && typeof renderQueueBar === 'function') {
            renderQueueBar(data.queue || []);
        } else if (data.type === 'pet_state' && typeof applyPetBridgeState === 'function') {
            applyPetBridgeState(data.data);
        }
    };

    ws.onerror = () => {
        wsConnected = false;
        updateConnectionVisual();
    };

    ws.onclose = () => {
        wsConnected = false;
        clearInterval(wsHeartbeatTimer);
        updateConnectionVisual();
        wsReconnectTimer = setTimeout(connectWebSocket, 2500);
    };
}

function updateConnectionVisual() {
    const httpHealthy = (Date.now() - lastHttpOkAt) < 10000;
    const offlineBanner = document.getElementById('offlineBanner');
    const dockStopBtn = document.getElementById('dockStopBtn');

    if (!wsConnected && !httpHealthy) {
        statusDot.className = 'status-dot disconnected';
        statusBadge.classList.remove('busy');
        statusText.textContent = '重连中';
        if (stopBtn) stopBtn.classList.remove('is-active');
        if (dockStopBtn) dockStopBtn.style.display = 'none';
        if (offlineBanner) offlineBanner.style.display = 'flex';
        return;
    }

    if (offlineBanner) offlineBanner.style.display = 'none';

    if (isAgentBusy) {
        statusDot.className = 'status-dot busy';
        statusBadge.classList.add('busy');
        statusText.textContent = '执行中';
        if (stopBtn) stopBtn.classList.add('is-active');
        if (dockStopBtn) dockStopBtn.style.display = 'inline-flex';
    } else {
        statusDot.className = 'status-dot connected';
        statusBadge.classList.remove('busy');
        statusText.textContent = wsConnected ? '实时同步' : '在线同步';
        if (stopBtn) stopBtn.classList.remove('is-active');
        if (dockStopBtn) dockStopBtn.style.display = 'none';
    }
}

function fastHtmlHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36) + '_' + str.length;
}

function patchElementChildren(liveEl, nextEl, depth = 0) {
    const liveKids = Array.from(liveEl.children);
    const nextKids = Array.from(nextEl.children);
    const minLen = Math.min(liveKids.length, nextKids.length);

    for (let i = 0; i < minLen; i++) {
        const cur = liveKids[i];
        const inc = nextKids[i];
        const hash = fastHtmlHash(inc.outerHTML);
        if (cur._agRawHash === hash) continue;

        // Recursively patch deep containers (like active assistant turns) so earlier blocks stay mounted and scrollTop never clamps
        if (depth < 5 && cur.tagName === inc.tagName && cur.className === inc.className && cur.children.length > 0 && inc.children.length > 0) {
            cur._agRawHash = hash;
            patchElementChildren(cur, inc, depth + 1);
            continue;
        }

        // Preserve local <details open> state across node replacement
        const openDetailsIndices = [];
        if (cur.tagName === 'DETAILS' && cur.open) openDetailsIndices.push(-1);
        cur.querySelectorAll('details').forEach((d, idx) => {
            if (d.open) openDetailsIndices.push(idx);
        });

        const imported = document.importNode(inc, true);
        imported._agRawHash = hash;
        if (openDetailsIndices.length > 0) {
            if (openDetailsIndices.includes(-1) && imported.tagName === 'DETAILS') imported.open = true;
            const nextDetails = imported.querySelectorAll('details');
            openDetailsIndices.forEach((idx) => {
                if (idx >= 0 && nextDetails[idx]) nextDetails[idx].open = true;
            });
        }
        cur.replaceWith(imported);
        addMobileCopyButtons(imported);
    }

    for (let i = minLen; i < nextKids.length; i++) {
        const inc = nextKids[i];
        const hash = fastHtmlHash(inc.outerHTML);
        const imported = document.importNode(inc, true);
        imported._agRawHash = hash;
        liveEl.appendChild(imported);
        addMobileCopyButtons(imported);
    }

    for (let i = liveKids.length - 1; i >= nextKids.length; i--) {
        liveKids[i].remove();
    }
}

function patchChatHtml(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;

    const liveRoot = chatContent.querySelector('[data-quotable-root="true"]');
    const nextRoot = tpl.content.querySelector('[data-quotable-root="true"]');

    const liveIsNewChat = !!chatContent.querySelector('[data-ag-new-chat="true"]');
    const nextIsNewChat = !!tpl.content.querySelector('[data-ag-new-chat="true"]');

    if (liveRoot && nextRoot && liveIsNewChat === nextIsNewChat) {
        patchElementChildren(liveRoot, nextRoot, 0);
        return;
    }

    chatContent.innerHTML = '';
    chatContent.appendChild(tpl.content);
    const createdRoot = chatContent.querySelector('[data-quotable-root="true"]');
    if (createdRoot) {
        Array.from(createdRoot.children).forEach(el => {
            el._agRawHash = fastHtmlHash(el.outerHTML);
        });
    }
    addMobileCopyButtons(chatContent);
}

// --- Rendering ---
async function loadSnapshot(forceBottom = false) {
    if (isLoadingSnapshot) {
        queuedSnapshotReload = true;
        if (forceBottom) queuedForceBottom = true;
        return;
    }
    isLoadingSnapshot = true;
    try {
        const hasStyleTag = !!document.getElementById('cdp-styles');
        const params = new URLSearchParams();
        if (cachedCssHash && hasStyleTag) params.set('cssHash', cachedCssHash);
        if (cachedHtmlHash && chatContent.querySelector('[data-testid="autoscroll-viewport"]')) {
            params.set('htmlHash', cachedHtmlHash);
        }
        const qs = params.toString();
        const url = qs ? `/snapshot?${qs}` : '/snapshot';
        const response = await fetchWithAuth(url);
        if (!response.ok) {
            if (response.status === 503) {
                chatIsOpen = false;
                cachedHtmlHash = '';
                showEmptyState();
                return;
            }
            throw new Error('Failed to load snapshot');
        }

        chatIsOpen = true;
        const data = await response.json();
        lastSnapshotRenderAt = Date.now();

        // --- UPDATE STATS ---
        if (data.stats) {
            const htmlKb = Math.round(data.stats.htmlSize / 1024);
            const nodes = data.stats.nodes;
            const statsText = document.getElementById('statsText');
            if (statsText) statsText.textContent = `${nodes} 节点 · ${htmlKb}KB`;
        }

        if (data.unchanged) {
            if (forceBottom) {
                userIsScrolling = false;
                userScrollLockUntil = 0;
                scrollToBottom(false);
            }
            return;
        }

        const scrollPos = chatContainer.scrollTop;
        const scrollHeight = chatContainer.scrollHeight;
        const clientHeight = chatContainer.clientHeight;
        const isNearBottom = scrollHeight - scrollPos - clientHeight < 120;
        const isUserScrollLocked = Date.now() < userScrollLockUntil;

        // --- CSS INJECTION (Delta Cached, Base CSS & Static Mobile Overrides Separated) ---
        if (data.css) {
            const nextCssHash = data.cssHash || cachedCssHash;
            let styleTag = document.getElementById('cdp-styles');
            if (!styleTag || cachedCssHash !== nextCssHash) {
                if (!styleTag) {
                    styleTag = document.createElement('style');
                    styleTag.id = 'cdp-styles';
                    document.head.appendChild(styleTag);
                }
                if (styleTag.textContent !== data.css) {
                    styleTag.textContent = data.css;
                }
            }
            cachedCssHash = nextCssHash;
        }

        if (!document.getElementById('ag-mobile-overrides')) {
            const overrideTag = document.createElement('style');
            overrideTag.id = 'ag-mobile-overrides';
            overrideTag.textContent = `/* --- MOBILE DARK MODE OVERRIDES --- */
:root {
    --bg-app: #0C0E14;
    --bg-surface: #141720;
    --text-main: #EEF0F6;
    --text-muted: rgba(218, 224, 242, 0.56);
    --border-color: rgba(255, 255, 255, 0.08);
    --overview-panel-reserve: 0px !important;
    --conversation-nav-reserve: 0px !important;
}

html, body {
    background: #0C0E14 !important;
    background-color: #0C0E14 !important;
    color: #EEF0F6 !important;
}

[data-testid="autoscroll-viewport"], #conversation, #chat, #cascade {
    background-color: transparent !important;
    color: var(--text-main) !important;
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
    position: relative !important;
    height: auto !important;
    min-height: 0 !important;
    width: 100% !important;
    overflow: visible !important;
    container-type: normal !important;
    mask-image: none !important;
    -webkit-mask-image: none !important;
    padding-left: 10px !important;
    padding-right: 10px !important;
}

#chatContent [data-testid="autoscroll-viewport"] > div {
    max-width: 100% !important;
}

#conversation > div, #chat > div, #cascade > div {
    position: static !important;
}

#chatContent [style*="position: absolute"], #chatContent [style*="position: fixed"],
#chatContent [data-headlessui-state], #chatContent [id*="headlessui"] {
    position: absolute !important;
}

#conversation, #chat, #cascade,
[data-testid="autoscroll-viewport"],
[data-quotable-root="true"],
[data-markdown-root],
[data-testid="agent-response"],
#conversation p, #chat p, #cascade p,
[data-testid="autoscroll-viewport"] p, [data-testid="autoscroll-viewport"] li,
[data-markdown-root] p, [data-markdown-root] li {
    color: inherit !important;
    line-height: 1.72 !important;
    text-align: left !important;
}

[data-markdown-root] {
    align-items: flex-start !important;
}

[data-testid="autoscroll-viewport"] ol, [data-markdown-root] ol {
    list-style-type: decimal !important;
    padding-left: 1.6em !important;
    margin: 0.5em 0 !important;
    text-align: left !important;
}

[data-testid="autoscroll-viewport"] ul, [data-markdown-root] ul {
    list-style-type: disc !important;
    padding-left: 1.6em !important;
    margin: 0.5em 0 !important;
    text-align: left !important;
}

[data-testid="autoscroll-viewport"] li, [data-markdown-root] li {
    display: list-item !important;
    text-align: left !important;
    margin-bottom: 0.4em !important;
}

[style*="color: rgb(0, 0, 0)"], [style*="color: black"],
[style*="color:#000"], [style*="color: #000"] {
    color: #e2e8f0 !important;
}

#conversation a, #chat a, #cascade a, [data-testid="autoscroll-viewport"] a {
    color: #7C8CFF !important;
    text-decoration: underline;
    word-break: break-all;
}

img[src^="/c:"], img[src^="/C:"], img[src*="AppData"] {
    display: none !important;
}

#chatContent img, #chatContent svg {
    display: inline !important;
    vertical-align: middle !important;
}

#chatContent div:has(> img[src^="data:"]), #chatContent div:has(> img[alt]), #chatContent span:has(> img) {
    display: inline !important;
    vertical-align: middle !important;
}

[class*="inline-flex"], [class*="inline-block"], [class*="items-center"]:has(img) {
    display: inline-flex !important;
    vertical-align: middle !important;
}

:not(pre) > code {
    padding: 1px 5px !important;
    border-radius: 5px !important;
    background-color: rgba(124, 140, 255, 0.14) !important;
    color: #C7D0FF !important;
    font-size: 0.84em !important;
    font-family: 'JetBrains Mono', monospace !important;
}

pre, code, .monaco-editor-background, [class*="terminal"] {
    background-color: #141720 !important;
    color: #EEF0F6 !important;
    font-family: 'JetBrains Mono', monospace !important;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.08);
}

pre {
    position: relative !important;
    white-space: pre-wrap !important;
    word-break: break-word !important;
    padding: 10px 10px !important;
    margin: 6px 0 !important;
    display: block !important;
    width: 100% !important;
    font-size: 12.5px !important;
}

pre.has-copy-btn {
    padding-top: 34px !important;
}

pre.single-line-pre {
    display: inline-block !important;
    width: auto !important;
    max-width: 100% !important;
    padding: 2px 6px !important;
    margin: 0 !important;
    vertical-align: middle !important;
    font-size: 0.85em !important;
}

td pre.single-line-pre, th pre.single-line-pre,
td code, th code {
    white-space: pre-wrap !important;
    word-break: break-all !important;
}

pre.single-line-pre > code {
    display: inline !important;
    white-space: nowrap !important;
    border: none !important;
}

pre:not(.single-line-pre) > code {
    display: block !important;
    width: 100% !important;
    overflow-x: auto !important;
    background: transparent !important;
    border: none !important;
    padding: 0 !important;
    margin: 0 !important;
}

.mobile-code-toolbar {
    position: absolute !important;
    top: 6px !important;
    right: 6px !important;
    display: flex !important;
    gap: 6px !important;
    z-index: 10 !important;
}

.mobile-copy-btn, .mobile-expand-btn {
    background: rgba(30, 41, 59, 0.85) !important;
    color: #cbd5e1 !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    height: 24px !important;
    padding: 0 8px !important;
    cursor: pointer !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 4px !important;
    border-radius: 6px !important;
    font-size: 11px !important;
    font-family: inherit !important;
    transition: all 0.2s ease !important;
}

.mobile-copy-btn svg, .mobile-expand-btn svg {
    width: 13px !important;
    height: 13px !important;
    stroke: currentColor !important;
    stroke-width: 2 !important;
    fill: none !important;
}

blockquote {
    border-left: 3px solid #6366f1 !important;
    background: rgba(99, 102, 241, 0.09) !important;
    color: #cbd5e1 !important;
    padding: 8px 12px !important;
    border-radius: 0 8px 8px 0 !important;
    margin: 8px 0 !important;
}

table {
    display: block !important;
    overflow-x: auto !important;
    border-collapse: collapse !important;
    width: 100% !important;
    border: 1px solid rgba(255, 255, 255, 0.1) !important;
    border-radius: 8px !important;
}
th, td {
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    padding: 7px 10px !important;
    color: #e2e8f0 !important;
    font-size: 12.5px !important;
}

::-webkit-scrollbar {
    width: 0 !important;
    height: 0 !important;
}

[style*="background-color: rgb(255, 255, 255)"],
[style*="background-color: white"],
[style*="background: white"] {
    background-color: transparent !important;
}

#chatContent *, #chatContent *::before, #chatContent *::after {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
}

#chatContent *:not(.loading-spinner), #chatContent *::before, #chatContent *::after {
    transition: none !important;
    animation: none !important;
}`;
            document.head.appendChild(overrideTag);
        }

        if (!forceBottom && userIsScrolling) {
            pendingSnapshotUpdate = true;
            return;
        }

        if (data.htmlHash && data.htmlHash === cachedHtmlHash && chatContent.querySelector('[data-testid="autoscroll-viewport"]')) {
            if (forceBottom) {
                userIsScrolling = false;
                userScrollLockUntil = 0;
                scrollToBottom(false);
            }
            return;
        }

        if (data.html) {
            cachedHtmlHash = data.htmlHash || '';
            patchChatHtml(data.html);
            if (typeof clearOptimisticMessages === 'function') clearOptimisticMessages();
            if (typeof syncOlderHistoryBanner === 'function') syncOlderHistoryBanner();
        }

        const nextScrollHeight = chatContainer.scrollHeight;
        const heightDelta = Math.abs(nextScrollHeight - scrollHeight);

        if (forceBottom || !hasRenderedFirstSnapshot) {
            hasRenderedFirstSnapshot = true;
            userIsScrolling = false;
            userScrollLockUntil = 0;
            scrollToBottom(false);
        } else if (isNearBottom) {
            if (heightDelta > 2 || Math.abs(nextScrollHeight - chatContainer.scrollTop - clientHeight) > 4) {
                scrollToBottom(false);
            }
        } else {
            // User is reading earlier messages (even at scrollTop === 0): never yank them back to bottom!
            const targetTop = (isUserScrollLocked && heightDelta > 2 && scrollHeight > 0)
                ? nextScrollHeight * (scrollPos / scrollHeight)
                : scrollPos;
            if (Math.abs(chatContainer.scrollTop - targetTop) > 2) {
                isProgrammaticScroll = true;
                clearTimeout(programmaticScrollTimer);
                chatContainer.scrollTop = targetTop;
                programmaticScrollTimer = setTimeout(() => { isProgrammaticScroll = false; }, 120);
            }
        }
    } catch (err) {
        console.error(err);
    } finally {
        isLoadingSnapshot = false;
        if (queuedSnapshotReload) {
            queuedSnapshotReload = false;
            const fb = queuedForceBottom;
            queuedForceBottom = false;
            setTimeout(() => scheduleSnapshotLoad(fb), 60);
        }
    }
}

// --- Mobile Code Block Copy & Fullscreen Preview ---
function addMobileCopyButtons(scope = chatContent) {
    if (!scope || !scope.querySelectorAll) return;
    const codeBlocks = scope.querySelectorAll('pre');

    codeBlocks.forEach((pre, index) => {
        if (pre.querySelector('.mobile-code-toolbar')) return;

        const codeElement = pre.querySelector('code') || pre;
        const textToCopy = (codeElement.textContent || codeElement.innerText).trim();
        const hasNewline = /\n/.test(textToCopy);

        if (!hasNewline) {
            pre.classList.remove('has-copy-btn');
            pre.classList.add('single-line-pre');
            return;
        }

        pre.classList.remove('single-line-pre');
        pre.classList.add('has-copy-btn');

        const toolbar = document.createElement('div');
        toolbar.className = 'mobile-code-toolbar';

        const expandBtn = document.createElement('button');
        expandBtn.className = 'mobile-expand-btn';
        expandBtn.setAttribute('aria-label', '全屏查看');
        expandBtn.innerHTML = `
            <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 3 21 3 21 9"></polyline>
                <polyline points="9 21 3 21 3 15"></polyline>
                <line x1="21" y1="3" x2="14" y2="10"></line>
                <line x1="3" y1="21" x2="10" y2="14"></line>
            </svg>
            <span>全屏</span>
        `;
        expandBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openCodeModal(textToCopy);
        });

        const copyBtn = document.createElement('button');
        copyBtn.className = 'mobile-copy-btn';
        copyBtn.setAttribute('data-code-index', index);
        copyBtn.setAttribute('aria-label', '复制代码');
        copyBtn.innerHTML = `
            <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            <span>复制</span>
        `;

        copyBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            const success = await copyToClipboard(textToCopy);
            if (success) {
                haptic(10);
                copyBtn.innerHTML = `<span>已复制 ✓</span>`;
                showToast('代码已复制到剪贴板', 'success', 1600);
                setTimeout(() => {
                    copyBtn.innerHTML = `
                        <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                        <span>复制</span>
                    `;
                }, 1800);
            } else {
                openCodeModal(textToCopy);
                showToast('浏览器限制剪贴板，已打开全屏供手动选择', 'info');
            }
        });

        toolbar.appendChild(expandBtn);
        toolbar.appendChild(copyBtn);
        pre.appendChild(toolbar);
    });

    enhanceChatNodes(scope);
}

const expandedPromptHashes = new Set();

function enhanceChatNodes(scope = chatContent) {
    if (!scope || !scope.querySelectorAll) return;

    // 1) Long user prompt auto-collapse (>5 lines) with preserve-across-patch toggle
    const userContents = scope.querySelectorAll('[data-testid="user-message-content"]');
    userContents.forEach((contentEl) => {
        contentEl.classList.remove('max-h-[9em]');
        const bubble = contentEl.closest('[data-testid="user-message-bubble"]') || contentEl.parentElement;
        if (!bubble) return;

        const rawText = (contentEl.textContent || '').trim();
        const lineCount = rawText.split(/\r?\n/).length;
        const isLong = lineCount > 5 || rawText.length > 180 || contentEl.scrollHeight > 118;
        const existingBtn = bubble.querySelector('.ag-expand-toggle');

        if (!isLong) {
            contentEl.classList.remove('ag-msg-collapsed');
            if (existingBtn) existingBtn.remove();
            return;
        }

        const key = `${rawText.length}:${rawText.slice(0, 48)}`;
        const isExpanded = expandedPromptHashes.has(key);
        contentEl.classList.toggle('ag-msg-collapsed', !isExpanded);

        if (!existingBtn) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ag-expand-toggle';
            btn.textContent = isExpanded ? '收起' : '展开全文';
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (expandedPromptHashes.has(key)) {
                    expandedPromptHashes.delete(key);
                    contentEl.classList.add('ag-msg-collapsed');
                    btn.textContent = '展开全文';
                } else {
                    expandedPromptHashes.add(key);
                    contentEl.classList.remove('ag-msg-collapsed');
                    btn.textContent = '收起';
                }
            });
            bubble.appendChild(btn);
        } else {
            existingBtn.textContent = isExpanded ? '收起' : '展开全文';
        }
    });

    // 2) Thinking / Worked-for capsule live breathing detection
    const thoughtPills = scope.querySelectorAll('[data-testid="worked-for-collapsible"]');
    thoughtPills.forEach((btn) => {
        const txt = (btn.textContent || '').trim();
        const isRunning = /\bThinking\b|\bWorking\b|思考中|处理中/i.test(txt) && !/\bWorked for\b|\bThought for\b|\d+s\b/i.test(txt);
        btn.classList.toggle('ag-thinking-live', isRunning);
    });

    // 3) Step checklist visual differentiation inside turn-cards-container
    const stepRows = scope.querySelectorAll('[data-testid="turn-cards-container"] li, [data-testid="turn-cards-container"] [role="listitem"]');
    stepRows.forEach((row) => {
        row.classList.remove('ag-step-done', 'ag-step-active', 'ag-step-pending');
        const txt = (row.textContent || '').trim();
        const hasCheck = Boolean(row.querySelector('svg[data-icon="check"], .text-emerald-500, .text-green-500')) || /^[✓✔☑]/.test(txt);
        const isCurrent = Boolean(row.querySelector('.animate-spin, .animate-pulse')) || /进行中|running|in progress/i.test(txt);
        if (hasCheck) row.classList.add('ag-step-done');
        else if (isCurrent) row.classList.add('ag-step-active');
        else row.classList.add('ag-step-pending');
    });
}

function openCodeModal(code, title = '代码全屏预览') {
    currentFullscreenCode = code;
    if (codeModalTitle) codeModalTitle.textContent = title;
    if (codeModalContent && codeModalOverlay) {
        codeModalContent.textContent = code;
        codeModalOverlay.classList.add('show');
    }
}

function openDiffModal(filePath, diffText) {
    currentFullscreenCode = diffText;
    if (codeModalTitle) codeModalTitle.textContent = `改动对比 · ${filePath}`;
    if (codeModalContent && codeModalOverlay) {
        codeModalContent.innerHTML = '';
        const frag = document.createDocumentFragment();
        String(diffText || '').split(/\r?\n/).forEach(line => {
            const span = document.createElement('span');
            span.className = 'diff-line';
            if (line.startsWith('+') && !line.startsWith('+++')) span.classList.add('diff-line-add');
            else if (line.startsWith('-') && !line.startsWith('---')) span.classList.add('diff-line-del');
            else if (line.startsWith('@@') || line.startsWith('diff ') || line.startsWith('index ')) span.classList.add('diff-line-hunk');
            span.textContent = line;
            frag.appendChild(span);
        });
        codeModalContent.appendChild(frag);
        codeModalOverlay.classList.add('show');
    }
}

if (codeModalCloseBtn) {
    codeModalCloseBtn.addEventListener('click', () => {
        codeModalOverlay.classList.remove('show');
    });
}

if (codeModalCopyBtn) {
    codeModalCopyBtn.addEventListener('click', async () => {
        const ok = await copyToClipboard(currentFullscreenCode);
        if (ok) showToast('已复制全部代码', 'success');
        else showToast('请长按下方代码手动复制', 'info');
    });
}

// --- Cross-platform Clipboard Copy ---
async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {}
    }

    try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.top = '0';
        textArea.style.left = '0';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        const success = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (success) return true;
    } catch (err) {}
    return false;
}

function scrollToBottom(smooth = true) {
    isProgrammaticScroll = true;
    clearTimeout(programmaticScrollTimer);
    if (smooth) {
        chatContainer.scrollTo({
            top: chatContainer.scrollHeight,
            behavior: 'smooth'
        });
        programmaticScrollTimer = setTimeout(() => {
            chatContainer.scrollTop = chatContainer.scrollHeight;
            isProgrammaticScroll = false;
            scrollToBottomBtn.classList.remove('show');
        }, 550);
    } else {
        chatContainer.scrollTop = chatContainer.scrollHeight;
        requestAnimationFrame(() => {
            chatContainer.scrollTop = chatContainer.scrollHeight;
            scrollToBottomBtn.classList.remove('show');
            programmaticScrollTimer = setTimeout(() => {
                isProgrammaticScroll = false;
            }, 120);
        });
    }
}

// --- Inputs, IME Guard, Draft & Enter-Mode ---
const DRAFT_KEY = 'ag_input_draft';
const ENTER_MODE_KEY = 'ag_enter_to_send';
const enterModeBtn = document.getElementById('enterModeBtn');
const imageModalOverlay = document.getElementById('imageModalOverlay');
const imageModalImg = document.getElementById('imageModalImg');
const imageModalClose = document.getElementById('imageModalClose');

let isComposing = false;
let isSending = false;
let enterToSend = localStorage.getItem(ENTER_MODE_KEY) !== 'false';

function applyEnterModeUI() {
    if (enterModeBtn) {
        enterModeBtn.textContent = enterToSend ? '回车发送' : '回车换行';
        enterModeBtn.classList.toggle('active', !enterToSend);
    }
    messageInput.setAttribute('enterkeyhint', enterToSend ? 'send' : 'enter');
    messageInput.placeholder = enterToSend
        ? '给 Antigravity 发消息...'
        : '输入指令，点右侧发送...';
}

function resizeTextarea() {
    const maxH = document.body.classList.contains('keyboard-open') ? 108 : 150;
    const prevTop = chatContainer.scrollTop;
    messageInput.style.height = '24px';
    const nextH = Math.min(maxH, Math.max(24, messageInput.scrollHeight));
    messageInput.style.height = nextH + 'px';
    messageInput.style.overflowY = messageInput.scrollHeight > maxH ? 'auto' : 'hidden';
    if (clearInputBtn) {
        clearInputBtn.style.display = messageInput.value.length > 0 ? 'flex' : 'none';
    }
    if (typeof updateFabOffset === 'function') updateFabOffset();
    if (chatContainer.scrollTop !== prevTop) chatContainer.scrollTop = prevTop;
}

function saveDraft() {
    try {
        if (messageInput.value) localStorage.setItem(DRAFT_KEY, messageInput.value);
        else localStorage.removeItem(DRAFT_KEY);
    } catch (e) {}
}

function insertTextAtCursor(snippet) {
    haptic(8);
    const start = messageInput.selectionStart ?? messageInput.value.length;
    const end = messageInput.selectionEnd ?? messageInput.value.length;
    const before = messageInput.value.slice(0, start);
    const after = messageInput.value.slice(end);
    messageInput.value = before + snippet + after;
    const nextPos = start + snippet.length;
    messageInput.focus();
    try { messageInput.setSelectionRange(nextPos, nextPos); } catch (e) {}
    resizeTextarea();
    saveDraft();
}

// Restore saved draft & enter preference on startup
(function restoreInputPrefs() {
    applyEnterModeUI();
    try {
        const draft = localStorage.getItem(DRAFT_KEY);
        if (draft) {
            messageInput.value = draft;
            resizeTextarea();
        }
    } catch (e) {}
})();

if (enterModeBtn) {
    enterModeBtn.addEventListener('click', () => {
        haptic(10);
        enterToSend = !enterToSend;
        try { localStorage.setItem(ENTER_MODE_KEY, String(enterToSend)); } catch (e) {}
        applyEnterModeUI();
        showToast(enterToSend ? '已切换：键盘回车直接发送' : '已切换：键盘回车换行，点右侧按钮发送', 'info', 2000);
    });
}

function clearAttachment() {
    pendingAttachment = null;
    if (imageFileInput) imageFileInput.value = '';
    if (attachmentPreview) attachmentPreview.style.display = 'none';
    if (attachmentThumb) attachmentThumb.removeAttribute('src');
    if (typeof updateFabOffset === 'function') updateFabOffset();
}

function compressImageFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('读取图片失败'));
        reader.onload = () => {
            const rawDataUrl = reader.result;
            // Small GIF/PNG/WebP (< 600KB) sent directly without re-encoding
            if (file.size < 600 * 1024 && file.type !== 'image/heic') {
                resolve({ dataUrl: rawDataUrl, mimeType: file.type || 'image/png', sizeBytes: file.size });
                return;
            }
            const img = new Image();
            img.onerror = () => resolve({ dataUrl: rawDataUrl, mimeType: file.type || 'image/jpeg', sizeBytes: file.size });
            img.onload = () => {
                const maxSide = 1440;
                let { width, height } = img;
                if (width > maxSide || height > maxSide) {
                    const ratio = Math.min(maxSide / width, maxSide / height);
                    width = Math.round(width * ratio);
                    height = Math.round(height * ratio);
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                const outUrl = canvas.toDataURL('image/jpeg', 0.85);
                const approxBytes = Math.round((outUrl.length * 3) / 4);
                resolve({ dataUrl: outUrl, mimeType: 'image/jpeg', sizeBytes: approxBytes });
            };
            img.src = rawDataUrl;
        };
        reader.readAsDataURL(file);
    });
}

if (attachImgBtn && imageFileInput) {
    attachImgBtn.addEventListener('click', () => {
        haptic(8);
        try {
            imageFileInput.value = '';
            imageFileInput.click();
        } catch (err) {
            showToast('无法调起手机相册，请在浏览器或系统设置中允许文件/照片访问权限', 'error', 2800);
        }
    });
    imageFileInput.addEventListener('change', async () => {
        const file = imageFileInput.files?.[0];
        if (!file) return;
        try {
            showToast('正在压缩准备图片...', 'info', 1200);
            const compressed = await compressImageFile(file);
            pendingAttachment = {
                fileName: file.name || 'mobile_photo.jpg',
                mimeType: compressed.mimeType,
                dataBase64: compressed.dataUrl,
                sizeBytes: compressed.sizeBytes
            };
            if (attachmentThumb) attachmentThumb.src = compressed.dataUrl;
            if (attachmentName) attachmentName.textContent = pendingAttachment.fileName;
            if (attachmentSize) attachmentSize.textContent = `${Math.max(1, Math.round(compressed.sizeBytes / 1024))} KB`;
            if (attachmentPreview) attachmentPreview.style.display = 'flex';
            if (typeof updateFabOffset === 'function') updateFabOffset();
        } catch (err) {
            const msg = /permission|notallowed|notreadable|denied/i.test(String(err?.message || err))
                ? '缺少手机相册/文件读取权限，请在系统设置开启后重试'
                : '图片读取失败，请重新选择或检查相册权限';
            showToast(msg, 'error', 2600);
        }
    });
}

if (removeAttachmentBtn) {
    removeAttachmentBtn.addEventListener('click', () => {
        haptic(6);
        clearAttachment();
    });
}

// --- Optimistic User Message Bubble (zero-wait send feedback) ---
function appendOptimisticMessage(text) {
    if (!chatContent || !text) return null;
    clearOptimisticMessages();
    const row = document.createElement('div');
    row.className = 'optimistic-msg-row';
    const safeHtml = escapeHtml(text).replace(/\n/g, '<br>');
    row.innerHTML = `
        <div class="optimistic-msg-bubble">
            <div class="optimistic-msg-text">${safeHtml}</div>
            <div class="optimistic-msg-status"><span class="optimistic-dot"></span><span class="optimistic-label">发送中…</span></div>
        </div>
    `;
    chatContent.appendChild(row);
    userIsScrolling = false;
    userScrollLockUntil = 0;
    scrollToBottomBtn.classList.remove('show');
    scrollToBottom(false);
    return row;
}

function updateOptimisticMessageStatus(row, label, isDone) {
    if (!row || !row.isConnected) return;
    const lbl = row.querySelector('.optimistic-label');
    if (lbl) lbl.textContent = label;
    if (isDone) row.classList.add('sent');
}

function clearOptimisticMessages() {
    if (!chatContent) return;
    chatContent.querySelectorAll('.optimistic-msg-row').forEach(el => el.remove());
}

async function sendMessage() {
    if (isSending) return;
    const message = messageInput.value.trim();
    const attachment = pendingAttachment;
    if (!message && !attachment) return;

    haptic(15);

    // P1-2: When desktop agent is busy and sending text-only prompt, enqueue automatically
    if (isAgentBusy && !attachment && message) {
        isSending = true;
        const prevDraft = messageInput.value;
        messageInput.value = '';
        resizeTextarea();
        saveDraft();
        sendBtn.disabled = true;
        try {
            const qRes = await fetchWithAuth('/queue', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });
            const qData = await qRes.json().catch(() => ({}));
            if (qRes.ok && qData.success) {
                renderQueueBar(qData.queue || []);
                showToast(`智能体执行中，已加入待发队列 (${(qData.queue || []).length})`, 'info', 2200);
                messageInput.blur();
            } else {
                messageInput.value = prevDraft;
                resizeTextarea();
                saveDraft();
                showToast(qData.error || '加入队列失败', 'error', 2400);
            }
        } catch {
            messageInput.value = prevDraft;
            resizeTextarea();
            saveDraft();
            showToast('加入队列失败，请检查网络', 'error');
        } finally {
            isSending = false;
            sendBtn.disabled = false;
        }
        return;
    }

    isSending = true;
    const prevDraft = messageInput.value;
    messageInput.value = '';
    resizeTextarea();
    saveDraft();

    // Zero-wait optimistic bubble rendered immediately before network round-trip
    const optimisticPreview = attachment
        ? (message ? `[图片: ${attachment.fileName || 'image'}]\n${message}` : `[图片: ${attachment.fileName || 'image'}]`)
        : message;
    const optimisticRow = optimisticPreview ? appendOptimisticMessage(optimisticPreview) : null;

    sendBtn.disabled = true;
    sendBtn.classList.add('sending');

    try {
        if (!chatIsOpen) {
            const newChatRes = await fetchWithAuth('/new-chat', { method: 'POST' });
            const newChatData = await newChatRes.json();
            if (newChatData.success) {
                await new Promise(r => setTimeout(r, 800));
                chatIsOpen = true;
            }
        }

        let res;
        if (attachment) {
            res = await fetchWithAuth('/upload-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fileName: attachment.fileName,
                    mimeType: attachment.mimeType,
                    dataBase64: attachment.dataBase64,
                    caption: message
                })
            });
        } else {
            res = await fetchWithAuth('/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });
        }
        const data = await res.json().catch(() => ({}));

        if (res.ok && data.success !== false) {
            if (attachment) clearAttachment();
            if (optimisticRow) updateOptimisticMessageStatus(optimisticRow, '已送达，等待回复…', false);
            const sentMsg = attachment
                ? (data.autoSent === false ? '图片已附加到桌面输入框，请输入文字后发送' : '图片已发送至桌面端')
                : '已发送';
            showToast(sentMsg, 'success', attachment && data.autoSent === false ? 2400 : 1200);
            userIsScrolling = false;
            userScrollLockUntil = 0;
            scrollToBottomBtn.classList.remove('show');
            messageInput.blur();
            setTimeout(() => loadSnapshot(true), 220);
            setTimeout(() => loadSnapshot(true), 700);
            setTimeout(() => loadSnapshot(true), 1500);
            setTimeout(fetchAppState, 900);
            return;
        } else if (data.details?.reason === 'busy') {
            clearOptimisticMessages();
            messageInput.value = prevDraft;
            resizeTextarea();
            saveDraft();
            showToast('智能体正在生成回复中，请稍候或先点“停止”', 'info', 2600);
        } else {
            clearOptimisticMessages();
            messageInput.value = prevDraft;
            resizeTextarea();
            saveDraft();
            showToast(`发送未成功：${data.details?.error || data.details?.reason || data.error || '请稍后重试'}`, 'error', 2600);
        }

        setTimeout(loadSnapshot, 300);
        setTimeout(loadSnapshot, 900);
        setTimeout(fetchAppState, 1100);
    } catch (e) {
        console.error('Send error:', e);
        clearOptimisticMessages();
        messageInput.value = prevDraft;
        resizeTextarea();
        saveDraft();
        showToast('网络发送异常，已保留输入内容', 'error');
        setTimeout(loadSnapshot, 600);
    } finally {
        isSending = false;
        sendBtn.disabled = false;
        sendBtn.classList.remove('sending');
    }
}

// Keep soft keyboard steady (prevent blur/re-open flash) when tapping input toolbar buttons
[sendBtn, clearInputBtn, enterModeBtn, removeAttachmentBtn, ...document.querySelectorAll('.insert-chip')].forEach(el => {
    if (el) el.addEventListener('mousedown', (e) => e.preventDefault());
});

sendBtn.addEventListener('click', sendMessage);

if (clearInputBtn) {
    clearInputBtn.addEventListener('click', () => {
        messageInput.value = '';
        resizeTextarea();
        saveDraft();
        messageInput.focus();
    });
}

refreshBtn.addEventListener('click', () => {
    haptic(10);
    const icon = refreshBtn.querySelector('svg');
    if (icon) {
        icon.classList.remove('spin-anim');
        void icon.offsetWidth;
        icon.classList.add('spin-anim');
    }
    cachedCssHash = '';
    cachedHtmlHash = '';
    loadSnapshot(true);
    fetchAppState();
    showToast('已强制刷新桌面快照', 'info', 1400);
});

messageInput.addEventListener('compositionstart', () => {
    isComposing = true;
});

messageInput.addEventListener('compositionend', () => {
    isComposing = false;
});

let lastEnterSendAt = 0;

messageInput.addEventListener('keydown', (e) => {
    // Guard against IME Chinese/CJK composition confirm Enter
    if (isComposing || e.isComposing || e.keyCode === 229) return;
    if ((e.key === 'Enter' || e.keyCode === 13) && enterToSend && !e.shiftKey) {
        e.preventDefault();
        lastEnterSendAt = Date.now();
        sendMessage();
    }
});

messageInput.addEventListener('beforeinput', (e) => {
    // Some Android IMEs bypass keydown Enter and emit insertLineBreak directly
    if (e.inputType === 'insertLineBreak' && enterToSend && !isComposing) {
        e.preventDefault();
        if (Date.now() - lastEnterSendAt > 120) {
            lastEnterSendAt = Date.now();
            sendMessage();
        }
    }
});

messageInput.addEventListener('input', () => {
    resizeTextarea();
    saveDraft();
});

// --- Scroll Handling (Zero-Flicker Native Mobile Momentum) ---
chatContainer.addEventListener('scroll', () => {
    const isNearBottom = chatContainer.scrollHeight - chatContainer.scrollTop - chatContainer.clientHeight < 120;
    if (isNearBottom) {
        if (scrollToBottomBtn.classList.contains('show')) scrollToBottomBtn.classList.remove('show');
        userScrollLockUntil = 0;
    } else if (!scrollToBottomBtn.classList.contains('show')) {
        scrollToBottomBtn.classList.add('show');
    }

    // Ignore programmatic scrolls and keyboard-animation viewport resizes
    if (isProgrammaticScroll || Date.now() - lastViewportChangeAt < 350) {
        return;
    }

    userIsScrolling = true;
    userScrollLockUntil = Date.now() + 5000;
    clearTimeout(idleTimer);

    idleTimer = setTimeout(() => {
        userIsScrolling = false;
        autoRefreshEnabled = true;
        if (pendingSnapshotUpdate) {
            pendingSnapshotUpdate = false;
            loadSnapshot();
        }
    }, 1100);
}, { passive: true });

scrollToBottomBtn.addEventListener('click', () => {
    haptic(10);
    userIsScrolling = false;
    userScrollLockUntil = 0;
    scrollToBottom(true);
    if (pendingSnapshotUpdate) {
        pendingSnapshotUpdate = false;
        setTimeout(() => loadSnapshot(true), 250);
    }
});

// --- Quick Actions ---
function quickAction(text) {
    haptic(10);
    const existing = (messageInput.value || '').trim();
    if (existing && existing !== text) {
        messageInput.value = `${existing} ${text}`;
        showToast('已追加快捷指令到当前草稿', 'info', 1500);
    } else {
        messageInput.value = text;
    }
    resizeTextarea();
    saveDraft();
    messageInput.focus();
}

// --- Stop Logic ---
// --- Stop Logic (Header + Bottom Dock) ---
async function handleStopAction() {
    haptic(20);
    if (stopBtn) stopBtn.style.opacity = '0.5';
    const dockStop = document.getElementById('dockStopBtn');
    if (dockStop) dockStop.style.opacity = '0.5';
    try {
        const res = await fetchWithAuth('/stop', { method: 'POST' });
        const data = await res.json();
        if (data.success) {
            showToast('已终止智能体当前生成', 'info');
            setTimeout(fetchAppState, 400);
        } else {
            showToast('当前没有正在运行中的任务', 'info');
        }
    } catch (e) {
        showToast('停止指令发送失败', 'error');
    }
    setTimeout(() => {
        if (stopBtn) stopBtn.style.opacity = '1';
        if (dockStop) dockStop.style.opacity = '1';
    }, 400);
}

stopBtn.addEventListener('click', handleStopAction);
const dockStopBtn = document.getElementById('dockStopBtn');
if (dockStopBtn) {
    dockStopBtn.addEventListener('click', handleStopAction);
}

// --- New Chat Logic with 2-tap Armed Confirmation ---
let newChatArmedTimer = null;
let isNewChatArmed = false;

async function executeNewChat() {
    haptic(15);
    newChatBtn.style.opacity = '0.5';
    newChatBtn.style.pointerEvents = 'none';

    try {
        const res = await fetchWithAuth('/new-chat', { method: 'POST' });
        const data = await res.json();

        if (data.success) {
            cachedHtmlHash = '';
            hasRenderedFirstSnapshot = false;
            chatContent.innerHTML = '<div class="loading-state"><div class="loading-spinner"></div><p>正在开启全新对话...</p></div>';
            showToast('已为您开启全新对话', 'success');
            setTimeout(() => loadSnapshot(true), 450);
            setTimeout(() => loadSnapshot(true), 1000);
            setTimeout(fetchAppState, 1200);
        } else {
            showToast(data.error || '新建对话失败', 'error');
        }
    } catch (e) {
        showToast('新建对话异常', 'error');
    }

    setTimeout(() => {
        newChatBtn.style.opacity = '1';
        newChatBtn.style.pointerEvents = 'auto';
        resetNewChatButton();
    }, 500);
}

function resetNewChatButton() {
    isNewChatArmed = false;
    clearTimeout(newChatArmedTimer);
    newChatBtn.classList.remove('armed');
    const span = newChatBtn.querySelector('span');
    if (span) span.textContent = '新对话';
}

function handleNewChatClick() {
    // If not chatting yet, open directly without confirmation
    if (!chatIsOpen) {
        executeNewChat();
        return;
    }

    if (!isNewChatArmed) {
        isNewChatArmed = true;
        haptic(10);
        newChatBtn.classList.add('armed');
        const span = newChatBtn.querySelector('span');
        if (span) span.textContent = '确认新建?';
        showToast('再按一次确认开启新对话', 'info', 2200);
        newChatArmedTimer = setTimeout(resetNewChatButton, 3000);
    } else {
        resetNewChatButton();
        executeNewChat();
    }
}

newChatBtn.addEventListener('click', handleNewChatClick);

// --- Chat History Logic ---
function renderHistoryCards(chats) {
    if (!historyList) return;
    if (historyCountBadge) {
        historyCountBadge.textContent = `${chats.length}`;
    }

    if (chats.length === 0) {
        historyList.innerHTML = `
            <div class="history-state-container">
                <div class="history-state-icon">${UI_ICONS.search}</div>
                <div class="history-state-title">未找到匹配的会话</div>
                <div class="history-state-desc">尝试换个关键词搜索，或点击下方开启新对话</div>
                <button class="history-new-btn mt-4">
                    <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    新建对话
                </button>
            </div>
        `;
        return;
    }

    let html = `
        <div class="history-action-container">
            <button class="history-new-btn">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                开启全新对话
            </button>
        </div>
        <div class="history-list-group">
    `;

    chats.forEach(chat => {
        const safeTitle = chat.title.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        const activeClass = chat.active ? ' active' : '';
        const activeBadge = chat.active ? '<span class="history-card-badge">当前</span>' : '';
        html += `
            <div class="history-card${activeClass}" data-id="${chat.id}" data-title="${safeTitle}">
                <div class="history-card-icon">
                    <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                </div>
                <div class="history-card-content">
                    <div class="history-card-title-row">
                        <span class="history-card-title">${escapeHtml(chat.title)}</span>
                        ${activeBadge}
                    </div>
                    <div class="history-card-meta">
                        ${chat.timeAgo ? `<span class="history-card-ago">${escapeHtml(chat.timeAgo)}</span>` : ''}
                        ${chat.timeStr ? `<span>${escapeHtml(chat.timeStr)}</span>` : ''}
                    </div>
                </div>
                <div class="history-card-arrow">
                    <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                </div>
            </div>
        `;
    });

    html += `</div>`;
    historyList.innerHTML = html;
}

async function showChatHistory() {
    haptic(10);
    if (historySearchInput) historySearchInput.value = '';
    historyList.innerHTML = `
        <div class="history-state-container">
            <div class="history-spinner"></div>
            <div class="history-state-text">正在读取历史会话...</div>
        </div>
    `;
    historyLayer.classList.add('show');

    try {
        const res = await fetchWithAuth('/chat-history');
        const data = await res.json();

        if (data.error) {
            historyList.innerHTML = `
                <div class="history-state-container">
                    <div class="history-state-icon">${UI_ICONS.warn}</div>
                    <div class="history-state-title">获取历史会话失败</div>
                    <div class="history-state-desc">${escapeHtml(data.error)}</div>
                    <button type="button" class="history-new-btn mt-4" id="retryHistoryBtn">重试读取</button>
                </div>
            `;
            document.getElementById('retryHistoryBtn')?.addEventListener('click', showChatHistory);
            return;
        }

        cachedHistoryChats = data.chats || [];
        renderHistoryCards(cachedHistoryChats);
    } catch (e) {
        historyList.innerHTML = `
            <div class="history-state-container">
                <div class="history-state-icon">${UI_ICONS.offline}</div>
                <div class="history-state-title">网络连接异常</div>
                <div class="history-state-desc">无法连接至电脑端服务，请稍后重试。</div>
                <button type="button" class="history-new-btn mt-4" id="retryHistoryBtn2">重新连接</button>
            </div>
        `;
        document.getElementById('retryHistoryBtn2')?.addEventListener('click', showChatHistory);
    }
}

if (historySearchInput) {
    historySearchInput.addEventListener('input', () => {
        const q = historySearchInput.value.trim().toLowerCase();
        if (!q) {
            renderHistoryCards(cachedHistoryChats);
        } else {
            const filtered = cachedHistoryChats.filter(c => c.title.toLowerCase().includes(q));
            renderHistoryCards(filtered);
        }
    });
}

function hideChatHistory() {
    historyLayer.classList.remove('show');
    try {
        fetchWithAuth('/close-history', { method: 'POST' });
    } catch (e) {}
}

historyBtn.addEventListener('click', showChatHistory);

// --- Select Chat from History ---
async function selectChat(idOrTitle) {
    haptic(12);
    const prevHtml = chatContent.innerHTML;
    chatContent.innerHTML = '<div class="loading-state"><div class="loading-spinner"></div><p>正在切换桌面端对话...</p></div>';

    try {
        const res = await fetchWithAuth('/select-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: idOrTitle, title: idOrTitle })
        });
        const data = await res.json();

        if (data.success) {
            if (data.method === 'already_active') {
                chatContent.innerHTML = prevHtml;
                showToast('当前已在该会话', 'info', 1200);
                loadSnapshot();
                return;
            }
            cachedHtmlHash = '';
            hasRenderedFirstSnapshot = false;
            const isFastSpa = data.method === 'sidebar_spa_click';
            showToast(isFastSpa ? '已秒切会话' : '已切换会话，正在同步内容', 'info', 1400);
            if (isFastSpa) {
                setTimeout(() => { loadSnapshot(); fetchAppState(); }, 180);
                setTimeout(() => { loadSnapshot(); }, 500);
                setTimeout(() => { loadSnapshot(); fetchAppState(); }, 1000);
            } else {
                let attempts = 0;
                const poll = setInterval(async () => {
                    await loadSnapshot();
                    if (attempts === 1 || attempts === 3) fetchAppState();
                    attempts++;
                    if (attempts > 8) clearInterval(poll);
                }, 500);
            }
        } else {
            chatContent.innerHTML = prevHtml;
            showToast('切换会话失败', 'error');
            setTimeout(loadSnapshot, 500);
        }
    } catch (e) {
        chatContent.innerHTML = prevHtml;
        setTimeout(loadSnapshot, 500);
    }
}

// --- Check Chat Status ---
async function checkChatStatus() {
    try {
        const res = await fetchWithAuth('/chat-status');
        const data = await res.json();
        chatIsOpen = data.hasChat || data.editorFound;
        if (!chatIsOpen) {
            showEmptyState();
        }
    } catch (e) {}
}

// --- Empty State (No Chat Open) ---
function showEmptyState() {
    chatContent.innerHTML = `
        <div class="empty-state">
            <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                <line x1="9" y1="10" x2="15" y2="10"></line>
            </svg>
            <h2>当前尚未打开对话</h2>
            <p>你可以立即发起新对话，或从控制面板中的历史会话恢复任务。</p>
            <div class="empty-state-actions">
                <button class="empty-state-btn" id="newChatFromEmptyBtn">开启新对话</button>
                <button class="empty-state-btn secondary" id="historyFromEmptyBtn">历史会话</button>
            </div>
        </div>
    `;
    const histBtn = document.getElementById('historyFromEmptyBtn');
    if (histBtn) histBtn.addEventListener('click', showChatHistory);
}

// --- Utility: Escape HTML ---
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// --- Settings Logic (Rich Bottom Sheet) ---
function openModal(title, items, onSelect) {
    modalTitle.textContent = title;
    modalList.innerHTML = '';
    items.forEach(item => {
        const opt = typeof item === 'string' ? { name: item, badge: '', disabled: false, active: false } : item;
        const div = document.createElement('div');
        div.className = `modal-option${opt.active ? ' active' : ''}${opt.disabled ? ' disabled' : ''}`;
        div.innerHTML = `
            <div class="modal-option-main">
                <span class="modal-option-name">${escapeHtml(opt.name)}</span>
                ${opt.badge ? `<span class="modal-option-badge">${escapeHtml(opt.badge)}</span>` : ''}
            </div>
            ${opt.active ? '<span class="modal-option-check">✓</span>' : ''}
        `;
        if (!opt.disabled) {
            div.addEventListener('click', () => {
                haptic(12);
                onSelect(opt.name);
                closeModal();
            });
        }
        modalList.appendChild(div);
    });
    modalOverlay.classList.add('show');
}

function closeModal() {
    modalOverlay.classList.remove('show');
}

modalOverlay.onclick = (e) => {
    if (e.target === modalOverlay) closeModal();
};

modeBtn.addEventListener('click', () => {
    haptic(10);
    const isReview = /审查|review|plan/i.test(currentMode);
    const modeItems = [
        { name: '极速 (Turbo)', badge: '默认自动运行命令，高效流畅', active: !isReview, disabled: false },
        { name: '请求审查 (Review)', badge: '每条关键命令前均请求人工审批', active: isReview, disabled: false }
    ];
    openModal('切换执行权限模式', modeItems, async (mode) => {
        modeText.textContent = '切换中...';
        try {
            const res = await fetchWithAuth('/set-mode', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode })
            });
            const data = await res.json();
            if (data.success) {
                currentMode = mode;
                const nextReview = mode.includes('审查');
                modeText.textContent = nextReview ? '审查' : '极速';
                modeBtn.classList.toggle('active', nextReview);
                showToast(`已切换至 ${nextReview ? '审查模式' : '极速 (Turbo)'}`, 'success');
            } else {
                showToast('切换失败: ' + (data.error || '未知错误'), 'error');
                modeText.textContent = isReview ? '审查' : '极速';
            }
        } catch (e) {
            modeText.textContent = isReview ? '审查' : '极速';
            showToast('模式切换请求失败', 'error');
        }
    });
});

modelBtn.addEventListener('click', async () => {
    haptic(10);
    let modelsToDisplay = FALLBACK_MODELS.map(m => ({
        ...m,
        active: currentModel.toLowerCase().includes(m.name.toLowerCase())
    }));

    try {
        const res = await fetchWithAuth('/models');
        const data = await res.json();
        if (data.success && Array.isArray(data.models) && data.models.length > 0) {
            modelsToDisplay = data.models;
        }
    } catch (e) {}

    openModal('切换 AI 模型引擎', modelsToDisplay, async (model) => {
        const prev = modelText.textContent;
        modelText.textContent = '切换中...';
        try {
            const res = await fetchWithAuth('/set-model', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ model })
            });
            const data = await res.json();
            if (data.success) {
                currentModel = model;
                modelText.textContent = model;
                showToast(`已切换模型：${model}`, 'success');
                setTimeout(fetchAppState, 500);
            } else {
                showToast('切换失败: ' + (data.error || '未知错误'), 'error');
                modelText.textContent = prev;
            }
        } catch (e) {
            modelText.textContent = prev;
            showToast('模型切换请求失败', 'error');
        }
    });
});

if (thinkingBtn) {
    thinkingBtn.addEventListener('click', async () => {
        haptic(10);
        const prevText = thinkingText ? thinkingText.textContent : '思考';
        if (thinkingText) thinkingText.textContent = '读取中...';
        let levelsToDisplay = [
            { name: 'Low', badge: '', disabled: false, active: false },
            { name: 'Medium', badge: '', disabled: false, active: false },
            { name: 'High', badge: '', disabled: false, active: false },
            { name: 'Extra High', badge: '', disabled: false, active: false }
        ];
        try {
            const res = await fetchWithAuth('/thinking-levels');
            const data = await res.json();
            if (data.success && Array.isArray(data.levels) && data.levels.length > 0) {
                levelsToDisplay = data.levels;
            } else if (data.error) {
                showToast(data.error, 'info', 2200);
                if (thinkingText) thinkingText.textContent = prevText;
                return;
            }
        } catch (e) {}
        if (thinkingText) thinkingText.textContent = prevText;

        openModal('切换模型思考等级', levelsToDisplay, async (level) => {
            if (thinkingText) thinkingText.textContent = '切换中...';
            try {
                const res = await fetchWithAuth('/set-thinking', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ level })
                });
                const data = await res.json();
                if (data.success) {
                    const shortMap = { 'extra high': 'XHigh', 'medium': 'Med', 'minimal': 'Min', 'low': 'Low', 'high': 'High', 'max': 'Max', 'off': 'Off' };
                    if (thinkingText) thinkingText.textContent = shortMap[level.toLowerCase()] || level;
                    showToast(`思考等级已切换为：${level}`, 'success');
                    setTimeout(fetchAppState, 400);
                } else {
                    showToast('切换失败: ' + (data.error || '未知错误'), 'error');
                    if (thinkingText) thinkingText.textContent = prevText;
                }
            } catch (e) {
                showToast('网络请求失败', 'error');
                if (thinkingText) thinkingText.textContent = prevText;
            }
        });
    });
}

// --- Viewport / Keyboard Handling (Android + iOS Rock-Solid Pinning) ---
let baseViewportHeight = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0, 600);
let wasKeyboardOpen = false;
let keyboardSyncTimers = [];

function updateFabOffset() {
    const bottomPanel = document.getElementById('bottomPanel');
    if (bottomPanel) {
        const h = bottomPanel.offsetHeight || 110;
        document.documentElement.style.setProperty('--fab-bottom', (h + 14) + 'px');
    }
}

let lastAppliedVh = -1;
let lastAppliedVTop = -1;
let lastAppliedKbOpen = null;
let viewportSyncRaf = 0;

function syncVisualViewport() {
    const vv = window.visualViewport;
    const rawH = vv ? vv.height : window.innerHeight;
    const rawTop = vv ? vv.offsetTop : 0;
    const vh = Math.max(220, Math.round(rawH));
    const vTop = Math.max(0, Math.round(rawTop));

    if (!vv || (vv.scale <= 1.02 && vh > baseViewportHeight)) {
        baseViewportHeight = vh;
    }

    const activeEl = document.activeElement;
    const isTextFocused = !!(activeEl && (
        activeEl.tagName === 'TEXTAREA' ||
        (activeEl.tagName === 'INPUT' && !['button', 'submit', 'checkbox', 'radio'].includes(activeEl.type))
    ));
    const heightDrop = baseViewportHeight - vh;
    const isKbOpen = isTextFocused && heightDrop > 110;

    // Skip expensive :root style writes and layout recalculations if viewport metrics didn't actually change
    if (vh === lastAppliedVh && vTop === lastAppliedVTop && isKbOpen === lastAppliedKbOpen) {
        return;
    }

    if (vh !== lastAppliedVh) {
        lastAppliedVh = vh;
        document.documentElement.style.setProperty('--app-height', vh + 'px');
    }
    if (vTop !== lastAppliedVTop) {
        lastAppliedVTop = vTop;
        document.documentElement.style.setProperty('--vv-top', vTop + 'px');
    }
    if (isKbOpen !== lastAppliedKbOpen) {
        lastAppliedKbOpen = isKbOpen;
        document.body.classList.toggle('keyboard-open', isKbOpen);
    }
    lastViewportChangeAt = Date.now();

    // Only reset window layout scroll when keyboard is closed and visualViewport is at top
    if (!isKbOpen && vTop === 0 && (window.scrollY !== 0 || window.scrollX !== 0)) {
        window.scrollTo(0, 0);
    }

    // Only keep chat at bottom when keyboard first opens AND user was already near bottom before shrink
    if (isKbOpen && !wasKeyboardOpen && activeEl === messageInput) {
        const effectiveGap = chatContainer.scrollHeight - chatContainer.scrollTop - chatContainer.clientHeight - Math.max(0, heightDrop);
        if (!scrollToBottomBtn.classList.contains('show') || effectiveGap < 160) {
            scrollToBottom(false);
        }
    }

    if (isKbOpen !== wasKeyboardOpen) {
        wasKeyboardOpen = isKbOpen;
        resizeTextarea();
    } else {
        wasKeyboardOpen = isKbOpen;
        updateFabOffset();
    }
}

function scheduleViewportSyncRaf() {
    if (viewportSyncRaf) return;
    viewportSyncRaf = requestAnimationFrame(() => {
        viewportSyncRaf = 0;
        syncVisualViewport();
    });
}

function scheduleKeyboardSyncs() {
    keyboardSyncTimers.forEach(clearTimeout);
    keyboardSyncTimers = [
        setTimeout(syncVisualViewport, 60),
        setTimeout(syncVisualViewport, 220),
        setTimeout(syncVisualViewport, 420)
    ];
}

if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleViewportSyncRaf);
    window.visualViewport.addEventListener('scroll', scheduleViewportSyncRaf);
}
window.addEventListener('resize', scheduleViewportSyncRaf);

messageInput.addEventListener('focus', scheduleKeyboardSyncs);
messageInput.addEventListener('blur', () => {
    setTimeout(syncVisualViewport, 80);
});
if (historySearchInput) {
    historySearchInput.addEventListener('focus', scheduleKeyboardSyncs);
    historySearchInput.addEventListener('blur', () => setTimeout(syncVisualViewport, 80));
}

syncVisualViewport();

if (imageModalClose && imageModalOverlay) {
    const closeImgModal = () => {
        imageModalOverlay.classList.remove('show');
        if (imageModalImg) imageModalImg.removeAttribute('src');
    };
    imageModalClose.addEventListener('click', closeImgModal);
    imageModalOverlay.addEventListener('click', (e) => {
        if (e.target === imageModalOverlay) closeImgModal();
    });
}

// --- Remote Click Logic (Thinking/Thought + Chinese Step Toggles + Approvals + Image Zoom) ---
chatContainer.addEventListener('click', async (e) => {
    const clickedImg = e.target.closest('img');
    if (clickedImg && clickedImg.src && imageModalOverlay && imageModalImg && clickedImg.naturalWidth > 48) {
        e.preventDefault();
        imageModalImg.src = clickedImg.src;
        imageModalOverlay.classList.add('show');
        return;
    }

    const link = e.target.closest('a');
    if (link) {
        e.preventDefault();
        const href = link.getAttribute('href') || '';
        if (href.startsWith('/c/') || href.includes('conversationId')) {
            const convId = href.split('/c/')[1]?.split('?')[0];
            if (convId) {
                link.style.opacity = '0.5';
                setTimeout(() => link.style.opacity = '1', 300);
                fetchWithAuth(`/c/${convId}`).then(() => {
                    showToast('正在同步目标会话...', 'info', 1400);
                    setTimeout(loadSnapshot, 600);
                    setTimeout(loadSnapshot, 1500);
                    setTimeout(fetchAppState, 1600);
                }).catch(console.error);
            }
        }
        return;
    }

    const target = e.target.closest('div, span, p, summary, button, details');
    if (!target) return;

    const text = target.innerText || '';
    const isUiToggle = /Thought|Thinking|Worked for|Edited|\d+\s+file|已工作|思考|评审|已修改|加载更早的消息/i.test(text) && text.length < 500;

    if (isUiToggle) {
        haptic(8);
        target.style.opacity = '0.5';
        setTimeout(() => target.style.opacity = '1', 300);

        const firstLine = text.split('\n')[0].trim();
        const allElements = chatContainer.querySelectorAll(target.tagName.toLowerCase());
        let tapIndex = 0;
        for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i];
            const elText = el.innerText || '';
            const elFirstLine = elText.split('\n')[0].trim();
            if (/Thought|Thinking|Worked for|Edited|\d+\s+file|已工作|思考|评审|已修改|加载更早的消息/i.test(elText) && elText.length < 500 && elFirstLine === firstLine) {
                if (el === target || el.contains(target)) break;
                tapIndex++;
            }
        }

        try {
            await fetchWithAuth('/remote-click', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    selector: target.tagName.toLowerCase(),
                    index: tapIndex,
                    textContent: firstLine
                })
            });
            setTimeout(loadSnapshot, 400);
            setTimeout(loadSnapshot, 900);
        } catch (err) {}
        return;
    }

    const btn = e.target.closest('button, [role="button"]');
    if (btn) {
        const btnText = (btn.innerText || '').trim();
        const actionKeywords = [
            'Allow this conversation', 'Always allow', 'Allow once',
            'Review changes', 'Review',
            'Confirm', 'Accept', 'Reject', 'Discard',
            'Allow', 'Deny', 'Apply', 'Save', 'Run',
            'Yes', 'No',
            '允许', '拒绝', '确认', '应用', '保存', '运行', '查看修改', '总是允许', '仅允许一次', '评审', '接受', '丢弃', '是', '否'
        ];

        const btnTextLower = btnText.toLowerCase();
        const matchedKeyword = actionKeywords.find(kw => btnTextLower.includes(kw.toLowerCase()));
        if (matchedKeyword) {
            haptic(15);
            btn.style.opacity = '0.5';
            setTimeout(() => btn.style.opacity = '1', 300);

            const allButtons = Array.from(chatContainer.querySelectorAll('button, [role="button"]'));
            const matchingButtons = allButtons.filter(b =>
                (b.innerText || '').toLowerCase().includes(matchedKeyword.toLowerCase())
            );
            const btnIndex = matchingButtons.indexOf(btn);

            try {
                const rcRes = await fetchWithAuth('/remote-click', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        selector: 'button, [role="button"]',
                        index: btnIndex >= 0 ? btnIndex : 0,
                        textContent: matchedKeyword,
                        scope: 'auto'
                    })
                });
                const rcData = await rcRes.json().catch(() => ({}));
                if (rcData.success) {
                    showToast(`已触发：${btnText.substring(0, 14)}`, 'success', 1400);
                } else {
                    showToast(rcData.error || '远程操作失败，请刷新确认', 'error', 2000);
                }
                setTimeout(loadSnapshot, 400);
                setTimeout(loadSnapshot, 1000);
                setTimeout(fetchAppState, 1200);
            } catch (err) {}
        }
        return;
    }

    // Natural mobile habit: tapping non-interactive chat content dismisses soft keyboard
    if (document.activeElement === messageInput) {
        const sel = window.getSelection ? window.getSelection().toString() : '';
        if (!sel && !e.target.closest('button, a, input, textarea, [role="button"], .mobile-code-toolbar')) {
            messageInput.blur();
        }
    }
});

// --- Event Listeners ---
if (enableHttpsBtn) enableHttpsBtn.addEventListener('click', enableHttps);
if (dismissSslBtn) dismissSslBtn.addEventListener('click', dismissSslBanner);
if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
if (backHistoryBtn) backHistoryBtn.addEventListener('click', hideChatHistory);

// P0-3 Custom Prompt Snippets + Keyboard-steady event delegation
if (quickActionsBar) {
    quickActionsBar.addEventListener('mousedown', (e) => {
        if (e.target.closest('#enterModeBtn, .insert-chip')) {
            e.preventDefault();
        }
    });
    quickActionsBar.addEventListener('click', (e) => {
        const chip = e.target.closest('.action-chip');
        if (!chip || chip.id === 'enterModeBtn') return;
        if (chip.id === 'manageSnippetsBtn') {
            haptic(10);
            openSnippetManagerModal();
            return;
        }
        const insertText = chip.getAttribute('data-insert');
        if (insertText) {
            insertTextAtCursor(insertText);
            return;
        }
        const actionText = chip.getAttribute('data-action') || chip.innerText.trim();
        quickAction(actionText);
    });
}

if (historyList) {
    historyList.addEventListener('click', (e) => {
        const newBtn = e.target.closest('.history-new-btn');
        const card = e.target.closest('.history-card');
        if (newBtn) {
            hideChatHistory();
            startNewChat();
        } else if (card) {
            const id = card.getAttribute('data-id');
            const title = card.getAttribute('data-title');
            hideChatHistory();
            selectChat(id || title);
        }
    });
}

chatContent.addEventListener('click', (e) => {
    if (e.target.closest('#newChatFromEmptyBtn')) {
        startNewChat();
    }
});

// --- Multi-Window Switcher, Model Quota & Git Diff Inspector ---
const QUOTA_CACHE_KEY = 'ag_cached_quota';

function updateQuotaChip(groups) {
    if (!quotaText || !Array.isArray(groups) || groups.length === 0) return;
    try { localStorage.setItem(QUOTA_CACHE_KEY, JSON.stringify(groups)); } catch (e) {}
    const preferClaude = /claude|gpt|sonnet|opus/i.test(currentModel || '');
    const preferredGroup = groups.find(g => preferClaude ? /claude|gpt/i.test(g.name) : /gemini/i.test(g.name)) || groups[0];
    const items = preferredGroup?.items || [];
    const fiveHour = items.find(i => /5h|5\s*小时/i.test(i.label));
    const weekly = items.find(i => /week|周/i.test(i.label));

    const parts = [];
    if (fiveHour && typeof fiveHour.percent === 'number') parts.push(`5h ${fiveHour.percent}%`);
    if (weekly && typeof weekly.percent === 'number') parts.push(`周 ${weekly.percent}%`);
    if (parts.length === 0 && items[0] && typeof items[0].percent === 'number') {
        parts.push(`额度 ${items[0].percent}%`);
    }

    if (parts.length > 0) {
        quotaText.textContent = parts.join(' · ');
        const minPct = Math.min(...parts.map((_, idx) => {
            const target = idx === 0 ? (fiveHour || items[0]) : (weekly || items[0]);
            return typeof target?.percent === 'number' ? target.percent : 100;
        }));
        if (quotaBtn) {
            quotaBtn.classList.remove('good', 'warn', 'low');
            quotaBtn.classList.add(minPct < 20 ? 'low' : (minPct < 50 ? 'warn' : 'good'));
        }
        const cpDot = document.getElementById('controlPanelDot');
        if (cpDot) {
            cpDot.classList.remove('good', 'warn', 'low');
            cpDot.classList.add(minPct < 20 ? 'low' : (minPct < 50 ? 'warn' : 'good'));
        }
    }
}

async function fetchQuotaSummary(forceRefresh = false) {
    if (document.hidden) return null;
    try {
        const res = await fetchWithAuth(forceRefresh ? '/quota?refresh=1' : '/quota');
        const data = await res.json();
        if (data.success && Array.isArray(data.groups) && data.groups.length > 0) {
            updateQuotaChip(data.groups);
            return data;
        }
    } catch (e) {}
    return null;
}

// Restore last known quota instantly on startup before live fetch finishes
try {
    const cachedQ = JSON.parse(localStorage.getItem(QUOTA_CACHE_KEY) || 'null');
    if (Array.isArray(cachedQ) && cachedQ.length > 0) {
        updateQuotaChip(cachedQ);
    }
} catch (e) {}

async function openQuotaModal(forceRefresh = false) {
    modalTitle.textContent = '模型剩余额度';
    modalList.innerHTML = `<div class="history-state-container" style="padding:28px 12px;"><div class="history-spinner"></div><div class="history-state-text">正在读取桌面端用量...</div></div>`;
    modalOverlay.classList.add('show');

    try {
        const res = await fetchWithAuth(forceRefresh ? '/quota?refresh=1' : '/quota');
        const data = await res.json();
        if (!data.success || !Array.isArray(data.groups) || data.groups.length === 0) {
            modalList.innerHTML = `
                <div class="history-state-container" style="padding:24px 12px;">
                    <div class="history-state-icon">${UI_ICONS.quota}</div>
                    <div class="history-state-title">${data.busy ? '智能体正在生成中' : '暂未读取到额度数据'}</div>
                    <div class="history-state-desc">${escapeHtml(data.error || '请等待桌面端回复结束后重试')}</div>
                </div>
            `;
            return;
        }

        updateQuotaChip(data.groups);

        const timeLabel = data.updatedAt ? new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
        const statusLabel = data.stale ? '生成中 · 显示上次缓存' : (data.cached ? '缓存于 ' + timeLabel : '刚刚更新 ' + timeLabel);

        let html = `
            <div class="quota-meta-bar">
                <span>${escapeHtml(statusLabel)}</span>
                <button class="quota-refresh-btn" id="refreshQuotaBtn" type="button">立即刷新</button>
            </div>
        `;

        data.groups.forEach(group => {
            html += `<div class="quota-group-card"><div class="quota-group-title">${escapeHtml(group.name)}</div>`;
            (group.items || []).forEach(item => {
                const pct = Math.max(0, Math.min(100, Number(item.percent || 0)));
                const barCls = pct < 20 ? 'low' : (pct < 50 ? 'warn' : '');
                html += `
                    <div class="quota-item-row">
                        <div class="quota-item-head">
                            <span class="quota-item-label">${escapeHtml(item.label)}</span>
                            <span class="quota-item-pct">${escapeHtml(item.rawPercent || `${pct}%`)}</span>
                        </div>
                        <div class="quota-bar-track">
                            <div class="quota-bar-fill ${barCls}" style="width:${pct}%"></div>
                        </div>
                        ${item.resetIn ? `<div class="quota-item-reset">${escapeHtml(item.resetIn)}</div>` : ''}
                    </div>
                `;
            });
            html += `</div>`;
        });

        modalList.innerHTML = html;
        const rBtn = document.getElementById('refreshQuotaBtn');
        if (rBtn) {
            rBtn.addEventListener('click', () => {
                haptic(10);
                openQuotaModal(true);
            });
        }
    } catch (err) {
        modalList.innerHTML = `
            <div class="history-state-container" style="padding:24px 12px;">
                <div class="history-state-icon">${UI_ICONS.warn}</div>
                <div class="history-state-title">读取额度失败</div>
                <div class="history-state-desc">请确认桌面端服务连接正常</div>
            </div>
        `;
    }
}

if (quotaBtn) {
    quotaBtn.addEventListener('click', () => {
        haptic(10);
        openQuotaModal(false);
    });
}

if (windowBtn) {
    windowBtn.addEventListener('click', async () => {
        haptic(10);
        try {
            const res = await fetchWithAuth('/targets');
            const data = await res.json();
            const targets = data.targets || [];
            if (targets.length === 0) {
                showToast('未检测到可用的 Antigravity 窗口', 'info');
                return;
            }
            const items = targets.map(t => ({
                name: t.title || `端口 ${t.port}`,
                badge: `端口 ${t.port} · ${t.active ? '当前连接中' : '点击切换'}`,
                active: !!t.active,
                disabled: false,
                wsUrl: t.wsUrl
            }));
            modalTitle.textContent = '切换桌面工作区窗口';
            modalList.innerHTML = '';
            items.forEach(opt => {
                const div = document.createElement('div');
                div.className = `modal-option${opt.active ? ' active' : ''}`;
                div.innerHTML = `
                    <div class="modal-option-main">
                        <span class="modal-option-name">${escapeHtml(opt.name)}</span>
                        <span class="modal-option-badge">${escapeHtml(opt.badge)}</span>
                    </div>
                    ${opt.active ? '<span class="modal-option-check">✓</span>' : ''}
                `;
                div.addEventListener('click', async () => {
                    haptic(12);
                    closeModal();
                    if (opt.active) return;
                    try {
                        showToast('正在切换窗口...', 'info', 1400);
                        const swRes = await fetchWithAuth('/switch-target', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ wsUrl: opt.wsUrl })
                        });
                        const swData = await swRes.json();
                        if (swData.success) {
                            cachedCssHash = '';
                            cachedHtmlHash = '';
                            if (windowText) windowText.textContent = opt.name.split(' - ')[0].slice(0, 12) || '窗口';
                            setTimeout(() => loadSnapshot(true), 350);
                            setTimeout(fetchAppState, 500);
                            showToast('已切换桌面窗口', 'success');
                        } else {
                            showToast('切换失败: ' + (swData.error || '未知错误'), 'error');
                        }
                    } catch (e) {
                        showToast('切换窗口失败', 'error');
                    }
                });
                modalList.appendChild(div);
            });
            modalOverlay.classList.add('show');
        } catch (err) {
            showToast('读取桌面窗口列表失败', 'error');
        }
    });
}

async function refreshGitBadge() {
    if (!gitDiffText || document.hidden) return;
    try {
        const res = await fetchWithAuth('/git-status');
        const data = await res.json();
        const count = (data.files || []).length;
        gitDiffText.textContent = count > 0 ? `改动(${count})` : '改动';
        if (gitDiffBtn) gitDiffBtn.classList.toggle('active', count > 0);
    } catch (e) {}
}

async function openGitManagerModal() {
    try {
        const res = await fetchWithAuth('/git-status');
        const data = await res.json();
        if (!data.isGitRepo) {
            showToast('当前工作区不是 Git 仓库', 'info');
            return;
        }
        const files = data.files || [];
        if (gitDiffText) gitDiffText.textContent = files.length > 0 ? `改动(${files.length})` : '改动';
        if (files.length === 0) {
            modalOverlay.classList.remove('show');
            showToast(`分支 ${data.branch || 'main'} 当前工作区干净无改动`, 'success', 2200);
            return;
        }
        const stagedCount = files.filter(f => f.staged).length;
        modalTitle.textContent = `Git · ${data.branch} (${files.length} 改动 / ${stagedCount} 已暂存)`;
        modalList.innerHTML = '';

        const commitBox = document.createElement('div');
        commitBox.className = 'git-commit-box';
        commitBox.innerHTML = `
            <input id="gitCommitMsgInput" class="modal-input" type="text" placeholder="输入提交说明 (Commit Message)..." maxlength="200">
            <div class="modal-btn-row">
                <button type="button" class="modal-mini-btn" id="gitStageAllBtn">全部暂存</button>
                <button type="button" class="modal-mini-btn" id="gitUnstageAllBtn">全部撤暂存</button>
                <button type="button" class="modal-mini-btn primary flex1" id="gitCommitNowBtn" ${stagedCount === 0 ? 'disabled' : ''}>提交 (${stagedCount})</button>
            </div>
        `;
        modalList.appendChild(commitBox);

        const doGitPost = async (url, payload, okMsg) => {
            try {
                const r = await fetchWithAuth(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const d = await r.json().catch(() => ({}));
                if (r.ok && d.success) {
                    showToast(okMsg, 'success', 1600);
                    await refreshGitBadge();
                    await openGitManagerModal();
                } else {
                    showToast(d.error || 'Git 操作失败', 'error', 2600);
                }
            } catch {
                showToast('Git 请求失败', 'error');
            }
        };

        commitBox.querySelector('#gitStageAllBtn')?.addEventListener('click', () => {
            haptic(10);
            doGitPost('/git-stage', { all: true, unstage: false }, '已全部暂存');
        });
        commitBox.querySelector('#gitUnstageAllBtn')?.addEventListener('click', () => {
            haptic(10);
            doGitPost('/git-stage', { all: true, unstage: true }, '已取消全部暂存');
        });
        commitBox.querySelector('#gitCommitNowBtn')?.addEventListener('click', () => {
            const msg = commitBox.querySelector('#gitCommitMsgInput')?.value.trim() || '';
            if (!msg) {
                showToast('请先输入提交说明', 'info');
                return;
            }
            haptic(15);
            doGitPost('/git-commit', { message: msg }, '已提交到本地仓库');
        });

        files.forEach(f => {
            const row = document.createElement('div');
            row.className = 'git-file-row';
            const statusCls = f.status.includes('?') || f.status.includes('A') ? 'added' : (f.status.includes('D') ? 'deleted' : '');
            const statText = (f.insertions || f.deletions) ? `+${f.insertions} / -${f.deletions}` : '点击查看对比';
            const stageTag = f.staged ? '已暂存' : '未暂存';
            row.innerHTML = `
                <div class="git-file-top">
                    <div class="modal-option-main">
                        <span class="modal-option-name">${escapeHtml(f.path)}</span>
                        <span class="modal-option-badge">${escapeHtml(stageTag)} · ${escapeHtml(statText)}</span>
                    </div>
                    <span class="diff-status-badge ${statusCls}">${escapeHtml(f.status)}</span>
                </div>
                <div class="git-file-actions">
                    <button type="button" class="modal-mini-btn git-toggle-stage-btn">${f.staged ? '取消暂存' : '暂存'}</button>
                    <button type="button" class="modal-mini-btn danger git-discard-btn">丢弃</button>
                </div>
            `;
            row.querySelector('.git-file-top')?.addEventListener('click', async () => {
                haptic(12);
                closeModal();
                try {
                    const dRes = await fetchWithAuth(`/git-diff?file=${encodeURIComponent(f.path)}`);
                    const dData = await dRes.json();
                    if (dData.success) openDiffModal(f.path, dData.diff);
                    else showToast(dData.error || '读取 Diff 失败', 'error');
                } catch {
                    showToast('读取文件 Diff 失败', 'error');
                }
            });
            row.querySelector('.git-toggle-stage-btn')?.addEventListener('click', () => {
                haptic(10);
                doGitPost('/git-stage', { file: f.path, unstage: Boolean(f.staged) }, f.staged ? '已取消暂存' : '已暂存');
            });
            const discardBtn = row.querySelector('.git-discard-btn');
            let discardArmed = false;
            discardBtn?.addEventListener('click', () => {
                if (!discardArmed) {
                    discardArmed = true;
                    discardBtn.textContent = '确认丢弃?';
                    setTimeout(() => {
                        discardArmed = false;
                        if (discardBtn.isConnected) discardBtn.textContent = '丢弃';
                    }, 3000);
                    return;
                }
                haptic(20);
                doGitPost('/git-discard', { file: f.path }, '已还原该文件改动');
            });
            modalList.appendChild(row);
        });
        modalOverlay.classList.add('show');
    } catch {
        showToast('获取 Git 状态失败', 'error');
    }
}

if (gitDiffBtn) {
    gitDiffBtn.addEventListener('click', () => {
        haptic(10);
        openGitManagerModal();
    });
}

// --- Voice Dictation & Gemini Live Style Real-Time Conversation ---
const voiceBtn = document.getElementById('voiceBtn');
const liveVoiceBtn = document.getElementById('liveVoiceBtn');
const liveOverlay = document.getElementById('liveOverlay');
const liveCloseBtn = document.getElementById('liveCloseBtn');
const liveSpeakBtn = document.getElementById('liveSpeakBtn');
const liveOrb = document.getElementById('liveOrb');
const liveStateBadge = document.getElementById('liveStateBadge');
const liveUserText = document.getElementById('liveUserText');
const liveReplyText = document.getElementById('liveReplyText');
const livePendingBox = document.getElementById('livePendingBox');
const liveMicToggleBtn = document.getElementById('liveMicToggleBtn');
const liveSendNowBtn = document.getElementById('liveSendNowBtn');
const liveStopBtn = document.getElementById('liveStopBtn');

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let hasGeminiSTT = false;
let isDictating = false;
let dictationRec = null;
let dictationPrefix = '';
let mediaRecorder = null;
let mediaStream = null;
let audioChunks = [];
let recordTargetMode = 'dictate';

let isLiveActive = false;
let livePhase = 'idle'; // 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused'
let liveSpeakEnabled = localStorage.getItem('ag_live_speak') !== 'false';
let liveRec = null;
let liveBufferFinal = '';
let liveBufferInterim = '';
let liveSilenceTimer = null;
let liveWaitingReply = false;
let liveSentAt = 0;
let liveSentHash = '';
let liveSentResponseCount = 0;
let liveNoSpeechCount = 0;

(async function checkVoiceCapabilities() {
    try {
        const res = await fetchWithAuth('/voice-capabilities');
        const data = await res.json();
        hasGeminiSTT = !!data.hasGeminiSTT;
    } catch (e) {}
})();

function extractLatestAssistantSpeech() {
    const responses = chatContent.querySelectorAll('[data-testid="agent-response"]');
    const latest = responses.length ? responses[responses.length - 1] : null;
    if (!latest) return '';
    const textBlocks = latest.querySelectorAll('[data-testid="planner-response-text"] [data-markdown-root], [data-markdown-root]');
    const target = textBlocks.length ? textBlocks[textBlocks.length - 1] : latest;
    const clone = target.cloneNode(true);
    clone.querySelectorAll('.sr-only, .mobile-code-toolbar, pre, svg, button').forEach(el => el.remove());
    let text = (clone.innerText || clone.textContent || '')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/https?:\/\/\S+/g, '链接')
        .replace(/\s+/g, ' ')
        .trim();
    if (!text) return '已完成处理，包含代码或命令详情，请在屏幕查看。';
    if (text.length > 360) text = text.slice(0, 360) + '。其余细节请在屏幕上查看。';
    return text;
}

function stopMediaRecorderIfAny() {
    try {
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
        }
    } catch (e) {}
    if (mediaStream) {
        mediaStream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
        mediaStream = null;
    }
}

async function startCloudAudioRecording(mode = 'dictate') {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        showToast('当前浏览器不支持录音，请使用手机输入法自带语音按钮', 'info', 2800);
        return false;
    }
    try {
        recordTargetMode = mode;
        audioChunks = [];
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
        const mimeType = preferredTypes.find(t => MediaRecorder.isTypeSupported?.(t)) || '';
        mediaRecorder = mimeType ? new MediaRecorder(mediaStream, { mimeType }) : new MediaRecorder(mediaStream);
        mediaRecorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) audioChunks.push(ev.data);
        };
        mediaRecorder.onstop = async () => {
            const chunks = audioChunks.slice();
            audioChunks = [];
            if (mediaStream) {
                mediaStream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
                mediaStream = null;
            }
            if (!chunks.length) return;
            const blob = new Blob(chunks, { type: mediaRecorder?.mimeType || 'audio/webm' });
            const reader = new FileReader();
            reader.onloadend = async () => {
                try {
                    showToast('正在转写语音...', 'info', 1400);
                    const res = await fetchWithAuth('/transcribe-audio', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ dataBase64: reader.result, mimeType: blob.type || 'audio/webm' })
                    });
                    const data = await res.json();
                    if (data.success && data.text) {
                        if (recordTargetMode === 'live' && isLiveActive) {
                            liveBufferFinal = data.text;
                            liveBufferInterim = '';
                            sendLiveTranscriptNow();
                        } else {
                            messageInput.value = (messageInput.value ? messageInput.value.trimEnd() + ' ' : '') + data.text;
                            resizeTextarea();
                            saveDraft();
                            messageInput.focus();
                        }
                    } else {
                        showToast(data.error || '语音转写失败', 'error', 2400);
                    }
                } catch (e) {
                    showToast('语音上传识别失败', 'error');
                }
            };
            reader.readAsDataURL(blob);
        };
        mediaRecorder.start();
        return true;
    } catch (err) {
        showToast('无法使用麦克风，请在手机浏览器设置中允许麦克风权限', 'error', 2800);
        return false;
    }
}

function stopDictation() {
    isDictating = false;
    if (voiceBtn) voiceBtn.classList.remove('recording');
    if (dictationRec) {
        try { dictationRec.stop(); } catch (e) {}
        dictationRec = null;
    }
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        stopMediaRecorderIfAny();
    }
}

async function toggleDictation() {
    haptic(12);
    if (isDictating) {
        stopDictation();
        return;
    }
    if (isLiveActive) {
        showToast('正在 Live 语音模式中，请先退出后再使用输入框听写', 'info');
        return;
    }
    if (!SpeechRec) {
        if (hasGeminiSTT) {
            const ok = await startCloudAudioRecording('dictate');
            if (ok) {
                isDictating = true;
                if (voiceBtn) voiceBtn.classList.add('recording');
                showToast('正在录音，说完再点一次麦克风转写', 'info', 2600);
            }
        } else {
            showToast('当前手机浏览器不支持内置语音识别，可直接点击手机输入法上的麦克风，或在 .env 配置 GEMINI_API_KEY', 'info', 3400);
            messageInput.focus();
        }
        return;
    }

    try {
        const rec = new SpeechRec();
        rec.lang = 'zh-CN';
        rec.continuous = true;
        rec.interimResults = true;
        dictationPrefix = messageInput.value ? messageInput.value.trimEnd() + ' ' : '';
        let committedText = '';

        rec.onresult = (event) => {
            let interim = '';
            let addedFinal = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const seg = event.results[i][0]?.transcript || '';
                if (event.results[i].isFinal) addedFinal += seg;
                else interim += seg;
            }
            if (addedFinal) committedText += addedFinal;
            messageInput.value = dictationPrefix + committedText + interim;
            resizeTextarea();
            saveDraft();
        };

        rec.onerror = async (ev) => {
            const code = ev?.error || '';
            stopDictation();
            if (code === 'not-allowed' || code === 'permission-denied') {
                showToast('请先在浏览器中允许麦克风权限', 'error', 2600);
            } else if ((code === 'service-not-allowed' || code === 'network' || code === 'audio-capture') && hasGeminiSTT) {
                showToast('浏览器语音引擎不可用，自动切换为录音识别...', 'info', 1800);
                const ok = await startCloudAudioRecording('dictate');
                if (ok) {
                    isDictating = true;
                    if (voiceBtn) voiceBtn.classList.add('recording');
                }
            } else if (code && code !== 'aborted' && code !== 'no-speech') {
                showToast('浏览器语音引擎暂不可用，建议使用输入法自带语音按钮', 'info', 2800);
            }
        };

        rec.onend = () => {
            if (isDictating) {
                isDictating = false;
                if (voiceBtn) voiceBtn.classList.remove('recording');
                dictationRec = null;
            }
        };

        dictationRec = rec;
        isDictating = true;
        if (voiceBtn) voiceBtn.classList.add('recording');
        rec.start();
        showToast('正在聆听，请直接说话...', 'info', 1800);
    } catch (err) {
        stopDictation();
        showToast('无法启动语音识别，请检查麦克风权限', 'error');
    }
}

if (voiceBtn) {
    voiceBtn.addEventListener('click', toggleDictation);
}

// --- Gemini Live Style Real-Time Voice Mode ---
const LIVE_ICON_MIC = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 10v2a7 7 0 0 0 14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>';
const LIVE_ICON_PAUSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect></svg>';
const LIVE_ICON_SPK_ON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>';
const LIVE_ICON_SPK_OFF = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';

function applyLiveSpeakUI() {
    if (!liveSpeakBtn) return;
    liveSpeakBtn.innerHTML = (liveSpeakEnabled ? LIVE_ICON_SPK_ON : LIVE_ICON_SPK_OFF)
        + `<span>${liveSpeakEnabled ? '播报:开' : '静音'}</span>`;
}
applyLiveSpeakUI();

function setLivePhase(phase, statusLabel) {
    livePhase = phase;
    if (liveOrb) {
        liveOrb.classList.remove('listening', 'thinking', 'speaking', 'paused');
        liveOrb.classList.add(phase === 'idle' ? 'paused' : phase);
    }
    if (liveStateBadge && statusLabel) {
        liveStateBadge.textContent = statusLabel;
    }
    if (liveMicToggleBtn) {
        if (phase === 'listening') liveMicToggleBtn.innerHTML = `${LIVE_ICON_PAUSE}<span>暂停聆听</span>`;
        else if (phase === 'speaking') liveMicToggleBtn.innerHTML = `${LIVE_ICON_MIC}<span>打断说话</span>`;
        else if (phase === 'paused') liveMicToggleBtn.innerHTML = `${LIVE_ICON_MIC}<span>继续说话</span>`;
        else liveMicToggleBtn.innerHTML = `${LIVE_ICON_MIC}<span>准备说话</span>`;
    }
}

function stopLiveRecognition() {
    clearTimeout(liveSilenceTimer);
    liveSilenceTimer = null;
    if (liveRec) {
        try { liveRec.onend = null; liveRec.stop(); } catch (e) {}
        liveRec = null;
    }
    if (mediaRecorder && recordTargetMode === 'live' && mediaRecorder.state !== 'inactive') {
        stopMediaRecorderIfAny();
    }
}

function stopLiveSpeech() {
    try {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch (e) {}
}

function startLiveListening() {
    if (!isLiveActive) return;
    liveNoSpeechCount = 0;
    stopLiveSpeech();
    stopLiveRecognition();

    if (!SpeechRec) {
        if (hasGeminiSTT) {
            setLivePhase('listening', '录音聆听中，说完点「立即发送」');
            startCloudAudioRecording('live').then(ok => {
                if (!ok) setLivePhase('paused', '麦克风未授权，请开启权限后点击圆形按钮重试');
                else if (liveSendNowBtn) liveSendNowBtn.disabled = false;
            });
        } else {
            setLivePhase('paused', '当前浏览器不支持免手实时识别，请点击手机输入法语音或在 .env 配 GEMINI_API_KEY');
        }
        return;
    }

    try {
        const rec = new SpeechRec();
        rec.lang = 'zh-CN';
        rec.continuous = true;
        rec.interimResults = true;
        liveBufferFinal = '';
        liveBufferInterim = '';
        if (liveSendNowBtn) liveSendNowBtn.disabled = true;

        rec.onresult = (event) => {
            if (!isLiveActive || livePhase !== 'listening') return;
            liveNoSpeechCount = 0;
            let interim = '';
            let added = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const seg = event.results[i][0]?.transcript || '';
                if (event.results[i].isFinal) added += seg;
                else interim += seg;
            }
            if (added) liveBufferFinal += added;
            liveBufferInterim = interim;
            const combined = (liveBufferFinal + liveBufferInterim).trim();
            if (liveUserText && combined) {
                liveUserText.textContent = `你说：${combined}`;
            }
            if (liveSendNowBtn) liveSendNowBtn.disabled = !combined;

            clearTimeout(liveSilenceTimer);
            if (combined) {
                liveSilenceTimer = setTimeout(() => {
                    if (isLiveActive && livePhase === 'listening') {
                        sendLiveTranscriptNow();
                    }
                }, 1350);
            }
        };

        rec.onerror = (ev) => {
            const code = ev?.error || '';
            if (code === 'not-allowed' || code === 'permission-denied') {
                setLivePhase('paused', '麦克风权限被拒绝，请在浏览器开启后点光环继续');
            } else if (code === 'no-speech') {
                liveNoSpeechCount++;
                if (liveNoSpeechCount >= 2) {
                    stopLiveRecognition();
                    setLivePhase('paused', '一段时间未检测到声音，已暂停（点击光环继续）');
                }
            } else if ((code === 'service-not-allowed' || code === 'network' || code === 'audio-capture') && hasGeminiSTT) {
                stopLiveRecognition();
                setLivePhase('listening', '已切换录音模式，说完点「立即发送」');
                startCloudAudioRecording('live');
                if (liveSendNowBtn) liveSendNowBtn.disabled = false;
            } else if (code && code !== 'aborted') {
                stopLiveRecognition();
                setLivePhase('paused', '浏览器内置语音识别不可用，可在 .env 配置 GEMINI_API_KEY');
            }
        };

        rec.onend = () => {
            if (isLiveActive && livePhase === 'listening') {
                const combined = (liveBufferFinal + liveBufferInterim).trim();
                if (combined) {
                    sendLiveTranscriptNow();
                } else if (liveNoSpeechCount < 2) {
                    setTimeout(() => {
                        if (isLiveActive && livePhase === 'listening') startLiveListening();
                    }, 220);
                }
            }
        };

        liveRec = rec;
        setLivePhase('listening', '正在聆听，说完停顿自动发送...');
        rec.start();
    } catch (e) {
        setLivePhase('paused', '语音识别启动失败，点击中央光环重试');
    }
}

async function sendLiveTranscriptNow() {
    if (!isLiveActive) return;
    if (mediaRecorder && recordTargetMode === 'live' && mediaRecorder.state === 'recording') {
        stopLiveRecognition();
        return;
    }
    const text = (liveBufferFinal + liveBufferInterim).trim();
    liveBufferFinal = '';
    liveBufferInterim = '';
    if (liveSendNowBtn) liveSendNowBtn.disabled = true;
    if (!text) return;

    stopLiveRecognition();
    setLivePhase('thinking', '已发送给电脑端，Antigravity 正在思考执行...');
    if (liveUserText) liveUserText.textContent = `你说：${text}`;
    if (liveReplyText) liveReplyText.textContent = '等待桌面端生成结果...';
    liveWaitingReply = true;
    liveSentAt = Date.now();
    liveSentHash = cachedHtmlHash || '';
    liveSentResponseCount = chatContent.querySelectorAll('[data-testid="agent-response"]').length;

    try {
        if (!chatIsOpen) {
            await fetchWithAuth('/new-chat', { method: 'POST' });
            await new Promise(r => setTimeout(r, 700));
            chatIsOpen = true;
        }
        const res = await fetchWithAuth('/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) {
            liveWaitingReply = false;
            const errMsg = data.details?.reason === 'busy'
                ? '智能体上一轮仍在生成中，请稍候或先点「停止生成」'
                : (data.error || '发送失败，请重试');
            setLivePhase('paused', errMsg);
            return;
        }
        setTimeout(() => loadSnapshot(true), 350);
        setTimeout(fetchAppState, 700);
    } catch (e) {
        liveWaitingReply = false;
        setLivePhase('paused', '网络异常，点击中央光环重新说话');
    }
}

function speakLiveReply(text) {
    if (!isLiveActive) return;
    if (liveReplyText) liveReplyText.textContent = `Antigravity：${text}`;

    if (!liveSpeakEnabled || !('speechSynthesis' in window)) {
        setLivePhase('listening', '回复已同步，可继续说话...');
        setTimeout(() => { if (isLiveActive) startLiveListening(); }, 500);
        return;
    }

    stopLiveSpeech();
    stopLiveRecognition();
    setLivePhase('speaking', '正在语音播报回复（点击光环可随时打断）...');
    try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'zh-CN';
        utter.rate = 1.06;
        utter.onend = () => {
            if (isLiveActive && livePhase === 'speaking') {
                startLiveListening();
            }
        };
        utter.onerror = () => {
            if (isLiveActive && livePhase === 'speaking') {
                startLiveListening();
            }
        };
        window.speechSynthesis.speak(utter);
    } catch (e) {
        startLiveListening();
    }
}

function checkFastLiveCompletion(nextBusy) {
    if (!isLiveActive || !liveWaitingReply || nextBusy) return;
    const elapsed = Date.now() - liveSentAt;
    const curRespCount = chatContent.querySelectorAll('[data-testid="agent-response"]').length;
    const hasNewContent = curRespCount > liveSentResponseCount || (cachedHtmlHash && cachedHtmlHash !== liveSentHash);
    if ((hasNewContent && elapsed > 900) || elapsed > 4500) {
        handleLiveAgentFinished();
    }
}

function handleLiveAgentFinished() {
    if (!isLiveActive || !liveWaitingReply) return;
    liveWaitingReply = false;
    setTimeout(async () => {
        await loadSnapshot(true);
        if (!isLiveActive) return;
        const summary = extractLatestAssistantSpeech();
        if (summary) speakLiveReply(summary);
        else startLiveListening();
    }, 350);
}

function syncLiveControlsState(busy, actions, promptText) {
    if (!isLiveActive) return;
    if (liveStopBtn) liveStopBtn.style.display = busy ? 'inline-flex' : 'none';
    if (busy && liveWaitingReply && livePhase !== 'thinking') {
        setLivePhase('thinking', '电脑端正在执行，请稍候...');
    }
    if (!livePendingBox) return;
    if (!actions || actions.length === 0) {
        livePendingBox.style.display = 'none';
        livePendingBox.innerHTML = '';
        return;
    }
    livePendingBox.style.display = 'flex';
    livePendingBox.innerHTML = `<div class="live-sub-row user">${escapeHtml(promptText ? '需要确认：' + promptText : '桌面端等待权限确认')}</div><div class="live-pending-btns"></div>`;
    const btnWrap = livePendingBox.querySelector('.live-pending-btns');
    actions.forEach(action => {
        const b = document.createElement('button');
        b.className = `pending-action-btn ${action.kind === 'reject' ? 'reject' : 'approve'}`;
        b.textContent = action.text;
        b.addEventListener('click', async () => {
            haptic(15);
            b.disabled = true;
            await fetchWithAuth('/remote-click', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    selector: action.selector || 'button, [role="button"]',
                    index: action.index || 0,
                    textContent: action.text,
                    scope: action.scope || 'auto'
                })
            }).catch(() => {});
            setTimeout(fetchAppState, 600);
        });
        btnWrap.appendChild(b);
    });
}

function openLiveMode() {
    if (!liveOverlay) return;
    if (isDictating) stopDictation();
    isLiveActive = true;
    liveWaitingReply = false;
    liveOverlay.classList.add('show');
    liveOverlay.setAttribute('aria-hidden', 'false');
    if (liveVoiceBtn) liveVoiceBtn.classList.add('active');
    if (liveUserText) liveUserText.textContent = '等待你的语音指令...';
    if (liveReplyText) liveReplyText.textContent = liveSpeakEnabled
        ? 'Live 已连接电脑端：说话停顿自动发送，回复后自动语音播报。'
        : 'Live 已开启（静音模式）：说话停顿自动发送，回复结果直接看屏幕字幕。';
    syncLiveControlsState(isAgentBusy, [], '');
    startLiveListening();
}

function closeLiveMode() {
    isLiveActive = false;
    liveWaitingReply = false;
    stopLiveRecognition();
    stopLiveSpeech();
    if (liveOverlay) {
        liveOverlay.classList.remove('show');
        liveOverlay.setAttribute('aria-hidden', 'true');
    }
    if (liveVoiceBtn) liveVoiceBtn.classList.remove('active');
    setLivePhase('idle', '');
}

if (liveVoiceBtn) liveVoiceBtn.addEventListener('click', () => { haptic(12); openLiveMode(); });
if (liveCloseBtn) liveCloseBtn.addEventListener('click', () => { haptic(10); closeLiveMode(); });
if (liveSpeakBtn) {
    liveSpeakBtn.addEventListener('click', () => {
        haptic(8);
        liveSpeakEnabled = !liveSpeakEnabled;
        try { localStorage.setItem('ag_live_speak', String(liveSpeakEnabled)); } catch (e) {}
        applyLiveSpeakUI();
        if (!liveSpeakEnabled) stopLiveSpeech();
        showToast(liveSpeakEnabled ? '已开启 Live 语音播报' : '已切换为 Live 静音文字模式', 'info', 1600);
    });
}
if (liveOrb) {
    liveOrb.addEventListener('click', () => {
        haptic(12);
        if (livePhase === 'listening') {
            stopLiveRecognition();
            setLivePhase('paused', '已暂停聆听，点击中央光环继续');
        } else {
            startLiveListening();
        }
    });
}
if (liveMicToggleBtn) {
    liveMicToggleBtn.addEventListener('click', () => {
        haptic(10);
        if (livePhase === 'listening') {
            stopLiveRecognition();
            setLivePhase('paused', '已暂停聆听，点击继续说话');
        } else {
            startLiveListening();
        }
    });
}
if (liveSendNowBtn) liveSendNowBtn.addEventListener('click', () => { haptic(12); sendLiveTranscriptNow(); });
if (liveStopBtn) {
    liveStopBtn.addEventListener('click', async () => {
        haptic(18);
        await fetchWithAuth('/stop', { method: 'POST' }).catch(() => {});
        liveWaitingReply = false;
        setTimeout(() => { if (isLiveActive) startLiveListening(); }, 400);
    });
}

// --- Older Messages Expander & Full Conversation Transcript Drawer ---
const olderHistoryBanner = document.getElementById('olderHistoryBanner');
const olderBannerInfo = document.getElementById('olderBannerInfo');
const loadOlderBtn = document.getElementById('loadOlderBtn');
const openTranscriptFromBannerBtn = document.getElementById('openTranscriptFromBannerBtn');
const fullTranscriptBtn = document.getElementById('fullTranscriptBtn');
const transcriptLayer = document.getElementById('transcriptLayer');
const closeTranscriptBtn = document.getElementById('closeTranscriptBtn');
const transcriptCountBadge = document.getElementById('transcriptCountBadge');
const transcriptSearchInput = document.getElementById('transcriptSearchInput');
const transcriptList = document.getElementById('transcriptList');
const transcriptTopBtn = document.getElementById('transcriptTopBtn');
const transcriptBottomBtn = document.getElementById('transcriptBottomBtn');
let cachedTranscriptTurns = [];

function syncOlderHistoryBanner() {
    if (!olderHistoryBanner || !olderBannerInfo) return;
    const btn = chatContent.querySelector('[data-testid="load-older-messages-button"]');
    if (!btn) {
        olderHistoryBanner.style.display = 'none';
        return;
    }
    const aria = btn.getAttribute('aria-label') || '';
    const m = aria.match(/showing\s+(\d+)\s+of\s+(\d+)/i);
    if (m) {
        olderBannerInfo.textContent = `当前仅加载最近 ${m[1]} / 共 ${m[2]} 步`;
    } else {
        olderBannerInfo.textContent = '上方还有更早对话未展开';
    }
    olderHistoryBanner.style.display = 'flex';
}

async function handleLoadOlderClick() {
    if (!loadOlderBtn) return;
    haptic(10);
    const prevHeight = chatContainer.scrollHeight;
    const prevTop = chatContainer.scrollTop;
    loadOlderBtn.disabled = true;
    loadOlderBtn.textContent = '加载中...';
    try {
        const res = await fetchWithAuth('/load-older', { method: 'POST' });
        const data = await res.json();
        if (data.success) {
            cachedHtmlHash = '';
            await loadSnapshot(false);
            const delta = chatContainer.scrollHeight - prevHeight;
            if (delta > 0) {
                isProgrammaticScroll = true;
                clearTimeout(programmaticScrollTimer);
                chatContainer.scrollTop = prevTop + delta;
                programmaticScrollTimer = setTimeout(() => { isProgrammaticScroll = false; }, 150);
            }
            showToast('已向上展开更早消息', 'success', 1600);
        } else {
            showToast(data.error || '当前已无更多历史消息', 'info', 2000);
        }
    } catch (e) {
        showToast('展开历史消息失败', 'error');
    } finally {
        loadOlderBtn.disabled = false;
        loadOlderBtn.textContent = '展开更早';
    }
}

function renderTranscriptTurns(turns) {
    if (!transcriptList) return;
    if (transcriptCountBadge) transcriptCountBadge.textContent = `${turns.length} 条`;
    if (!turns || turns.length === 0) {
        transcriptList.innerHTML = '<div class="history-state-container"><div class="history-state-title">暂无匹配的对话记录</div><div class="history-state-desc">发起新对话后，所有提问与回复都会在这里完整保留。</div></div>';
        return;
    }
    transcriptList.innerHTML = turns.map((t, idx) => {
        const roleLabel = t.role === 'user' ? `你 (#${idx + 1})` : `Antigravity (#${idx + 1})`;
        const timeStr = t.time ? new Date(t.time).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
        return `
            <div class="transcript-turn-card ${t.role}">
                <div class="transcript-turn-head">
                    <span>${roleLabel}</span>
                    <span class="transcript-turn-time">${escapeHtml(timeStr)}</span>
                </div>
                <div class="transcript-turn-body">${escapeHtml(t.text)}</div>
            </div>
        `;
    }).join('');
}

async function openFullTranscript() {
    if (!transcriptLayer || !transcriptList) return;
    haptic(10);
    if (transcriptSearchInput) transcriptSearchInput.value = '';
    transcriptList.innerHTML = '<div class="history-state-container"><div class="history-spinner"></div><div class="history-state-text">正在读取本会话全部历史对话...</div></div>';
    transcriptLayer.classList.add('show');
    try {
        const res = await fetchWithAuth('/current-transcript');
        const data = await res.json();
        cachedTranscriptTurns = data.turns || [];
        renderTranscriptTurns(cachedTranscriptTurns);
        requestAnimationFrame(() => {
            transcriptList.scrollTop = transcriptList.scrollHeight;
        });
    } catch (e) {
        transcriptList.innerHTML = '<div class="history-state-container"><div class="history-state-title">读取完整对话失败</div><div class="history-state-desc">请稍后重试</div></div>';
    }
}

if (loadOlderBtn) loadOlderBtn.addEventListener('click', handleLoadOlderClick);
if (openTranscriptFromBannerBtn) openTranscriptFromBannerBtn.addEventListener('click', openFullTranscript);
if (fullTranscriptBtn) fullTranscriptBtn.addEventListener('click', openFullTranscript);
if (closeTranscriptBtn && transcriptLayer) {
    closeTranscriptBtn.addEventListener('click', () => transcriptLayer.classList.remove('show'));
}
if (transcriptSearchInput) {
    transcriptSearchInput.addEventListener('input', () => {
        const q = transcriptSearchInput.value.trim().toLowerCase();
        if (!q) renderTranscriptTurns(cachedTranscriptTurns);
        else renderTranscriptTurns(cachedTranscriptTurns.filter(t => t.text.toLowerCase().includes(q)));
    });
}
if (transcriptTopBtn && transcriptList) {
    transcriptTopBtn.addEventListener('click', () => { transcriptList.scrollTop = 0; });
}
if (transcriptBottomBtn && transcriptList) {
    transcriptBottomBtn.addEventListener('click', () => { transcriptList.scrollTop = transcriptList.scrollHeight; });
}

// --- Init ---
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (isDictating) stopDictation();
        if (isLiveActive) {
            stopLiveRecognition();
            stopLiveSpeech();
            setLivePhase('paused', '切到后台已暂停聆听，点击光环继续');
        }
        return;
    }
    if (!document.hidden) {
        pendingSnapshotUpdate = false;
        if (!ws || ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING) {
            connectWebSocket();
        } else if (ws.readyState === WebSocket.OPEN) {
            if (Date.now() - lastWsPongAt > 20000) {
                try { ws.close(); } catch (e) {}
                connectWebSocket();
            } else {
                try { ws.send(JSON.stringify({ type: 'ping' })); } catch (e) {}
            }
        }
        loadSnapshot();
        fetchAppState();
        refreshGitBadge();
    }
});

connectWebSocket();
loadSnapshot(true);
fetchAppState();
fetchQuotaSummary(false);
setInterval(() => {
    if (!document.hidden) fetchAppState();
}, 4000);
setInterval(() => {
    if (!wsConnected && autoRefreshEnabled && !document.hidden && !userIsScrolling) {
        scheduleSnapshotLoad(false);
    }
}, 2000);
checkChatStatus();
refreshGitBadge();
setInterval(() => {
    if (!document.hidden) {
        checkChatStatus();
        refreshGitBadge();
    }
}, 10000);
setInterval(() => {
    if (!document.hidden && !isAgentBusy) {
        fetchQuotaSummary(false);
    }
}, 90000);


// ============================================================
// P0-1~P0-4 & P1-1~P1-3 Modular Mobile Console Enhancements
// ============================================================

// --- P0-4: Register Pass-Through Service Worker for PWA ---
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}

// --- P0-1: One-Tap QR Pairing Modal ---
let qrCountdownTimer = null;

async function openQrPairModal(prefer = 'public') {
    if (!modalOverlay || !modalList || !modalTitle) return;
    clearInterval(qrCountdownTimer);
    modalTitle.textContent = '扫码免密登录';
    modalList.innerHTML = '<div style="text-align:center;padding:18px;color:var(--text-muted)">正在生成一次性配对二维码...</div>';
    modalOverlay.classList.add('show');

    try {
        const res = await fetchWithAuth('/pair-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prefer })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            modalList.innerHTML = `<div style="text-align:center;padding:16px;color:#fca5a5">${escapeHtml(data.error || '生成二维码失败')}</div>`;
            return;
        }

        let leftSec = Number(data.expiresInSec || 120);
        const hasPublic = Boolean(data.publicPairUrl);
        modalList.innerHTML = `
            <div class="qr-box">
                <div class="qr-svg-wrap" id="qrSvgHost"></div>
                <div class="qr-url-preview" id="qrUrlPreview">${escapeHtml(data.activePairUrl)}</div>
                <div style="font-size:12px;color:var(--text-muted);" id="qrCountdownText">一次性配对链接 · ${leftSec}s 后自动失效</div>
            </div>
            <div class="modal-btn-row">
                ${hasPublic ? `<button type="button" class="modal-mini-btn ${prefer !== 'local' ? 'primary' : ''}" id="qrUsePublicBtn">公网链接</button>` : ''}
                <button type="button" class="modal-mini-btn ${(!hasPublic || prefer === 'local') ? 'primary' : ''}" id="qrUseLocalBtn">局域网</button>
                <button type="button" class="modal-mini-btn flex1" id="qrCopyLinkBtn">复制链接</button>
                <button type="button" class="modal-mini-btn" id="qrRefreshBtn">刷新</button>
            </div>
        `;
        const svgHost = document.getElementById('qrSvgHost');
        if (svgHost && data.svg) svgHost.innerHTML = data.svg;

        qrCountdownTimer = setInterval(() => {
            if (!modalOverlay.classList.contains('show')) {
                clearInterval(qrCountdownTimer);
                return;
            }
            leftSec--;
            const el = document.getElementById('qrCountdownText');
            if (!el) {
                clearInterval(qrCountdownTimer);
                return;
            }
            if (leftSec <= 0) {
                clearInterval(qrCountdownTimer);
                el.textContent = '当前二维码已过期，请点击“刷新”重新生成';
                el.style.color = '#fca5a5';
            } else {
                el.textContent = `一次性配对链接 · ${leftSec}s 后自动失效`;
            }
        }, 1000);

        document.getElementById('qrUsePublicBtn')?.addEventListener('click', () => openQrPairModal('public'));
        document.getElementById('qrUseLocalBtn')?.addEventListener('click', () => openQrPairModal('local'));
        document.getElementById('qrRefreshBtn')?.addEventListener('click', () => openQrPairModal(prefer));
        document.getElementById('qrCopyLinkBtn')?.addEventListener('click', async () => {
            const ok = await copyToClipboard(data.activePairUrl);
            showToast(ok ? '已复制免密配对链接' : '请长按上方地址手动复制', ok ? 'success' : 'info');
        });
    } catch {
        modalList.innerHTML = '<div style="text-align:center;padding:16px;color:#fca5a5">网络请求失败，无法生成二维码</div>';
    }
}

if (qrPairBtn) {
    qrPairBtn.addEventListener('click', () => {
        haptic(10);
        openQrPairModal('public');
    });
}

// --- P0-2: Mobile Screen Wake Lock + Host Keep-Awake ---
const WAKE_PREF_KEY = 'ag_wake_lock_pref';
let wakePrefEnabled = localStorage.getItem(WAKE_PREF_KEY) === 'true';
let screenWakeSentinel = null;

async function applyScreenWakeLock(enable) {
    if (!('wakeLock' in navigator)) return false;
    try {
        if (enable) {
            if (!screenWakeSentinel && !document.hidden) {
                screenWakeSentinel = await navigator.wakeLock.request('screen');
                screenWakeSentinel.addEventListener('release', () => {
                    screenWakeSentinel = null;
                });
            }
            return true;
        } else if (screenWakeSentinel) {
            await screenWakeSentinel.release();
            screenWakeSentinel = null;
        }
    } catch {}
    return false;
}

function updateWakeLockBtnUI() {
    if (wakeLockBtn) wakeLockBtn.classList.toggle('active', wakePrefEnabled);
    if (wakeLockText) wakeLockText.textContent = wakePrefEnabled ? '常亮:开' : '常亮';
}

async function syncWakeStateToServer(enabled) {
    try {
        await fetchWithAuth('/keep-awake', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ enabled: Boolean(enabled) })
        });
    } catch {}
}

if (wakeLockBtn) {
    wakeLockBtn.addEventListener('click', async () => {
        haptic(10);
        wakePrefEnabled = !wakePrefEnabled;
        try { localStorage.setItem(WAKE_PREF_KEY, String(wakePrefEnabled)); } catch {}
        updateWakeLockBtnUI();
        await applyScreenWakeLock(wakePrefEnabled);
        await syncWakeStateToServer(wakePrefEnabled);
        showToast(wakePrefEnabled ? '已开启手机常亮与电脑防休眠' : '已关闭常亮与手动防休眠', wakePrefEnabled ? 'success' : 'info', 2000);
    });
}

document.addEventListener('visibilitychange', () => {
    if (!document.hidden && wakePrefEnabled) {
        applyScreenWakeLock(true);
    }
});

if (wakePrefEnabled) {
    updateWakeLockBtnUI();
    applyScreenWakeLock(true);
    syncWakeStateToServer(true);
}

// --- P0-3: Custom Prompt Snippets ---
const SNIPPETS_KEY = 'ag_custom_snippets_v1';
const DEFAULT_SNIPPETS = [
    { label: '继续执行', content: '请继续执行下一步任务', mode: 'send' },
    { label: '修复报错', content: '请分析并修复刚才的报错', mode: 'send' },
    { label: '总结进度', content: '请总结当前完成情况与后续计划', mode: 'send' },
    { label: '运行测试', content: '请运行测试并验证当前修改是否全部通过', mode: 'send' },
    { label: '解释代码', content: '请详细解释当前代码的实现原理', mode: 'send' },
    { label: '优化建议', content: '请审查代码并给出性能或结构优化建议', mode: 'send' },
    { label: '撤回上步', content: '请撤销上一步操作并回滚修改', mode: 'send' }
];

function loadCustomSnippets() {
    try {
        const raw = localStorage.getItem(SNIPPETS_KEY);
        if (!raw) return DEFAULT_SNIPPETS.map(s => ({ ...s }));
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {}
    return DEFAULT_SNIPPETS.map(s => ({ ...s }));
}

function saveCustomSnippets(list) {
    try { localStorage.setItem(SNIPPETS_KEY, JSON.stringify(list)); } catch {}
}

function renderSnippetsBar() {
    if (!quickActionsBar) return;
    const snippets = loadCustomSnippets();

    quickActionsBar.innerHTML = '';

    snippets.forEach(item => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isInsert = item.mode === 'insert';
        btn.className = `action-chip${isInsert ? ' insert-chip' : ''}`;
        if (isInsert) btn.setAttribute('data-insert', item.content);
        else btn.setAttribute('data-action', item.content);
        btn.textContent = item.label;
        quickActionsBar.appendChild(btn);
    });

    const manageBtn = document.createElement('button');
    manageBtn.type = 'button';
    manageBtn.id = 'manageSnippetsBtn';
    manageBtn.className = 'action-chip manage-chip';
    manageBtn.textContent = '+ 管理';
    quickActionsBar.appendChild(manageBtn);
}

function openSnippetManagerModal() {
    let snippets = loadCustomSnippets();
    modalTitle.textContent = '管理快捷指令胶囊';

    const draw = () => {
        modalList.innerHTML = `
            <div class="modal-section-card">
                <div class="modal-option-name" style="margin-bottom:6px;">新增快捷胶囊</div>
                <input id="snipLabelInput" class="modal-input" type="text" placeholder="按钮短标签，例如：/plan 或 跑回归" maxlength="16">
                <input id="snipContentInput" class="modal-input" type="text" style="margin-top:8px;" placeholder="发送或插入的指令内容..." maxlength="400">
                <select id="snipModeSelect" class="modal-select" style="margin-top:8px;">
                    <option value="send">点击直接发送指令</option>
                    <option value="insert">点击填入输入框光标处</option>
                </select>
                <div class="modal-btn-row">
                    <button type="button" class="modal-mini-btn primary flex1" id="snipAddBtn">添加胶囊</button>
                    <button type="button" class="modal-mini-btn" id="snipResetBtn">恢复默认</button>
                </div>
            </div>
            <div id="snipItemsHost"></div>
        `;

        const host = document.getElementById('snipItemsHost');
        snippets.forEach((s, idx) => {
            const row = document.createElement('div');
            row.className = 'git-file-row';
            row.innerHTML = `
                <div class="modal-section-row">
                    <div class="modal-option-main">
                        <span class="modal-option-name">${escapeHtml(s.label)} · <small style="color:var(--text-muted)">${s.mode === 'insert' ? '填入' : '直发'}</small></span>
                        <span class="modal-option-badge">${escapeHtml(s.content)}</span>
                    </div>
                </div>
                <div class="git-file-actions">
                    ${idx > 0 ? `<button type="button" class="modal-mini-btn" data-mv="-1">上移</button>` : ''}
                    ${idx < snippets.length - 1 ? `<button type="button" class="modal-mini-btn" data-mv="1">下移</button>` : ''}
                    <button type="button" class="modal-mini-btn danger" data-del="1">删除</button>
                </div>
            `;
            row.querySelector('[data-mv="-1"]')?.addEventListener('click', () => {
                [snippets[idx - 1], snippets[idx]] = [snippets[idx], snippets[idx - 1]];
                saveCustomSnippets(snippets);
                renderSnippetsBar();
                draw();
            });
            row.querySelector('[data-mv="1"]')?.addEventListener('click', () => {
                [snippets[idx + 1], snippets[idx]] = [snippets[idx], snippets[idx + 1]];
                saveCustomSnippets(snippets);
                renderSnippetsBar();
                draw();
            });
            row.querySelector('[data-del="1"]')?.addEventListener('click', () => {
                snippets.splice(idx, 1);
                saveCustomSnippets(snippets);
                renderSnippetsBar();
                draw();
            });
            host?.appendChild(row);
        });

        document.getElementById('snipAddBtn')?.addEventListener('click', () => {
            const label = document.getElementById('snipLabelInput')?.value.trim() || '';
            const content = document.getElementById('snipContentInput')?.value || '';
            const mode = document.getElementById('snipModeSelect')?.value === 'insert' ? 'insert' : 'send';
            if (!label || !content.trim()) {
                showToast('请填写按钮标签和指令内容', 'info');
                return;
            }
            snippets.push({ label, content: mode === 'insert' ? content : content.trim(), mode });
            saveCustomSnippets(snippets);
            renderSnippetsBar();
            draw();
            showToast('已添加快捷胶囊', 'success', 1500);
        });

        document.getElementById('snipResetBtn')?.addEventListener('click', () => {
            snippets = DEFAULT_SNIPPETS.map(s => ({ ...s }));
            saveCustomSnippets(snippets);
            renderSnippetsBar();
            draw();
            showToast('已恢复默认快捷指令', 'info', 1600);
        });
    };

    draw();
    modalOverlay.classList.add('show');
}

// --- P1-2: Busy-State Prompt Queue Bar & Modal ---
let cachedQueue = [];

function renderQueueBar(queue) {
    cachedQueue = Array.isArray(queue) ? queue : [];
    if (!queueBar || !queueBarText) return;
    if (cachedQueue.length === 0) {
        queueBar.style.display = 'none';
    } else {
        const preview = cachedQueue[0].message.slice(0, 26);
        queueBarText.textContent = `待发队列 ${cachedQueue.length} 条 · 下一条: ${preview}`;
        queueBar.style.display = 'flex';
    }
    if (typeof updateFabOffset === 'function') updateFabOffset();
}

async function fetchQueue() {
    try {
        const res = await fetchWithAuth('/queue');
        if (res.ok) {
            const data = await res.json();
            renderQueueBar(data.queue || []);
        }
    } catch {}
}

function openQueueModal() {
    modalTitle.textContent = `待发指令队列 (${cachedQueue.length})`;
    const draw = () => {
        if (cachedQueue.length === 0) {
            modalList.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-muted)">当前队列为空</div>';
            return;
        }
        modalList.innerHTML = `
            <div class="modal-btn-row" style="margin:0 0 10px 0;">
                <button type="button" class="modal-mini-btn danger flex1" id="clearAllQueueBtn">清空全部队列</button>
            </div>
            <div id="queueItemsHost"></div>
        `;
        const host = document.getElementById('queueItemsHost');
        cachedQueue.forEach((item, idx) => {
            const row = document.createElement('div');
            row.className = 'git-file-row';
            row.innerHTML = `
                <div class="modal-option-main">
                    <span class="modal-option-name">#${idx + 1} · ${escapeHtml(item.message.slice(0, 120))}</span>
                    <span class="modal-option-badge">将在桌面空闲后自动发送</span>
                </div>
                <div class="git-file-actions">
                    <button type="button" class="modal-mini-btn primary" data-send="${escapeHtml(item.id)}">立即发送</button>
                    <button type="button" class="modal-mini-btn danger" data-del="${escapeHtml(item.id)}">移除</button>
                </div>
            `;
            row.querySelector('[data-send]')?.addEventListener('click', async () => {
                const res = await fetchWithAuth('/queue/send-now', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: item.id })
                });
                const d = await res.json().catch(() => ({}));
                renderQueueBar(d.queue || []);
                draw();
                if (res.ok && d.success) showToast('已立即发送', 'success', 1400);
            });
            row.querySelector('[data-del]')?.addEventListener('click', async () => {
                const res = await fetchWithAuth(`/queue/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
                const d = await res.json().catch(() => ({}));
                renderQueueBar(d.queue || []);
                draw();
            });
            host?.appendChild(row);
        });
        document.getElementById('clearAllQueueBtn')?.addEventListener('click', async () => {
            const res = await fetchWithAuth('/queue/clear', { method: 'POST' });
            const d = await res.json().catch(() => ({}));
            renderQueueBar(d.queue || []);
            closeModal();
            showToast('已清空待发队列', 'info', 1500);
        });
    };
    draw();
    modalOverlay.classList.add('show');
}

if (queueBar) {
    queueBar.addEventListener('click', () => {
        haptic(8);
        openQueueModal();
    });
}

// --- P1-3: Read-Only Workspace File Browser & @ Path Reference ---
let currentFilesDir = '';
let filesSearchTimer = null;

function formatFileBytes(bytes) {
    const n = Number(bytes || 0);
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

async function loadWorkspaceFiles(dir = '', query = '') {
    if (!filesList) return;
    currentFilesDir = dir;
    filesList.innerHTML = '<div style="text-align:center;padding:24px;color:var(--text-muted)">正在读取工作区文件...</div>';

    if (filesBreadcrumb) {
        filesBreadcrumb.innerHTML = '';
        const rootBtn = document.createElement('button');
        rootBtn.type = 'button';
        rootBtn.className = `files-crumb-btn${!dir ? ' active' : ''}`;
        rootBtn.textContent = '根目录';
        rootBtn.addEventListener('click', () => {
            if (filesSearchInput) filesSearchInput.value = '';
            loadWorkspaceFiles('', '');
        });
        filesBreadcrumb.appendChild(rootBtn);

        if (dir) {
            const parts = dir.split('/').filter(Boolean);
            let acc = '';
            parts.forEach((p, idx) => {
                acc = acc ? `${acc}/${p}` : p;
                const targetDir = acc;
                const b = document.createElement('button');
                b.type = 'button';
                b.className = `files-crumb-btn${idx === parts.length - 1 ? ' active' : ''}`;
                b.textContent = p;
                b.addEventListener('click', () => {
                    if (filesSearchInput) filesSearchInput.value = '';
                    loadWorkspaceFiles(targetDir, '');
                });
                filesBreadcrumb.appendChild(b);
            });
        }
    }

    try {
        const url = `/files?dir=${encodeURIComponent(dir)}&q=${encodeURIComponent(query)}`;
        const res = await fetchWithAuth(url);
        const data = await res.json();
        if (!res.ok || !data.success) {
            filesList.innerHTML = `<div style="text-align:center;padding:24px;color:#fca5a5">${escapeHtml(data.error || '读取文件失败')}</div>`;
            return;
        }
        const entries = data.entries || [];
        if (filesCountBadge) filesCountBadge.textContent = `${entries.length}`;
        if (entries.length === 0) {
            filesList.innerHTML = '<div style="text-align:center;padding:28px;color:var(--text-muted)">当前目录或搜索条件没有匹配文件</div>';
            return;
        }

        const wrap = document.createElement('div');
        wrap.className = 'history-list-group';
        entries.forEach(item => {
            const card = document.createElement('div');
            card.className = 'file-row-card';
            card.innerHTML = `
                <div class="file-row-main">
                    <div class="file-row-name">${item.isDir ? '[目录] ' : ''}${escapeHtml(query ? item.path : item.name)}</div>
                    <div class="file-row-meta">${item.isDir ? '点击进入目录' : `${formatFileBytes(item.size)} · 点击查看源码`}</div>
                </div>
                ${!item.isDir ? `<button type="button" class="file-at-btn" title="插入 @${escapeHtml(item.path)} 到输入框">@引用</button>` : ''}
            `;
            card.querySelector('.file-row-main')?.addEventListener('click', async () => {
                haptic(8);
                if (item.isDir) {
                    loadWorkspaceFiles(item.path, '');
                    return;
                }
                try {
                    const fRes = await fetchWithAuth(`/file-content?path=${encodeURIComponent(item.path)}`);
                    const fData = await fRes.json();
                    if (fRes.ok && fData.success) {
                        openCodeModal(fData.content, item.path);
                    } else {
                        showToast(fData.error || '无法预览该文件', 'error', 2400);
                    }
                } catch {
                    showToast('读取文件内容失败', 'error');
                }
            });
            card.querySelector('.file-at-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                haptic(10);
                if (filesLayer) filesLayer.classList.remove('show');
                insertTextAtCursor(`@${item.path} `);
                showToast(`已引用 @${item.path}`, 'success', 1500);
            });
            wrap.appendChild(card);
        });
        filesList.innerHTML = '';
        filesList.appendChild(wrap);
    } catch {
        filesList.innerHTML = '<div style="text-align:center;padding:24px;color:#fca5a5">网络请求失败</div>';
    }
}

if (filesBtn && filesLayer) {
    filesBtn.addEventListener('click', () => {
        haptic(10);
        filesLayer.classList.add('show');
        loadWorkspaceFiles(currentFilesDir, filesSearchInput?.value.trim() || '');
    });
}
if (closeFilesBtn && filesLayer) {
    closeFilesBtn.addEventListener('click', () => {
        haptic(6);
        filesLayer.classList.remove('show');
    });
}
if (filesSearchInput) {
    filesSearchInput.addEventListener('input', () => {
        clearTimeout(filesSearchTimer);
        filesSearchTimer = setTimeout(() => {
            loadWorkspaceFiles(currentFilesDir, filesSearchInput.value.trim());
        }, 240);
    });
}

// Initial hydration for P0-3 / P1-1 / P1-2
renderSnippetsBar();
syncNotifyBadgeState();
fetchQueue();


// ============================================================
// Control Center Popover & Unified Floating Dock Glue
// ============================================================
(() => {
    const controlPanelBtn = document.getElementById('controlPanelBtn');
    const controlPopover = document.getElementById('controlPopover');
    const controlPopoverBackdrop = document.getElementById('controlPopoverBackdrop');

    function setControlPopover(open) {
        if (!controlPopover || !controlPopoverBackdrop || !controlPanelBtn) return;
        const next = Boolean(open);
        controlPopover.classList.toggle('show', next);
        controlPopoverBackdrop.classList.toggle('show', next);
        controlPopover.setAttribute('aria-hidden', next ? 'false' : 'true');
        controlPanelBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
    }

    if (controlPanelBtn) {
        controlPanelBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            haptic(8);
            const isOpen = controlPopover?.classList.contains('show');
            setControlPopover(!isOpen);
        });
    }

    if (controlPopoverBackdrop) {
        controlPopoverBackdrop.addEventListener('click', () => setControlPopover(false));
    }

    if (controlPopover) {
        // Auto-close popover when opening a secondary modal/drawer (keep toggle switches open)
        const modalOpenerIds = [
            'quotaBtn', 'historyBtn', 'fullTranscriptBtn', 'windowBtn',
            'filesBtn', 'gitDiffBtn', 'liveVoiceBtn', 'notifyBtn', 'qrPairBtn'
        ];
        modalOpenerIds.forEach((id) => {
            document.getElementById(id)?.addEventListener('click', () => setControlPopover(false));
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (controlPopover?.classList.contains('show')) {
                setControlPopover(false);
                return;
            }
            if (historyLayer?.classList.contains('show')) {
                hideChatHistory();
                return;
            }
            if (modalOverlay?.classList.contains('show')) {
                closeModal();
                return;
            }
            if (transcriptModal?.classList.contains('show')) {
                transcriptModal.classList.remove('show');
                return;
            }
            if (filesModal?.classList.contains('show')) {
                filesModal.classList.remove('show');
                return;
            }
            const imgModal = document.getElementById('imageModalOverlay');
            if (imgModal && imgModal.style.display !== 'none') {
                imgModal.style.display = 'none';
                return;
            }
        }
    });

    const reconnectBtn = document.getElementById('manualReconnectBtn');
    if (reconnectBtn) {
        reconnectBtn.addEventListener('click', () => {
            haptic(15);
            showToast('正在主动重新连接桌面端...', 'info', 1800);
            connectWebSocket();
            fetchAppState();
            loadSnapshot(true);
        });
    }

    // Unified Input Dock bottom-left toolbar controls (/, @, collapse quick tags)
    const QUICK_COLLAPSED_KEY = 'ag_quick_chips_collapsed';
    const quickActionsRow = document.getElementById('quickActionsRow');
    const toggleQuickChipsBtn = document.getElementById('toggleQuickChipsBtn');

    function applyQuickChipsCollapsed(collapsed) {
        if (quickActionsRow) quickActionsRow.classList.toggle('collapsed', collapsed);
        if (toggleQuickChipsBtn) toggleQuickChipsBtn.classList.toggle('active', !collapsed);
        setTimeout(() => { if (typeof updateFabOffset === 'function') updateFabOffset(); }, 200);
    }

    const initCollapsed = localStorage.getItem(QUICK_COLLAPSED_KEY) === 'true';
    applyQuickChipsCollapsed(initCollapsed);

    if (toggleQuickChipsBtn) {
        toggleQuickChipsBtn.addEventListener('mousedown', (e) => e.preventDefault());
        toggleQuickChipsBtn.addEventListener('click', () => {
            haptic(8);
            const next = !(quickActionsRow?.classList.contains('collapsed'));
            try { localStorage.setItem(QUICK_COLLAPSED_KEY, String(next)); } catch {}
            applyQuickChipsCollapsed(next);
        });
    }

    ['insertSlashBtn', 'insertAtBtn'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('mousedown', (e) => e.preventDefault());
        el.addEventListener('click', () => {
            const val = el.getAttribute('data-insert') || '';
            if (val && typeof insertTextAtCursor === 'function') insertTextAtCursor(val);
        });
    });

    if (typeof updateFabOffset === 'function') updateFabOffset();
})();

// --- Floating Edge Gemini Pet Companion & Cross-Device Node Alerts ---
(function initGeminiPetBridgeUI() {
    const petCompanion = document.getElementById('petDockCompanion');
    const petBubble = document.getElementById('petDockBubble');
    const petBubbleText = document.getElementById('petDockBubbleText');
    const petSubBadge = document.getElementById('petDockSubBadge');
    const petSpriteBtn = document.getElementById('petDockSpriteBtn');
    const petSpriteImg = document.getElementById('petDockSprite');
    const petAlertBanner = document.getElementById('petAlertBanner');
    const petAlertBadge = document.getElementById('petAlertBadge');
    const petAlertText = document.getElementById('petAlertText');
    const petAlertCloseBtn = document.getElementById('petAlertCloseBtn');

    if (!petCompanion || !petSpriteBtn || !petSpriteImg || !petBubbleText) return;

    const DIRECT_SPRITES = new Set([
        'searching', 'thinking', 'reading', 'writing', 'running', 'delegating',
        'idle', 'sleeping', 'listening', 'pat', 'compact', 'oops', 'asking',
        'happy', 'puffed', 'sulk', 'surprised', 'tired', 'yawn', 'drink',
        'float', 'hum', 'loaf', 'coaxed', 'forgiven', 'vision-peek',
        'typing-bongo', 'celebrate-confetti', 'approval-wave'
    ]);

    function resolvePetSpriteFile(status) {
        const s = String(status || 'idle').toLowerCase().trim();
        if (s === 'celebrating' || s === 'celebrate') return 'celebrate-confetti.webp';
        if (s === 'praising' || s === 'praised') return 'happy.webp';
        if (s === 'error' || s === 'failed') return 'oops.webp';
        if (s === 'approval' || s === 'waiting') return 'approval-wave.webp';
        if (s === 'working' || s === 'coding' || s === 'editing') return 'typing-bongo.webp';
        if (s === 'tool' || s === 'terminal' || s === 'shell' || s === 'command') return 'running.webp';
        if (DIRECT_SPRITES.has(s)) return `${s}.webp`;
        return 'idle.webp';
    }

    petSpriteImg.addEventListener('error', () => {
        if (!petSpriteImg.dataset.fallbackTried) {
            petSpriteImg.dataset.fallbackTried = '1';
            petSpriteImg.src = '/pet-sprite/idle.webp';
        }
    });

    let lastSpriteFile = '';
    let prevPetBusy = false;
    let prevPetElapsed = 0;
    let dismissedAlertSig = '';
    let activeAlertSig = '';
    let patOverrideUntil = 0;
    let patTimer = null;
    let lastServerState = null;

    const BUBBLE_COLLAPSED_KEY = 'ag_pet_bubble_collapsed';
    if (petBubble && localStorage.getItem(BUBBLE_COLLAPSED_KEY) === 'true') {
        petBubble.classList.add('is-collapsed');
    }
    if (petBubble) {
        petBubble.addEventListener('click', () => {
            haptic(6);
            const next = !petBubble.classList.contains('is-collapsed');
            petBubble.classList.toggle('is-collapsed', next);
            try { localStorage.setItem(BUBBLE_COLLAPSED_KEY, String(next)); } catch {}
        });
    }

    // Smooth 60/120fps GPU-composited 2D dragging (zero layout reflow, zero drop-shadow overhead)
    const PET_POS_KEY = 'ag_pet_offset_xy_v1';
    let petOffset = { x: 0, y: 0 };
    try {
        const saved = JSON.parse(localStorage.getItem(PET_POS_KEY) || 'null');
        if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
            petOffset = { x: saved.x, y: saved.y };
        }
    } catch {}

    function clampPetOffset(x, y) {
        const vw = window.innerWidth || 390;
        const vh = window.innerHeight || 844;
        const minX = -Math.max(80, vw - 100);
        const maxX = 8;
        const minY = -Math.max(200, vh - 110);
        const maxY = 12;
        return {
            x: Math.round(Math.max(minX, Math.min(maxX, x))),
            y: Math.round(Math.max(minY, Math.min(maxY, y)))
        };
    }

    petOffset = clampPetOffset(petOffset.x, petOffset.y);
    petCompanion.style.transform = `translate3d(${petOffset.x}px, ${petOffset.y}px, 0)`;

    let dragState = null;
    let suppressNextTap = false;

    petSpriteBtn.addEventListener('dragstart', (e) => e.preventDefault());

    petSpriteBtn.addEventListener('pointerdown', (e) => {
        dragState = {
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            baseX: petOffset.x,
            baseY: petOffset.y,
            nextX: petOffset.x,
            nextY: petOffset.y,
            moved: false
        };
        try { petSpriteBtn.setPointerCapture(e.pointerId); } catch {}
    });

    petSpriteBtn.addEventListener('pointermove', (e) => {
        if (!dragState || e.pointerId !== dragState.pointerId) return;
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;
        if (!dragState.moved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
            dragState.moved = true;
            isDraggingPet = true;
            petCompanion.classList.add('is-dragging');
        }
        if (!dragState.moved) return;
        const clamped = clampPetOffset(dragState.baseX + dx, dragState.baseY + dy);
        dragState.nextX = clamped.x;
        dragState.nextY = clamped.y;
        petOffset.x = clamped.x;
        petOffset.y = clamped.y;
        petCompanion.style.transform = `translate3d(${clamped.x}px, ${clamped.y}px, 0)`;
    });

    const finishDrag = (e) => {
        if (!dragState || e.pointerId !== dragState.pointerId) return;
        const wasMoved = dragState.moved;
        if (wasMoved) {
            petOffset = { x: dragState.nextX, y: dragState.nextY };
            petCompanion.style.transform = `translate3d(${petOffset.x}px, ${petOffset.y}px, 0)`;
            suppressNextTap = true;
            setTimeout(() => { suppressNextTap = false; }, 120);
            try { localStorage.setItem(PET_POS_KEY, JSON.stringify(petOffset)); } catch {}
        }
        dragState = null;
        isDraggingPet = false;
        petCompanion.classList.remove('is-dragging');
        if (wasMoved) {
            if (lastServerState) window.applyPetBridgeState(lastServerState);
            if (pendingSnapshotUpdate) {
                pendingSnapshotUpdate = false;
                scheduleSnapshotLoad(false);
            }
        }
    };
    petSpriteBtn.addEventListener('pointerup', finishDrag);
    petSpriteBtn.addEventListener('pointercancel', finishDrag);

    function showPetAlert(level, badgeLabel, text, sig, notifyTitle = '') {
        if (!sig || sig === dismissedAlertSig || sig === activeAlertSig) return;
        activeAlertSig = sig;
        if (petAlertBanner && petAlertBadge && petAlertText) {
            petAlertBanner.setAttribute('data-level', level);
            petAlertBadge.textContent = badgeLabel;
            petAlertText.textContent = text;
            petAlertBanner.style.display = 'flex';
        }
        if (notifyTitle && typeof triggerMobileAlert === 'function') {
            const toastType = level === 'error' ? 'error' : (level === 'done' ? 'success' : 'info');
            triggerMobileAlert(notifyTitle, text, toastType);
        }
    }

    function hidePetAlert() {
        if (!petAlertBanner) return;
        petAlertBanner.style.display = 'none';
    }

    if (petAlertCloseBtn) {
        petAlertCloseBtn.addEventListener('click', () => {
            if (activeAlertSig) dismissedAlertSig = activeAlertSig;
            activeAlertSig = '';
            hidePetAlert();
        });
    }

    window.applyPetBridgeState = function applyPetBridgeState(state) {
        if (!state || !state.connected) {
            petCompanion.style.display = 'none';
            return;
        }
        lastServerState = state;
        if (isDraggingPet) return;

        const agent = state.agent || {};
        const amb = state.ambientBubble || null;
        const status = agent.status || 'idle';
        const isPatting = Date.now() < patOverrideUntil;
        const spriteFile = isPatting ? 'pat.webp' : resolvePetSpriteFile(status);

        if (spriteFile !== lastSpriteFile) {
            lastSpriteFile = spriteFile;
            delete petSpriteImg.dataset.fallbackTried;
            petSpriteImg.src = `/pet-sprite/${spriteFile}`;
        }

        const isCompactAmb = amb && /compact|自动压缩/i.test(`${amb.event || ''} ${amb.text || ''}`);
        let displayText = isPatting ? '被主人摸头了，干劲满满喵~' : (agent.actionText || '').trim();
        if (!displayText && isCompactAmb && amb.text) {
            displayText = amb.text.trim();
        }
        if (!displayText) {
            displayText = agent.busy ? '正在努力处理中…' : '正在待命，随时呼叫我~';
        }
        if (!isPatting && agent.busy && Number(agent.elapsedSec) > 0 && !/\d+s/.test(displayText)) {
            displayText = `${displayText} (${agent.elapsedSec}s)`;
        }
        petBubbleText.textContent = displayText;

        const subCount = Number(agent.subagentCount || 0);
        if (petSubBadge) {
            if (subCount > 0) {
                petSubBadge.textContent = `+${subCount}`;
                petSubBadge.style.display = 'inline-block';
            } else {
                petSubBadge.style.display = 'none';
            }
        }

        petCompanion.style.display = 'inline-flex';

        // Cross-device key node alerts + System Notification Bar
        const pendingList = Array.isArray(state.pendingConfirmations) ? state.pendingConfirmations : [];
        const pendingCount = Number(state.totalPendingCount || pendingList.length || 0);

        if (pendingCount > 0) {
            const firstPending = pendingList[0] || {};
            const detail = firstPending.title || firstPending.summary || firstPending.command || firstPending.label || `桌面端有 ${pendingCount} 项待审批操作`;
            showPetAlert('approval', '待审批', detail, `approval:${pendingCount}:${detail}`, 'Antigravity 等待审批');
        } else if (status === 'oops' || status === 'error') {
            const errTxt = agent.actionText || '任务执行出现异常，请前往查看';
            showPetAlert('error', '报错', errTxt, `error:${state.ts || errTxt}`, 'Antigravity 执行异常');
        } else if (status === 'compact' || isCompactAmb) {
            const cmpTxt = (isCompactAmb && amb.text) ? amb.text : (agent.actionText || '上下文已完成 AutoCompact 自动压缩');
            const cmpId = (amb && amb.id) ? amb.id : `${status}:${cmpTxt}`;
            showPetAlert('compact', '自动压缩', cmpTxt, `compact:${cmpId}`, 'AutoCompact 自动压缩');
        } else if (status === 'celebrating' || (prevPetBusy && !agent.busy && prevPetElapsed >= 5)) {
            const doneTxt = agent.actionText || '长任务已执行完毕，请查看结果';
            showPetAlert('done', '已完工', doneTxt, `done:${Math.floor((state.ts || Date.now()) / 5000)}:${doneTxt}`, 'Antigravity 任务已完成');
        } else if (activeAlertSig && activeAlertSig.startsWith('approval:') && pendingCount === 0) {
            activeAlertSig = '';
            hidePetAlert();
        }

        prevPetBusy = Boolean(agent.busy);
        prevPetElapsed = Number(agent.elapsedSec || 0);
    };

    petSpriteBtn.addEventListener('click', async () => {
        if (suppressNextTap) return;
        haptic(10);
        petSpriteBtn.classList.remove('is-patted');
        void petSpriteBtn.offsetWidth;
        petSpriteBtn.classList.add('is-patted');

        patOverrideUntil = Date.now() + 2200;
        if (lastServerState) window.applyPetBridgeState(lastServerState);
        clearTimeout(patTimer);
        patTimer = setTimeout(() => {
            patOverrideUntil = 0;
            if (lastServerState) window.applyPetBridgeState(lastServerState);
        }, 2250);

        try {
            const res = await fetchWithAuth('/pet-headpat', { method: 'POST' });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.success) {
                showToast('桌宠当前离线', 'info', 1400);
            }
        } catch (e) {
            showToast('桌宠当前离线', 'info', 1400);
        }
    });

    // Initial state pull fallback (in case SSE arrived before WS mounted)
    fetchWithAuth('/pet-state')
        .then(r => r.ok ? r.json() : null)
        .then(data => { if (data) window.applyPetBridgeState(data); })
        .catch(() => {});
})();
