import './style.css'

// ===========================
// CHATBOT AI AGENT SYSTEM
// ===========================

// DOM Elements
const chatTrigger = document.getElementById('chat-trigger');
const chatWindow = document.getElementById('chat-window');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatBody = document.getElementById('chat-body');
const chatStatus = document.getElementById('chat-status');
const clearChatBtn = document.getElementById('clear-chat');

let chatOpen = false;
let conversationHistory = [];

// ===========================
// AI KNOWLEDGE BASE
// ===========================
const aiKnowledgeBase = [
  {
    patterns: ['register', 'registration', 'sign up', 'how to register', 'how do i vote'],
    answer: "Great question! Registration is the foundation of voting in India. You need to be on the electoral roll in your constituency. Most registration can be done online through the Election Commission of India.",
    actions: [
      { label: "Check Registration Status", url: "https://www.eci.gov.in/voter-helpline-app", emoji: "✓" }
    ],
    followUp: "Are you looking to register for the first time, or check your current status?"
  },
  {
    patterns: ['deadline', 'when', 'date', 'how long', 'registration deadline'],
    answer: "Deadlines are crucial in Indian elections! Once elections are announced, the Election Commission sets a deadline for voter registration. The exact dates vary with each election. You can check the current election schedule on the ECI website.",
    actions: [
      { label: "Check Election Schedule", url: "https://www.eci.gov.in/", emoji: "📅" }
    ],
    followUp: "Would you like to know about the current election dates?"
  },
  {
    patterns: ['ballot', 'research', 'candidates', 'who is running', 'contesting'],
    answer: "Knowledge is power! You can find information about candidates contesting from your constituency on the ECI website. Know their background, credentials, and election promises before voting.",
    actions: [
      { label: "View Candidates", url: "https://www.eci.gov.in/", emoji: "📋" }
    ],
    followUp: "Want to search for candidates in your constituency?"
  },
  {
    patterns: ['polling', 'where', 'place', 'location', 'voting location', 'poll', 'polling station'],
    answer: "Finding your polling station is easy! Your polling location is determined by your voter ID and address in the electoral roll. You can locate your polling station using the ECI polling station locator.",
    actions: [
      { label: "Find Polling Station", url: "https://www.eci.gov.in/polling-station-locator", emoji: "📍" }
    ],
    followUp: "Do you have your voter ID or registered address handy?"
  },
  {
    patterns: ['id', 'identification', 'documents', 'voter id', 'what do i need', 'bring', 'form 6', 'form 8'],
    answer: "To vote in India, you can use a valid voter ID (EPIC card), Aadhaar card, driving license, or passport. Make sure your identification is valid. Some ID forms may be required for registration.",
    actions: [
      { label: "Check Valid IDs", url: "https://www.eci.gov.in/about/constitutional-framework", emoji: "🆔" }
    ],
    followUp: "Do you have a voter ID? I can help guide you through the voting process."
  },
  {
    patterns: ['early vote', 'postal ballot', 'absentee', 'voting by mail', 'vote from abroad'],
    answer: "Yes! In India, if you're away from your constituency on voting day, you can apply for postal ballot or vote via proxy. Non-resident Indians can also vote from abroad through postal ballot.",
    actions: [
      { label: "Postal Ballot Info", url: "https://www.eci.gov.in/", emoji: "📮" }
    ],
    followUp: "Will you be away from your constituency on voting day?"
  },
  {
    patterns: ['timeline', 'when is election', 'election date', 'general election', 'lok sabha', 'state election'],
    answer: "Indian elections are a grand democratic festival! The election process includes announcement, notification, campaigning, polling across phases, counting, and declaration of results. The Election Commission sets the specific timeline for each election.",
    actions: [],
    followUp: "Interested in learning more about any specific phase of the election?"
  },
  {
    patterns: ['first time', 'new voter', 'never voted', 'first election'],
    answer: "Welcome to Indian democracy! I'm excited to help you vote for the first time. The process is straightforward: register on the electoral roll, research candidates, find your polling station, and cast your vote!",
    actions: [
      { label: "First Time Voter Guide", url: "https://www.eci.gov.in/voter-helpline-app", emoji: "🎯" }
    ],
    followUp: "Let's start with registering you as a voter. Which state are you from?"
  },
  {
    patterns: ['eligible', 'can i vote', 'am i able', 'requirements', 'citizen', '18 years'],
    answer: "To vote in India, you must be: a citizen of India, at least 18 years old, not disqualified by law, and a resident of your constituency. NRIs (Non-Resident Indians) can vote from abroad through postal ballot.",
    actions: [
      { label: "Eligibility Requirements", url: "https://www.eci.gov.in/voter-helpline-app", emoji: "✅" }
    ],
    followUp: "Do you meet these basic requirements?"
  }
];

// ===========================
// MESSAGE RENDERING
// ===========================
function addMessage(text, isAi = true, actions = [], isTyping = false) {
  const msg = document.createElement('div');
  msg.className = `message ${isAi ? 'message-ai' : 'message-user'}`;
  
  const textNode = document.createElement('div');
  if (isTyping) {
    textNode.innerHTML = "<span>.</span><span>.</span><span>.</span>";
    msg.classList.add('thinking');
  } else {
    textNode.textContent = text;
  }
  msg.appendChild(textNode);

  // Add action buttons
  if (actions && actions.length > 0 && !isTyping) {
    const actionContainer = document.createElement('div');
    actionContainer.style.display = 'flex';
    actionContainer.style.flexDirection = 'column';
    actionContainer.style.gap = '0.5rem';
    actionContainer.style.marginTop = '0.8rem';

    actions.forEach(action => {
      const btn = document.createElement('a');
      btn.href = action.url;
      btn.target = "_blank";
      btn.className = "btn btn-primary";
      btn.style.display = "block";
      btn.style.fontSize = "0.75rem";
      btn.style.textAlign = "center";
      btn.style.padding = "0.6rem 0.8rem";
      btn.textContent = `${action.emoji} ${action.label}`;
      actionContainer.appendChild(btn);
    });
    msg.appendChild(actionContainer);
  }

  chatBody.appendChild(msg);
  chatBody.scrollTop = chatBody.scrollHeight;
  return msg;
}

