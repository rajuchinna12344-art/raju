'use strict';

const BRAND_TIPS = {
  samsung: 'Samsung: Settings → About phone → Software information → tap Build number 7 times → Developer options → USB debugging ON.',
  oneplus: 'OnePlus: Settings → About device → Version → tap Build number 7 times → System settings → Developer options → USB debugging ON.',
  xiaomi: 'Xiaomi / Redmi / POCO: Settings → About phone → tap MIUI / HyperOS version 7 times → Additional settings → Developer options → enable USB debugging & USB debugging (Security settings).',
  realme: 'Realme / OPPO: Settings → About device → Version → tap Build number 7 times → System settings → Developer options → USB debugging ON.',
  vivo: 'Vivo / iQOO: Settings → About phone → Software information → tap Build number 7 times → System → Developer options → USB debugging ON.',
  pixel: 'Google Pixel: Settings → About phone → tap Build number 7 times → System → Developer options → USB debugging ON.',
};

const HELP_GUIDES = {
  'ios-usb': {
    title: 'iPhone over USB',
    subtitle: 'Nothing to install on the iPhone. Three steps, in this order.',
    liveNote: 'Your iPhone appears on the PC with audio — ready to record or send to OBS.',
    troubleHeading: "iPhone won't connect over USB?",
    steps: [
      'Use a data-capable Lightning or USB-C cable plugged directly into the back of your PC (or a USB 3.0 port on a laptop).',
      'Keep the iPhone unlocked and on the Home Screen. When it asks "Trust This Computer?", tap Trust and enter your passcode.',
      'First time on this PC? Install Apple Devices (Microsoft Store) or iTunes once, then click Refresh Devices in ADDAM Windows App.',
    ],
    trouble: [
      { q: 'No "Trust This Computer?" prompt appeared', a: 'Unlock the iPhone and keep it on the Home Screen while plugging in. Avoid charge-only cables — use an original or MFi data cable.' },
      { q: 'I tapped Trust but still no screen', a: 'Run setup-first-time.bat to verify Apple Mobile Device Service is Running. Restart your PC once after installing Apple Devices.' },
      { q: 'Picture works but no sound', a: 'Make sure the iPhone Silent/Ring switch or volume is up, and select ADDAM / system audio capture inside OBS Studio.' },
    ],
  },
  'ios-wifi': {
    title: 'iPhone over Wi-Fi',
    subtitle: 'Uses the iPhone built-in Screen Mirroring (AirPlay). Nothing to install on the phone.',
    liveNote: 'Wireless iPhone screen mirroring is active — best on 5 GHz Wi-Fi.',
    troubleHeading: "iPhone won't connect over Wi-Fi?",
    steps: [
      'Put your iPhone and Windows PC on the exact same Wi-Fi network (5 GHz recommended for gaming).',
      'Inside ADDAM Windows App, open Wi-Fi & AirPlay and click Start AirPlay Receiver.',
      'On your iPhone: swipe down Control Center → tap Screen Mirroring → select ADDAM FOR GAMERS.',
    ],
    trouble: [
      { q: 'ADDAM is not listed under Screen Mirroring', a: 'Make sure PC and iPhone are on the same router (not a guest network with AP isolation). Allow uxplay through Windows Firewall.' },
      { q: 'It connects but stutters during gaming', a: 'Switch to 5 GHz Wi-Fi near your router, or plug in a USB cable for rock-solid zero-lag mirroring.' },
    ],
  },
  'android-usb': {
    title: 'Android over USB',
    subtitle: 'Fastest option for BGMI, Free Fire, COD Mobile — 60 to 120 FPS with internal game audio.',
    liveNote: 'Android USB mirror is live with low latency and zero watermark.',
    troubleHeading: "Android won't connect over USB?",
    steps: [
      'Enable Developer Options on your phone (see brand tip above) and switch ON USB Debugging.',
      'Connect your phone to the PC using a data-capable USB cable.',
      'Tap "Allow USB debugging" on your phone, then click Start Mirror in ADDAM Windows App.',
    ],
    trouble: [
      { q: 'Device shows as Unauthorized', a: 'Unplug and replug the cable, unlock your phone screen, check "Always allow from this computer", and tap Allow.' },
      { q: 'No game audio on PC', a: 'Make sure Forward Game Audio is checked in ADDAM Windows App (supported on Android 11+).' },
    ],
  },
  'android-wifi': {
    title: 'Android over Wi-Fi',
    subtitle: 'Wireless ADB or browser pairing on your local 5 GHz Wi-Fi.',
    liveNote: 'Your Android phone is connected wirelessly over your local Wi-Fi.',
    troubleHeading: "Android won't connect over Wi-Fi?",
    steps: [
      'Connect your Android phone and Windows PC to the same 5 GHz Wi-Fi network.',
      'Find your phone IP address in Settings → About phone → Status (or Wi-Fi details).',
      'In ADDAM Windows App → Wi-Fi & AirPlay, enter the phone IP and click Connect Wi-Fi ADB.',
    ],
    trouble: [
      { q: 'Connection refused on port 5555', a: 'Plug in via USB once and enable Wi-Fi ADB from ADDAM, or pair using Wireless Debugging inside Developer Options.' },
      { q: 'Audio or frame drops on Wi-Fi', a: 'Lower bitrate to 8 Mbps in the Windows app preset menu, or switch to USB cable for competitive matches.' },
    ],
  },
};

