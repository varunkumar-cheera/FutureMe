/* --- Native Scroll Intersection Reveal System --- */
const observerOptions = {
    root: null,
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

document.querySelectorAll('.reveal').forEach(element => {
    observer.observe(element);
});

// App State Storage
let activeUserProfile = null;
let chatHistory = [];
let isGenerating = false;
let isChatting = false;

/**
 * Toast notification helper
 */
function showToast(message, isSuccess = true) {
    const toast = document.getElementById('toastNotification');
    const toastIcon = document.getElementById('toastIcon');
    const toastMessage = document.getElementById('toastMessage');
    
    toastIcon.innerText = isSuccess ? "✓" : "⚠️";
    toastIcon.style.color = isSuccess ? "#5e5ce6" : "#ff453a";
    toastMessage.innerText = message;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

/**
 * Form Submission handler
 */
async function generateFutureMe(event) {
    event.preventDefault();
    if (isGenerating) return;

    // Retrieve Form Values
    const name = document.getElementById('userName').value.trim();
    const age = document.getElementById('userAge').value;
    const goal = document.getElementById('userGoal').value.trim();
    const struggle = document.getElementById('userStruggle').value.trim();
    const timeline = document.getElementById('userTimeline').value.trim();
    const tone = document.getElementById('userTone').value;
    const errorState = document.getElementById('errorState');

    // Validation
    if (!name || !age || !goal || !struggle || !timeline || !tone) {
        errorState.innerText = "⚠️ Please fill out all configuration coordinates accurately before initializing template.";
        errorState.style.display = 'flex';
        return;
    }
    errorState.style.display = 'none';

    // Set UI State
    isGenerating = true;
    const form = document.getElementById('futureMeForm');
    const loading = document.getElementById('loadingState');
    const result = document.getElementById('resultState');
    const loadingText = document.getElementById('loadingText');
    const submitBtn = document.getElementById('submitFormBtn');

    form.style.display = 'none';
    loading.style.display = 'flex';
    submitBtn.disabled = true;

    // Loading Simulation Text loops
    const phaseShifts = [
        "Isolating present operational noise...",
        "Projecting linear future timeline matrices...",
        "Calibrating system alignment models...",
        "Establishing quantum temporal bridge..."
    ];
    
    let phaseIdx = 0;
    const textInterval = setInterval(() => {
        if(phaseIdx < phaseShifts.length) {
            loadingText.innerText = phaseShifts[phaseIdx];
            phaseIdx++;
        }
    }, 1200);

    try {
        activeUserProfile = {
            name,
            age,
            goal,
            struggle,
            oneYearVision: timeline,
            tone
        };

        const response = await fetch('/api/generate-futureme', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(activeUserProfile)
        });

        const resData = await response.json();
        clearInterval(textInterval);

        if (!response.ok || !resData.success) {
            throw new Error(resData.error || "Failed to generate FutureMe output.");
        }

        const data = resData.data;

        // Render Results
        document.getElementById('dynamicMessage').innerText = `“${data.message}”`;
        document.getElementById('dynamicIdentity').innerText = data.futureIdentity;
        document.getElementById('dynamicHabit').innerText = data.habit;
        document.getElementById('dynamicWarning').innerText = data.warning;
        document.getElementById('dynamicMantra').innerText = data.mantra;

        // Render Next 3 Moves
        const movesList = document.getElementById('dynamicMoves');
        movesList.innerHTML = '';
        if (Array.isArray(data.nextMoves)) {
            data.nextMoves.forEach(move => {
                const li = document.createElement('li');
                li.innerText = move;
                movesList.appendChild(li);
            });
        }

        // Setup Chat session parameters
        document.getElementById('chatHeader').innerText = `Temporal Session: ${name.toUpperCase()} <> FUTURE_${name.toUpperCase()}`;
        const chatBody = document.getElementById('chatBody');
        chatBody.innerHTML = '';
        
        // Populate chat with primary message to boot connection
        const initialBubble = document.createElement('div');
        initialBubble.className = 'chat-bubble future-me';
        initialBubble.innerText = `Hello ${name}. I am your future self speaking. ${data.message}`;
        chatBody.appendChild(initialBubble);
        
        // Initialize chat history array
        chatHistory = [
            { role: 'futureme', message: data.message }
        ];

        // Transitions
        loading.style.display = 'none';
        result.style.display = 'block';
        
        // Reveal chat sections
        const chatSection = document.getElementById('chat');
        chatSection.style.display = 'block';
        chatSection.classList.add('visible');
        document.getElementById('navChatLink').style.display = 'inline-block';

        // Trigger reveal observer again to match DOM changes
        observer.observe(chatSection);

        showToast("temporal matrix alignment complete.");

        // Scroll to results
        result.scrollIntoView({ behavior: 'smooth' });

    } catch (err) {
        console.error(err);
        clearInterval(textInterval);
        loading.style.display = 'none';
        form.style.display = 'block';
        submitBtn.disabled = false;
        
        errorState.innerText = `⚠️ FutureMe could not respond right now. Try again.`;
        errorState.style.display = 'flex';
        showToast("Connection handshake failed. Try again.", false);
    } finally {
        isGenerating = false;
    }
}

/**
 * Handle copy to clipboard action
 */
function copyResultToClipboard() {
    if (!activeUserProfile) return;

    const message = document.getElementById('dynamicMessage').innerText;
    const identity = document.getElementById('dynamicIdentity').innerText;
    const habit = document.getElementById('dynamicHabit').innerText;
    const warning = document.getElementById('dynamicWarning').innerText;
    const mantra = document.getElementById('dynamicMantra').innerText;

    const moves = [];
    document.querySelectorAll('#dynamicMoves li').forEach(li => moves.push(li.innerText));

    const formattedText = `--- FutureMe Quantum Alignment (${activeUserProfile.name}) ---
Tone: ${activeUserProfile.tone}

[MESSAGE FROM FUTURE ME]
${message}

[FUTURE IDENTITY]
${identity}

[NEXT 3 MOVES]
${moves.map((m, idx) => `${idx + 1}. ${m}`).join('\n')}

[DAILY HABIT]
${habit}

[FUTUREME WARNING]
${warning}

[DAILY MANTRA]
${mantra}

Generate yours at: ${window.location.origin}
`;

    navigator.clipboard.writeText(formattedText).then(() => {
        showToast("Result copied to clipboard!");
    }).catch(err => {
        console.error("Clipboard copy failed: ", err);
        showToast("Failed to copy to clipboard.", false);
    });
}

/**
 * Reset and regenerate form state
 */
function regenerateFutureMe() {
    activeUserProfile = null;
    chatHistory = [];
    
    document.getElementById('resultState').style.display = 'none';
    document.getElementById('chat').style.display = 'none';
    document.getElementById('navChatLink').style.display = 'none';
    
    const form = document.getElementById('futureMeForm');
    form.style.display = 'block';
    form.reset();
    
    const submitBtn = document.getElementById('submitFormBtn');
    submitBtn.disabled = false;
    
    document.getElementById('create').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Scroll to Chat interface
 */
function scrollToChat() {
    document.getElementById('chat').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Send Message to Temporal Chat route
 */
async function sendChatMessage(event) {
    event.preventDefault();
    if (isChatting || !activeUserProfile) return;

    const inputField = document.getElementById('chatInput');
    const question = inputField.value.trim();
    if (!question) return;

    // Reset Input Box
    inputField.value = '';
    isChatting = true;
    
    const chatBody = document.getElementById('chatBody');
    const sendBtn = document.getElementById('chatSendBtn');
    sendBtn.disabled = true;

    // 1. Append User Message Bubble
    const userBubble = document.createElement('div');
    userBubble.className = 'chat-bubble user';
    userBubble.innerText = question;
    chatBody.appendChild(userBubble);
    chatBody.scrollTop = chatBody.scrollHeight;

    // 2. Append Typing Indicator
    const typingBubble = document.createElement('div');
    typingBubble.className = 'chat-bubble future-me typing-indicator-bubble';
    typingBubble.innerHTML = `
        <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    chatBody.appendChild(typingBubble);
    chatBody.scrollTop = chatBody.scrollHeight;

    try {
        const response = await fetch('/api/chat-futureme', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userProfile: activeUserProfile,
                chatHistory: chatHistory.map(chat => ({
                    role: chat.role === 'futureme' ? 'futureme' : 'user',
                    message: chat.message
                })),
                question: question
            })
        });

        const resData = await response.json();
        
        // Remove typing indicator bubble
        typingBubble.remove();

        if (!response.ok || !resData.success) {
            throw new Error(resData.error || "Failed to fetch response.");
        }

        // 3. Append FutureMe reply bubble
        const replyBubble = document.createElement('div');
        replyBubble.className = 'chat-bubble future-me';
        replyBubble.innerText = resData.reply;
        chatBody.appendChild(replyBubble);
        
        // Update Local History State
        chatHistory.push({ role: 'user', message: question });
        chatHistory.push({ role: 'futureme', message: resData.reply });

    } catch (err) {
        console.error(err);
        typingBubble.remove();
        
        const errorBubble = document.createElement('div');
        errorBubble.className = 'chat-bubble future-me';
        errorBubble.style.color = '#ff453a';
        errorBubble.innerText = "Temporal static detected. FutureMe could not respond right now. Try again.";
        chatBody.appendChild(errorBubble);
        
        showToast("Temporal message failed to transmit.", false);
    } finally {
        isChatting = false;
        sendBtn.disabled = false;
        chatBody.scrollTop = chatBody.scrollHeight;
    }
}

/**
 * Handle global link/share button action
 */
function triggerShare() {
    const textToCopy = `Bridge across timelines. Meet the version of you who already made it on FutureMe: ${window.location.origin}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
        showToast("Share link copied to clipboard!");
    }).catch(() => {
        showToast("Failed to copy link.", false);
    });
}
