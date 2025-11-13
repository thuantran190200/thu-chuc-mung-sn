// Lấy các phần tử DOM
const openBtn = document.getElementById('openBtn');
const closeBtn = document.getElementById('closeBtn');
const closeGreeting = document.getElementById('closeGreeting');
const modal = document.getElementById('modal');
const envelope = document.getElementById('envelope');
const letter = document.getElementById('letter');
const surpriseImg = document.getElementById('surpriseImg');

// Web Audio setup (synthesized melody) --------------------------------------------------
let audioCtx = null;
let masterGain = null;
let activeOscillators = [];

function ensureAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.12; // gentle default volume for birthday melody
        masterGain.connect(audioCtx.destination);
    }
}

// Play a short sequence of notes (melody) using simple oscillators
function playDefaultMelody() {
    try {
        ensureAudioContext();
        const now = audioCtx.currentTime;
        // simple melody (frequencies in Hz) with durations
        // "Happy Birthday" melody in key of C (frequencies in Hz)
        // Notes: G4 G4 A4 G4 C5 B4 | G4 G4 A4 G4 D5 C5 | G4 G4 G5 E5 C5 B4 A4 | F5 F5 E5 C5 D5 C5
        const melody = [
            [392.00, 0.4], [392.00, 0.4], [440.00, 0.6], [392.00, 0.6], [523.25, 0.6], [493.88, 0.8],
            [392.00, 0.4], [392.00, 0.4], [440.00, 0.6], [392.00, 0.6], [587.33, 0.6], [523.25, 0.8],
            [392.00, 0.4], [392.00, 0.4], [783.99, 0.6], [659.25, 0.6], [523.25, 0.6], [493.88, 0.6], [440.00, 0.8],
            [698.46, 0.4], [698.46, 0.4], [659.25, 0.6], [523.25, 0.6], [587.33, 0.6], [523.25, 0.8]
        ];

        let t = now + 0.05;
        activeOscillators = [];

        melody.forEach(([freq, dur], i) => {
            const osc = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            // gentle timbre
            osc.type = 'triangle';
            osc.frequency.value = freq;
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(1, t + 0.01);
            g.gain.linearRampToValueAtTime(0.001, t + dur - 0.02);
            osc.connect(g);
            g.connect(masterGain);
            osc.start(t);
            osc.stop(t + dur + 0.02);
            activeOscillators.push(osc);
            t += dur;
        });
    } catch (err) {
        console.warn('WebAudio play failed', err);
    }
}

function stopDefaultMelody() {
    try {
        if (!audioCtx) return;
        // stop and disconnect any active oscillators
        activeOscillators.forEach(osc => {
            try { osc.stop(); } catch (e) { /* ignore */ }
            try { osc.disconnect(); } catch (e) { /* ignore */ }
        });
        activeOscillators = [];
        // optionally fade out masterGain
        if (masterGain) {
            try { masterGain.gain.cancelScheduledValues(audioCtx.currentTime); } catch (e) {}
            masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
        }
    } catch (err) { /* ignore */ }
}

// Hành vi: nút mở hộp thư bật nắp phong thư và hiển thị bức thư (không mở modal ngay)
if (openBtn) {
    openBtn.addEventListener('click', function(e) {
        // hiệu ứng ripple
        try { createRipple(e); } catch (err) { /* ignore */ }

        if (!envelope) return;
        // thêm class opened để bật nắp
        envelope.classList.add('opened');
        // cho trợ năng
        if (letter) letter.setAttribute('aria-hidden', 'false');

        // cập nhật text nút thành gợi ý và khóa button
        openBtn.textContent = '📬 Đã mở hộp thư — nhấp vào bức thư để đọc';
        openBtn.disabled = true;
    });
}

// Nhấp vào bức thư sẽ mở modal để đọc nội dung
if (letter) {
    letter.addEventListener('click', function() {
        modal.classList.add('show');
        createConfetti();

        // Hiện ảnh bất ngờ (aria) và phát nhạc nếu có
        try {
            if (surpriseImg) {
                surpriseImg.setAttribute('aria-hidden', 'false');
                // ensure CSS fade-in triggered by .modal.show
            }
            // Play synthesized melody via WebAudio (created on user interaction)
            playDefaultMelody();
        } catch (err) {
            console.error('Error playing surprise audio or showing image', err);
        }
    });
}

// (no manual audio controls needed: WebAudio melody is synthesized)

// Đóng modal khi nhấn dấu X
closeBtn.addEventListener('click', function() {
    modal.classList.remove('show');
    // Stop synthesized audio and hide image
    try {
        stopDefaultMelody();
        if (surpriseImg) {
            surpriseImg.setAttribute('aria-hidden', 'true');
        }
    } catch (err) { /* ignore */ }
});

// Đóng modal khi nhấn nút "Cảm ơn"
closeGreeting.addEventListener('click', function() {
    modal.classList.remove('show');
    try {
        stopDefaultMelody();
        if (surpriseImg) {
            surpriseImg.setAttribute('aria-hidden', 'true');
        }
    } catch (err) { /* ignore */ }
});

// Đóng modal khi nhấn ngoài modal-content
window.addEventListener('click', function(e) {
    if (e.target === modal) {
        modal.classList.remove('show');
        try {
            stopDefaultMelody();
            if (surpriseImg) {
                surpriseImg.setAttribute('aria-hidden', 'true');
            }
        } catch (err) { /* ignore */ }
    }
});

// Tạo hiệu ứng confetti (pháo hoa kỷ niệm)
function createConfetti() {
    const confettiPieces = 50;
    const colors = ['#FF6B6B', '#667eea', '#764ba2', '#FFD93D', '#6BCB77'];
    
    for (let i = 0; i < confettiPieces; i++) {
        const confetti = document.createElement('div');
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.width = Math.random() * 8 + 5 + 'px';
        confetti.style.height = Math.random() * 8 + 5 + 'px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        confetti.style.position = 'fixed';
        confetti.style.zIndex = '1001';
        confetti.style.pointerEvents = 'none';
        
        document.body.appendChild(confetti);
        
        // Tạo animation
        const duration = Math.random() * 2 + 2;
        const xMove = (Math.random() - 0.5) * 200;
        const rotation = Math.random() * 360;
        
        confetti.animate([
            {
                transform: `translate(0, 0) rotate(0deg)`,
                opacity: 1
            },
            {
                transform: `translate(${xMove}px, ${window.innerHeight + 20}px) rotate(${rotation}deg)`,
                opacity: 0
            }
        ], {
            duration: duration * 1000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        });
        
        // Xóa confetti sau khi animation kết thúc
        setTimeout(() => {
            confetti.remove();
        }, duration * 1000);
    }
}

// Thêm hiệu ứng hover cho nút
openBtn.addEventListener('mouseenter', function() {
    this.style.transform = 'scale(1.05)';
});

openBtn.addEventListener('mouseleave', function() {
    this.style.transform = 'scale(1)';
});

// Tạo hiệu ứng ripple khi nhấn nút
function createRipple(e) {
    const button = e.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Khởi tạo
console.log('🎉 Trang web chúc mừng sinh nhật đã sẵn sàng!');
