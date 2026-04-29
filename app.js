// --- QUESTIONS ---
const QUESTIONS = [
    {
        q: "Your morning energy?",
        opts: [
            "I'm a sunrise person",
            "I need 3 alarms",
            "What is morning",
            "Depends on the existential dread levels"
        ]
    },
    {
        q: "Pick a superpower:",
        opts: [
            "Read minds",
            "Time travel",
            "Invisibility",
            "Unlimited energy (I'd finally reply to emails)"
        ]
    },
    {
        q: "Your biggest life regret?",
        opts: [
            "A career path not taken",
            "A person I let go",
            "Something I said",
            "Not sleeping more"
        ]
    },
    {
        q: "You in a crisis:",
        opts: [
            "Calm strategist",
            "Panic then solve",
            "Denial then accept",
            "I become a different person"
        ]
    },
    {
        q: "Your relationship with money:",
        opts: [
            "Saver",
            "Spender",
            "Investor",
            "It's complicated"
        ]
    },
    {
        q: "Ideal environment:",
        opts: [
            "Loud, chaotic city",
            "Small town peace",
            "Remote mountains",
            "Honestly just my bed"
        ]
    },
    {
        q: "If you could restart one thing:",
        opts: [
            "Education",
            "Relationships",
            "Career",
            "My sleeping schedule"
        ]
    }
];

// --- AUDIO LOGIC ---
let audioCtx;
let isMuted = true;
let synthNodes = [];

function initAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Ambient sci-fi drone
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.value = 110; // A2
    osc2.frequency.value = 110.5; // Slight detune for beating
    
    gainNode.gain.value = 0.1;
    
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc1.start();
    osc2.start();
    synthNodes.push(osc1, osc2, gainNode);
    isMuted = false;
    
    // Glitch loop
    setInterval(() => {
        if (!isMuted && Math.random() > 0.6) playGlitch();
    }, 8000);
}

function playGlitch() {
    if (!audioCtx || isMuted) return;
    const bufferSize = audioCtx.sampleRate * 0.05; // 50ms
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1000;
    
    const noiseGain = audioCtx.createGain();
    noiseGain.gain.value = 0.05;
    
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    noise.start();
}

function playPortalSweep() {
    if (!audioCtx || isMuted) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(2000, audioCtx.currentTime + 1);
    
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 1);
}

document.querySelectorAll('#btn-mute').forEach(btn => {
    btn.addEventListener('click', () => {
        if (!audioCtx) initAudio();
        else {
            isMuted = !isMuted;
            const gn = synthNodes[2];
            if (gn) gn.gain.rampToValueAtTime(isMuted ? 0 : 0.1, audioCtx.currentTime + 0.1);
        }
        btn.textContent = isMuted ? '🔇' : '🔊';
    });
});

// --- QUIZ LOGIC (index.html) ---
if (document.getElementById('quiz-page')) {
    let currentQ = 0;
    let answers = [];
    let selectedOption = -1;

    const qText = document.getElementById('question-text');
    const optsContainer = document.getElementById('options-container');
    const btnNext = document.getElementById('btn-next');
    const progBar = document.getElementById('progress-bar');
    
    // Init Progress
    for (let i = 0; i < QUESTIONS.length; i++) {
        const dot = document.createElement('div');
        dot.className = 'dot';
        progBar.appendChild(dot);
    }

    function renderQuestion() {
        if (currentQ >= QUESTIONS.length) {
            finishQuiz();
            return;
        }

        const q = QUESTIONS[currentQ];
        qText.textContent = q.q;
        optsContainer.innerHTML = '';
        selectedOption = -1;
        btnNext.disabled = true;

        q.opts.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = opt;
            btn.addEventListener('click', () => {
                document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                selectedOption = idx;
                btnNext.disabled = false;
                if (!audioCtx) initAudio();
            });
            optsContainer.appendChild(btn);
        });

        // Update progress dots
        document.querySelectorAll('.dot').forEach((d, i) => {
            if (i === currentQ) d.classList.add('active');
            else if (i < currentQ) d.classList.add('active'); // keep past dots active
        });

        // Slide in animation
        gsap.fromTo("#quiz-card", { x: 100, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4 });
    }

    btnNext.addEventListener('click', () => {
        if (selectedOption !== -1) {
            answers.push(`${QUESTIONS[currentQ].q} -> ${QUESTIONS[currentQ].opts[selectedOption]}`);
            
            // Easter egg check
            if (currentQ === QUESTIONS.length - 1) {
                const allD = answers.every(a => a.includes(QUESTIONS[0].opts[3]) || a.includes("energy") || a.includes("sleep") || a.includes("bed"));
                if (allD) sessionStorage.setItem('easterEgg', 'true');
                else sessionStorage.setItem('easterEgg', 'false');
            }

            gsap.to("#quiz-card", { x: -100, opacity: 0, duration: 0.3, onComplete: () => {
                currentQ++;
                renderQuestion();
            }});
        }
    });

    function finishQuiz() {
        sessionStorage.setItem('parallel_answers', JSON.stringify(answers));
        
        // Portal swallow animation
        const portal = document.querySelector('.portal-circle');
        gsap.to(portal, { scale: 20, duration: 1, ease: "power2.in" });
        gsap.to("body", { opacity: 0, duration: 1, delay: 0.5, onComplete: () => {
            window.location.href = 'parallel.html';
        }});
        playPortalSweep();
    }

    renderQuestion();
}