const helpState = { os: 'ios', conn: 'usb' };

function renderHelp() {
  const key = `${helpState.os}-${helpState.conn}`;
  const guide = HELP_GUIDES[key];
  if (!guide) return;

  document.querySelectorAll('[data-os]').forEach((b) => b.classList.toggle('active', b.dataset.os === helpState.os));
  document.querySelectorAll('[data-conn]').forEach((b) => b.classList.toggle('active', b.dataset.conn === helpState.conn));

  const brandBox = document.getElementById('android-brand-box');
  brandBox.hidden = helpState.os !== 'android';

  document.getElementById('help-title').textContent = guide.title;
  document.getElementById('help-subtitle').textContent = guide.subtitle;
  document.getElementById('help-live-note').textContent = guide.liveNote;
  document.getElementById('trouble-heading').textContent = guide.troubleHeading;

  document.getElementById('help-steps').innerHTML = guide.steps
    .map((text, idx) => `<li><span class="step-idx">0${idx + 1}</span><span>${text}</span></li>`)
    .join('');

  document.getElementById('trouble-accordion').innerHTML = guide.trouble
    .map((item, i) => `<details${i === 0 ? ' open' : ''}><summary>${item.q}</summary><p>${item.a}</p></details>`)
    .join('');
}

async function checkServerHealth() {
  const dot = document.getElementById('server-dot');
  const label = document.getElementById('server-label');
  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      dot.classList.add('online');
      label.textContent = 'Local Server Live';
      return;
    }
  } catch {
    // static mode
  }
  label.textContent = 'Preview Mode';
}

