/**
 * WelcomePlace - Offline Storage Engine
 * Manages student attempts, logs, and settings using LocalStorage with IndexedDB readiness.
 */

const STORAGE_KEYS = {
  CURRENT_USER: 'wp_current_user',
  CURRENT_ROLE: 'wp_current_role',
  ACTIVE_STUDENT: 'wp_active_student',
  STUDENT_ACCOUNTS: 'wp_student_accounts',
  ACTIVE_TEACHER: 'wp_active_teacher',
  TEACHER_ACCOUNTS: 'wp_teacher_accounts',
  METRICS_LOGS: 'wp_metrics_logs',
  ADMIN_SESSION: 'wp_admin_session',
  SETTINGS: 'wp_settings',
  STAFF_CHAT_MESSAGES: 'wp_staff_chat_messages'
};

const StorageService = {
  // Current Student Account Management
  getActiveStudent() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ACTIVE_STUDENT);
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed && parsed.nickname) return parsed;
      }
    } catch (e) { }
    return null;
  },

  isStudentLoggedIn() {
    const s = this.getActiveStudent();
    return !!(s && s.isLoggedIn && s.nickname);
  },

  authenticateStudent(nickname, password) {
    const cleanNick = (nickname || '').trim();
    const cleanPass = (password || '').trim();
    if (!cleanNick) {
      return { success: false, error: 'Please enter your student nickname.' };
    }
    if (!cleanPass) {
      return { success: false, error: 'Please enter your student password.' };
    }

    const registered = this.getRegisteredStudents();
    const existing = registered.find(s => (s.nickname || '').toLowerCase() === cleanNick.toLowerCase());

    if (!existing) {
      return {
        success: false,
        error: 'Student account not found. Only the Administrator can create student accounts. Please contact your Administrator or Instructor.'
      };
    }

    if ((existing.password || '') !== cleanPass) {
      return {
        success: false,
        error: `Incorrect password for student "${existing.nickname}". Please check your password or contact the Administrator.`
      };
    }

    const sessionStudent = {
      ...existing,
      isLoggedIn: true
    };
    this.setActiveStudent(sessionStudent);
    return { success: true, student: sessionStudent, isNew: false };
  },

  setActiveStudent(studentObj) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_STUDENT, JSON.stringify(studentObj));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, studentObj.nickname);
    return studentObj;
  },

  createStudentAccount({ nickname, password, avatarId }) {
    const cleanNick = (nickname || '').trim();
    const cleanPass = (password || '').trim();
    if (!cleanNick || !cleanPass) {
      return { success: false, error: 'Student nickname and password are required.' };
    }

    const list = this.getRegisteredStudents();
    if (list.some(s => (s.nickname || '').toLowerCase() === cleanNick.toLowerCase())) {
      return { success: false, error: `Student account "${cleanNick}" already exists.` };
    }

    const newStudent = {
      nickname: cleanNick,
      password: cleanPass,
      avatarId: avatarId || 'avatar_hijab_teal',
      isLoggedIn: false,
      createdAt: new Date().toISOString()
    };

    this.saveRegisteredStudent(newStudent);
    return { success: true, student: newStudent };
  },

  getStudentAvatarId(studentName, fallbackAvatarId = 'avatar_hijab_teal') {
    const clean = (studentName || '').trim().toLowerCase();
    if (clean) {
      const match = this.getRegisteredStudents().find(
        s => (s.nickname || '').trim().toLowerCase() === clean
      );
      if (match && match.avatarId) {
        return match.avatarId;
      }
    }
    return fallbackAvatarId || 'avatar_hijab_teal';
  },

  updateStudentAccount(originalNickname, { nickname, password, avatarId }) {
    const cleanOrig = (originalNickname || '').trim().toLowerCase();
    const list = this.getRegisteredStudents();
    const idx = list.findIndex(s => (s.nickname || '').trim().toLowerCase() === cleanOrig);
    if (idx < 0) {
      return { success: false, error: 'Student account not found.' };
    }

    const newNick = (nickname !== undefined ? String(nickname) : list[idx].nickname).trim();
    if (!newNick) {
      return { success: false, error: 'Please enter a valid student nickname.' };
    }

    const duplicate = list.some(
      (s, i) => i !== idx && (s.nickname || '').trim().toLowerCase() === newNick.toLowerCase()
    );
    if (duplicate) {
      return { success: false, error: `A student named "${newNick}" already exists.` };
    }

    const prevNick = list[idx].nickname;
    const updated = {
      ...list[idx],
      nickname: newNick,
      password: (password !== undefined ? String(password).trim() : '') || list[idx].password || '123',
      avatarId: avatarId || list[idx].avatarId || 'avatar_hijab_teal',
      isLoggedIn: false
    };
    list[idx] = updated;
    localStorage.setItem(STORAGE_KEYS.STUDENT_ACCOUNTS, JSON.stringify(list));

    // Keep cached metrics in sync with the updated student profile (nickname & avatar)
    try {
      const logs = this.getAllMetrics();
      let logsChanged = false;
      const updatedLogs = logs.map(m => {
        if ((m.studentName || '').trim().toLowerCase() === cleanOrig) {
          logsChanged = true;
          return {
            ...m,
            studentName: updated.nickname,
            avatarId: updated.avatarId
          };
        }
        return m;
      });
      if (logsChanged) {
        localStorage.setItem(STORAGE_KEYS.METRICS_LOGS, JSON.stringify(updatedLogs));
      }
    } catch (e) { }

    const active = this.getActiveStudent();
    if (active && (active.nickname || '').trim().toLowerCase() === cleanOrig) {
      this.setActiveStudent({
        ...active,
        nickname: updated.nickname,
        password: updated.password,
        avatarId: updated.avatarId
      });
    }

    if (typeof SqliteService !== 'undefined') {
      if (typeof SqliteService.updateStudent === 'function') {
        SqliteService.updateStudent(prevNick, updated).catch(() => { });
      } else {
        SqliteService.saveStudent(updated).catch(() => { });
      }
    }

    return { success: true, student: updated };
  },

  addStudentToRegistry(studentObj) {
    try {
      let list = this.getRegisteredStudents();
      const idx = list.findIndex(s => s.nickname.toLowerCase() === (studentObj.nickname || '').toLowerCase());
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...studentObj, isLoggedIn: false };
      } else {
        list.push({ ...studentObj, isLoggedIn: false });
      }
      localStorage.setItem(STORAGE_KEYS.STUDENT_ACCOUNTS, JSON.stringify(list));

      // Persist student to Turso SQLite cloud database
      if (typeof SqliteService !== 'undefined') {
        SqliteService.saveStudent(studentObj).catch(err => {
          console.warn('Failed to save student to Turso SQLite:', err);
        });
      }
    } catch (e) { }
  },

  saveRegisteredStudent(studentObj) {
    try {
      let list = this.getRegisteredStudents();
      const idx = list.findIndex(s => s.nickname.toLowerCase() === (studentObj.nickname || '').toLowerCase());
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...studentObj, isLoggedIn: false };
      } else {
        list.push({ ...studentObj, isLoggedIn: false });
      }
      localStorage.setItem(STORAGE_KEYS.STUDENT_ACCOUNTS, JSON.stringify(list));
      if (typeof SqliteService !== 'undefined') {
        SqliteService.saveStudent(studentObj).catch(() => { });
      }
      return list;
    } catch (e) {
      return [];
    }
  },

  getRegisteredStudents() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STUDENT_ACCOUNTS);
      if (data !== null) return JSON.parse(data);
    } catch (e) { }
    return [];
  },

  logoutStudent() {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_STUDENT);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  deleteStudentAccount(nickname) {
    try {
      const clean = (nickname || '').toLowerCase().trim();
      let list = this.getRegisteredStudents();
      list = list.filter(s => (s.nickname || '').toLowerCase().trim() !== clean);
      localStorage.setItem(STORAGE_KEYS.STUDENT_ACCOUNTS, JSON.stringify(list));

      const active = this.getActiveStudent();
      if (active && (active.nickname || '').toLowerCase().trim() === clean) {
        this.logoutStudent();
      }

      // Also purge evaluation metrics for this deleted student
      try {
        const data = localStorage.getItem(STORAGE_KEYS.METRICS_LOGS);
        if (data) {
          const metrics = JSON.parse(data);
          const filtered = metrics.filter(m => {
            const mName = (m.studentName || '').toLowerCase().trim();
            return mName !== clean && !mName.startsWith(clean + ' ');
          });
          localStorage.setItem(STORAGE_KEYS.METRICS_LOGS, JSON.stringify(filtered));
        }
      } catch (err) { }

      // Also delete from Turso SQLite database
      if (typeof SqliteService !== 'undefined') {
        SqliteService.deleteStudent(clean).catch(() => { });
      }

      return list;
    } catch (e) {
      return [];
    }
  },

  // ==========================================
  // Turso SQLite Cloud Synchronization (Serverless SQLite)
  // ==========================================
  async syncWithSqlite() {
    if (typeof SqliteService === 'undefined') return false;

    try {
      const [students, teachers, metrics, chatMessages] = await Promise.all([
        SqliteService.fetchStudents(),
        SqliteService.fetchTeachers(),
        SqliteService.fetchMetrics(),
        typeof SqliteService.fetchChatMessages === 'function' ? SqliteService.fetchChatMessages() : Promise.resolve(null)
      ]);

      if (Array.isArray(students)) {
        localStorage.setItem(STORAGE_KEYS.STUDENT_ACCOUNTS, JSON.stringify(students));

        // Keep active student profile in sync if currently logged in
        const active = this.getActiveStudent();
        if (active && active.isLoggedIn) {
          const match = students.find(s => s.nickname.toLowerCase() === active.nickname.toLowerCase());
          if (match) {
            localStorage.setItem(STORAGE_KEYS.ACTIVE_STUDENT, JSON.stringify({
              ...active,
              avatarId: match.avatarId || active.avatarId,
              password: match.password || active.password
            }));
          }
        }
      }

      if (Array.isArray(teachers) && teachers.length > 0) {
        localStorage.setItem(STORAGE_KEYS.TEACHER_ACCOUNTS, JSON.stringify(teachers));
      }

      if (Array.isArray(metrics)) {
        const studentPool = Array.isArray(students) ? students : this.getRegisteredStudents();
        const avatarMap = new Map(
          studentPool.map(s => [(s.nickname || '').trim().toLowerCase(), s.avatarId])
        );
        const enrichedMetrics = metrics.map(m => ({
          ...m,
          avatarId: avatarMap.get((m.studentName || '').trim().toLowerCase()) || m.avatarId || 'avatar_hijab_teal'
        }));
        localStorage.setItem(STORAGE_KEYS.METRICS_LOGS, JSON.stringify(enrichedMetrics));
      }

      if (Array.isArray(chatMessages)) {
        this.saveChatMessagesCache(chatMessages);
      }

      return true;
    } catch (err) {
      console.warn('Could not sync with Turso SQLite:', err);
      return false;
    }
  },

  exportDatabaseJson() {
    const db = {
      engine: 'Turso SQLite',
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      students: this.getRegisteredStudents(),
      teachers: this.getTeacherAccounts(),
      metrics: this.getAllMetrics()
    };
    return JSON.stringify(db, null, 2);
  },

  importDatabaseJson(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (Array.isArray(data.students)) {
        localStorage.setItem(STORAGE_KEYS.STUDENT_ACCOUNTS, JSON.stringify(data.students));
        if (typeof SqliteService !== 'undefined') {
          data.students.forEach(s => SqliteService.saveStudent(s).catch(() => { }));
        }
      }
      if (Array.isArray(data.teachers)) {
        localStorage.setItem(STORAGE_KEYS.TEACHER_ACCOUNTS, JSON.stringify(data.teachers));
        if (typeof SqliteService !== 'undefined') {
          data.teachers.forEach(t => SqliteService.saveTeacher(t).catch(() => { }));
        }
      }
      if (Array.isArray(data.metrics)) {
        localStorage.setItem(STORAGE_KEYS.METRICS_LOGS, JSON.stringify(data.metrics));
        if (typeof SqliteService !== 'undefined') {
          data.metrics.forEach(m => SqliteService.saveMetric(m).catch(() => { }));
        }
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // ==========================================
  // Teacher Accounts (Personalized & Admin Managed)
  // ==========================================
  getTeacherAccounts() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TEACHER_ACCOUNTS);
      if (data) return JSON.parse(data);
    } catch (e) { }

    // Initial default personalized teacher accounts
    const seed = [
      {
        id: 'TCH_1',
        name: 'Sarah Jenkins',
        username: 'sarah.j',
        password: 'teacher123',
        specialization: 'ESL Digital Literacy Specialist',
        createdAt: new Date().toISOString()
      },
      {
        id: 'TCH_2',
        name: 'Marc Tremblay',
        username: 'marc.t',
        password: 'teacher456',
        specialization: 'Computer Skills & Canadian Integration',
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem(STORAGE_KEYS.TEACHER_ACCOUNTS, JSON.stringify(seed));
    return seed;
  },

  saveTeacherAccounts(list) {
    localStorage.setItem(STORAGE_KEYS.TEACHER_ACCOUNTS, JSON.stringify(list));
  },

  createTeacherAccount(teacherData) {
    const list = this.getTeacherAccounts();
    const cleanUser = (teacherData.username || '').trim().toLowerCase();
    const cleanName = (teacherData.name || '').trim();
    const cleanPass = (teacherData.password || '').trim();

    if (!cleanName || !cleanUser || !cleanPass) {
      return { success: false, error: 'Name, Username, and Password are all required.' };
    }

    if (list.some(t => t.username.toLowerCase() === cleanUser)) {
      return { success: false, error: `A teacher with username "${cleanUser}" already exists.` };
    }

    const newTeacher = {
      id: 'TCH_' + Date.now(),
      name: cleanName,
      username: cleanUser,
      password: cleanPass,
      specialization: (teacherData.specialization || 'Literacy Instructor').trim(),
      createdAt: new Date().toISOString()
    };

    list.push(newTeacher);
    this.saveTeacherAccounts(list);

    if (typeof SqliteService !== 'undefined') {
      SqliteService.saveTeacher(newTeacher).catch(() => { });
    }

    return { success: true, teacher: newTeacher };
  },

  updateTeacherAccount(id, updates) {
    const list = this.getTeacherAccounts();
    const idx = list.findIndex(t => t.id === id);
    if (idx < 0) {
      return { success: false, error: 'Teacher account not found.' };
    }
    const cleanPass = (updates.password || '').trim();
    const cleanName = (updates.name || '').trim();
    const cleanUser = (updates.username || '').trim().toLowerCase();
    const cleanSpec = (updates.specialization || '').trim();

    if (cleanUser && list.some((t, i) => i !== idx && t.username.toLowerCase() === cleanUser)) {
      return { success: false, error: `Username "${cleanUser}" is already taken.` };
    }

    const updated = {
      ...list[idx],
      name: cleanName || list[idx].name,
      username: cleanUser || list[idx].username,
      password: cleanPass || list[idx].password,
      specialization: cleanSpec || list[idx].specialization
    };
    list[idx] = updated;
    this.saveTeacherAccounts(list);

    const active = this.getActiveTeacher();
    if (active && active.id === id) {
      this.setActiveTeacher(updated);
    }

    if (typeof SqliteService !== 'undefined') {
      SqliteService.saveTeacher(updated).catch(() => { });
    }

    return { success: true, teacher: updated };
  },

  deleteTeacherAccount(id) {
    let list = this.getTeacherAccounts();
    list = list.filter(t => t.id !== id);
    this.saveTeacherAccounts(list);

    if (typeof SqliteService !== 'undefined') {
      SqliteService.deleteTeacher(id).catch(() => { });
    }

    const active = this.getActiveTeacher();
    if (active && active.id === id) {
      this.logoutTeacher();
    }
    return list;
  },

  getActiveTeacher() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ACTIVE_TEACHER);
      if (data) return JSON.parse(data);
    } catch (e) { }
    return null;
  },

  setActiveTeacher(teacherObj) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_TEACHER, JSON.stringify(teacherObj));
    return teacherObj;
  },

  logoutTeacher() {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_TEACHER);
  },

  authenticateTeacher(loginIdentifier, password) {
    const cleanId = (loginIdentifier || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    if (!cleanId || !cleanPass) {
      return { success: false, error: 'Please enter your teacher username and password.' };
    }

    // Check strictly against registered personalized teacher accounts created by the Administrator
    const list = this.getTeacherAccounts();
    const found = list.find(t =>
      (t.username || '').toLowerCase() === cleanId ||
      (t.name || '').toLowerCase() === cleanId
    );

    if (found) {
      if (found.password === cleanPass) {
        this.setActiveTeacher(found);
        return { success: true, teacher: found };
      } else {
        return { success: false, error: 'Incorrect teacher password. Please contact the Administrator if you forgot your password.' };
      }
    }

    return { success: false, error: 'Teacher account not found. Only the Administrator can create teacher accounts.' };
  },

  getCurrentUser() {
    const s = this.getActiveStudent();
    return s && s.isLoggedIn && s.nickname ? s.nickname : 'Guest Learner';
  },

  setCurrentUser(name) {
    const cleaned = (name || '').trim() || 'Student_01';
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, cleaned);
    const s = this.getActiveStudent();
    if (s) {
      s.nickname = cleaned;
      localStorage.setItem(STORAGE_KEYS.ACTIVE_STUDENT, JSON.stringify(s));
    }
    return cleaned;
  },

  // Active Role: 'student' | 'teacher' | 'admin'
  getCurrentRole() {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_ROLE) || 'student';
  },

  setCurrentRole(role) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_ROLE, role);
  },

  // Admin PIN code & persistent session
  getAdminPin() {
    return '9999';
  },

  getAdminSession() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
      if (!data) return null;
      const parsed = JSON.parse(data);
      if (parsed && parsed.isLoggedIn === true) {
        return parsed;
      }
    } catch (e) { }
    return null;
  },

  isAdminLoggedIn() {
    return Boolean(this.getAdminSession());
  },

  setAdminSession(isLoggedIn, activeTab) {
    if (!isLoggedIn) {
      localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
      return;
    }
    const validTabs = ['metrics', 'teachers', 'students', 'chat', 'files'];
    const existing = this.getAdminSession();
    const chosenTab = validTabs.includes(activeTab)
      ? activeTab
      : (existing && validTabs.includes(existing.activeTab) ? existing.activeTab : 'metrics');
    localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify({
      isLoggedIn: true,
      activeTab: chosenTab,
      loggedInAt: (existing && existing.loggedInAt) || new Date().toISOString()
    }));
  },

  getAdminActiveTab() {
    const validTabs = ['metrics', 'teachers', 'students', 'chat', 'files'];
    const session = this.getAdminSession();
    if (session && validTabs.includes(session.activeTab)) {
      return session.activeTab;
    }
    return 'metrics';
  },

  setAdminActiveTab(tabName) {
    const validTabs = ['metrics', 'teachers', 'students', 'chat', 'files'];
    if (!this.isAdminLoggedIn() || !validTabs.includes(tabName)) return;
    this.setAdminSession(true, tabName);
  },

  // Metrics & Quiz Attempts
  getAllMetrics() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.METRICS_LOGS);
      if (!data) return [];
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(m => m && !String(m.id || '').startsWith('METRIC_SEED_'));
    } catch (e) {
      console.error('Failed to load metrics from storage', e);
      return [];
    }
  },

  getMetricsForStudent(studentName) {
    if (!studentName) return [];
    const clean = studentName.trim().toLowerCase();
    return this.getAllMetrics().filter(m => (m.studentName || '').trim().toLowerCase() === clean);
  },

  saveMetric(record) {
    const all = this.getAllMetrics();
    // Add unique ID and timestamp if not present
    const newRecord = {
      id: 'METRIC_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      ...record
    };
    all.unshift(newRecord);
    localStorage.setItem(STORAGE_KEYS.METRICS_LOGS, JSON.stringify(all));

    // Automatically sync to Turso SQLite database
    if (typeof SqliteService !== 'undefined') {
      SqliteService.saveMetric(newRecord).catch(err => {
        console.warn('Could not save metric to SQLite:', err);
      });
    }

    return newRecord;
  },

  deleteMetric(id) {
    let all = this.getAllMetrics();
    all = all.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.METRICS_LOGS, JSON.stringify(all));

    // Delete from Turso SQLite database
    if (typeof SqliteService !== 'undefined') {
      SqliteService.deleteMetric(id).catch(() => { });
    }
    return all;
  },

  clearAllMetrics() {
    localStorage.setItem(STORAGE_KEYS.METRICS_LOGS, JSON.stringify([]));

    // Clear all in Turso SQLite database
    if (typeof SqliteService !== 'undefined') {
      SqliteService.clearAllMetrics().catch(() => { });
    }
  },

  // ==========================================
  // Staff Chat Messages (Teacher <-> Admin)
  // ==========================================
  getChatMessages() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.STAFF_CHAT_MESSAGES);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(m => m && m.id)
        .slice()
        .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    } catch (e) {
      return [];
    }
  },

  saveChatMessagesCache(messages) {
    const sorted = (Array.isArray(messages) ? messages : [])
      .filter(m => m && m.id)
      .slice()
      .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    try {
      localStorage.setItem(STORAGE_KEYS.STAFF_CHAT_MESSAGES, JSON.stringify(sorted));
    } catch (e) {
      try {
        const trimmed = sorted.slice(-40);
        localStorage.setItem(STORAGE_KEYS.STAFF_CHAT_MESSAGES, JSON.stringify(trimmed));
      } catch (err) {
        try {
          const textOnlyOlder = sorted.slice(-40).map((m, idx, arr) =>
            idx < arr.length - 5 ? { ...m, imageData: '' } : m
          );
          localStorage.setItem(STORAGE_KEYS.STAFF_CHAT_MESSAGES, JSON.stringify(textOnlyOlder));
        } catch (_) {}
      }
    }
    return sorted;
  },

  addChatMessage({ senderRole, senderName, senderUsername, text, imageData, imageName }) {
    const record = {
      id: 'MSG_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      senderRole: senderRole === 'admin' ? 'admin' : 'teacher',
      senderName: String(senderName || 'Staff').trim() || 'Staff',
      senderUsername: String(senderUsername || '').trim(),
      text: String(text || '').trim(),
      imageData: imageData || '',
      imageName: String(imageName || '').trim(),
      createdAt: new Date().toISOString()
    };

    const existing = this.getChatMessages();
    existing.push(record);
    this.saveChatMessagesCache(existing);

    if (typeof SqliteService !== 'undefined' && typeof SqliteService.saveChatMessage === 'function') {
      SqliteService.saveChatMessage(record).catch(err => {
        console.warn('Could not save chat message to SQLite:', err);
      });
    }

    return record;
  },

  deleteChatMessage(id) {
    if (!id) return [];
    const updated = this.getChatMessages().filter(m => m.id !== id);
    this.saveChatMessagesCache(updated);

    if (typeof SqliteService !== 'undefined' && typeof SqliteService.deleteChatMessage === 'function') {
      SqliteService.deleteChatMessage(id).catch(() => {});
    }
    return updated;
  },

  async syncChatMessages() {
    if (typeof SqliteService !== 'undefined' && typeof SqliteService.fetchChatMessages === 'function') {
      try {
        const remote = await SqliteService.fetchChatMessages();
        if (Array.isArray(remote)) {
          this.saveChatMessagesCache(remote);
        }
      } catch (e) {}
    }
    return this.getChatMessages();
  }
};

if (typeof window !== 'undefined') {
  window.StorageService = StorageService;
}
