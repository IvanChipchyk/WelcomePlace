/**
 * WelcomePlace - Core Application Controller
 * Handles 3 Profiles (Student, Teacher, Admin), PIN authentication,
 * Lesson Navigation (Presentation, Text, Video, Audio, Quiz), and Admin Metrics Dashboard.
 */

const App = {
  currentRole: 'student',
  currentModule: null,
  activeLab: null, // 'mouse' | 'typing' | null
  activeLessonTab: 'presentation',
  presentationViewMode: 'deck', // 'deck' | 'pdf'
  currentSlideIndex: 0,
  pendingRoleSwitch: null,
  isAdminAuthenticated: false,
  selectedAvatarId: 'avatar_hijab_teal',
  adminActiveTab: 'metrics', // 'metrics' | 'teachers' | 'students'
  adminStudentAvatarId: 'avatar_hijab_teal',
  adminEditStudentAvatarId: 'avatar_hijab_teal',
  adminMetricFilterStudent: 'ALL',
  adminMetricFilterType: 'ALL',
  adminMetricFilterStatus: 'ALL',
  adminMetricSearchQuery: '',
  adminMetricFilterDate: 'ALL', // 'ALL' | 'day:YYYY-MM-DD' | 'session:YYYY-MM-DD#N'
  adminMetricCompareMode: false,
  adminMetricCompareDays: [],
  adminMetricChartMetric: 'combined', // 'combined' | 'time' | 'accuracy' | 'wpm'
  adminMetricChartActivity: 'ALL', // 'ALL' or exact moduleTitle/moduleId for per-activity date chart/compare
  adminMetricViewMode: 'auto', // 'auto' | 'grouped' | 'timeline'
  adminMetricSortBy: 'date', // 'student' | 'module' | 'date' | 'score' | 'stars' | 'duration' | 'status'
  adminMetricSortDir: 'desc',
  adminCohortSortBy: 'student',
  adminCohortSortDir: 'asc',
  adminExpandedMetricKeys: new Set(),
  adminExpandAllMetrics: false,

  isTeacherAuthenticated() {
    return this.currentRole === 'teacher' && Boolean(StorageService.getActiveTeacher());
  },

  canAccessTeacherNotes() {
    return this.isTeacherAuthenticated() || (this.currentRole === 'admin' && this.isAdminAuthenticated);
  },

  isUserAuthenticated() {
    if (this.currentRole === 'admin') return this.isAdminAuthenticated;
    if (this.currentRole === 'teacher') return Boolean(StorageService.getActiveTeacher());
    return StorageService.isStudentLoggedIn();
  },

  async init() {
    this.currentRole = StorageService.getCurrentRole();
    this.isAdminAuthenticated = StorageService.isAdminLoggedIn();
    this.adminActiveTab = StorageService.getAdminActiveTab();
    // Enforce authentication on fresh page load: never auto-enter Admin without active session/PIN or Teacher without session
    if (this.currentRole === 'admin' && !this.isAdminAuthenticated) {
      this.currentRole = 'student';
      StorageService.setCurrentRole('student');
    }
    if (this.currentRole === 'teacher' && !StorageService.getActiveTeacher()) {
      this.currentRole = 'student';
      StorageService.setCurrentRole('student');
    }

    const student = StorageService.getActiveStudent();
    if (student && student.avatarId) {
      this.selectedAvatarId = student.avatarId;
    }
    this.setupEventListeners();
    this.updateRoleUI();
    this.render();

    // 1. Synchronize with Turso SQLite cloud database
    const sqliteSynced = await StorageService.syncWithSqlite();
    if (sqliteSynced) {
      this.updateRoleUI();
      this.render();
    }
  },

  setupEventListeners() {
    // Role switcher buttons
    document.querySelectorAll('[data-role-target]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetRole = btn.getAttribute('data-role-target');
        this.requestRoleChange(targetRole);
      });
    });

    // Close PIN modal on background click
    const pinModal = document.getElementById('pin-modal');
    if (pinModal) {
      pinModal.addEventListener('click', (e) => {
        if (e.target === pinModal) this.closePinModal();
      });
    }

    // Close Student Login modal on background click
    const studentModal = document.getElementById('student-login-modal');
    if (studentModal) {
      studentModal.addEventListener('click', (e) => {
        if (e.target === studentModal) this.closeStudentLoginModal();
      });
    }

    // Close Teacher Login modal on background click
    const teacherModal = document.getElementById('teacher-login-modal');
    if (teacherModal) {
      teacherModal.addEventListener('click', (e) => {
        if (e.target === teacherModal) this.closeTeacherLoginModal();
      });
    }

    // Close Admin Create Teacher modal
    const createTeacherModal = document.getElementById('admin-create-teacher-modal');
    if (createTeacherModal) {
      createTeacherModal.addEventListener('click', (e) => {
        if (e.target === createTeacherModal) this.closeCreateTeacherModal();
      });
    }

    // Close Admin Create Student modal
    const createStudentModal = document.getElementById('admin-create-student-modal');
    if (createStudentModal) {
      createStudentModal.addEventListener('click', (e) => {
        if (e.target === createStudentModal) this.closeCreateStudentModal();
      });
    }

    // Close Admin Edit Student modal
    const editStudentModal = document.getElementById('admin-edit-student-modal');
    if (editStudentModal) {
      editStudentModal.addEventListener('click', (e) => {
        if (e.target === editStudentModal) this.closeEditStudentModal();
      });
    }

    // Close Admin Edit Teacher modal
    const editTeacherModal = document.getElementById('admin-edit-teacher-modal');
    if (editTeacherModal) {
      editTeacherModal.addEventListener('click', (e) => {
        if (e.target === editTeacherModal) this.closeEditTeacherModal();
      });
    }

    // Keyboard navigation for Presentation slides
    document.addEventListener('keydown', (e) => {
      if (
        this.currentModule &&
        this.activeLessonTab === 'presentation' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target && e.target.tagName) || '')
      ) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.nextSlide();
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.prevSlide();
        }
      }
    });

    document.addEventListener('fullscreenchange', () => this.syncSlideFullscreenBtn());
    document.addEventListener('webkitfullscreenchange', () => this.syncSlideFullscreenBtn());
  },

  toggleSlideFullscreen() {
    const el = document.getElementById('presentation-viewer-root');
    if (!el) return;
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fsEl) {
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  },

  syncSlideFullscreenBtn() {
    const btn = document.getElementById('slide-fullscreen-btn');
    if (!btn) return;
    const root = document.getElementById('presentation-viewer-root');
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    const isFs = Boolean(fsEl && root && fsEl === root);
    btn.innerHTML = isFs ? '<span>⤓ Exit Fullscreen</span>' : '<span>⛶ Fullscreen</span>';
    if (btn.setAttribute) {
      btn.setAttribute('aria-pressed', isFs ? 'true' : 'false');
    }
  },

  togglePasswordVisibility(inputId, btnEl) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    if (btnEl) btnEl.textContent = isHidden ? '🙈' : '👁️';
  },

  // ==========================================
  // Student Profile & Sign In (Admin-Created Only)
  // ==========================================
  handleUserBadgeClick() {
    if (this.currentRole === 'admin') {
      this.openAdminDashboard();
    } else if (this.currentRole === 'student') {
      this.openStudentLoginModal();
    } else if (this.currentRole === 'teacher' && !StorageService.getActiveTeacher()) {
      this.openTeacherLoginModal();
    }
  },

  openAdminDashboard(tabName = null) {
    if (!this.isAdminAuthenticated) {
      this.pendingRoleSwitch = 'admin';
      this.openPinModal('admin');
      return;
    }
    this.cleanupLabs();
    this.activeLab = null;
    this.currentModule = null;
    this.currentRole = 'admin';
    StorageService.setCurrentRole('admin');
    if (tabName) {
      this.adminActiveTab = tabName;
      StorageService.setAdminActiveTab(tabName);
    }
    this.updateRoleUI();
    this.renderAdminDashboard();
  },

  openStudentLoginModal() {
    const modal = document.getElementById('student-login-modal');
    if (!modal) return;

    const student = (typeof StorageService !== 'undefined' && StorageService.isStudentLoggedIn())
      ? StorageService.getActiveStudent()
      : null;

    const nickField = document.getElementById('student-nickname-field');
    const passField = document.getElementById('student-password-field');
    const previewEl = document.getElementById('student-login-avatar-preview');

    if (nickField) nickField.value = student ? (student.nickname || '') : '';
    if (passField) {
      passField.value = '';
      passField.type = 'password';
    }
    if (previewEl) {
      if (student && typeof AvatarsService !== 'undefined') {
        previewEl.innerHTML = `${AvatarsService.getSvgHtml(student.avatarId || 'avatar_hijab_teal', 32)} <span>Signing in as <strong>${student.nickname}</strong></span>`;
        previewEl.style.display = 'flex';
      } else {
        previewEl.style.display = 'none';
      }
    }

    this.renderRecentStudentsList();

    modal.classList.add('open');
    if (nickField) setTimeout(() => nickField.focus(), 100);
  },

  closeStudentLoginModal() {
    const modal = document.getElementById('student-login-modal');
    if (modal) modal.classList.remove('open');
  },

  renderRecentStudentsList() {
    const section = document.getElementById('recent-students-section');
    const container = document.getElementById('recent-students-chips');
    if (!section || !container) return;

    const registered = (typeof StorageService !== 'undefined')
      ? StorageService.getRegisteredStudents()
      : [];

    if (!registered || registered.length === 0) {
      section.style.display = 'block';
      container.innerHTML = '<span class="text-xs text-light">No student profiles registered yet. Ask the Administrator to create your account.</span>';
      return;
    }

    section.style.display = 'block';
    let html = '';
    registered.forEach(st => {
      const iconSvg = (typeof AvatarsService !== 'undefined')
        ? AvatarsService.getSvgHtml(st.avatarId || 'avatar_hijab_teal', 20)
        : '';
      const safeNick = encodeURIComponent(st.nickname || '');
      html += `
        <button type="button" class="recent-student-pill" onclick="App.quickSelectStudent(decodeURIComponent('${safeNick}'))">
          ${iconSvg}
          <span>${st.nickname}</span>
        </button>
      `;
    });
    container.innerHTML = html;
  },

  quickSelectStudent(nickname) {
    const list = StorageService.getRegisteredStudents();
    const found = list.find(s => (s.nickname || '').toLowerCase() === (nickname || '').toLowerCase());
    if (found) {
      const nickField = document.getElementById('student-nickname-field');
      const passField = document.getElementById('student-password-field');
      const previewEl = document.getElementById('student-login-avatar-preview');
      if (nickField) nickField.value = found.nickname;
      if (passField) {
        passField.value = '';
        passField.focus();
      }
      if (previewEl && typeof AvatarsService !== 'undefined') {
        previewEl.innerHTML = `${AvatarsService.getSvgHtml(found.avatarId || 'avatar_hijab_teal', 32)} <span>Selected profile: <strong>${found.nickname}</strong> — enter your password</span>`;
        previewEl.style.display = 'flex';
      }
    }
  },

  submitStudentLogin() {
    const nickField = document.getElementById('student-nickname-field');
    const passField = document.getElementById('student-password-field');

    const nickname = (nickField ? nickField.value : '').trim();
    const password = (passField ? passField.value : '').trim();

    const authRes = StorageService.authenticateStudent(nickname, password);
    if (!authRes.success) {
      alert(authRes.error);
      if (passField) {
        passField.value = '';
        passField.focus();
      }
      return;
    }

    this.closeStudentLoginModal();
    this.setRole('student');
  },

  logoutStudent() {
    if (confirm('Log out of this student account? This prevents unauthorized users from accessing your records.')) {
      StorageService.logoutStudent();
      this.cleanupLabs();
      this.currentModule = null;
      this.activeLab = null;
      this.updateRoleUI();
      this.render();
    }
  },

  // ==========================================
  // Role Authentication & Switching
  // ==========================================
  requestRoleChange(targetRole) {
    if (targetRole === 'admin') {
      this.openAdminDashboard();
      return;
    }

    if (targetRole === this.currentRole) return;

    if (targetRole === 'student') {
      if (this.currentRole === 'admin') {
        this.isAdminAuthenticated = false;
        StorageService.setAdminSession(false);
      }
      this.setRole('student');
      return;
    }

    if (targetRole === 'teacher') {
      if (this.currentRole === 'admin') {
        this.isAdminAuthenticated = false;
        StorageService.setAdminSession(false);
      }
      const activeTeacher = StorageService.getActiveTeacher();
      if (activeTeacher) {
        this.setRole('teacher');
      } else {
        this.openTeacherLoginModal();
      }
      return;
    }

    if (targetRole === 'admin') {
      if (this.isAdminAuthenticated) {
        this.setRole('admin');
      } else {
        this.pendingRoleSwitch = 'admin';
        this.openPinModal('admin');
      }
      return;
    }
  },

  // ==========================================
  // Teacher Login Flow (Personalized Accounts)
  // ==========================================
  openTeacherLoginModal() {
    const modal = document.getElementById('teacher-login-modal');
    if (!modal) return;

    const userField = document.getElementById('teacher-username-field');
    const passField = document.getElementById('teacher-password-field');
    if (userField) userField.value = '';
    if (passField) passField.value = '';

    // Render registered teacher quick chips
    this.renderRegisteredTeachersList();

    modal.classList.add('open');
    if (userField) setTimeout(() => userField.focus(), 100);
  },

  closeTeacherLoginModal() {
    const modal = document.getElementById('teacher-login-modal');
    if (modal) modal.classList.remove('open');
  },

  renderRegisteredTeachersList() {
    const container = document.getElementById('registered-teachers-chips');
    const section = document.getElementById('registered-teachers-section');
    if (!container) return;

    const teachers = StorageService.getTeacherAccounts();
    if (!teachers || teachers.length === 0) {
      if (section) section.style.display = 'none';
      return;
    }

    if (section) section.style.display = 'block';
    let html = '';
    teachers.forEach(t => {
      html += `
        <button type="button" class="recent-student-pill" onclick="App.quickSelectTeacher('${t.username}')">
          <span>🧑‍🏫</span>
          <span>${t.name} (@${t.username})</span>
        </button>
      `;
    });
    container.innerHTML = html;
  },

  quickSelectTeacher(username) {
    const userField = document.getElementById('teacher-username-field');
    const passField = document.getElementById('teacher-password-field');
    if (userField) userField.value = username;
    if (passField) {
      passField.value = '';
      passField.focus();
    }
  },

  submitTeacherLogin() {
    const userField = document.getElementById('teacher-username-field');
    const passField = document.getElementById('teacher-password-field');

    const username = (userField ? userField.value : '').trim();
    const password = (passField ? passField.value : '').trim();

    const authRes = StorageService.authenticateTeacher(username, password);
    if (!authRes.success) {
      alert(authRes.error);
      if (passField) {
        passField.value = '';
        passField.focus();
      }
      return;
    }

    this.closeTeacherLoginModal();
    this.setRole('teacher');
  },

  logoutTeacher() {
    if (confirm('Log out of this personalized teacher account?')) {
      StorageService.logoutTeacher();
      this.cleanupLabs();
      this.currentModule = null;
      this.activeLab = null;
      this.setRole('student');
    }
  },

  exitAdmin() {
    this.isAdminAuthenticated = false;
    StorageService.setAdminSession(false);
    this.setRole('student');
  },

  openPinModal(role) {
    const modal = document.getElementById('pin-modal');
    const title = document.getElementById('pin-modal-title');
    const hint = document.getElementById('pin-modal-hint');
    const pinInput = document.getElementById('pin-input');

    if (!modal) return;

    title.textContent = '🛡️ Administrator Access';
    hint.innerHTML = 'Enter 4-digit Administrator Master PIN';

    pinInput.value = '';
    modal.classList.add('open');
    setTimeout(() => pinInput.focus(), 100);
  },

  closePinModal() {
    const modal = document.getElementById('pin-modal');
    if (modal) modal.classList.remove('open');
    this.pendingRoleSwitch = null;
  },

  verifyPin() {
    const pinInput = document.getElementById('pin-input');
    const pin = (pinInput ? pinInput.value : '').trim();

    if (this.pendingRoleSwitch === 'admin') {
      if (pin === StorageService.getAdminPin()) {
        this.isAdminAuthenticated = true;
        StorageService.setAdminSession(true, this.adminActiveTab);
        this.setRole('admin');
        this.closePinModal();
      } else {
        alert('Incorrect Administrator PIN. Please try again.');
        pinInput.value = '';
        pinInput.focus();
      }
    }
  },

  setRole(role) {
    this.cleanupLabs();
    this.activeLab = null;
    this.currentModule = null;
    this.activeLessonTab = 'presentation';
    this.currentRole = role;
    StorageService.setCurrentRole(role);
    this.updateRoleUI();
    this.render();
  },

  updateRoleUI() {
    document.querySelectorAll('[data-role-target]').forEach(btn => {
      const r = btn.getAttribute('data-role-target');
      if (r === this.currentRole) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    const badgeText = document.getElementById('active-role-text');
    const avatarSlot = document.getElementById('header-avatar-slot');
    const logoutBtn = document.getElementById('student-logout-header-btn');
    const labsNav = document.getElementById('header-labs-nav');
    const student = StorageService.getActiveStudent();
    const isStudentLogged = StorageService.isStudentLoggedIn();
    const activeTeacher = StorageService.getActiveTeacher();
    const isAuth = this.isUserAuthenticated();

    if (labsNav) {
      labsNav.style.display = (isAuth && this.currentRole !== 'admin') ? 'flex' : 'none';
    }
    const adminDashBtn = document.getElementById('admin-dashboard-header-btn');
    if (adminDashBtn) {
      adminDashBtn.style.display = this.isAdminAuthenticated ? 'inline-flex' : 'none';
    }
    const userBadge = document.getElementById('header-user-badge');
    if (userBadge) {
      userBadge.title = this.currentRole === 'admin'
        ? 'Click to open Administrator Dashboard & Statistics'
        : (this.currentRole === 'student' ? 'Click to view/edit student profile' : 'Instructor Session');
    }
    const teacherChatBtn = document.getElementById('teacher-chat-header-btn');
    if (teacherChatBtn) {
      teacherChatBtn.style.display = (this.currentRole === 'teacher' && Boolean(activeTeacher)) ? 'inline-flex' : 'none';
    }

    if (this.currentRole === 'student') {
      if (isStudentLogged) {
        if (badgeText) badgeText.innerHTML = `Learner: <strong>${student.nickname || 'Student'}</strong>`;
        if (avatarSlot) {
          avatarSlot.innerHTML = AvatarsService.getSvgHtml(student.avatarId || 'avatar_hijab_teal', 26);
          avatarSlot.style.display = 'flex';
        }
        if (logoutBtn) {
          logoutBtn.style.display = 'inline-flex';
          logoutBtn.innerHTML = '<span>🚪</span><span>Log Out</span>';
          logoutBtn.onclick = () => App.logoutStudent();
        }
      } else {
        if (badgeText) badgeText.innerHTML = `🔒 Learner: <em>Not Signed In</em>`;
        if (avatarSlot) avatarSlot.style.display = 'none';
        if (logoutBtn) {
          logoutBtn.style.display = 'inline-flex';
          logoutBtn.innerHTML = '<span>🔑</span><span>Sign In</span>';
          logoutBtn.onclick = () => App.openStudentLoginModal();
        }
      }
    } else if (this.currentRole === 'teacher') {
      if (avatarSlot) avatarSlot.style.display = 'none';
      if (badgeText) {
        const teacherName = activeTeacher ? activeTeacher.name : 'Not Signed In';
        badgeText.innerHTML = `🧑‍🏫 Teacher: <strong>${teacherName}</strong>`;
      }
      if (logoutBtn) {
        logoutBtn.style.display = 'inline-flex';
        logoutBtn.innerHTML = activeTeacher ? '<span>🚪</span><span>Log Out (Teacher)</span>' : '<span>🔑</span><span>Teacher Sign In</span>';
        logoutBtn.onclick = () => activeTeacher ? App.logoutTeacher() : App.openTeacherLoginModal();
      }
    } else {
      // Administrator
      if (avatarSlot) avatarSlot.style.display = 'none';
      if (badgeText) {
        badgeText.innerHTML = '🛡️ Profile: <strong>Administrator</strong>';
      }
      if (logoutBtn) {
        logoutBtn.style.display = 'inline-flex';
        logoutBtn.innerHTML = '<span>🚪</span><span>Exit Admin</span>';
        logoutBtn.onclick = () => App.exitAdmin();
      }
    }
  },

  // ==========================================
  // Render Router
  // ==========================================
  render() {
    const mainContainer = document.getElementById('app-main-content');
    if (!mainContainer) return;

    if (this.currentRole === 'admin') {
      if (!this.isAdminAuthenticated) {
        this.currentRole = 'student';
        StorageService.setCurrentRole('student');
        this.updateRoleUI();
        this.renderModulesList(mainContainer);
        return;
      }
      if (!this.currentModule && !this.activeLab) {
        this.cleanupLabs();
        this.renderAdminDashboard(mainContainer);
        return;
      }
    }

    if (!this.isUserAuthenticated()) {
      this.cleanupLabs();
      this.activeLab = null;
      this.currentModule = null;
      this.renderModulesList(mainContainer);
      return;
    }

    if (this.activeLab === 'mouse') {
      if (typeof MouseTrainer !== 'undefined') MouseTrainer.init(mainContainer);
    } else if (this.activeLab === 'typing') {
      if (typeof TypingTrainer !== 'undefined') TypingTrainer.init(mainContainer, 0);
    } else if (this.activeLab === 'chat') {
      if (!this.isTeacherAuthenticated()) {
        this.activeLab = null;
        this.renderModulesList(mainContainer);
        return;
      }
      if (typeof StaffChat !== 'undefined') StaffChat.mount(mainContainer, { showBackButton: true });
    } else if (this.currentModule) {
      this.cleanupLabs();
      this.renderLessonView(mainContainer);
    } else {
      this.cleanupLabs();
      this.renderModulesList(mainContainer);
    }
  },

  cleanupLabs() {
    if (typeof TypingTrainer !== 'undefined') {
      if (TypingTrainer.exitFullscreen) TypingTrainer.exitFullscreen();
      if (TypingTrainer.cleanup) TypingTrainer.cleanup();
      if (TypingTrainer.cleanupTimers) TypingTrainer.cleanupTimers();
    }
    if (typeof MouseTrainer !== 'undefined') {
      if (MouseTrainer.exitFullscreen) MouseTrainer.exitFullscreen();
      if (MouseTrainer.stopTimer) MouseTrainer.stopTimer();
      if (MouseTrainer.cleanupTimers) MouseTrainer.cleanupTimers();
    }
    if (typeof StaffChat !== 'undefined' && StaffChat.cleanup) {
      StaffChat.cleanup();
    }
  },

  openMouseTrainer() {
    if (!this.isUserAuthenticated()) {
      this.openStudentLoginModal();
      return;
    }
    this.cleanupLabs();
    this.currentModule = null;
    this.activeLab = 'mouse';
    const container = document.getElementById('app-main-content');
    if (container && typeof MouseTrainer !== 'undefined') {
      MouseTrainer.init(container);
    }
  },

  openTypingTrainer(lessonIdx = 0) {
    if (!this.isUserAuthenticated()) {
      this.openStudentLoginModal();
      return;
    }
    this.cleanupLabs();
    this.currentModule = null;
    this.activeLab = 'typing';
    const container = document.getElementById('app-main-content');
    if (container && typeof TypingTrainer !== 'undefined') {
      TypingTrainer.init(container, lessonIdx);
    }
  },

  openTeacherChat() {
    if (!this.isTeacherAuthenticated()) {
      if (typeof alert === 'function') {
        alert('Staff Chat is available only for signed-in Teachers and the Administrator.');
      }
      return;
    }
    this.cleanupLabs();
    this.currentModule = null;
    this.activeLab = 'chat';
    this.render();
  },

  closeTeacherChat() {
    this.cleanupLabs();
    this.activeLab = null;
    this.renderModulesList();
  },

  // ==========================================
  // View 1: Modules Catalog & Media Hub
  // ==========================================
  renderModulesList(container = document.getElementById('app-main-content')) {
    this.cleanupLabs();
    this.activeLab = null;
    this.currentModule = null;

    const isTeacher = this.isTeacherAuthenticated();
    const isStudentLogged = this.currentRole === 'student' && StorageService.isStudentLoggedIn();
    const isAuth = this.isUserAuthenticated();
    const student = StorageService.getActiveStudent();
    const activeTeacher = StorageService.getActiveTeacher();

    let heroHtml = '';

    if (isTeacher) {
      heroHtml = `
        <div class="welcome-hero welcome-hero-teacher">
          <div class="welcome-hero-content">
            <div class="hero-pill">🧑‍🏫 Authenticated Instructor Session</div>
            <h2>Welcome, ${activeTeacher.name}!</h2>
            <p>
              Full access to all learning modules, classroom presentations, student media, and your <strong>Teacher-Exclusive Lesson Plan & Verbatim Teaching Script</strong>.
            </p>
            <div class="student-identity-bar">
              <div class="hero-identity">
                <div class="hero-teacher-avatar">🧑‍🏫</div>
                <div>
                  <div class="hero-identity-name">
                    ${activeTeacher.name} (@${activeTeacher.username})
                  </div>
                  <div class="hero-identity-sub">
                    ${activeTeacher.specialization || 'Digital Literacy Instructor'} • Teacher Guide Unlocked
                  </div>
                </div>
              </div>
              <div class="row row-wrap gap-sm">
                <button 
                  type="button" 
                  class="btn-primary btn-pill" 
                  onclick="App.openTeacherChat()"
                >
                  <span>💬 Staff Chat</span>
                </button>
                <button 
                  type="button" 
                  class="btn-secondary btn-pill" 
                  onclick="App.openModule('mod_mouse', 'teacher_notes')"
                >
                  <span>📖 Open Teacher Script & Plan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (isStudentLogged) {
      heroHtml = `
        <div class="welcome-hero">
          <div class="welcome-hero-content">
            <div class="hero-pill">🇨🇦 WelcomePlace Canada • Classroom Unlocked</div>
            <h2>👋 Welcome back, ${student.nickname || 'Learner'}!</h2>
            <p>
              Explore interactive presentations, step-by-step videos, illustrated PDF guides, hands-on practice labs, and quizzes at your own pace.
            </p>
            
            <div class="student-identity-bar">
              <div class="hero-identity">
                ${AvatarsService.getSvgHtml(student.avatarId || 'avatar_hijab_teal', 52)}
                <div>
                  <div class="hero-identity-name">
                    ${student.nickname || 'Student'}
                  </div>
                  <div class="hero-identity-sub">
                    Signed-In Student Profile • All Materials Unlocked
                  </div>
                </div>
              </div>

              <div class="row row-wrap gap-sm">
                <button 
                  type="button" 
                  class="btn-secondary btn-pill" 
                  onclick="App.openModule('mod_mouse', 'presentation', 'deck')"
                >
                  <span>📊 Open Presentation</span>
                </button>
                <button 
                  type="button" 
                  class="btn-danger btn-pill" 
                  onclick="App.logoutStudent()"
                >
                  <span>🚪 Log Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (this.currentRole === 'admin' && this.isAdminAuthenticated) {
      heroHtml = `
        <div class="welcome-hero welcome-hero-teacher">
          <div class="welcome-hero-content">
            <div class="hero-pill">🛡️ Authenticated Administrator Session</div>
            <h2>Welcome, Administrator!</h2>
            <p>
              Return anytime to the Administrator Dashboard to review student metrics, generate PDF certificates, manage accounts, or open Staff Chat.
            </p>
            <div class="hero-actions">
              <button
                type="button"
                class="btn-hero-primary"
                onclick="App.openAdminDashboard('metrics')"
              >
                <span>📊 Open Admin Dashboard</span>
                <span>➜</span>
              </button>
              <button
                type="button"
                class="btn-hero-ghost"
                onclick="App.openAdminDashboard('chat')"
              >
                <span>💬 Staff Chat</span>
              </button>
              <button
                type="button"
                class="btn-hero-ghost"
                onclick="App.exitAdmin()"
              >
                <span>🚪 Exit Admin</span>
              </button>
            </div>
          </div>
        </div>
      `;
    } else {
      // Unauthenticated visitor — strict access lock
      heroHtml = `
        <div class="welcome-hero welcome-hero-locked">
          <div class="welcome-hero-content">
            <div class="hero-pill">🔒 Protected Classroom Access</div>
            <h2>Welcome to WelcomePlace Canada</h2>
            <p>
              Presentations, classroom files, video lessons, and interactive practice labs are available <strong>only to signed-in users</strong>. Student and teacher accounts are created exclusively by the Administrator.
            </p>
            
            <div class="hero-actions">
              <button 
                type="button" 
                class="btn-hero-primary" 
                onclick="App.openStudentLoginModal()"
              >
                <span>🔑 Student Sign In</span>
                <span>➜</span>
              </button>
              <button 
                type="button" 
                class="btn-hero-ghost" 
                onclick="App.requestRoleChange('teacher')"
              >
                <span>🧑‍🏫 Teacher Sign In</span>
              </button>
              <button 
                type="button" 
                class="btn-hero-ghost" 
                onclick="App.requestRoleChange('admin')"
              >
                <span>🛡️ Admin Portal</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }

    let html = `
      <!-- Welcome Hero -->
      ${heroHtml}

      <!-- Interactive Practice Labs Section (Mouse & Keyboard Simulators) -->
      <div class="section-title-wrap">
        <h2 class="section-title">
          <span>⚡</span>
          <span>Hands-on Practice Labs (Mouse & Keyboard)</span>
        </h2>
        <span class="section-meta">
          ${isAuth ? 'Interactive motor skills & typing muscle memory simulators' : '🔒 Sign in required to launch labs'}
        </span>
      </div>

      <div class="practice-labs-grid">
        <!-- Mouse Practice Lab Card -->
        <div class="module-card practice-lab-card lab-mouse ${!isAuth ? 'module-card-locked' : ''}" onclick="App.openMouseTrainer()">
          <div class="module-card-header">
            <div class="module-icon-large">🖱️</div>
            <span class="module-badge">
              ${isAuth ? 'Precision Simulator' : '🔒 Sign In Required'}
            </span>
          </div>
          <h3 class="module-title">Mouse & Trackpad Precision Lab</h3>
          <p class="module-desc">Inspired by <strong>mouse.techlit.tools</strong>. 6 core skills with 24 interactive gamified levels: Coin Chase clicking, Double-Click treasure unlock, Right-Click menus, Apple Picker drag-and-drop, <strong>Text Selection & Highlighting</strong>, and Scavenger Hunt scrolling!</p>
          <div class="module-features-chips">
            <span class="chip">🎯 Giant Target Popping</span>
            <span class="chip">🪙 Coin Chase</span>
            <span class="chip">🍎 Apple Picker Drag & Drop</span>
            <span class="chip">✍️ Text Selection & Highlighting</span>
            <span class="chip">⚡ Double-Click Speed</span>
            <span class="chip">📜 Scavenger Hunt Scrolling</span>
          </div>
          <button class="module-footer-btn">
            <span>${isAuth ? 'Launch Mouse Lab' : '🔒 Sign In to Launch Lab'}</span>
            <span>➜</span>
          </button>
        </div>

        <!-- Keyboard Typing Lab Card -->
        <div class="module-card practice-lab-card lab-typing ${!isAuth ? 'module-card-locked' : ''}" onclick="App.openTypingTrainer()">
          <div class="module-card-header">
            <div class="module-icon-large">⌨️</div>
            <span class="module-badge">
              ${isAuth ? 'Stamina Simulator' : '🔒 Sign In Required'}
            </span>
          </div>
          <h3 class="module-title">Keyboard Typing Trainer</h3>
          <p class="module-desc">Inspired by <strong>TypingClub &amp; Stamina</strong>. Level 1 offers 21 progressive 10-finger touch-typing drills with virtual hands &amp; audio clicks, followed by Level 2 with 9 arcade games.</p>
          <div class="module-features-chips">
            <span class="chip">🖐️ Home Row Foundations</span>
            <span class="chip">🇨🇦 Canadian Words & Capitals</span>
            <span class="chip">🚨 911 & 211 Hotlines</span>
            <span class="chip">📮 Canadian Postal Codes</span>
            <span class="chip">📈 Live WPM & Audio Clicks</span>
          </div>
          <button class="module-footer-btn">
            <span>${isAuth ? 'Launch Typing Lab' : '🔒 Sign In to Launch Lab'}</span>
            <span>➜</span>
          </button>
        </div>
      </div>

      <!-- Modules Catalog -->
      <div class="section-title-wrap">
        <h2 class="section-title">
          <span>📚</span>
          <span>Curriculum Learning Modules (${MODULES_DATA.length})</span>
        </h2>
        <span class="section-meta">
          ${isAuth ? 'Select any module to access slides, guides, videos & quizzes' : '🔒 Sign in above to unlock modules & files'}
        </span>
      </div>

      <div class="modules-grid">
    `;

    MODULES_DATA.forEach(mod => {
      const chips = (mod.tags || []).map(t => `<span class="chip">🏷️ ${t}</span>`).join('');
      
      html += `
        <div class="module-card ${!isAuth ? 'module-card-locked' : ''}" onclick="App.openModule('${mod.id}')">
          <div class="module-card-header">
            <div class="module-icon-large">${mod.icon}</div>
            <span class="module-badge">${isAuth ? mod.badge : '🔒 Locked'}</span>
          </div>

          <h3 class="module-title">${mod.title}</h3>
          <p class="module-desc">${mod.subtitle}</p>

          <div class="module-features-chips">
            ${chips}
            <span class="chip">🖼️ ${mod.presentation.length} Slides</span>
            <span class="chip">📊 ${mod.quiz.questions.length} Quiz Questions</span>
          </div>

          <button class="module-footer-btn">
            <span>${!isAuth ? '🔒 Sign In to Open Module' : (this.canAccessTeacherNotes() ? 'Inspect Module & Teacher Guide' : 'Start Learning Module')}</span>
            <span>➜</span>
          </button>
        </div>
      `;
    });

    html += `</div>`;
    container.innerHTML = html;
  },

  openModule(moduleId, initialTab = 'presentation', presMode = 'deck') {
    if (!this.isUserAuthenticated()) {
      this.openStudentLoginModal();
      return;
    }
    if (initialTab === 'teacher_notes' && !this.canAccessTeacherNotes()) {
      initialTab = 'presentation';
    }
    this.cleanupLabs();
    this.activeLab = null;
    const found = MODULES_DATA.find(m => m.id === moduleId);
    if (!found) return;
    this.currentModule = found;
    this.activeLessonTab = initialTab;
    this.presentationViewMode = presMode || 'deck';
    this.currentSlideIndex = 0;
    this.render();
  },

  // ==========================================
  // View 2: Detailed Lesson View (6 Student Tabs + Teacher-Only Tab)
  // ==========================================
  renderLessonView(container = document.getElementById('app-main-content')) {
    if (!this.isUserAuthenticated()) {
      this.renderModulesList(container);
      return;
    }

    const mod = this.currentModule;
    const isTeacher = this.canAccessTeacherNotes();

    // Never allow non-teacher/non-admin to stay on teacher_notes tab
    if (this.activeLessonTab === 'teacher_notes' && !isTeacher) {
      this.activeLessonTab = 'presentation';
    }

    let html = `
      <div class="lesson-container">
        <!-- Top Navigation -->
        <div class="lesson-top-nav">
          <button class="back-btn" onclick="App.renderModulesList()">
            <span>←</span>
            <span>All Modules</span>
          </button>

          <div class="lesson-tabs">
            <button class="lesson-tab-btn ${this.activeLessonTab === 'presentation' ? 'active' : ''}" onclick="App.switchTab('presentation')">
              <span>🖼️ Presentation</span>
            </button>
            <button class="lesson-tab-btn ${this.activeLessonTab === 'text' ? 'active' : ''}" onclick="App.switchTab('text')">
              <span>📖 Text Guide</span>
            </button>
            <button class="lesson-tab-btn ${this.activeLessonTab === 'video' ? 'active' : ''}" onclick="App.switchTab('video')">
              <span>🎬 Video</span>
            </button>
            <button class="lesson-tab-btn ${this.activeLessonTab === 'audio' ? 'active' : ''}" onclick="App.switchTab('audio')">
              <span>🎧 Audio</span>
            </button>
            <button class="lesson-tab-btn ${this.activeLessonTab === 'files' ? 'active' : ''}" onclick="App.switchTab('files')">
              <span>📂 Files & Media</span>
            </button>
            <button class="lesson-tab-btn ${this.activeLessonTab === 'quiz' ? 'active' : ''}" onclick="App.switchTab('quiz')">
              <span>📝 Quiz</span>
            </button>
            ${isTeacher ? `
              <button class="lesson-tab-btn ${this.activeLessonTab === 'teacher_notes' ? 'active' : ''}" onclick="App.switchTab('teacher_notes')">
                <span>🧑‍🏫 Teacher Guide</span>
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Teacher Alert Banner (Visible ONLY when Teacher Mode is active) -->
        ${isTeacher ? `
          <div class="teacher-mode-banner">
            <div class="teacher-mode-icon">🧑‍🏫</div>
            <div class="teacher-mode-text">
              <h3>Instructor Mode Active: ${mod.title}</h3>
              <p>You have full access to all learner materials plus the <strong>Teacher-Exclusive Lesson Plan & Verbatim Script</strong>.</p>
            </div>
          </div>
        ` : ''}

        <!-- Active Tab Viewport -->
        <div id="lesson-content-viewport"></div>
      </div>
    `;

    container.innerHTML = html;
    this.renderActiveTabContent();
  },

  switchTab(tabKey) {
    if (tabKey === 'teacher_notes' && !this.canAccessTeacherNotes()) {
      return;
    }
    this.activeLessonTab = tabKey;
    this.renderLessonView();
  },

  switchPresentationMode(mode) {
    this.presentationViewMode = mode === 'pdf' ? 'pdf' : 'deck';
    this.renderActiveTabContent();
  },

  renderActiveTabContent() {
    if (!this.isUserAuthenticated()) return;

    const viewport = document.getElementById('lesson-content-viewport');
    if (!viewport) return;

    const mod = this.currentModule;

    if (this.activeLessonTab === 'teacher_notes' && !this.canAccessTeacherNotes()) {
      this.activeLessonTab = 'presentation';
    }

    switch (this.activeLessonTab) {
      case 'presentation':
        this.renderPresentationSlot(viewport, mod.presentation, mod.presentationMeta);
        break;
      case 'text':
        this.renderTextSlot(viewport, mod.textLesson);
        break;
      case 'video':
        this.renderVideoSlot(viewport, mod.videoLesson);
        break;
      case 'audio':
        this.renderAudioSlot(viewport, mod.audioLesson);
        break;
      case 'files':
        this.renderFilesSlot(viewport, mod);
        break;
      case 'quiz':
        QuizEngine.init(mod, viewport);
        break;
      case 'teacher_notes':
        if (this.canAccessTeacherNotes()) {
          this.renderTeacherNotesSlot(viewport, mod.teacherNotes);
        }
        break;
    }
  },

  // Slot 1: Real Visual Slide Presentation Viewer (PDF Slides 1..15)
  renderPresentationSlot(container, slides = [], meta = {}) {
    if (!slides.length) {
      container.innerHTML = '<div class="empty-state">No presentations available yet.</div>';
      return;
    }

    if (this.currentSlideIndex < 0) this.currentSlideIndex = 0;
    if (this.currentSlideIndex >= slides.length) this.currentSlideIndex = slides.length - 1;

    const currentModId = this.currentModule ? String(this.currentModule.id || '') : '';
    const existingRoot = document.getElementById('presentation-viewer-root');
    if (
      existingRoot &&
      existingRoot.parentNode === container &&
      existingRoot.getAttribute &&
      existingRoot.getAttribute('data-module-id') === currentModId
    ) {
      this.updatePresentationSlideUI(slides);
      return;
    }

    const currentSlide = slides[this.currentSlideIndex] || slides[0];
    const progressPct = Math.round(((this.currentSlideIndex + 1) / slides.length) * 100);
    const isFirst = this.currentSlideIndex === 0;
    const isLast = this.currentSlideIndex === slides.length - 1;

    const thumbsHtml = slides.map((s, idx) => `
      <button
        type="button"
        class="slide-visual-thumb ${idx === this.currentSlideIndex ? 'active' : ''}"
        data-slide-idx="${idx}"
        onclick="App.goToSlide(${idx})"
        title="Slide ${idx + 1}: ${s.title}"
        aria-label="Go to slide ${idx + 1}: ${s.title}"
      >
        <img src="${s.image}" alt="Slide ${idx + 1}" loading="lazy" />
        <span class="slide-thumb-num">${idx + 1}</span>
      </button>
    `).join('');

    container.innerHTML = `
      <div class="presentation-card" id="presentation-viewer-root" data-module-id="${currentModId}">
        <div class="presentation-toolbar">
          <div class="presentation-heading-group">
            <span class="slide-counter-badge" id="slide-counter-badge">Slide ${this.currentSlideIndex + 1} of ${slides.length}</span>
            <h2 class="presentation-slide-heading" id="slide-heading">${currentSlide.title}</h2>
          </div>

          <div class="presentation-download-actions">
            <button
              type="button"
              class="slide-audio-btn"
              id="slide-audio-btn"
              onclick="App.playCurrentSlideAudio()"
              title="Listen to narration for this slide"
            >
              <span>🔊 Listen</span>
            </button>
            <button
              type="button"
              class="btn-secondary btn-sm"
              id="slide-fullscreen-btn"
              onclick="App.toggleSlideFullscreen()"
              title="Toggle fullscreen presentation mode"
            >
              <span>⛶ Fullscreen</span>
            </button>
          </div>
        </div>

        <div class="slide-progress-track">
          <div class="slide-progress-fill" id="slide-progress-fill" style="width: ${progressPct}%;"></div>
        </div>

        <div class="slide-visual-stage">
          <button
            type="button"
            class="slide-arrow-overlay prev"
            id="slide-arrow-prev"
            ${isFirst ? 'disabled' : ''}
            onclick="App.prevSlide()"
            aria-label="Previous slide"
            title="Previous slide (←)"
          >
            <span>◀</span>
          </button>

          <img
            src="${currentSlide.image}"
            alt="Slide ${this.currentSlideIndex + 1}: ${currentSlide.title}"
            class="slide-visual-image"
            id="slide-visual-image"
          />

          <button
            type="button"
            class="slide-arrow-overlay next"
            id="slide-arrow-next"
            ${isLast ? 'disabled' : ''}
            onclick="App.nextSlide()"
            aria-label="Next slide"
            title="Next slide (→)"
          >
            <span>▶</span>
          </button>
        </div>

        <div class="presentation-nav">
          <button
            type="button"
            class="slide-nav-btn"
            id="slide-nav-prev"
            ${isFirst ? 'disabled' : ''}
            onclick="App.prevSlide()"
          >
            <span>◀</span>
            <span>Previous</span>
          </button>

          <div class="slide-visual-thumbs" role="tablist" aria-label="Presentation slides">
            ${thumbsHtml}
          </div>

          <button
            type="button"
            class="slide-nav-btn"
            id="slide-nav-next"
            ${isLast ? 'disabled' : ''}
            onclick="App.nextSlide()"
          >
            <span>Next</span>
            <span>▶</span>
          </button>
        </div>
      </div>
    `;

    this.syncSlideFullscreenBtn();
  },

  updatePresentationSlideUI(slides = []) {
    if (!slides || !slides.length) return;
    if (this.currentSlideIndex < 0) this.currentSlideIndex = 0;
    if (this.currentSlideIndex >= slides.length) this.currentSlideIndex = slides.length - 1;

    const slide = slides[this.currentSlideIndex] || slides[0];
    const progressPct = Math.round(((this.currentSlideIndex + 1) / slides.length) * 100);
    const isFirst = this.currentSlideIndex === 0;
    const isLast = this.currentSlideIndex === slides.length - 1;

    const badge = document.getElementById('slide-counter-badge');
    if (badge) badge.textContent = `Slide ${this.currentSlideIndex + 1} of ${slides.length}`;

    const heading = document.getElementById('slide-heading');
    if (heading) heading.textContent = slide.title || '';

    const progressEl = document.getElementById('slide-progress-fill');
    if (progressEl && progressEl.style) progressEl.style.width = `${progressPct}%`;

    const img = document.getElementById('slide-visual-image');
    if (img) {
      img.src = slide.image;
      img.alt = `Slide ${this.currentSlideIndex + 1}: ${slide.title}`;
    }

    ['slide-arrow-prev', 'slide-nav-prev'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = isFirst;
    });

    ['slide-arrow-next', 'slide-nav-next'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = isLast;
    });

    const thumbs = document.querySelectorAll('#presentation-viewer-root .slide-visual-thumb');
    thumbs.forEach(thumb => {
      const idx = Number(thumb.getAttribute('data-slide-idx'));
      const active = idx === this.currentSlideIndex;
      if (thumb.classList) thumb.classList.toggle('active', active);
      if (active && typeof thumb.scrollIntoView === 'function') {
        try {
          thumb.scrollIntoView({ inline: 'nearest', block: 'nearest' });
        } catch (e) {}
      }
    });

    this.syncSlideFullscreenBtn();
  },

  playCurrentSlideAudio() {
    if (!this.currentModule || !Array.isArray(this.currentModule.presentation)) return;
    const slide = this.currentModule.presentation[this.currentSlideIndex] || {};
    const payload = encodeURIComponent(slide.speech || slide.title || '');
    this.playAudioPrompt(payload);
  },

  nextSlide() {
    if (this.currentModule && this.currentSlideIndex < this.currentModule.presentation.length - 1) {
      this.currentSlideIndex++;
      const root = document.getElementById('presentation-viewer-root');
      if (root) {
        this.updatePresentationSlideUI(this.currentModule.presentation);
      } else {
        this.renderActiveTabContent();
      }
    }
  },

  prevSlide() {
    if (this.currentModule && this.currentSlideIndex > 0) {
      this.currentSlideIndex--;
      const root = document.getElementById('presentation-viewer-root');
      if (root) {
        this.updatePresentationSlideUI(this.currentModule.presentation);
      } else {
        this.renderActiveTabContent();
      }
    }
  },

  goToSlide(idx) {
    if (!this.currentModule || !Array.isArray(this.currentModule.presentation)) return;
    this.currentSlideIndex = Math.max(0, Math.min(idx, this.currentModule.presentation.length - 1));
    const root = document.getElementById('presentation-viewer-root');
    if (root) {
      this.updatePresentationSlideUI(this.currentModule.presentation);
    } else {
      this.renderActiveTabContent();
    }
  },

  // Slot 2: Text Reading & Master Visual Cheat Sheet
  renderTextSlot(container, textData) {
    if (!textData) return;

    let sectionsHtml = (textData.sections || []).map(sec => {
      const formattedBody = (sec.body || '').replace(/\n/g, '<br>');
      return `
        <div class="text-guide-card">
          <div class="text-guide-card-head">
            <span class="text-guide-icon">${sec.icon || '📘'}</span>
            <h4>${sec.subheading}</h4>
          </div>
          <p>${formattedBody}</p>
        </div>
      `;
    }).join('');

    let cheatSheetHtml = '';
    if (Array.isArray(textData.cheatSheet) && textData.cheatSheet.length > 0) {
      const headers = Array.isArray(textData.cheatSheetHeaders) && textData.cheatSheetHeaders.length === 3
        ? textData.cheatSheetHeaders
        : ['Physical Action', 'Action Name', 'What It Does on Screen'];
      cheatSheetHtml = `
        <div class="cheat-sheet-wrap">
          <h3>📋 Master Visual Cheat Sheet — Quick Review</h3>
          <div class="table-card">
            <div class="table-scroll">
              <table class="metrics-table cheat-sheet-table">
                <thead>
                  <tr>
                    <th>${headers[0]}</th>
                    <th>${headers[1]}</th>
                    <th>${headers[2]}</th>
                  </tr>
                </thead>
                <tbody>
                  ${textData.cheatSheet.map(row => `
                    <tr>
                      <td><strong>${row.physical}</strong></td>
                      <td><span class="cheat-name-pill">${row.name}</span></td>
                      <td>${row.intent}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    const slideCount = (this.currentModule && Array.isArray(this.currentModule.presentation) && this.currentModule.presentation.length)
      ? this.currentModule.presentation.length
      : 15;

    const downloadBannerHtml = textData.downloadUrl ? `
      <div class="handbook-download-banner">
        <div class="row">
          <div class="media-file-icon">📕</div>
          <div>
            <div class="text-strong">Illustrated Student Handbook & Visual Primer</div>
            <div class="text-sm text-muted">
              ${slideCount}-page illustrated visual guide available inside the Presentation viewer.
            </div>
          </div>
        </div>
        <div class="row row-wrap gap-sm">
          <button
            type="button"
            class="btn-primary-sm"
            onclick="App.openModule(App.currentModule.id, 'presentation', 'deck')"
          >
            <span>👁️ View ${slideCount}-Page Slides</span>
          </button>
        </div>
      </div>
    ` : '';

    container.innerHTML = `
      <div class="presentation-card">
        <span class="eyebrow">Reading & Illustrated Visual Guide</span>
        <h2 class="card-title mt-4 mb-4">${textData.heading}</h2>
        <p class="lead-callout">${textData.summary}</p>

        ${downloadBannerHtml}

        <div class="text-guide-grid">
          ${sectionsHtml}
        </div>

        ${cheatSheetHtml}
      </div>
    `;
  },

  // Slot 3: Video Player (supports intentional empty / coming-soon state)
  renderVideoSlot(container, videoData) {
    if (!videoData) return;
    const hasVideo = Boolean(videoData.videoUrl);
    const durationBadge = hasVideo && videoData.duration
      ? `<span class="meta-pill">⏱️ Duration: ${videoData.duration}</span>`
      : `<span class="meta-pill">${videoData.duration ? `⏱️ Duration: ${videoData.duration}` : '🎬 Coming Soon'}</span>`;

    container.innerHTML = `
      <div class="media-section-card">
        <div class="card-head">
          <div>
            <h3 class="card-title">${videoData.title}</h3>
            <p class="card-subtitle">${videoData.description || ''}</p>
          </div>
          ${durationBadge}
        </div>

        ${hasVideo ? `
          <div class="video-player-wrapper">
            <video controls controlsList="nodownload" disablePictureInPicture oncontextmenu="return false;" preload="metadata">
              <source src="${videoData.videoUrl}" type="video/mp4">
              Your browser does not support the video tag.
            </video>
          </div>
          <div class="panel-muted row-between">
            <div class="text-sm text-muted">
              ✅ High Quality Video Walkthrough • In-App Viewing Only
            </div>
          </div>
        ` : `
          <div class="video-frame-container" data-empty-video="true">
            <div class="video-placeholder-icon">🎬</div>
            <p class="text-strong">${videoData.emptyTitle || 'Video Lesson Coming Soon'}</p>
            <p class="text-sm" style="opacity: 0.85; max-width: 480px; text-align: center; margin-top: 0.4rem; padding: 0 1rem;">
              ${videoData.emptyNote || 'The video demonstration for this module has not been uploaded yet.'}
            </p>
          </div>
        `}
      </div>
    `;
  },

  // Slot 4: Audio Player & Vocabulary Pronunciation
  renderAudioSlot(container, audioData) {
    if (!audioData) return;

    const vocabHtml = (audioData.vocabulary || []).length > 0 ? `
      <div class="mt-6">
        <h4 class="card-title mb-4">
          🗣️ Click Any Word to Hear Clear Canadian Pronunciation
        </h4>
        <div class="audio-vocab-grid">
          ${audioData.vocabulary.map(v => `
            <button
              type="button"
              class="vocab-speak-card"
              onclick="App.playAudioPrompt('${encodeURIComponent(v.word + '. ' + v.meaning)}')"
            >
              <div class="vocab-word-top">
                <strong>${v.word}</strong>
                <span>🔊</span>
              </div>
              <div class="vocab-phonetic">/${v.phonetic}/</div>
              <div class="vocab-meaning">${v.meaning}</div>
            </button>
          `).join('')}
        </div>
      </div>
    ` : '';

    container.innerHTML = `
      <div class="media-section-card">
        <h3 class="card-title">${audioData.title}</h3>
        <p class="card-subtitle">
          Auditory comprehension and clear English pronunciation for computer terms.
        </p>

        <div class="audio-player-box">
          <button class="audio-play-circle" id="speech-play-btn" onclick="App.playAudioPrompt('${encodeURIComponent(audioData.speechPrompt)}')">
            🔊
          </button>
          
          <div class="audio-track-info">
            <div class="audio-track-title">Listen & Repeat: Spoken Audio Guidance</div>
            <div class="text-sm text-muted mb-4">
              ${audioData.transcription}
            </div>
            <div class="audio-waveform-bar">
              <div class="audio-waveform-progress"></div>
            </div>
          </div>

          <button class="btn-secondary" onclick="App.playAudioPrompt('${encodeURIComponent(audioData.speechPrompt)}')">
            <span>Play Full Guidance</span>
          </button>
        </div>

        ${vocabHtml}
      </div>
    `;
  },

  // Slot 5: Files, Presentations & Media Hub (Teacher doc hidden from Students!)
  renderFilesSlot(container, mod) {
    const materials = mod.studentMaterials || [];
    const canViewTeacherDoc = this.canAccessTeacherNotes();
    const teacherDoc = (canViewTeacherDoc && mod.teacherNotes && mod.teacherNotes.teacherExclusiveDoc)
      ? mod.teacherNotes.teacherExclusiveDoc
      : null;

    container.innerHTML = `
      <div class="presentation-card">
        <div class="mb-6">
          <span class="eyebrow">Classroom Media & Presentations</span>
          <h2 class="card-title mt-4">📂 Files, Presentations & Video Materials</h2>
          <p class="card-subtitle">
            All lesson presentations, illustrated PDF handbooks, quick review quizzes, and video guides in one place.
          </p>
        </div>

        <div class="media-files-grid">
          ${materials.map(item => `
            <div class="media-file-card">
              <div class="media-file-top">
                <div class="media-file-icon">${item.icon}</div>
                <span class="media-file-badge">${item.badge}</span>
              </div>
              <h3 class="media-file-title">${item.title}</h3>
              <p class="media-file-desc">${item.description}</p>
              <div class="media-file-meta">📦 File Size: ${item.size}</div>
              <div class="media-file-actions">
                <button
                  type="button"
                  class="btn-primary-sm"
                  onclick="App.openModule('${mod.id}', '${item.previewTab || 'presentation'}', '${item.previewMode || 'deck'}')"
                >
                  <span>👁️ Preview in App</span>
                </button>
              </div>
            </div>
          `).join('')}

          ${teacherDoc ? `
            <div class="media-file-card teacher-exclusive-card">
              <div class="media-file-top">
                <div class="media-file-icon">🔒</div>
                <span class="media-file-badge">${teacherDoc.badge}</span>
              </div>
              <h3 class="media-file-title">${teacherDoc.title}</h3>
              <p class="media-file-desc">
                ${teacherDoc.description || 'Exclusive instructor manual with complete verbatim script, classroom timings, and offline MS Paint drills.'}
              </p>
              <div class="media-file-meta">📦 Size: ${teacherDoc.size} • Visible Only to Teachers</div>
              <div class="media-file-actions">
                <button
                  type="button"
                  class="btn-primary-sm"
                  onclick="App.switchTab('teacher_notes')"
                >
                  <span>🧑‍🏫 Open Script</span>
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  },

  playAudioPrompt(encodedText) {
    const text = decodeURIComponent(encodedText);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85; // Slower rate for ESL learners
      utterance.lang = 'en-CA'; // Canadian English
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Speech audio: ' + text);
    }
  },

  // Slot 7: Teacher-Exclusive Notes & Full Verbatim Script
  renderTeacherNotesSlot(container, teacherData) {
    if (!this.canAccessTeacherNotes()) {
      container.innerHTML = `
        <div class="presentation-card">
          <div class="empty-state">
            <span class="empty-icon">🔒</span>
            <h3>Teacher-Exclusive Document</h3>
            <p class="text-muted">Only signed-in Teachers can view the Lesson Plan and Teaching Script.</p>
          </div>
        </div>
      `;
      return;
    }
    if (!teacherData) return;

    const exclusiveDoc = teacherData.teacherExclusiveDoc;
    const courseInfo = teacherData.courseInfo || {};
    let tipsHtml = (teacherData.methodologyTips || []).map(t => `<li>${t}</li>`).join('');

    let exclusiveDocBanner = exclusiveDoc ? `
      <div class="teacher-exclusive-banner">
        <div class="row">
          <div class="teacher-mode-icon">📝</div>
          <div class="teacher-mode-text">
            <div class="row row-wrap gap-sm">
              <h3>${exclusiveDoc.title}</h3>
              <span class="badge badge-teacher">${exclusiveDoc.badge}</span>
            </div>
            <p>
              Instructor-exclusive teaching script (${exclusiveDoc.size}) — hidden from student accounts.
            </p>
          </div>
        </div>
      </div>
    ` : '';

    let courseMetaHtml = courseInfo.audience ? `
      <div class="course-meta-grid">
        <div class="course-meta-item"><strong>👥 Audience</strong><span>${courseInfo.audience}</span></div>
        <div class="course-meta-item"><strong>⏱️ Duration</strong><span>${courseInfo.duration}</span></div>
        <div class="course-meta-item"><strong>🗣️ Language Level</strong><span>${courseInfo.languageLevel}</span></div>
        <div class="course-meta-item"><strong>🧰 Equipment</strong><span>${courseInfo.equipment}</span></div>
      </div>
    ` : '';

    let scriptBlocksHtml = (teacherData.scriptBlocks || []).length > 0 ? `
      <div class="mb-6">
        <h3 class="card-title mb-4">
          🎙️ Block-by-Block Verbatim Teaching Script
        </h3>
        <div class="script-blocks-stack">
          ${teacherData.scriptBlocks.map(b => `
            <div class="script-block-card">
              <div class="script-block-head">
                <strong>${b.title}</strong>
                <span class="script-duration-pill">⏱️ ${b.duration}</span>
              </div>
              <div class="script-objective"><strong>Objective:</strong> ${b.objective}</div>
              <div class="script-quote-box">${b.script}</div>
              ${(b.teacherActions && b.teacherActions.length > 0) ? `
                <div class="script-actions-box">
                  <strong>Teacher Actions & Red Flags:</strong>
                  <ul>
                    ${b.teacherActions.map(a => `<li>${a}</li>`).join('')}
                  </ul>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    let tracksHtml = (teacherData.practiceTracks && teacherData.practiceTracks.length > 0) ? `
      <div class="mt-6">
        <h3 class="card-title mb-4">
          ${teacherData.practiceTracksTitle || '🎮 Online & Offline Practice Tracks (Block 4)'}
        </h3>
        <div class="table-card">
          <div class="table-scroll">
            <table class="metrics-table">
              <thead>
                <tr>
                  <th>Track</th>
                  <th>Software / Tool</th>
                  <th>Primary Skill</th>
                  <th>Instructional Focus</th>
                </tr>
              </thead>
              <tbody>
                ${teacherData.practiceTracks.map(tr => `
                  <tr>
                    <td><strong>${tr.track}</strong></td>
                    <td>${tr.tool}</td>
                    <td>${tr.skill}</td>
                    <td>${tr.focus}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    ` : '';

    let troubleshootingHtml = (teacherData.troubleshooting && teacherData.troubleshooting.length > 0) ? `
      <div class="mt-6">
        <h3 class="card-title mb-4">🛠️ Instructor Troubleshooting & Common Edge Cases</h3>
        <ul class="teacher-tips-list">
          ${teacherData.troubleshooting.map(item => `<li>${item}</li>`).join('')}
        </ul>
      </div>
    ` : '';

    container.innerHTML = `
      <div class="presentation-card">
        <div class="row mb-6">
          <div class="teacher-mode-icon">🧑‍🏫</div>
          <div>
            <h2 class="card-title">Teacher & Instructor Guide</h2>
            <p class="card-subtitle">Methodological, psychological, and classroom facilitation guide for ESL/CLB learners</p>
          </div>
        </div>

        ${exclusiveDocBanner}
        ${courseMetaHtml}

        <div class="teacher-mode-banner mb-6">
          <div class="teacher-mode-icon">🎯</div>
          <div class="teacher-mode-text">
            <h3>Core Learning Objective</h3>
            <p>${teacherData.learningGoal}</p>
          </div>
        </div>

        <div class="mb-6">
          <h3 class="card-title mb-4">💡 Key Pedagogical Rules & Techniques</h3>
          <ul class="teacher-tips-list">
            ${tipsHtml}
          </ul>
        </div>

        ${scriptBlocksHtml}
        ${tracksHtml}
        ${troubleshootingHtml}
      </div>
    `;
  },

  // ==========================================
  // View 3: Administrator Dashboard & Management
  // ==========================================
  switchAdminTab(tabName) {
    this.adminActiveTab = tabName;
    StorageService.setAdminActiveTab(tabName);
    this.renderAdminDashboard();
  },

  getAdminCourseFiles() {
    if (!this.isAdminAuthenticated || typeof MODULES_DATA === 'undefined') return [];
    const files = [];
    MODULES_DATA.forEach(mod => {
      (mod.studentMaterials || []).forEach(item => {
        files.push({
          moduleTitle: mod.title,
          title: item.title,
          badge: item.badge || 'FILE',
          icon: item.icon || '📄',
          description: item.description || '',
          size: item.size || '—',
          file: item.file,
          isTeacherOnly: false
        });
      });
      if (mod.teacherNotes && mod.teacherNotes.teacherExclusiveDoc) {
        const doc = mod.teacherNotes.teacherExclusiveDoc;
        files.push({
          moduleTitle: mod.title,
          title: doc.title,
          badge: doc.badge || 'TEACHER SCRIPT',
          icon: '🔒',
          description: 'Instructor-exclusive lesson plan & verbatim teaching script.',
          size: doc.size || '—',
          file: doc.file,
          isTeacherOnly: true
        });
      }
    });
    return files;
  },

  renderAdminDashboard(container = document.getElementById('app-main-content')) {
    if (!container || !this.isAdminAuthenticated) return;

    const logs = StorageService.getAllMetrics();
    const teachers = StorageService.getTeacherAccounts();
    const students = StorageService.getRegisteredStudents();
    const chatMessages = typeof StorageService.getChatMessages === 'function' ? StorageService.getChatMessages() : [];
    const courseFiles = this.getAdminCourseFiles();

    let tabContentHtml = '';

    if (this.adminActiveTab === 'metrics') {
      tabContentHtml = this.renderAdminMetricsTab(logs);
    } else if (this.adminActiveTab === 'teachers') {
      tabContentHtml = this.renderAdminTeachersTab(teachers);
    } else if (this.adminActiveTab === 'students') {
      tabContentHtml = this.renderAdminStudentsTab(students);
    } else if (this.adminActiveTab === 'chat') {
      tabContentHtml = '<div id="admin-staff-chat-mount"></div>';
    } else if (this.adminActiveTab === 'files') {
      tabContentHtml = this.renderAdminFilesTab(courseFiles);
    }

    if (this.adminActiveTab !== 'chat' && typeof StaffChat !== 'undefined' && StaffChat.cleanup) {
      StaffChat.cleanup();
    }

    container.innerHTML = `
      <div class="admin-container">
        <!-- Header Strip -->
        <div class="admin-header-strip">
          <div>
            <h2>
              <span>🛡️</span>
              <span>Administrator Center</span>
            </h2>
            <p>
              Manage evaluation metrics, personalized teacher accounts, student profiles, staff chat, and restricted file downloads
            </p>
          </div>

          <!-- Top Navigation Tabs inside Admin -->
          <div class="admin-tabs-nav">
            <button 
              type="button" 
              class="admin-tab-btn ${this.adminActiveTab === 'metrics' ? 'active' : ''}" 
              onclick="App.switchAdminTab('metrics')"
            >
              <span>📊 Quiz Metrics</span>
              <span class="badge-count">${logs.length}</span>
            </button>
            <button 
              type="button" 
              class="admin-tab-btn ${this.adminActiveTab === 'teachers' ? 'active' : ''}" 
              onclick="App.switchAdminTab('teachers')"
            >
              <span>🧑‍🏫 Teacher Accounts</span>
              <span class="badge-count">${teachers.length}</span>
            </button>
            <button 
              type="button" 
              class="admin-tab-btn ${this.adminActiveTab === 'students' ? 'active' : ''}" 
              onclick="App.switchAdminTab('students')"
            >
              <span>👥 Student Accounts</span>
              <span class="badge-count">${students.length}</span>
            </button>
            <button 
              type="button" 
              class="admin-tab-btn ${this.adminActiveTab === 'chat' ? 'active' : ''}" 
              onclick="App.switchAdminTab('chat')"
            >
              <span>💬 Staff Chat</span>
              <span class="badge-count" id="admin-chat-count-badge">${chatMessages.length}</span>
            </button>
            <button 
              type="button" 
              class="admin-tab-btn ${this.adminActiveTab === 'files' ? 'active' : ''}" 
              onclick="App.switchAdminTab('files')"
            >
              <span>📂 Course Files</span>
              <span class="badge-count">${courseFiles.length}</span>
            </button>
          </div>
        </div>

        <!-- Dynamic Admin Tab Content -->
        ${tabContentHtml}
      </div>
    `;

    if (this.adminActiveTab === 'chat' && typeof StaffChat !== 'undefined') {
      const chatMount = document.getElementById('admin-staff-chat-mount');
      if (chatMount) StaffChat.mount(chatMount, { showBackButton: false });
    }
  },

  renderAdminFilesTab(files = this.getAdminCourseFiles()) {
    if (!this.isAdminAuthenticated) return '';

    return `
      <div class="admin-section-head">
        <div>
          <h3>🛡️ Administrator-Only Course File Downloads</h3>
          <p>
            Download original presentations, PDFs, review quizzes, videos, and instructor scripts. Direct file downloads are disabled in Student and Teacher views.
          </p>
        </div>
      </div>

      <div class="media-files-grid">
        ${files.map(item => `
          <div class="media-file-card ${item.isTeacherOnly ? 'teacher-exclusive-card' : ''}">
            <div class="media-file-top">
              <div class="media-file-icon">${item.icon}</div>
              <span class="media-file-badge">${item.badge}</span>
            </div>
            <h3 class="media-file-title">${item.title}</h3>
            <p class="media-file-desc">${item.description}</p>
            <div class="media-file-meta">📦 File Size: ${item.size} • ${item.isTeacherOnly ? 'Admin / Teacher Only' : 'Course Material'}</div>
            <div class="media-file-actions">
              <a href="${item.file}" download class="btn-primary-sm">
                <span>📥 Download File</span>
              </a>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  renderAdminMetricsTab(allLogs) {
    const studentsList = StorageService.getRegisteredStudents();
    const avatarByStudent = new Map(
      studentsList.map(s => [(s.nickname || '').trim().toLowerCase(), s.avatarId])
    );
    const uniqueStudentNames = Array.from(new Set([
      ...studentsList.map(s => s.nickname),
      ...allLogs.map(l => l.studentName).filter(Boolean)
    ])).sort();

    const studentScopedLogs = this.adminMetricFilterStudent !== 'ALL'
      ? allLogs.filter(l => (l.studentName || '').toLowerCase() === this.adminMetricFilterStudent.toLowerCase())
      : allLogs;

    const extractedSessions = typeof AdminChartsView !== 'undefined'
      ? AdminChartsView.extractSessions(studentScopedLogs)
      : { days: [], sessionByLogKey: new Map() };

    // Auto-reset stale date/session filter when student changes or logs no longer match
    if (this.adminMetricFilterDate && this.adminMetricFilterDate !== 'ALL') {
      const validDayKeys = new Set(extractedSessions.days.map(d => `day:${d.dateKey}`));
      const validSessionKeys = new Set();
      extractedSessions.days.forEach(d => d.sessions.forEach(s => validSessionKeys.add(`session:${s.sessionKey}`)));
      if (!validDayKeys.has(this.adminMetricFilterDate) && !validSessionKeys.has(this.adminMetricFilterDate)) {
        this.adminMetricFilterDate = 'ALL';
      }
    }

    const matchesCategoryStatusSearch = (log) => {
      if (this.adminMetricFilterType === 'practice_mouse' && !String(log.moduleId || '').startsWith('lab_mouse') && log.moduleCode !== 'LAB_MOUSE_PRECISION') {
        return false;
      }
      if (this.adminMetricFilterType === 'practice_typing' && !String(log.moduleId || '').startsWith('lab_typing') && log.moduleCode !== 'LAB_KEYBOARD_STAMINA') {
        return false;
      }
      if (this.adminMetricFilterType === 'quiz' && (String(log.moduleId || '').startsWith('lab_mouse') || String(log.moduleId || '').startsWith('lab_typing') || log.moduleCode?.startsWith('LAB_'))) {
        return false;
      }
      if (this.adminMetricFilterStatus === 'PASSED' && (log.scorePercent || 0) < 70) {
        return false;
      }
      if (this.adminMetricFilterStatus === 'REVIEW' && (log.scorePercent || 0) >= 70) {
        return false;
      }
      if (this.adminMetricSearchQuery) {
        const q = this.adminMetricSearchQuery.toLowerCase();
        const matchesName = (log.studentName || '').toLowerCase().includes(q);
        const matchesMod = (log.moduleTitle || '').toLowerCase().includes(q);
        const matchesId = (log.moduleId || '').toLowerCase().includes(q);
        if (!matchesName && !matchesMod && !matchesId) return false;
      }
      return true;
    };

    const dateScopedLogs = studentScopedLogs.filter((log, idx) => (
      typeof AdminChartsView === 'undefined'
        ? true
        : AdminChartsView.matchesDateFilter(log, this.adminMetricFilterDate, extractedSessions, idx)
    ));

    // Across ALL days for selected student + category + status + search (feeds All-Period Trend & Comparison)
    const categoryScopedAllPeriodLogs = studentScopedLogs.filter(matchesCategoryStatusSearch);

    // Filter logs according to all active admin filters (including selected Day / Session)
    const filteredLogs = dateScopedLogs.filter(matchesCategoryStatusSearch);

    const totalAttempts = filteredLogs.length;
    const avgScore = totalAttempts > 0 
      ? Math.round(filteredLogs.reduce((sum, item) => sum + (item.scorePercent || 0), 0) / totalAttempts)
      : 0;
    const passedCount = filteredLogs.filter(item => (item.scorePercent || 0) >= 70).length;

    const categorySubtabsHtml = typeof AdminMetricsView !== 'undefined'
      ? AdminMetricsView.renderCategorySubtabs({
        scopedLogs: dateScopedLogs,
        activeType: this.adminMetricFilterType
      })
      : '';

    const kpiCardsHtml = typeof AdminMetricsView !== 'undefined'
      ? AdminMetricsView.renderKpiCards({
        filteredLogs,
        activeType: this.adminMetricFilterType
      })
      : `
        <div class="admin-stats-row">
          <div class="stat-metric-card">
            <div class="stat-icon">👥</div>
            <div>
              <div class="stat-value">${totalAttempts}</div>
              <div class="stat-label">Displayed Evaluations</div>
            </div>
          </div>
          <div class="stat-metric-card">
            <div class="stat-icon tone-success">📈</div>
            <div>
              <div class="stat-value">${avgScore}%</div>
              <div class="stat-label">Average Cohort Score</div>
            </div>
          </div>
          <div class="stat-metric-card">
            <div class="stat-icon tone-warning">🏆</div>
            <div>
              <div class="stat-value">${passedCount}</div>
              <div class="stat-label">Successful Passes (≥70%)</div>
            </div>
          </div>
        </div>
      `;

    if (this.adminMetricChartActivity && this.adminMetricChartActivity !== 'ALL' && typeof AdminChartsView !== 'undefined') {
      const targetAct = String(this.adminMetricChartActivity).toLowerCase();
      const hasAct = categoryScopedAllPeriodLogs.some(
        l => AdminChartsView.getActivityKey(l).toLowerCase() === targetAct
      );
      if (!hasAct) this.adminMetricChartActivity = 'ALL';
    }

    const analyticsChartHtml = typeof AdminChartsView !== 'undefined'
      ? AdminChartsView.renderAnalyticsSection({
        studentFilter: this.adminMetricFilterStudent,
        studentsList,
        avatarByStudent,
        allLogs,
        scopedLogs: categoryScopedAllPeriodLogs,
        filteredLogs,
        activeType: this.adminMetricFilterType,
        dateFilter: this.adminMetricFilterDate,
        compareMode: this.adminMetricCompareMode,
        compareDays: this.adminMetricCompareDays,
        chartMetric: this.adminMetricChartMetric,
        chartActivity: this.adminMetricChartActivity
      })
      : '';

    const canCompareDays = extractedSessions.days.filter(d => d.dateKey !== 'unknown').length >= 2
      || extractedSessions.days.some(d => d.sessions.length >= 2);

    const daySessionOptionsHtml = extractedSessions.days.map((d) => {
      const dayVal = `day:${d.dateKey}`;
      const dayLabel = `${d.label} (${d.attempts} att • ${typeof AdminChartsView !== 'undefined' ? AdminChartsView.formatDuration(d.totalSeconds) : ''})`;
      let opts = `<option value="${dayVal}" ${this.adminMetricFilterDate === dayVal ? 'selected' : ''}>${dayLabel}</option>`;
      if (d.sessions.length > 1) {
        d.sessions.forEach((s) => {
          const sessVal = `session:${s.sessionKey}`;
          opts += `<option value="${sessVal}" ${this.adminMetricFilterDate === sessVal ? 'selected' : ''}>↳ ${s.label} (${s.logs.length})</option>`;
        });
      }
      return opts;
    }).join('');

    let recordsSectionHtml = '';
    if (typeof AdminMetricsView !== 'undefined') {
      recordsSectionHtml = AdminMetricsView.renderRecordsSection({
        filteredLogs,
        allStudentLogs: dateScopedLogs,
        allLogs: dateScopedLogs,
        studentsList,
        studentFilter: this.adminMetricFilterStudent,
        activeType: this.adminMetricFilterType,
        statusFilter: this.adminMetricFilterStatus,
        searchQuery: this.adminMetricSearchQuery,
        viewMode: this.adminMetricViewMode,
        expandAll: this.adminExpandAllMetrics,
        expandedKeys: this.adminExpandedMetricKeys,
        avatarByStudent,
        sortBy: this.adminMetricSortBy,
        sortDir: this.adminMetricSortDir,
        cohortSortBy: this.adminCohortSortBy,
        cohortSortDir: this.adminCohortSortDir,
        dateFilter: this.adminMetricFilterDate
      });
    }

    let fallbackRowsHtml = '';
    if (!recordsSectionHtml) {
      if (filteredLogs.length === 0) {
        fallbackRowsHtml = `
          <tr>
            <td colspan="7">
              <div class="empty-state">
                <span class="empty-icon">🔍</span>
                <strong class="text-strong">No evaluation records match the active filters.</strong>
                <p class="text-sm text-muted mt-4">
                  Try resetting the student or activity filters above.
                </p>
              </div>
            </td>
          </tr>
        `;
      } else {
        filteredLogs.forEach((log) => {
          const isPassed = (log.scorePercent || 0) >= 70;
          const statusBadge = isPassed
            ? `<span class="status-pill passed">PASSED</span>`
            : `<span class="status-pill review">REVIEW</span>`;

          const dateStr = new Date(log.timestamp).toLocaleString('en-CA', {
            dateStyle: 'short',
            timeStyle: 'short'
          });

          const resolvedAvatarId = avatarByStudent.get((log.studentName || '').trim().toLowerCase()) || log.avatarId || 'avatar_hijab_teal';
          const studentAvatarSvg = typeof AvatarsService !== 'undefined'
            ? AvatarsService.getSvgHtml(resolvedAvatarId, 28)
            : '';

          fallbackRowsHtml += `
            <tr onclick="if(event.target.tagName !== 'BUTTON') App.inspectMetric('${log.id}')">
              <td>
                <div class="row gap-sm">
                  ${studentAvatarSvg}
                  <div>
                    <strong class="student-tag">${log.studentName}</strong>
                  </div>
                </div>
              </td>
              <td>
                <strong>${log.moduleTitle}</strong>
                <div class="cell-sub">${log.moduleCode || log.moduleId || 'Evaluation'}</div>
              </td>
              <td>${dateStr}</td>
              <td>
                <span class="${isPassed ? 'score-pass' : 'score-fail'}">${log.scorePercent}%</span>
                <span class="cell-sub">(${log.correctCount}/${log.totalQuestions})</span>
              </td>
              <td>${Math.floor((log.durationSeconds || 0) / 60)}m ${(log.durationSeconds || 0) % 60}s</td>
              <td>${statusBadge}</td>
              <td>
                <div class="cell-actions">
                  <button
                    class="btn-secondary btn-sm"
                    onclick="event.stopPropagation(); App.inspectMetric('${log.id}')"
                    title="View detailed questions and answers on screen"
                  >
                    👁️ Inspect
                  </button>
                  <button
                    class="btn-secondary btn-sm"
                    onclick="event.stopPropagation(); App.downloadSingleTxt('${log.id}')"
                    title="Download .txt report for this attempt"
                  >
                    📄 .TXT
                  </button>
                  <button
                    class="btn-danger btn-sm"
                    onclick="event.stopPropagation(); App.deleteMetric('${log.id}')"
                    title="Delete this evaluation record"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          `;
        });
      }
    }

    return `
      <!-- Turso SQLite Cloud Database Banner -->
      <div class="db-status-card">
        <div class="row">
          <div class="db-status-icon">🗄️</div>
          <div>
            <div class="row gap-sm">
              <strong class="db-status-title">Turso SQLite Database Connected</strong>
              <span class="live-pill">LIVE SQLITE</span>
            </div>
            <div class="db-status-sub">
              Serverless SQLite database active (Montreal, Canada) • Real-time synchronization across all devices
            </div>
          </div>
        </div>

        <div class="row row-wrap gap-sm">
          <button 
            type="button" 
            class="btn-secondary btn-sm" 
            onclick="App.syncWithSqlite()"
            title="Fetch latest student records and metrics directly from Turso SQLite"
          >
            <span id="sync-btn-text">🔄 Refresh from SQLite</span>
          </button>
          <button 
            type="button" 
            class="btn-secondary btn-sm" 
            onclick="App.printAdminReport()"
            title="Print this student report on A4 paper or save as PDF"
          >
            <span>🖨️ Print Report</span>
          </button>
        </div>
      </div>

      <!-- Comprehensive Metrics Toolbar -->
      <div class="admin-toolbar">
        <!-- Filter Controls -->
        <div class="row row-wrap gap-sm">
          <!-- Filter by Student -->
          <div class="filter-group">
            <label class="filter-label">👤 Student:</label>
            <select 
              class="admin-filter-select" 
              onchange="App.setMetricFilter('student', this.value)"
            >
              <option value="ALL" ${this.adminMetricFilterStudent === 'ALL' ? 'selected' : ''}>All Students (${uniqueStudentNames.length})</option>
              ${uniqueStudentNames.map(name => `
                <option value="${name}" ${this.adminMetricFilterStudent.toLowerCase() === name.toLowerCase() ? 'selected' : ''}>${name}</option>
              `).join('')}
            </select>
          </div>

          <!-- Filter by Activity Type -->
          <div class="filter-group">
            <label class="filter-label">🎯 Activity:</label>
            <select 
              class="admin-filter-select" 
              onchange="App.setMetricFilter('type', this.value)"
            >
              <option value="ALL" ${this.adminMetricFilterType === 'ALL' ? 'selected' : ''}>All Activities</option>
              <option value="quiz" ${this.adminMetricFilterType === 'quiz' ? 'selected' : ''}>Curriculum Quizzes</option>
              <option value="practice_mouse" ${this.adminMetricFilterType === 'practice_mouse' ? 'selected' : ''}>🖱️ Mouse Lab</option>
              <option value="practice_typing" ${this.adminMetricFilterType === 'practice_typing' ? 'selected' : ''}>⌨️ Typing Lab</option>
            </select>
          </div>

          <!-- Filter by Day / Class Session -->
          <div class="filter-group">
            <label class="filter-label">📅 Day / Session:</label>
            <select 
              id="admin-metric-date-select"
              class="admin-filter-select" 
              onchange="App.setMetricFilter('date', this.value)"
            >
              <option value="ALL" ${this.adminMetricFilterDate === 'ALL' ? 'selected' : ''}>All Time (${extractedSessions.days.length} days)</option>
              ${daySessionOptionsHtml}
            </select>
          </div>

          ${canCompareDays ? `
            <button
              type="button"
              class="btn-secondary btn-sm ${this.adminMetricCompareMode ? 'is-active' : ''}"
              onclick="App.toggleMetricCompareMode()"
              title="Compare two or more days side-by-side with chart and deltas"
            >
              <span>${this.adminMetricCompareMode ? '✕ Exit Compare' : '⚖️ Compare Days'}</span>
            </button>
          ` : ''}

          <!-- Filter by Pass Status -->
          <div class="filter-group">
            <label class="filter-label">Status:</label>
            <select 
              class="admin-filter-select" 
              onchange="App.setMetricFilter('status', this.value)"
            >
              <option value="ALL" ${this.adminMetricFilterStatus === 'ALL' ? 'selected' : ''}>All Statuses</option>
              <option value="PASSED" ${this.adminMetricFilterStatus === 'PASSED' ? 'selected' : ''}>Passed (≥70%)</option>
              <option value="REVIEW" ${this.adminMetricFilterStatus === 'REVIEW' ? 'selected' : ''}>Needs Review (<70%)</option>
            </select>
          </div>

          <!-- Search Query Input -->
          <div class="am-search-wrap">
            <input 
              type="text" 
              class="admin-search-input"
              placeholder="🔍 Search student or module..." 
              value="${this.adminMetricSearchQuery || ''}"
              oninput="App.setMetricSearch(this.value)"
            />
            ${this.adminMetricSearchQuery ? `
              <button
                type="button"
                class="am-search-clear-btn"
                onclick="App.setMetricSearch('')"
                title="Clear search filter"
              >✕</button>
            ` : ''}
          </div>
        </div>

        <!-- Export & Clear Actions -->
        <div class="row row-wrap gap-sm">
          ${this.adminMetricFilterStudent !== 'ALL' ? `
            <button 
              class="btn-primary-sm" 
              onclick="App.downloadStudentLifetimeTxt('${encodeURIComponent(this.adminMetricFilterStudent)}')"
              title="Download all lifetime metrics for ${this.adminMetricFilterStudent} (.txt)"
            >
              <span>📥 All Metrics: ${this.adminMetricFilterStudent} (.TXT)</span>
            </button>
            <button
              class="btn-secondary btn-sm"
              onclick="App.exportStudentCertificatePdf('${encodeURIComponent(this.adminMetricFilterStudent)}', 'ACTIVE')"
              title="Generate printable 1-page Certificate PDF for ${this.adminMetricFilterStudent}"
            >
              <span>🏅 ${this.adminMetricFilterDate && this.adminMetricFilterDate !== 'ALL' ? 'Day Certificate' : 'Certificate'} (.PDF)</span>
            </button>
          ` : ''}
          <button class="btn-secondary btn-sm" onclick="App.exportMasterAuditTxt()">
            <span>📥 Export Master .TXT (${allLogs.length})</span>
          </button>
          <button class="btn-danger btn-sm" onclick="App.confirmClearLogs()">
            <span>🗑️ Clear</span>
          </button>
        </div>
      </div>

      <!-- Category Sub-Tabs (All / Keyboard / Mouse / Quizzes) -->
      ${categorySubtabsHtml}

      <!-- Metric Stat Cards -->
      ${kpiCardsHtml}

      <!-- Progress Trend / Single-Day / Day Comparison Chart -->
      ${analyticsChartHtml}

      <!-- Student Progress Overview & Metrics Table -->
      ${recordsSectionHtml || `
        <div class="table-card">
          <div class="table-card-head">
            <div>
              <h3>Student Evaluation Records</h3>
              <span>Click any row or 'Inspect' to view detailed answers on screen</span>
            </div>
            ${this.adminMetricFilterStudent !== 'ALL' ? `
              <span class="badge badge-info">
                Filtered by: ${this.adminMetricFilterStudent}
              </span>
            ` : ''}
          </div>

          <div class="table-scroll">
            <table class="metrics-table">
              <thead>
                <tr>
                  <th>Student Profile</th>
                  <th>Module / Lab</th>
                  <th>Date & Time</th>
                  <th>Score</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${fallbackRowsHtml}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;
  },

  renderAdminTeachersTab(teachers) {
    let rows = '';
    if (!teachers || teachers.length === 0) {
      rows = `
        <tr>
          <td colspan="5">
            <div class="empty-state">
              No teacher accounts created yet. Click "+ Create New Teacher" above.
            </div>
          </td>
        </tr>
      `;
    } else {
      teachers.forEach((t) => {
        const dateStr = t.createdAt ? new Date(t.createdAt).toLocaleDateString('en-CA') : 'Active';
        rows += `
          <tr>
            <td>
              <div class="row gap-sm">
                <span class="stat-icon">🧑‍🏫</span>
                <div>
                  <strong class="text-strong">${t.name}</strong>
                  <div class="cell-sub">${t.specialization || 'Instructor'}</div>
                </div>
              </div>
            </td>
            <td><code class="code-chip">@${t.username}</code></td>
            <td>
              <span class="secret-chip">
                ${t.password}
              </span>
            </td>
            <td>${dateStr}</td>
            <td>
              <div class="cell-actions">
                <button 
                  class="btn-secondary btn-sm" 
                  onclick="App.openEditTeacherModal('${t.id}')"
                  title="Edit teacher or reset password"
                >
                  🔑 Edit / Reset
                </button>
                <button 
                  class="btn-danger btn-sm" 
                  onclick="App.deleteTeacher('${t.id}', '${encodeURIComponent(t.name)}')"
                  title="Delete this teacher account"
                >
                  🗑️ Delete
                </button>
              </div>
            </td>
          </tr>
        `;
      });
    }

    return `
      <div class="admin-section-head">
        <div>
          <h3>Personalized Teacher Accounts</h3>
          <p>
            Teachers log in with their personal username and password set by the administrator.
          </p>
        </div>

        <button 
          class="btn-primary btn-pill is-teacher" 
          onclick="App.openCreateTeacherModal()"
        >
          <span>➕ Create New Teacher</span>
        </button>
      </div>

      <div class="table-card">
        <div class="table-scroll">
          <table class="metrics-table">
            <thead>
              <tr>
                <th>Teacher Full Name</th>
                <th>Username</th>
                <th>Assigned Password</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderAdminStudentsTab(students) {
    let rows = '';
    if (!students || students.length === 0) {
      rows = `
        <tr>
          <td colspan="4">
            <div class="empty-state">
              No student accounts registered yet. Click "+ Create Student" above.
            </div>
          </td>
        </tr>
      `;
    } else {
      students.forEach(s => {
        const avatarSvg = typeof AvatarsService !== 'undefined'
          ? AvatarsService.getSvgHtml(s.avatarId || 'avatar_hijab_teal', 36)
          : '';

        const studentMetrics = StorageService.getMetricsForStudent(s.nickname);
        const attemptCount = studentMetrics.length;
        const avgScore = attemptCount > 0 
          ? Math.round(studentMetrics.reduce((sum, r) => sum + (r.scorePercent || 0), 0) / attemptCount)
          : null;

        rows += `
          <tr>
            <td>
              <div class="row">
                ${avatarSvg}
                <div>
                  <strong class="text-strong">${s.nickname}</strong>
                  <div class="cell-sub">
                    ${attemptCount > 0 ? `Completed ${attemptCount} test(s) • Avg: ${avgScore}%` : 'No tests recorded yet'}
                  </div>
                </div>
              </div>
            </td>
            <td>
              <span class="code-chip">
                ${s.password || '123'}
              </span>
            </td>
            <td>
              <div class="row row-wrap gap-sm">
                <span class="status-pill passed">✓ Active Learner</span>
                <span class="badge badge-info">
                  ${attemptCount} attempt(s)
                </span>
              </div>
            </td>
            <td>
              <div class="cell-actions">
                <button 
                  class="btn-secondary btn-sm" 
                  onclick="App.viewStudentMetrics('${encodeURIComponent(s.nickname)}')"
                  title="View this student's evaluations on screen in Metrics tab"
                >
                  👁️ View Metrics (${attemptCount})
                </button>
                <button 
                  class="btn-secondary btn-sm" 
                  onclick="App.downloadStudentLifetimeTxt('${encodeURIComponent(s.nickname)}')"
                  title="Download complete lifetime metrics report for ${s.nickname} (.txt)"
                >
                  📥 All-Time .TXT
                </button>
                <button 
                  class="btn-secondary btn-sm" 
                  onclick="App.exportStudentCertificatePdf('${encodeURIComponent(s.nickname)}', 'ALL')"
                  title="Generate All-Time 1-page Certificate PDF for ${s.nickname}"
                >
                  🏅 PDF
                </button>
                <button 
                  class="btn-secondary btn-sm" 
                  onclick="App.openEditStudentModal('${encodeURIComponent(s.nickname)}')"
                  title="Edit student account (nickname, password, avatar)"
                >
                  ✏️ Edit
                </button>
                <button 
                  class="btn-danger btn-sm" 
                  onclick="App.deleteStudent('${encodeURIComponent(s.nickname)}')"
                  title="Delete this student account"
                >
                  🗑️ Delete
                </button>
              </div>
            </td>
          </tr>
        `;
      });
    }

    return `
      <div class="admin-section-head">
        <div>
          <h3>Registered Student Accounts</h3>
          <p>
            Manage student profiles, passwords, and assigned diverse avatars.
          </p>
        </div>

        <div class="row row-wrap gap-sm">
          <button 
            type="button"
            class="btn-secondary btn-pill" 
            onclick="App.downloadDatabaseJson()"
            title="Export full database backup as JSON"
          >
            <span>💾 Backup SQLite (.json)</span>
          </button>
          <label 
            class="btn-secondary btn-pill" 
            title="Import and restore database backup JSON"
          >
            <span>📂 Restore SQLite (.json)</span>
            <input type="file" accept=".json" class="sr-only" onchange="App.handleImportDatabase(event)" />
          </label>
          <button 
            type="button"
            class="btn-primary btn-pill" 
            onclick="App.openCreateStudentModal()"
          >
            <span>➕ Create Student</span>
          </button>
        </div>
      </div>

      <div class="table-card">
        <div class="table-scroll">
          <table class="metrics-table">
            <thead>
              <tr>
                <th>Student Profile & Avatar</th>
                <th>Student Password</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  // ==========================================
  // Admin Teacher Account CRUD Handlers
  // ==========================================
  openCreateTeacherModal() {
    const modal = document.getElementById('admin-create-teacher-modal');
    if (!modal) return;
    document.getElementById('new-teacher-name').value = '';
    document.getElementById('new-teacher-username').value = '';
    document.getElementById('new-teacher-password').value = '';
    document.getElementById('new-teacher-spec').value = '';
    modal.classList.add('open');
    setTimeout(() => document.getElementById('new-teacher-name').focus(), 100);
  },

  closeCreateTeacherModal() {
    const modal = document.getElementById('admin-create-teacher-modal');
    if (modal) modal.classList.remove('open');
  },

  submitAdminCreateTeacher() {
    const name = document.getElementById('new-teacher-name').value;
    const username = document.getElementById('new-teacher-username').value;
    const password = document.getElementById('new-teacher-password').value;
    const spec = document.getElementById('new-teacher-spec').value;

    const res = StorageService.createTeacherAccount({
      name: name,
      username: username,
      password: password,
      specialization: spec
    });

    if (!res.success) {
      alert(res.error);
      return;
    }

    this.closeCreateTeacherModal();
    this.renderAdminDashboard();
  },

  deleteTeacher(id, encodedName) {
    const name = decodeURIComponent(encodedName);
    if (confirm(`Are you sure you want to delete teacher account "${name}"? They will no longer be able to log in.`)) {
      StorageService.deleteTeacherAccount(id);
      this.renderAdminDashboard();
    }
  },

  openEditTeacherModal(id) {
    const list = StorageService.getTeacherAccounts();
    const teacher = list.find(t => t.id === id);
    if (!teacher) return;
    const modal = document.getElementById('admin-edit-teacher-modal');
    if (!modal) return;

    document.getElementById('edit-teacher-id').value = teacher.id;
    document.getElementById('edit-teacher-name').value = teacher.name || '';
    document.getElementById('edit-teacher-username').value = teacher.username || '';
    document.getElementById('edit-teacher-password').value = teacher.password || '';
    document.getElementById('edit-teacher-spec').value = teacher.specialization || '';
    modal.classList.add('open');
  },

  closeEditTeacherModal() {
    const modal = document.getElementById('admin-edit-teacher-modal');
    if (modal) modal.classList.remove('open');
  },

  submitAdminEditTeacher() {
    const id = document.getElementById('edit-teacher-id').value;
    const res = StorageService.updateTeacherAccount(id, {
      name: document.getElementById('edit-teacher-name').value,
      username: document.getElementById('edit-teacher-username').value,
      password: document.getElementById('edit-teacher-password').value,
      specialization: document.getElementById('edit-teacher-spec').value
    });
    if (!res.success) {
      alert(res.error);
      return;
    }
    this.closeEditTeacherModal();
    this.renderAdminDashboard();
  },

  // ==========================================
  // Admin Student Account CRUD Handlers
  // ==========================================
  openCreateStudentModal() {
    const modal = document.getElementById('admin-create-student-modal');
    if (!modal) return;
    document.getElementById('new-student-nick').value = '';
    document.getElementById('new-student-pass').value = '';
    this.adminStudentAvatarId = 'avatar_hijab_teal';

    this.renderAdminStudentAvatarPicker();
    modal.classList.add('open');
    setTimeout(() => document.getElementById('new-student-nick').focus(), 100);
  },

  closeCreateStudentModal() {
    const modal = document.getElementById('admin-create-student-modal');
    if (modal) modal.classList.remove('open');
  },

  renderAdminStudentAvatarPicker() {
    const grid = document.getElementById('admin-student-avatar-grid');
    if (!grid) return;

    const avatars = typeof AvatarsService !== 'undefined' ? AvatarsService.getAll() : [];
    let html = '';
    avatars.forEach(av => {
      const isSelected = av.id === this.adminStudentAvatarId;
      html += `
        <div 
          class="avatar-card-radio ${isSelected ? 'selected' : ''}" 
          id="admin-avatar-card-${av.id}"
          onclick="App.selectAdminStudentAvatar('${av.id}')"
          title="${av.name}"
        >
          ${AvatarsService.getSvgHtml(av.id, 50)}
          <span class="avatar-title-label">${av.name}</span>
        </div>
      `;
    });
    grid.innerHTML = html;
  },

  selectAdminStudentAvatar(avatarId) {
    this.adminStudentAvatarId = avatarId;
    document.querySelectorAll('#admin-student-avatar-grid .avatar-card-radio').forEach(card => {
      card.classList.remove('selected');
    });
    const chosen = document.getElementById(`admin-avatar-card-${avatarId}`);
    if (chosen) chosen.classList.add('selected');
  },

  submitAdminCreateStudent() {
    const nick = (document.getElementById('new-student-nick').value || '').trim();
    const pass = (document.getElementById('new-student-pass').value || '').trim();
    const avatar = this.adminStudentAvatarId || 'avatar_hijab_teal';

    const res = StorageService.createStudentAccount({
      nickname: nick,
      password: pass || '123',
      avatarId: avatar
    });
    if (!res.success) {
      alert(res.error);
      return;
    }

    this.closeCreateStudentModal();
    this.renderAdminDashboard();
  },

  openEditStudentModal(encodedNick) {
    const nick = decodeURIComponent(encodedNick);
    const list = StorageService.getRegisteredStudents();
    const student = list.find(s => (s.nickname || '').toLowerCase() === nick.toLowerCase());
    if (!student) return;

    const modal = document.getElementById('admin-edit-student-modal');
    if (!modal) return;

    document.getElementById('edit-student-original-nick').value = student.nickname;
    document.getElementById('edit-student-nick').value = student.nickname;
    document.getElementById('edit-student-pass').value = student.password || '123';
    this.adminEditStudentAvatarId = student.avatarId || 'avatar_hijab_teal';

    this.renderAdminEditStudentAvatarPicker();
    modal.classList.add('open');
  },

  closeEditStudentModal() {
    const modal = document.getElementById('admin-edit-student-modal');
    if (modal) modal.classList.remove('open');
  },

  renderAdminEditStudentAvatarPicker() {
    const grid = document.getElementById('admin-edit-student-avatar-grid');
    if (!grid) return;
    const avatars = typeof AvatarsService !== 'undefined' ? AvatarsService.getAll() : [];
    grid.innerHTML = avatars.map(av => {
      const isSelected = av.id === this.adminEditStudentAvatarId;
      return `
        <div 
          class="avatar-card-radio ${isSelected ? 'selected' : ''}" 
          id="admin-edit-avatar-card-${av.id}"
          onclick="App.selectAdminEditStudentAvatar('${av.id}')"
          title="${av.name}"
        >
          ${AvatarsService.getSvgHtml(av.id, 50)}
          <span class="avatar-title-label">${av.name}</span>
        </div>
      `;
    }).join('');
  },

  selectAdminEditStudentAvatar(avatarId) {
    this.adminEditStudentAvatarId = avatarId;
    document.querySelectorAll('#admin-edit-student-avatar-grid .avatar-card-radio').forEach(card => {
      card.classList.remove('selected');
    });
    const chosen = document.getElementById(`admin-edit-avatar-card-${avatarId}`);
    if (chosen) chosen.classList.add('selected');
  },

  submitAdminEditStudent() {
    const origNick = document.getElementById('edit-student-original-nick').value;
    const newNick = (document.getElementById('edit-student-nick').value || '').trim();
    const pass = document.getElementById('edit-student-pass').value;
    const res = StorageService.updateStudentAccount(origNick, {
      nickname: newNick,
      password: pass,
      avatarId: this.adminEditStudentAvatarId
    });
    if (!res.success) {
      alert(res.error);
      return;
    }
    if (this.adminMetricFilterStudent !== 'ALL' && this.adminMetricFilterStudent.toLowerCase() === origNick.trim().toLowerCase()) {
      this.adminMetricFilterStudent = res.student.nickname;
    }
    this.closeEditStudentModal();
    this.updateRoleUI();
    this.renderAdminDashboard();
  },

  deleteStudent(encodedNick) {
    const nick = decodeURIComponent(encodedNick);
    if (confirm(`Are you sure you want to delete student account "${nick}"?`)) {
      StorageService.deleteStudentAccount(nick);
      this.renderAdminDashboard();
    }
  },

  downloadDatabaseJson() {
    const jsonStr = StorageService.exportDatabaseJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `welcomeplace_sqlite_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  handleImportDatabase(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      const res = StorageService.importDatabaseJson(content);
      if (res.success) {
        alert('🎉 SQLite backup restored successfully! Database updated.');
        this.renderAdminDashboard();
      } else {
        alert('⚠️ Error importing backup file: ' + res.error);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  },

  downloadSingleTxt(logId) {
    const logs = StorageService.getAllMetrics();
    const log = logs.find(l => l.id === logId);
    if (!log) return;

    const reportTxt = TxtReportGenerator.generateReportText(log);
    const fileName = TxtReportGenerator.generateFileName(log.studentName, log.moduleId);
    TxtReportGenerator.downloadFile(fileName, reportTxt);
  },

  async syncWithSqlite() {
    const btn = document.getElementById('sync-btn-text');
    if (btn) btn.textContent = '⏳ Syncing SQLite...';
    try {
      const ok = await StorageService.syncWithSqlite();
      if (ok) {
        if (btn) btn.textContent = '✅ SQLite Synced!';
        this.renderAdminDashboard();
        setTimeout(() => {
          if (btn) btn.textContent = '🔄 Refresh from SQLite';
        }, 2000);
      } else {
        alert('⚠️ Could not connect to Turso SQLite. Please check your internet connection.');
        if (btn) btn.textContent = '🔄 Refresh from SQLite';
      }
    } catch (err) {
      alert('⚠️ SQLite Sync Error: ' + err.message);
      if (btn) btn.textContent = '🔄 Refresh from SQLite';
    }
  },

  printAdminReport() {
    window.print();
  },

  exportMasterAuditTxt() {
    const logs = StorageService.getAllMetrics();
    if (logs.length === 0) {
      alert('No metric logs to export.');
      return;
    }
    const masterTxt = TxtReportGenerator.generateMasterExport(logs);
    const fileName = `WELCOMEPLACE_MASTER_AUDIT_${new Date().toISOString().slice(0, 10)}.txt`;
    TxtReportGenerator.downloadFile(fileName, masterTxt);
  },

  confirmClearLogs() {
    if (confirm('Are you sure you want to clear all evaluation records? This cannot be undone.')) {
      StorageService.clearAllMetrics();
      this.render();
    }
  },

  deleteMetric(metricId) {
    if (confirm('Are you sure you want to delete this evaluation record?')) {
      StorageService.deleteMetric(metricId);
      this.render();
    }
  },

  // ==========================================
  // On-Screen Metric Inspection Modal
  // ==========================================
  inspectMetric(metricId) {
    const all = StorageService.getAllMetrics();
    const item = all.find(m => m.id === metricId);
    if (!item) return;

    const modal = document.getElementById('admin-metric-details-modal');
    if (!modal) return;

    const avatarSlot = document.getElementById('modal-metric-avatar-slot');
    const titleEl = document.getElementById('metric-details-title');
    const subEl = document.getElementById('metric-details-subtitle');
    const bodyEl = document.getElementById('modal-metric-body');
    const dlBtn = document.getElementById('modal-metric-download-btn');

    if (avatarSlot && typeof AvatarsService !== 'undefined') {
      const resolvedAvatarId = StorageService.getStudentAvatarId(item.studentName, item.avatarId);
      avatarSlot.innerHTML = AvatarsService.getSvgHtml(resolvedAvatarId, 42);
    }

    if (titleEl) {
      titleEl.innerHTML = `${item.studentName} <span class="text-muted text-sm">— ${item.moduleTitle}</span>`;
    }

    const dateStr = new Date(item.timestamp).toLocaleString('en-CA');
    const min = Math.floor((item.durationSeconds || 0) / 60);
    const sec = (item.durationSeconds || 0) % 60;
    const isPassed = (item.scorePercent || 0) >= 70;

    if (subEl) {
      subEl.innerHTML = `
        <strong>${item.scorePercent}% Score</strong> (${item.correctCount}/${item.totalQuestions}) • 
        ⏱️ ${min}m ${sec}s • 📅 ${dateStr} • 
        <span class="status-pill ${isPassed ? 'passed' : 'review'}">${isPassed ? 'PASSED' : 'NEEDS REVIEW'}</span>
      `;
    }

    if (dlBtn) {
      dlBtn.onclick = () => App.downloadSingleTxt(item.id);
    }

    let bodyHtml = `
      <div class="admin-stats-row mb-4">
        <div class="mini-stat">
          <div class="mini-stat-label">FINAL SCORE</div>
          <div class="mini-stat-value ${isPassed ? 'score-pass' : 'score-fail'}">${item.scorePercent}%</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">CORRECT / TOTAL</div>
          <div class="mini-stat-value">${item.correctCount} / ${item.totalQuestions}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">TIME SPENT</div>
          <div class="mini-stat-value">${min}m ${sec}s</div>
        </div>
      </div>

      <h4 class="text-sm text-strong mb-4">
        📋 Detailed Questions & Answers Breakdown:
      </h4>
    `;

    if (Array.isArray(item.details) && item.details.length > 0) {
      bodyHtml += `<div class="stack">`;
      item.details.forEach((det, idx) => {
        let answerStr = det.userAnswer;
        if (Array.isArray(answerStr)) answerStr = answerStr.join(', ');
        if (!answerStr) answerStr = '<em class="text-muted">No answer provided</em>';

        bodyHtml += `
          <div class="panel-muted">
            <div class="row-between mb-4">
              <span class="text-sm text-strong">
                #${idx + 1}. ${det.prompt || 'Question'}
              </span>
              <span class="status-pill ${det.isCorrect ? 'passed' : 'review'}">
                ${det.isCorrect ? '✓ CORRECT' : '✗ REVIEW'}
              </span>
            </div>

            <div class="text-sm">
              <strong>Learner Response:</strong> <span>${answerStr}</span>
            </div>

            ${det.explanation ? `
              <div class="text-xs text-muted mt-4">
                💡 <strong>Guidance note:</strong> ${det.explanation}
              </div>
            ` : ''}
          </div>
        `;
      });
      bodyHtml += `</div>`;
    } else {
      bodyHtml += `
        <div class="empty-state">
          Overall evaluation result: ${item.scorePercent}% (${item.correctCount}/${item.totalQuestions} items verified).
        </div>
      `;
    }

    if (bodyEl) bodyEl.innerHTML = bodyHtml;
    modal.classList.add('open');
  },

  closeMetricDetailsModal() {
    const modal = document.getElementById('admin-metric-details-modal');
    if (modal) modal.classList.remove('open');
  },

  // ==========================================
  // Student Lifetime Metrics Export & Filtering
  // ==========================================
  downloadStudentLifetimeTxt(encodedNick) {
    const studentName = decodeURIComponent(encodedNick);
    const records = StorageService.getMetricsForStudent(studentName);
    if (!records || records.length === 0) {
      alert(`No evaluation records found yet for student "${studentName}".`);
      return;
    }
    const reportTxt = TxtReportGenerator.generateStudentLifetimeReport(studentName, records);
    const fileName = TxtReportGenerator.generateStudentLifetimeFileName(studentName);
    TxtReportGenerator.downloadFile(fileName, reportTxt);
  },

  exportStudentCertificatePdf(encodedNick, periodMode = 'ACTIVE') {
    const studentName = decodeURIComponent(encodedNick);
    const records = StorageService.getMetricsForStudent(studentName);
    if (!records || records.length === 0) {
      alert(`No evaluation records found yet for student "${studentName}".`);
      return null;
    }
    if (typeof PdfCertificateGenerator === 'undefined') {
      alert('PDF Certificate generator is unavailable. Please refresh the page.');
      return null;
    }
    const activeDateFilter = periodMode === 'ALL' ? 'ALL' : (this.adminMetricFilterDate || 'ALL');
    const summary = PdfCertificateGenerator.buildStudentSummary(studentName, records, activeDateFilter);
    if (activeDateFilter !== 'ALL' && summary.totalAttempts === 0) {
      alert(`No evaluation records found for "${studentName}" on the selected day or session.`);
      return null;
    }
    return PdfCertificateGenerator.printStudentCertificate(studentName, records, activeDateFilter);
  },

  viewStudentMetrics(encodedNick) {
    const studentName = decodeURIComponent(encodedNick);
    this.adminActiveTab = 'metrics';
    StorageService.setAdminActiveTab('metrics');
    this.adminMetricFilterStudent = studentName;
    this.adminMetricChartActivity = 'ALL';
    this.adminMetricViewMode = 'auto';
    this.adminExpandedMetricKeys.clear();
    this.adminExpandAllMetrics = false;
    this.renderAdminDashboard();
  },

  setMetricFilter(filterKey, value) {
    if (filterKey === 'student') {
      this.adminMetricFilterStudent = value;
      this.adminMetricViewMode = 'auto';
      this.adminMetricFilterDate = 'ALL';
      this.adminMetricCompareMode = false;
      this.adminMetricCompareDays = [];
      this.adminMetricChartActivity = 'ALL';
    } else if (filterKey === 'type') {
      this.adminMetricFilterType = value;
      this.adminMetricSearchQuery = '';
      this.adminMetricChartActivity = 'ALL';
    } else if (filterKey === 'status') {
      this.adminMetricFilterStatus = value;
    } else if (filterKey === 'date') {
      this.adminMetricFilterDate = value || 'ALL';
      this.adminMetricCompareMode = false;
    }
    this.adminExpandedMetricKeys.clear();
    this.adminExpandAllMetrics = false;
    this.renderAdminDashboard();
  },

  toggleMetricCompareMode(forceState) {
    const next = forceState !== undefined ? Boolean(forceState) : !this.adminMetricCompareMode;
    this.adminMetricCompareMode = next;
    if (next && (!Array.isArray(this.adminMetricCompareDays) || this.adminMetricCompareDays.length < 2) && typeof AdminChartsView !== 'undefined') {
      const allLogs = StorageService.getAllMetrics();
      const studentLogs = this.adminMetricFilterStudent !== 'ALL'
        ? allLogs.filter(l => (l.studentName || '').toLowerCase() === this.adminMetricFilterStudent.toLowerCase())
        : allLogs;
      const extracted = AdminChartsView.extractSessions(studentLogs);
      const validDays = extracted.days.filter(d => d.dateKey !== 'unknown');
      if (validDays.length >= 2) {
        this.adminMetricCompareDays = [validDays[1].dateKey, validDays[0].dateKey];
      } else if (validDays.length === 1 && validDays[0].sessions.length >= 2) {
        const s = validDays[0].sessions;
        this.adminMetricCompareDays = [s[0].key, s[1].key];
      }
    }
    this.renderAdminDashboard();
  },

  setMetricComparePair(slotIndex, dayKey) {
    const next = Array.isArray(this.adminMetricCompareDays) ? this.adminMetricCompareDays.slice() : [];
    while (next.length < 2) next.push(dayKey);
    next[slotIndex === 1 ? 1 : 0] = dayKey;
    // Keep unique order if user selected different days in A/B
    if (next[0] === next[1]) {
      const alt = this.adminMetricCompareDays.find(k => k !== dayKey);
      if (alt) next[slotIndex === 1 ? 0 : 1] = alt;
    }
    this.adminMetricCompareDays = Array.from(new Set(next));
    this.renderAdminDashboard();
  },

  toggleMetricCompareDay(dayKey) {
    const cur = Array.isArray(this.adminMetricCompareDays) ? this.adminMetricCompareDays.slice() : [];
    const idx = cur.indexOf(dayKey);
    if (idx >= 0) {
      if (cur.length <= 2) return; // keep at least 2 items for comparison
      cur.splice(idx, 1);
    } else if (cur.length < 7) {
      cur.push(dayKey);
    }
    this.adminMetricCompareDays = cur;
    this.renderAdminDashboard();
  },

  setMetricChartMetric(metricKey) {
    const allowed = ['combined', 'time', 'accuracy', 'wpm'];
    this.adminMetricChartMetric = allowed.includes(metricKey) ? metricKey : 'combined';
    this.renderAdminDashboard();
  },

  setMetricChartActivity(activityKey) {
    this.adminMetricChartActivity = activityKey || 'ALL';
    this.renderAdminDashboard();
  },

  viewStudentCategoryMetrics(encodedNick, typeKey) {
    const studentName = decodeURIComponent(encodedNick);
    this.adminActiveTab = 'metrics';
    StorageService.setAdminActiveTab('metrics');
    this.adminMetricFilterStudent = studentName;
    this.adminMetricFilterType = typeKey || 'ALL';
    this.adminMetricSearchQuery = '';
    this.adminMetricChartActivity = 'ALL';
    this.adminMetricViewMode = 'auto';
    this.adminExpandedMetricKeys.clear();
    this.adminExpandAllMetrics = false;
    this.renderAdminDashboard();
  },

  setMetricSearch(query) {
    this.adminMetricSearchQuery = (query || '').trim();
    this.adminExpandedMetricKeys.clear();
    this.adminExpandAllMetrics = false;
    this.renderAdminDashboard();
  },

  setMetricViewMode(mode) {
    this.adminMetricViewMode = (mode === 'grouped' || mode === 'timeline') ? mode : 'auto';
    this.adminExpandedMetricKeys.clear();
    this.adminExpandAllMetrics = false;
    this.renderAdminDashboard();
  },

  toggleMetricSort(colKey) {
    const key = colKey || 'date';
    if (this.adminMetricSortBy === key) {
      this.adminMetricSortDir = this.adminMetricSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.adminMetricSortBy = key;
      this.adminMetricSortDir = (key === 'student' || key === 'module') ? 'asc' : 'desc';
    }
    this.adminExpandedMetricKeys.clear();
    this.renderAdminDashboard();
  },

  toggleCohortSort(colKey) {
    const key = colKey || 'student';
    if (this.adminCohortSortBy === key) {
      this.adminCohortSortDir = this.adminCohortSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.adminCohortSortBy = key;
      this.adminCohortSortDir = key === 'student' ? 'asc' : 'desc';
    }
    this.renderAdminDashboard();
  },

  toggleMetricExpand(safeKey) {
    const detailRow = document.getElementById(`am-detail-row-${safeKey}`);
    const mainRow = document.getElementById(`am-main-row-${safeKey}`);
    const toggleBtn = document.getElementById(`am-expand-btn-${safeKey}`);

    const currentlyOpen = this.adminExpandAllMetrics || this.adminExpandedMetricKeys.has(safeKey);
    const nextOpen = !currentlyOpen;

    if (this.adminExpandAllMetrics && !nextOpen) {
      this.adminExpandAllMetrics = false;
    }
    if (nextOpen) {
      this.adminExpandedMetricKeys.add(safeKey);
    } else {
      this.adminExpandedMetricKeys.delete(safeKey);
    }

    if (detailRow) detailRow.classList.toggle('is-open', nextOpen);
    if (mainRow) mainRow.classList.toggle('is-open', nextOpen);
    if (toggleBtn) toggleBtn.textContent = nextOpen ? '▴ Hide' : '▾ Details';
  },

  toggleExpandAllMetrics() {
    this.adminExpandAllMetrics = !this.adminExpandAllMetrics;
    this.adminExpandedMetricKeys.clear();
    this.renderAdminDashboard();
  },

  filterMetricsByLesson(query) {
    const next = String(query || '').trim();
    if ((this.adminMetricSearchQuery || '').toLowerCase() === next.toLowerCase()) {
      this.adminMetricSearchQuery = '';
    } else {
      this.adminMetricSearchQuery = next;
    }
    this.adminExpandedMetricKeys.clear();
    this.adminExpandAllMetrics = false;
    this.renderAdminDashboard();
  }
};

if (typeof window !== 'undefined') {
  window.App = App;
}

// Initialize app when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
  App.init();
});