document.addEventListener('DOMContentLoaded', () => {
  const brandSelect = document.getElementById('android-brand-select');
  const brandTip = document.getElementById('brand-tip');
  const updateTip = () => (brandTip.textContent = BRAND_TIPS[brandSelect.value] || '');
  brandSelect.addEventListener('change', updateTip);
  updateTip();

  document.querySelectorAll('[data-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      helpState.os = btn.dataset.os;
      renderHelp();
    });
  });

  document.querySelectorAll('[data-conn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      helpState.conn = btn.dataset.conn;
      renderHelp();
    });
  });

  document.querySelectorAll('.mode-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.mode-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      helpState.os = card.dataset.helpOs;
      helpState.conn = card.dataset.helpConn;
      renderHelp();
      document.getElementById('help').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Splash screen reveal
  const splash = document.getElementById('splash-screen');
  if (splash) {
    setTimeout(() => splash.classList.add('hide'), 1050);
  }

  // Full 3-tab Auth modal (Sign in / Create account / Forgot password)
  const modal = document.getElementById('signin-modal');
  const authTitle = document.getElementById('signin-title');
  const authSub = document.getElementById('auth-sub');
  const nameWrap = document.getElementById('auth-name-wrap');
  const passWrap = document.getElementById('auth-pass-wrap');
  const submitBtn = document.getElementById('auth-submit-btn');
  const msgEl = document.getElementById('signin-msg');
  let activeAuth = 'login';

  function setAuthMode(mode) {
    activeAuth = mode;
    document.querySelectorAll('.auth-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.auth === mode);
    });
    if (mode === 'login') {
      authTitle.textContent = 'Sign in';
      authSub.textContent = 'First 1 month FREE · Zero watermark for all gamers.';
      nameWrap.hidden = true;
      passWrap.hidden = false;
      submitBtn.textContent = 'Sign in';
    } else if (mode === 'signup') {
      authTitle.textContent = 'Create account';
      authSub.textContent = 'Join ADDAM Free Edition — lifetime Pro opens next month.';
      nameWrap.hidden = false;
      passWrap.hidden = false;
      submitBtn.textContent = 'Create account';
    } else {
      authTitle.textContent = 'Forgot password';
      authSub.textContent = 'Enter your email to receive a password reset link.';
      nameWrap.hidden = true;
      passWrap.hidden = true;
      submitBtn.textContent = 'Send reset link';
    }
    msgEl.textContent = 'Month 1 is FREE — no account required to mirror today.';
  }

  document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => setAuthMode(tab.dataset.auth));
  });
  document.getElementById('link-to-signup').addEventListener('click', () => setAuthMode('signup'));
  document.getElementById('link-to-forgot').addEventListener('click', () => setAuthMode('forgot'));

  document.getElementById('btn-open-signin').addEventListener('click', () => {
    setAuthMode('login');
    modal.hidden = false;
  });
  document.getElementById('btn-close-signin').addEventListener('click', () => (modal.hidden = true));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.hidden = true;
  });
  document.getElementById('signin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim();
    if (activeAuth === 'forgot') {
      msgEl.textContent = `Password reset flow queued for ${email} (connect Firebase Auth in Phase 2).`;
    } else if (activeAuth === 'signup') {
      msgEl.textContent = `Account ready for ${email}! First month mirroring is FREE with zero watermark.`;
    } else {
      msgEl.textContent = `Signed in as ${email} (preview mode — Month 1 FREE unlocked!).`;
    }
  });

  // Download edition toggle (ADDAM Mirror / ADDAM Studio)
  const EDITION_COPY = {
    mirror: {
      desc: 'The full ADDAM desktop app — installer for Windows 10 and 11 with Android USB, iOS wired USB, AirPlay & OBS WebSocket.',
      btn: 'Download for Windows',
    },
    studio: {
      desc: 'Streamer edition preset with multi-device clean output windows, OBS WebSocket v5 auto-scenes, and Spout2 / NDI workflows.',
      btn: 'Get ADDAM Studio',
    },
  };
  document.querySelectorAll('[data-edition]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-edition]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const copy = EDITION_COPY[btn.dataset.edition];
      if (copy) {
        document.getElementById('dl-win-desc').textContent = copy.desc;
        document.getElementById('dl-win-btn').textContent = copy.btn;
      }
    });
  });

  // System requirements collapse toggle
  const sysBtn = document.getElementById('btn-sysreq-toggle');
  const sysPanel = document.getElementById('sysreq-panel');
  const sysChev = document.getElementById('sysreq-chev');
  sysBtn.addEventListener('click', () => {
    const isHidden = !sysPanel.hidden;
    sysPanel.hidden = isHidden;
    sysBtn.setAttribute('aria-expanded', String(!isHidden));
    sysChev.textContent = isHidden ? '⌄' : '⌃';
  });

  renderHelp();
  checkServerHealth();
});