// --- PARALLEL LOGIC (parallel.html) ---
if (document.getElementById('parallel-page')) {
    initAudio();

    async function loadParallel() {
        const answersStr = sessionStorage.getItem('parallel_answers');
        if (!answersStr) {
            window.location.href = 'index.html';
            return;
        }

        const isEasterEgg = sessionStorage.getItem('easterEgg') === 'true';

        let prompt = `You are a parallel universe narrator. Given this person's quiz answers: ${answersStr}, generate their parallel self — the life they would have had if key choices went differently. Reply ONLY in JSON format. JSON must be valid: {"parallelName": "altered generic name", "tagline": "their parallel life in one sentence", "career": "Job Title: 30 word description", "city": "fictional or real city", "quirks": ["quirk 1", "quirk 2", "quirk 3"], "morningRoutine": "parallel morning routine (40 words)", "biggestSecret": "intriguing secret", "favoritePhrase": "catchphrase", "divergencePoint": "The exact moment both selves split (1 specific event)", "convergence": "One thing that remains the same across both universes"}`;
        
        if (isEasterEgg) {
            prompt = `Given answers: ${answersStr}. Reply ONLY in JSON format. The parallelName must be "The Sleeper". The career is "Professional Bed Tester: They get paid to stay in bed.". The divergence point is "The alarm clock was never invented". Every detail must relate to sleeping, staying in bed, and thriving effortlessly while asleep. Follow exact JSON structure.`;
        }

        try {
            playPortalSweep();
            // Glitch flashes
            for(let i=0; i<3; i++) {
                setTimeout(() => {
                    document.body.style.backgroundColor = "white";
                    setTimeout(() => document.body.style.backgroundColor = "var(--bg-dark)", 50);
                }, Math.random() * 800 + 200);
            }

            const response = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`);
            const text = await response.text();
            
            let data;
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            try {
                data = JSON.parse(jsonMatch ? jsonMatch[0] : text);
                if (!data || typeof data !== 'object' || (!data.parallelName && !data.career)) {
                    throw new Error("Invalid JSON structure");
                }
            } catch (e) {
                console.warn("JSON parse failed, trying regex fallback");
                data = {
                    parallelName: (text.match(/["']?parallelName["']?\s*:\s*["']([\s\S]*?)["']\s*(?:,|})/i) || [null, "Aethel"])[1],
                    tagline: (text.match(/["']?tagline["']?\s*:\s*["']([\s\S]*?)["']\s*(?:,|})/i) || [null, "Wandering the silicon desert."])[1],
                    career: (text.match(/["']?career["']?\s*:\s*["']([\s\S]*?)["']\s*(?:,|})/i) || [null, "Data Archaeologist: unearthing deleted memories."])[1],
                    city: (text.match(/["']?city["']?\s*:\s*["']([\s\S]*?)["']\s*(?:,|})/i) || [null, "Neo-Reykjavik"])[1],
                    quirks: ["Drinks hot water", "Talks to servers", "Never blinks"],
                    morningRoutine: (text.match(/["']?morningRoutine["']?\s*:\s*["']([\s\S]*?)["']\s*(?:,|})/i) || [null, "Wakes up before the simulated sun. Brews synthetic coffee."])[1],
                    biggestSecret: (text.match(/["']?biggestSecret["']?\s*:\s*["']([\s\S]*?)["']\s*(?:,|})/i) || [null, "They know this is a simulation."])[1],
                    favoritePhrase: (text.match(/["']?favoritePhrase["']?\s*:\s*["']([\s\S]*?)["']\s*(?:,|})/i) || [null, "File not found."])[1],
                    divergencePoint: (text.match(/["']?divergencePoint["']?\s*:\s*["']([\s\S]*?)["']\s*(?:,|})/i) || [null, "That one Tuesday in 2014 when you turned left instead of right."])[1],
                    convergence: (text.match(/["']?convergence["']?\s*:\s*["']([\s\S]*?)["']\s*(?:,|})/i) || [null, "You both still hate Mondays."])[1]
                };
            }

            // Normalize array
            if (typeof data.quirks === 'string') {
                try { data.quirks = JSON.parse(data.quirks); } 
                catch(e) { data.quirks = data.quirks.replace(/[\[\]"']/g, '').split(',').map(s=>s.trim()); }
            }

            const normData = {
                parallelName: data.parallelName || "Aethel",
                tagline: data.tagline || "Wandering the silicon desert.",
                career: data.career || "Data Archaeologist: unearthing deleted memories from old hard drives.",
                city: data.city || "Neo-Reykjavik",
                quirks: Array.isArray(data.quirks) && data.quirks.length >= 1 ? data.quirks : ["Drinks hot water", "Talks to servers", "Never blinks"],
                morningRoutine: data.morningRoutine || "Wakes up before the simulated sun. Brews synthetic coffee. Stares into the void.",
                biggestSecret: data.biggestSecret || "They know this is a simulation.",
                favoritePhrase: data.favoritePhrase || "File not found.",
                divergencePoint: data.divergencePoint || "That one Tuesday in 2014 when you turned left instead of right.",
                convergence: data.convergence || "You both still hate Mondays."
            };

            renderData(normData);

        } catch (err) {
            console.error(err);
            alert("Dimensional rift unstable. Please try again.");
            window.location.href = 'index.html';
        }
    }

    function renderData(data) {
        // Hide loader
        gsap.to("#loading-screen", { opacity: 0, duration: 0.5, onComplete: () => {
            document.getElementById('loading-screen').classList.add('hidden');
            document.getElementById('content-screen').classList.remove('hidden');
            gsap.from("#content-screen section", { y: 30, opacity: 0, duration: 0.8, stagger: 0.2 });
        }});

        document.getElementById('p-name').textContent = data.parallelName || "Unknown Entity";
        document.getElementById('p-name').setAttribute('data-text', data.parallelName || "Unknown Entity");
        document.getElementById('p-tagline').textContent = `"${data.tagline}"`;
        document.getElementById('p-divergence').textContent = data.divergencePoint;
        
        const careerParts = (data.career || "").split(':');
        document.getElementById('p-career-title').textContent = careerParts[0] || "Unknown Role";
        document.getElementById('p-career-desc').textContent = careerParts.slice(1).join(':') || data.career;
        
        document.getElementById('p-city').textContent = data.city;
        
        const qList = data.quirks || ["???", "???", "???"];
        document.getElementById('q1').textContent = qList[0] || "";
        document.getElementById('q2').textContent = qList[1] || "";
        document.getElementById('q3').textContent = qList[2] || "";

        document.getElementById('p-secret').textContent = data.biggestSecret;
        document.getElementById('p-convergence').textContent = `"${data.convergence}"`;
        document.getElementById('p-phrase').textContent = `"${data.favoritePhrase}"`;

        // Typewriter effect for morning routine
        const routine = data.morningRoutine || "Loading routine...";
        const mEl = document.getElementById('p-morning');
        let mIdx = 0;
        const iv = setInterval(() => {
            mEl.textContent += routine.charAt(mIdx);
            mIdx++;
            if (mIdx >= routine.length) clearInterval(iv);
        }, 50);

        // Download card mapping
        document.getElementById('dl-name').textContent = data.parallelName;
        document.getElementById('dl-tagline').textContent = data.tagline;
        document.getElementById('dl-div-text').textContent = data.divergencePoint;
    }

    document.getElementById('btn-reveal').addEventListener('click', (e) => {
        document.getElementById('p-secret').classList.add('revealed');
        e.target.style.display = 'none';
        playGlitch();
    });

    document.getElementById('btn-download').addEventListener('click', () => {
        html2canvas(document.getElementById('download-card'), {
            backgroundColor: '#0f172a',
            scale: 2
        }).then(canvas => {
            const link = document.createElement('a');
            link.download = 'parallel-self.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    });

    // Scroll effect for RGB split
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        const glitchTexts = document.querySelectorAll('.glitch-text');
        glitchTexts.forEach(el => {
            const intensity = Math.min(y / 100, 10);
            el.style.textShadow = `${intensity}px 0 0 rgba(255,0,0,0.75), -${intensity/2}px -2px 0 rgba(0,255,0,0.75), -2px ${intensity}px 0 rgba(0,0,255,0.75)`;
        });
    });

    loadParallel();
}
