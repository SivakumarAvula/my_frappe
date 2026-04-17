/* ============================================================
   Frappe v15 AI Assistant — frappe_v15_ai_assistant.js
   Place at: apps/details/details/public/js/frappe_v15_ai_assistant.js
   ============================================================ */
 
frappe.provide('frappe_v15.ai');
console.log('Frappe 15 AI Assistant: File loaded successfully');

 
frappe_v15.ai.Assistant = class {
  constructor() {
    this.open = false;
    this.textMode = false;
    this.chatActive = false;
    this.history = []; // for Claude API multi-turn
    this.render();
    this.bind();
  }
 
  /* ── BUILD DOM ── */
  render() {
    // Remove if already exists (hot reload)
    $('#fv15-ai-trigger, #fv15-ai-panel').remove();
 
    // Floating trigger button
    $('body').append(`
      <button id="fv15-ai-trigger" title="AI Assistant">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10
                   10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
          <path d="M9 2h6v2H9zm0 18h6v2H9z" opacity=".4"/>
          <circle cx="12" cy="12" r="3" opacity=".6"/>
          <path d="M21 9l-1.5 1.5L21 12l-1.5 1.5L21 15
                   M3 9l1.5 1.5L3 12l1.5 1.5L3 15" opacity=".5"/>
        </svg>
        <span class="fv15-notif"></span>
      </button>
    `);
 
    // Use a proper brain/spark icon via Unicode in SVG
    $('body').append(`
      <div id="fv15-ai-panel">
 
        <!-- Header -->
        <div class="fv15-header">
          <div class="fv15-logo">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 
                       8.5 8.5 0 0 1-7.6 4.7 
                       8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7
                       a8.38 8.38 0 0 1-.9-3.8 
                       8.5 8.5 0 0 1 4.7-7.6 
                       8.38 8.38 0 0 1 3.8-.9h.5
                       a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
          </div>
          <div class="fv15-header-info">
            <h3>Frappe 15 AI Assistant</h3>
            <p>Online · Ready to help</p>
          </div>
          <div class="fv15-header-actions">
            <div class="fv15-icon-btn" id="fv15-clear-btn" title="Clear chat">🗑</div>
            <div class="fv15-icon-btn" id="fv15-close-btn" title="Close">✕</div>
          </div>
        </div>
 
        <!-- Chat body -->
        <div class="fv15-chat-body" id="fv15-chat-body">
          <div class="fv15-mood" id="fv15-mood">
            <h2>What do you want to explore?</h2>
            <p>Tap a suggestion, use mic, or type to ask.</p>
            <div class="fv15-chips-row">
              <div class="fv15-chip" data-q="Show my pending tasks">📋 Pending tasks</div>
              <div class="fv15-chip" data-q="Today's sales summary">📊 Sales today</div>
              <div class="fv15-chip" data-q="List open invoices">🧾 Open invoices</div>
            </div>
            <div class="fv15-chips-row">
              <div class="fv15-chip" data-q="Top customers this month">🏆 Top customers</div>
              <div class="fv15-chip" data-q="Recent support tickets">🎫 Support tickets</div>
              <div class="fv15-chip" data-q="Create a new lead">➕ New lead</div>
            </div>
          </div>
        </div>
 
        <!-- Input section -->
        <div class="fv15-input-section">
          <!-- Text bar (hidden by default) -->
          <div class="fv15-text-bar" id="fv15-text-bar">
            <input type="text" id="fv15-text-input" placeholder="Ask about your data…">
            <button class="fv15-send-btn" id="fv15-send-btn">➤</button>
          </div>
 
          <!-- Mic bar (default) -->
          <div class="fv15-mic-bar" id="fv15-mic-bar">
            <div class="fv15-side-btn" id="fv15-kbd-btn" title="Type instead">⌨️</div>
            <div class="fv15-mic-center">
              <span class="fv15-tap-label">Tap to talk</span>
              <button class="fv15-mic-btn" id="fv15-mic-btn">🎙️</button>
            </div>
            <div class="fv15-side-btn" id="fv15-new-btn" title="New chat">✦</div>
          </div>
        </div>
 
      </div>
    `);
  }
 
  /* ── BIND EVENTS ── */
  bind() {
    const self = this;
 
    // Toggle panel
    $('#fv15-ai-trigger').on('click', () => this.togglePanel());
    $('#fv15-close-btn').on('click', () => this.closePanel());
 
    // Clear chat
    $('#fv15-clear-btn').on('click', () => this.clearChat());
    $('#fv15-new-btn').on('click', () => this.clearChat());
 
    // Keyboard toggle
    $('#fv15-kbd-btn').on('click', () => this.toggleTextMode());
 
    // Send
    $('#fv15-send-btn').on('click', () => this.sendText());
    $('#fv15-text-input').on('keydown', (e) => {
      if (e.key === 'Enter') this.sendText();
    });
 
    // Mic button
    $('#fv15-mic-btn').on('click', () => this.toggleMic());
 
    // Suggestion chips (delegated)
    $(document).on('click', '.fv15-chip[data-q]', function() {
      self.askQuery($(this).data('q'));
    });
 
    // Quick reply chips
    $(document).on('click', '.fv15-qr', function() {
      self.askQuery($(this).text());
    });
  }
 
  /* ── PANEL OPEN / CLOSE ── */
  togglePanel() {
    this.open ? this.closePanel() : this.openPanel();
  }
  openPanel() {
    this.open = true;
    $('#fv15-ai-panel').addClass('fv15-open');
    $('.fv15-notif').hide(); // clear badge
  }
  closePanel() {
    this.open = false;
    $('#fv15-ai-panel').removeClass('fv15-open');
  }
 
  /* ── CLEAR CHAT ── */
  clearChat() {
    this.chatActive = false;
    this.history = [];
    const body = $('#fv15-chat-body');
    body.empty();
    body.append(`
      <div class="fv15-mood" id="fv15-mood">
        <h2>What do you want to explore?</h2>
        <p>Tap a suggestion, use mic, or type to ask.</p>
        <div class="fv15-chips-row">
          <div class="fv15-chip" data-q="Show my pending tasks">📋 Pending tasks</div>
          <div class="fv15-chip" data-q="Today's sales summary">📊 Sales today</div>
          <div class="fv15-chip" data-q="List open invoices">🧾 Open invoices</div>
        </div>
        <div class="fv15-chips-row">
          <div class="fv15-chip" data-q="Top customers this month">🏆 Top customers</div>
          <div class="fv15-chip" data-q="Recent support tickets">🎫 Support tickets</div>
          <div class="fv15-chip" data-q="Create a new lead">➕ New lead</div>
        </div>
      </div>`);
    if (this.textMode) this.toggleTextMode();
  }
 
  /* ── SEND MESSAGE FLOW ── */
  sendText() {
    const val = $('#fv15-text-input').val().trim();
    if (!val) return;
    $('#fv15-text-input').val('');
    this.askQuery(val);
  }
 
  async askQuery(query) {
    this.enterChatMode();
    this.addUserMsg(query);
    const typingEl = this.showTyping();
 
    try {
      // 1. Fetch Frappe data context
      const context = await this.fetchFrappeContext(query);
 
      // 2. Call Claude API via our Python backend
      const reply = await frappe.call({
        method: 'details.api.frappe_v15_ai_assistant.chat',
        args: {
          message: query,
          context: context,
          history: JSON.stringify(this.history)
        }
      });
 
      typingEl.remove();
      const botMsg = reply.message?.response || 'I could not get a response. Please try again.';
      const quickReplies = reply.message?.quick_replies || [];
 
      this.addBotMsg(botMsg, quickReplies);
 
      // Keep history for multi-turn
      this.history.push({ role: 'user', content: query });
      this.history.push({ role: 'assistant', content: botMsg });
      // Keep max 10 turns
      if (this.history.length > 20) this.history = this.history.slice(-20);
 
    } catch (err) {
      typingEl.remove();
      this.addBotMsg('⚠️ Error connecting to AI. Check your API key in Site Settings.', []);
      console.error('[SBS AI]', err);
    }
  }
 
  /* ── FETCH FRAPPE DATA FOR CONTEXT ── */
  async fetchFrappeContext(query) {
    const q = query.toLowerCase();
    let ctx = {};
 
    try {
      if (q.includes('task') || q.includes('todo')) {
        const r = await frappe.db.get_list('ToDo', {
          filters: [['status', '=', 'Open']],
          fields: ['description', 'priority', 'date'],
          limit: 10
        });
        ctx.pending_tasks = r;
      }
 
      if (q.includes('sales') || q.includes('invoice') || q.includes('revenue')) {
        const r = await frappe.db.get_list('Sales Invoice', {
          filters: [['docstatus', '=', 1], ['posting_date', '>=', frappe.datetime.get_today()]],
          fields: ['name', 'customer', 'grand_total', 'status'],
          limit: 10
        });
        ctx.sales_invoices = r;
      }
 
      if (q.includes('customer')) {
        const r = await frappe.db.get_list('Customer', {
          fields: ['name', 'customer_group', 'territory'],
          limit: 10,
          order_by: 'creation desc'
        });
        ctx.customers = r;
      }
 
      if (q.includes('ticket') || q.includes('support') || q.includes('issue')) {
        const r = await frappe.db.get_list('Issue', {
          filters: [['status', 'in', ['Open', 'Replied']]],
          fields: ['name', 'subject', 'status', 'priority'],
          limit: 10
        });
        ctx.support_tickets = r;
      }
 
      if (q.includes('lead')) {
        const r = await frappe.db.get_list('Lead', {
          fields: ['name', 'lead_name', 'status', 'email_id'],
          limit: 10,
          order_by: 'creation desc'
        });
        ctx.leads = r;
      }
 
    } catch (e) {
      // Not all doctypes may exist — ignore silently
    }
 
    return JSON.stringify(ctx);
  }
 
  /* ── DOM HELPERS ── */
  enterChatMode() {
    if (!this.chatActive) {
      this.chatActive = true;
      $('#fv15-mood').remove();
    }
  }
 
  addUserMsg(text) {
    const time = frappe.datetime.now_time();
    $('#fv15-chat-body').append(`
      <div class="fv15-msg fv15-user">
        <div class="fv15-avatar usr">👤</div>
        <div class="fv15-bubble-wrap">
          <div class="fv15-bubble">${frappe.utils.escape_html(text)}</div>
          <div class="fv15-time">${time}</div>
        </div>
      </div>`);
    this.scrollDown();
  }
 
  addBotMsg(text, quickReplies = []) {
    const time = frappe.datetime.now_time();
    const formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    let qrHtml = '';
    if (quickReplies.length) {
      qrHtml = `<div class="fv15-qr-row">${quickReplies.map(q => `<div class="fv15-qr">${q}</div>`).join('')}</div>`;
    }
    $('#fv15-chat-body').append(`
      <div class="fv15-msg fv15-bot">
        <div class="fv15-avatar bot">💬</div>
        <div class="fv15-bubble-wrap">
          <div class="fv15-bubble">${formatted}</div>
          <div class="fv15-time">${time}</div>
        </div>
      </div>
      ${qrHtml}`);
    this.scrollDown();
  }
 
  showTyping() {
    const el = $(`
      <div class="fv15-msg fv15-bot" id="fv15-typing">
        <div class="fv15-avatar bot">💬</div>
        <div class="fv15-typing"><span></span><span></span><span></span></div>
      </div>`);
    $('#fv15-chat-body').append(el);
    this.scrollDown();
    return el;
  }
 
  scrollDown() {
    const body = document.getElementById('fv15-chat-body');
    if (body) body.scrollTop = body.scrollHeight;
  }
 
  /* ── KEYBOARD / MIC TOGGLE ── */
  toggleTextMode() {
    this.textMode = !this.textMode;
    if (this.textMode) {
      $('#fv15-mic-bar').addClass('fv15-hidden');
      $('#fv15-text-bar').addClass('fv15-visible');
      setTimeout(() => $('#fv15-text-input').focus(), 50);
    } else {
      $('#fv15-mic-bar').removeClass('fv15-hidden');
      $('#fv15-text-bar').removeClass('fv15-visible');
    }
  }
 
  toggleMic() {
    const btn = $('#fv15-mic-btn');
    btn.toggleClass('fv15-listening');
    if (btn.hasClass('fv15-listening')) {
      btn.text('⏹️');
      // Use Web Speech API
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SR();
        this.recognition.lang = 'en-IN';
        this.recognition.onresult = (e) => {
          const transcript = e.results[0][0].transcript;
          btn.removeClass('fv15-listening').text('🎙️');
          this.askQuery(transcript);
        };
        this.recognition.onerror = () => {
          btn.removeClass('fv15-listening').text('🎙️');
          frappe.show_alert({ message: 'Voice not recognised. Please try again.', indicator: 'orange' });
        };
        this.recognition.start();
      } else {
        frappe.show_alert({ message: 'Voice not supported in this browser.', indicator: 'red' });
        btn.removeClass('fv15-listening').text('🎙️');
      }
    } else {
      btn.text('🎙️');
      if (this.recognition) this.recognition.stop();
    }
  }
};
 
/* ── BOOT: inject on every Frappe desk page ── */
$(document).ready(function () {
  console.log('Frappe 15 AI Assistant: DOM ready');
  
  const initAssistant = () => {
    // Check if session user is available and not Guest
    const user = frappe.session?.user || frappe.session_user;
    console.log('Frappe 15 AI Assistant: Checking session...', { user });
 
    if (user && user !== 'Guest') {
      if (!window.frappeV15AI) {
        console.log('Frappe 15 AI Assistant: Initializing...');
        window.frappeV15AI = new frappe_v15.ai.Assistant();
      }
    } else {
      console.log('Frappe 15 AI Assistant: Waiting for valid session (user is Guest or undefined)');
      // If it's early, try again in 1 second
      if (!window.frappeV15AI_retry_count) window.frappeV15AI_retry_count = 0;
      if (window.frappeV15AI_retry_count < 5) {
        window.frappeV15AI_retry_count++;
        setTimeout(initAssistant, 1000);
      }
    }
  };
 
  frappe.ready(initAssistant);
});