// ===========================
// AI RESPONSE LOGIC
// ===========================
function findBestMatch(userInput) {
  const input = userInput.toLowerCase();
  let bestMatch = null;
  let maxMatches = 0;

  for (const kb of aiKnowledgeBase) {
    let matches = 0;
    for (const pattern of kb.patterns) {
      if (input.includes(pattern.toLowerCase())) {
        matches++;
      }
    }
    if (matches > maxMatches) {
      maxMatches = matches;
      bestMatch = kb;
    }
  }

  return bestMatch;
}

function generateResponse(userInput) {
  const match = findBestMatch(userInput);
  
  if (match) {
    return {
      answer: match.answer,
      actions: match.actions,
      followUp: match.followUp
    };
  }

  // Fallback response
  return {
    answer: "I'm an Election Assistant AI specialized in helping citizens with voting information. I can help you with: registration, deadlines, ballot research, polling locations, voting methods, voter ID requirements, and election timelines.",
    actions: [
      { label: "View All Resources", url: "https://www.vote.org/", emoji: "🗳️" }
    ],
    followUp: "Try asking me about registration, deadlines, or how to find your polling place!"
  };
}

// ===========================
// CHAT EVENT HANDLERS
// ===========================
chatTrigger.addEventListener('click', () => {
  chatOpen = !chatOpen;
  chatWindow.style.display = chatOpen ? 'flex' : 'none';
  if (chatOpen) {
    chatInput.focus();
  }
});

clearChatBtn.addEventListener('click', () => {
  chatBody.innerHTML = `
    <div class="message message-ai">
      ✨ Chat history cleared! I'm ready to help you with any election questions.
    </div>
  `;
  conversationHistory = [];
});

function handleChat() {
  const userText = chatInput.value.trim();
  if (!userText) return;

  // Add user message
  addMessage(userText, false);
  conversationHistory.push({ role: 'user', content: userText });
  chatInput.value = '';
  chatInput.focus();

  // Show thinking state
  chatStatus.textContent = "🤔 Thinking...";
  const thinkingMsg = addMessage("", true, [], true);

  // Simulate processing time for better UX
  setTimeout(() => {
    chatBody.removeChild(thinkingMsg);
    chatStatus.textContent = "✓ Online & Ready to Help";

    const response = generateResponse(userText);
    addMessage(response.answer, true, response.actions);
    
    conversationHistory.push({ role: 'ai', content: response.answer });

    // Show follow-up suggestion
    if (response.followUp) {
      setTimeout(() => {
        const followUpMsg = document.createElement('div');
        followUpMsg.className = "message message-ai";
        followUpMsg.style.fontSize = "0.85rem";
        followUpMsg.style.color = "var(--text-dim)";
        followUpMsg.textContent = `💡 ${response.followUp}`;
        chatBody.appendChild(followUpMsg);
        chatBody.scrollTop = chatBody.scrollHeight;
      }, 500);
    }
  }, 800 + Math.random() * 400); // Random delay for natural feel
}

chatSend.addEventListener('click', handleChat);
chatInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleChat();
  }
});

// ===========================
// TIMELINE INTERACTIVITY
// ===========================
const timelineItems = document.querySelectorAll('.timeline-item');
const timelineDots = document.querySelectorAll('.timeline-dot');

timelineItems.forEach((item, index) => {
  // Add click handler to show details
  item.addEventListener('click', (e) => {
    if (e.target.closest('.timeline-dot')) {
      const stage = item.getAttribute('data-stage');
      const content = item.querySelector('.timeline-content');
      
      // Pulse effect on click
      content.style.animation = 'none';
      setTimeout(() => {
        content.style.animation = 'timelineItemPulse 0.5s ease-out';
      }, 10);
    }
  });

  // Add keyboard support
  item.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      item.click();
    }
  });
});

// Timeline item pulse animation
const style = document.createElement('style');
style.textContent = `
  @keyframes timelineItemPulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.02); }
    100% { transform: scale(1); }
  }
`;
document.head.appendChild(style);

// Scroll-based timeline activation
const timelineObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      entry.target.classList.add('timeline-active');
    }
  });
}, { threshold: 0.3 });

timelineItems.forEach((item) => {
  timelineObserver.observe(item);
});

// ===========================
// PAGE ANIMATIONS
// ===========================
const observerOptions = {
  threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

document.querySelectorAll('.timeline-item, .step-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'all 0.6s ease-out';
  observer.observe(el);
});

// ===========================
// ACTION BUTTON HANDLERS
// ===========================
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    if (btn.href && (btn.href.startsWith('http') || btn.href.startsWith('https'))) {
      // External links open normally
      return;
    }
    
    // Hash-based internal navigation
    if (btn.href && btn.href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(btn.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

// ===========================
// GREETING ON LOAD
// ===========================
window.addEventListener('load', () => {
  console.log('Election Assistant AI Loaded ✓');
});
