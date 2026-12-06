/**
 * js/staff-chat.js
 * Messenger-style real-time communication channel exclusively for authenticated
 * Teachers and the Administrator, supporting text messages and image attachments.
 */
(function (global) {
  'use strict';

  const StaffChat = {
    containerEl: null,
    pollTimer: null,
    pendingImageData: '',
    pendingImageName: '',
    lightboxImageSrc: '',
    lightboxCaption: '',
    isSyncing: false,
    isSending: false,
    showBackButton: false,
    lastRenderedSignature: '',

    escapeHtml(value) {
      return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    formatTime(iso) {
      if (!iso) return '';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      try {
        return d.toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit' });
      } catch (_) {
        return d.toISOString().slice(11, 16);
      }
    },

    formatDayLabel(iso) {
      if (!iso) return 'Conversation';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return 'Conversation';
      const now = new Date();
      const key = (dt) => `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
      if (key(d) === key(now)) return 'Today';
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      if (key(d) === key(yesterday)) return 'Yesterday';
      try {
        return d.toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });
      } catch (_) {
        return d.toISOString().slice(0, 10);
      }
    },

    getLocalDayKey(iso) {
      const d = new Date(iso || 0);
      if (Number.isNaN(d.getTime())) return 'unknown';
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    },

    getCurrentSender() {
      if (typeof App === 'undefined') return null;
      if (App.currentRole === 'admin' && App.isAdminAuthenticated) {
        return { role: 'admin', name: 'Administrator', username: 'admin' };
      }
      if (App.currentRole === 'teacher' && typeof StorageService !== 'undefined' && StorageService.getActiveTeacher) {
        const teacher = StorageService.getActiveTeacher();
        if (teacher && (teacher.name || teacher.username)) {
          return {
            role: 'teacher',
            name: teacher.name || teacher.username,
            username: teacher.username || ''
          };
        }
      }
      return null;
    },

    mount(containerEl, options = {}) {
      this.cleanup();
      if (!containerEl) return;

      const sender = this.getCurrentSender();
      if (!sender) {
        containerEl.innerHTML = `
          <div class="sc-access-denied">
            <div class="sc-access-icon">🔒</div>
            <h3>Teacher &amp; Administrator Access Only</h3>
            <p>Please sign in as an Instructor or Administrator to access Staff Chat.</p>
          </div>
        `;
        return;
      }

      this.containerEl = containerEl;
      this.showBackButton = Boolean(options && options.showBackButton);
      this.lastRenderedSignature = '';

      this.renderShell();
      this.renderMessages(true);
      this.refreshFromCloud(true);
      this.startPolling();
    },

    cleanup() {
      if (this.pollTimer) {
        clearInterval(this.pollTimer);
        this.pollTimer = null;
      }
      this.containerEl = null;
      this.lightboxImageSrc = '';
      this.lightboxCaption = '';
      this.lastRenderedSignature = '';
    },

    startPolling() {
      if (this.pollTimer) clearInterval(this.pollTimer);
      this.pollTimer = setInterval(() => {
        if (!this.containerEl || !this.getCurrentSender()) {
          this.cleanup();
          return;
        }
        this.refreshFromCloud(false);
      }, 8000);
    },

    renderShell() {
      if (!this.containerEl) return;
      const sender = this.getCurrentSender();
      const esc = this.escapeHtml;

      this.containerEl.innerHTML = `
        <div class="sc-shell" id="staff-chat-shell">
          <header class="sc-header">
            <div class="sc-header-left">
              ${this.showBackButton ? `
                <button type="button" class="btn-secondary btn-sm" onclick="App.closeTeacherChat()">
                  ← Back to Modules
                </button>
              ` : ''}
              <div>
                <h2 class="sc-title">💬 Teacher &amp; Administrator Chat</h2>
                <div class="sc-subtitle">
                  <span>Signed in as <strong>${esc(sender ? sender.name : '')}</strong></span>
                  <span>&bull;</span>
                  <span class="sc-legend-pill sc-legend-teacher">🧑‍🏫 Teachers</span>
                  <span class="sc-legend-pill sc-legend-admin">🛡️ Administrator</span>
                </div>
              </div>
            </div>

            <div class="sc-header-actions">
              <span class="sc-sync-pill" id="sc-sync-status">🟢 Live SQLite Sync</span>
              <button type="button" class="btn-secondary btn-sm" onclick="StaffChat.refreshFromCloud(true)" title="Sync latest messages">
                🔄 Refresh
              </button>
            </div>
          </header>

          <div class="sc-messages-feed" id="sc-messages-list" role="log" aria-live="polite"></div>

          <div class="sc-pending-preview is-hidden" id="sc-pending-preview"></div>

          <form class="sc-composer" onsubmit="event.preventDefault(); StaffChat.sendMessage();">
            <input
              type="file"
              id="sc-image-input"
              class="sc-hidden-input"
              accept="image/*"
              onchange="StaffChat.handleImageSelected(event)"
            />
            <button
              type="button"
              class="sc-attach-btn"
              onclick="StaffChat.triggerImagePicker()"
              title="Attach an image (or paste Ctrl+V / Cmd+V)"
              aria-label="Attach image"
            >
              🖼️
            </button>
            <textarea
              id="sc-message-input"
              class="sc-textarea"
              rows="1"
              placeholder="Write a message to staff or Admin... (Enter to send, Shift+Enter for new line, paste images)"
              onkeydown="StaffChat.handleInputKeydown(event)"
              onpaste="StaffChat.handlePaste(event)"
            ></textarea>
            <button type="submit" id="sc-send-btn" class="btn-primary sc-send-btn">
              <span>Send</span>
              <span>➤</span>
            </button>
          </form>

          <div class="sc-lightbox is-hidden" id="sc-lightbox" onclick="StaffChat.closeLightbox()">
            <div class="sc-lightbox-card" onclick="event.stopPropagation()">
              <button type="button" class="sc-lightbox-close" onclick="StaffChat.closeLightbox()" aria-label="Close image">✕</button>
              <img id="sc-lightbox-img" src="" alt="Full size attachment" />
              <div class="sc-lightbox-caption" id="sc-lightbox-caption"></div>
            </div>
          </div>
        </div>
      `;

      this.renderPendingPreview();
    },

    renderMessages(forceScrollBottom = false) {
      const feed = typeof document !== 'undefined' ? document.getElementById('sc-messages-list') : null;
      if (!feed || typeof StorageService === 'undefined') return;

      const sender = this.getCurrentSender();
      const messages = StorageService.getChatMessages();
      const esc = this.escapeHtml;

      const sig = messages.map(m => `${m.id}:${m.text ? m.text.length : 0}:${m.imageData ? 1 : 0}`).join('|');
      if (!forceScrollBottom && sig === this.lastRenderedSignature) {
        return;
      }
      this.lastRenderedSignature = sig;

      const countBadge = typeof document !== 'undefined' ? document.getElementById('admin-chat-count-badge') : null;
      if (countBadge) countBadge.textContent = String(messages.length);

      if (messages.length === 0) {
        feed.innerHTML = `
          <div class="sc-empty-state">
            <div class="sc-empty-icon">💬</div>
            <h3>No messages yet</h3>
            <p>Start the conversation between Teachers and the Administrator. You can send text or attach screenshots and classroom photos.</p>
          </div>
        `;
        return;
      }

      let html = '';
      let lastDayKey = '';

      messages.forEach((msg) => {
        const dayKey = this.getLocalDayKey(msg.createdAt);
        if (dayKey !== lastDayKey) {
          lastDayKey = dayKey;
          html += `<div class="sc-date-divider"><span>${esc(this.formatDayLabel(msg.createdAt))}</span></div>`;
        }

        const isAdminMsg = msg.senderRole === 'admin';
        const isMine = Boolean(
          sender && (
            (sender.role === 'admin' && isAdminMsg) ||
            (
              sender.role === 'teacher' &&
              !isAdminMsg &&
              (msg.senderUsername || msg.senderName || '').toLowerCase() === (sender.username || sender.name || '').toLowerCase()
            )
          )
        );
        const canDelete = Boolean(sender && (sender.role === 'admin' || isMine));

        const rowCls = [
          'sc-msg-row',
          isMine ? 'sc-msg-mine' : 'sc-msg-other',
          isAdminMsg ? 'sc-msg-admin' : 'sc-msg-teacher'
        ].join(' ');

        const badgeHtml = isAdminMsg
          ? `<span class="sc-role-badge sc-badge-admin">🛡️ Administrator</span>`
          : `<span class="sc-role-badge sc-badge-teacher">🧑‍🏫 ${esc(msg.senderName || 'Teacher')}</span>`;

        const textHtml = msg.text
          ? `<div class="sc-msg-text">${esc(msg.text).replace(/\n/g, '<br>')}</div>`
          : '';

        const safeImgSrc = msg.imageData && String(msg.imageData).startsWith('data:image/')
          ? msg.imageData
          : '';
        const imageHtml = safeImgSrc
          ? `
            <button
              type="button"
              class="sc-img-btn"
              onclick="StaffChat.openLightbox('${esc(msg.id)}')"
              title="Click to enlarge image"
            >
              <img class="sc-msg-img" src="${safeImgSrc}" alt="${esc(msg.imageName || 'Chat attachment')}" loading="lazy" />
            </button>
          `
          : '';

        html += `
          <div class="${rowCls}" data-msg-id="${esc(msg.id)}">
            <div class="sc-bubble">
              <div class="sc-bubble-meta">
                ${badgeHtml}
                <div class="sc-bubble-right-meta">
                  <span class="sc-msg-time">${esc(this.formatTime(msg.createdAt))}</span>
                  ${canDelete ? `
                    <button
                      type="button"
                      class="sc-delete-btn"
                      onclick="StaffChat.deleteMessage('${esc(msg.id)}')"
                      title="Delete message"
                      aria-label="Delete message"
                    >🗑️</button>
                  ` : ''}
                </div>
              </div>
              ${textHtml}
              ${imageHtml}
            </div>
          </div>
        `;
      });

      feed.innerHTML = html;
      if (forceScrollBottom || typeof feed.scrollTop === 'number') {
        feed.scrollTop = feed.scrollHeight || 99999;
      }
    },

    renderPendingPreview() {
      const box = typeof document !== 'undefined' ? document.getElementById('sc-pending-preview') : null;
      if (!box) return;

      if (!this.pendingImageData) {
        box.innerHTML = '';
        if (box.classList) box.classList.add('is-hidden');
        return;
      }

      const esc = this.escapeHtml;
      if (box.classList) box.classList.remove('is-hidden');
      box.innerHTML = `
        <div class="sc-pending-chip">
          <img class="sc-pending-thumb" src="${this.pendingImageData}" alt="Preview" />
          <div class="sc-pending-info">
            <strong>📎 Attached Image</strong>
            <span>${esc(this.pendingImageName || 'image.jpg')}</span>
          </div>
          <button type="button" class="btn-secondary btn-sm" onclick="StaffChat.clearPendingImage()">✕ Remove</button>
        </div>
      `;
    },

    setPendingImage(dataUrl, fileName = 'image.png') {
      if (!dataUrl || !String(dataUrl).startsWith('data:image/')) return;
      this.pendingImageData = String(dataUrl);
      this.pendingImageName = String(fileName || 'image.png');
      this.renderPendingPreview();
    },

    clearPendingImage() {
      this.pendingImageData = '';
      this.pendingImageName = '';
      const fileInput = typeof document !== 'undefined' ? document.getElementById('sc-image-input') : null;
      if (fileInput) fileInput.value = '';
      this.renderPendingPreview();
    },

    triggerImagePicker() {
      const input = typeof document !== 'undefined' ? document.getElementById('sc-image-input') : null;
      if (input && typeof input.click === 'function') {
        input.click();
      }
    },

    handleImageSelected(event) {
      const files = event && event.target && event.target.files;
      if (files && files[0]) {
        this.processImageFile(files[0]);
      }
    },

    handlePaste(event) {
      const items = event && event.clipboardData && event.clipboardData.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.indexOf('image/') === 0) {
          const file = items[i].getAsFile();
          if (file) {
            if (event.preventDefault) event.preventDefault();
            this.processImageFile(file);
            return;
          }
        }
      }
    },

    processImageFile(file) {
      if (!file) return;
      if (file.type && !file.type.startsWith('image/')) {
        if (typeof alert === 'function') alert('Please choose a valid image file (PNG, JPG, WEBP, or GIF).');
        return;
      }
      if (file.size && file.size > 10 * 1024 * 1024) {
        if (typeof alert === 'function') alert('Image is too large (max 10 MB).');
        return;
      }
      if (typeof FileReader === 'undefined') return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const rawDataUrl = e && e.target && e.target.result;
        if (!rawDataUrl) return;
        this.compressImageDataUrl(rawDataUrl, (compressed) => {
          this.setPendingImage(compressed || rawDataUrl, file.name || 'pasted-image.jpg');
        });
      };
      reader.readAsDataURL(file);
    },

    compressImageDataUrl(rawDataUrl, done) {
      if (typeof Image === 'undefined' || typeof document === 'undefined' || !document.createElement) {
        done(rawDataUrl);
        return;
      }
      try {
        const img = new Image();
        img.onload = () => {
          try {
            const maxDim = 1024;
            let w = img.width || maxDim;
            let h = img.height || maxDim;
            if (w > maxDim || h > maxDim) {
              const ratio = Math.min(maxDim / w, maxDim / h);
              w = Math.round(w * ratio);
              h = Math.round(h * ratio);
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext ? canvas.getContext('2d') : null;
            if (!ctx) {
              done(rawDataUrl);
              return;
            }
            ctx.drawImage(img, 0, 0, w, h);
            const jpeg = canvas.toDataURL('image/jpeg', 0.78);
            done(jpeg && jpeg.length < rawDataUrl.length ? jpeg : rawDataUrl);
          } catch (_) {
            done(rawDataUrl);
          }
        };
        img.onerror = () => done(rawDataUrl);
        img.src = rawDataUrl;
      } catch (_) {
        done(rawDataUrl);
      }
    },

    handleInputKeydown(event) {
      if (!event) return;
      if (event.key === 'Enter' && !event.shiftKey) {
        if (event.preventDefault) event.preventDefault();
        this.sendMessage();
      }
    },

    sendMessage() {
      const sender = this.getCurrentSender();
      if (!sender) {
        if (typeof alert === 'function') alert('Only signed-in Teachers or the Administrator can send messages.');
        return null;
      }

      const input = typeof document !== 'undefined' ? document.getElementById('sc-message-input') : null;
      const text = input && typeof input.value === 'string' ? input.value.trim() : '';
      const imageData = this.pendingImageData || '';
      const imageName = this.pendingImageName || '';

      if (!text && !imageData) {
        return null;
      }

      const created = StorageService.addChatMessage({
        senderRole: sender.role,
        senderName: sender.name,
        senderUsername: sender.username,
        text,
        imageData,
        imageName
      });

      if (input) input.value = '';
      this.clearPendingImage();
      this.lastRenderedSignature = '';
      this.renderMessages(true);
      return created;
    },

    deleteMessage(id) {
      const sender = this.getCurrentSender();
      if (!sender || !id) return false;
      const all = StorageService.getChatMessages();
      const target = all.find(m => m.id === id);
      if (!target) return false;

      const isMine =
        (sender.role === 'admin' && target.senderRole === 'admin') ||
        (
          sender.role === 'teacher' &&
          target.senderRole !== 'admin' &&
          (target.senderUsername || target.senderName || '').toLowerCase() === (sender.username || sender.name || '').toLowerCase()
        );

      if (sender.role !== 'admin' && !isMine) return false;

      StorageService.deleteChatMessage(id);
      this.lastRenderedSignature = '';
      this.renderMessages(false);
      return true;
    },

    openLightbox(msgId) {
      if (typeof StorageService === 'undefined') return;
      const msg = StorageService.getChatMessages().find(m => m.id === msgId);
      if (!msg || !msg.imageData) return;

      this.lightboxImageSrc = msg.imageData;
      this.lightboxCaption = `${msg.senderName || 'Staff'} • ${this.formatDayLabel(msg.createdAt)} ${this.formatTime(msg.createdAt)}`;

      const box = typeof document !== 'undefined' ? document.getElementById('sc-lightbox') : null;
      const img = typeof document !== 'undefined' ? document.getElementById('sc-lightbox-img') : null;
      const cap = typeof document !== 'undefined' ? document.getElementById('sc-lightbox-caption') : null;
      if (img) img.src = this.lightboxImageSrc;
      if (cap) cap.textContent = this.lightboxCaption;
      if (box && box.classList) box.classList.remove('is-hidden');
    },

    closeLightbox() {
      this.lightboxImageSrc = '';
      this.lightboxCaption = '';
      const box = typeof document !== 'undefined' ? document.getElementById('sc-lightbox') : null;
      if (box && box.classList) box.classList.add('is-hidden');
    },

    async refreshFromCloud(scrollToBottom = false) {
      if (this.isSyncing || typeof StorageService === 'undefined' || !StorageService.syncChatMessages) return;
      this.isSyncing = true;
      const statusEl = typeof document !== 'undefined' ? document.getElementById('sc-sync-status') : null;
      if (statusEl) statusEl.textContent = '🔄 Syncing...';

      try {
        await StorageService.syncChatMessages();
        this.renderMessages(scrollToBottom);
        if (statusEl) statusEl.textContent = '🟢 Live SQLite Sync';
      } catch (_) {
        if (statusEl) statusEl.textContent = '🟡 Local Cache';
      } finally {
        this.isSyncing = false;
      }
    }
  };

  global.StaffChat = StaffChat;
  if (typeof window !== 'undefined' && window !== global) {
    window.StaffChat = StaffChat;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
