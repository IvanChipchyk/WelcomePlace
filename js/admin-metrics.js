/**
 * WelcomePlace - Admin Metrics & Student Progress Analytics View
 * Renders Student Progress Overview Card (with 20-lesson Keyboard mastery heatmap),
 * inline summary chips (WPM, stars, streak, levels, missed quiz items),
 * Grouped-by-Activity vs. Timeline mode, and 1-click inline expandable details.
 */

const MOUSE_TRACKS_FALLBACK = [
  { id: 'CLICK_PRECISION', title: '1. Click Precision' },
  { id: 'DOUBLE_CLICK', title: '2. Double Click' },
  { id: 'RIGHT_CLICK', title: '3. Right Click Menu' },
  { id: 'DRAG_DROP', title: '4. Drag and Drop' },
  { id: 'TEXT_SELECT', title: '5. Text Selection' },
  { id: 'SCROLL_WHEEL', title: '6. Scroll Wheel' }
];

const AdminMetricsView = {
  getMouseTracks() {
    if (typeof MouseTrainer !== 'undefined' && Array.isArray(MouseTrainer.skills) && MouseTrainer.skills.length > 0) {
      return MouseTrainer.skills.map(s => ({ id: s.id, title: s.title }));
    }
    return MOUSE_TRACKS_FALLBACK;
  },

  matchMouseTrack(log, track) {
    const modId = String((log && log.moduleId) || '').toLowerCase();
    const title = String((log && log.moduleTitle) || '').toLowerCase();
    const idSlug = `lab_mouse_${String(track.id || '').toLowerCase()}`;
    return modId === idSlug || title.includes(String(track.title || '').toLowerCase());
  },

  escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  toSafeDomKey(raw) {
    return String(raw || 'item').replace(/[^a-zA-Z0-9_-]/g, '_');
  },

  formatDuration(seconds) {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    if (total >= 3600) {
      const h = Math.floor(total / 3600);
      const m = Math.floor((total % 3600) / 60);
      return `${h}h ${m}m`;
    }
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}m ${s}s`;
  },

  classifyActivity(log) {
    const modId = String((log && log.moduleId) || '');
    const modCode = String((log && log.moduleCode) || '');
    if (modId.startsWith('lab_typing') || modCode === 'LAB_KEYBOARD_STAMINA') {
      return 'typing';
    }
    if (modId.startsWith('lab_mouse') || modCode === 'LAB_MOUSE_PRECISION') {
      return 'mouse';
    }
    return 'quiz';
  },

  getTypingTotalLessons() {
    return (typeof TypingTrainer !== 'undefined' && Array.isArray(TypingTrainer.lessons) && TypingTrainer.lessons.length)
      ? TypingTrainer.lessons.length
      : 30;
  },

  extractTypingLessonNumber(log) {
    const modId = String((log && log.moduleId) || '').trim();
    if (modId && typeof TypingTrainer !== 'undefined' && Array.isArray(TypingTrainer.lessons)) {
      const norm = modId.toLowerCase();
      const idx = TypingTrainer.lessons.findIndex(
        l => l && l.id && (`lab_typing_${l.id}`).toLowerCase() === norm
      );
      if (idx >= 0) return idx + 1;
    }
    const idMatch = modId.match(/^lab_typing_(\d+)$/i);
    if (idMatch) return Number(idMatch[1]);
    const title = String((log && log.moduleTitle) || '');
    const titleMatch = title.match(/Keyboard Lab:\s*(\d+)\./i);
    return titleMatch ? Number(titleMatch[1]) : null;
  },

  extractMetricsMeta(log) {
    const category = this.classifyActivity(log);
    const details = Array.isArray(log && log.details) ? log.details : [];
    const esc = this.escapeHtml;

    let wpm = null;
    let stars = null;
    let streak = null;
    let levelsCount = 0;
    let missedCount = 0;
    const chips = [];

    if (category === 'typing') {
      const wpmItem = details.find(d => d && (d.qId === 'wpm' || d.type === 'speed'));
      const starsItem = details.find(d => d && (d.qId === 'stars' || d.type === 'rating'));
      const streakItem = details.find(d => d && (d.qId === 'streak' || d.type === 'streak'));

      if (wpmItem && wpmItem.userAnswer != null) {
        const m = String(wpmItem.userAnswer).match(/(\d+(?:\.\d+)?)/);
        if (m) {
          wpm = Math.round(Number(m[1]));
          chips.push(`<span class="am-chip am-chip-speed">⚡ ${wpm} WPM</span>`);
        }
      }
      if (starsItem && starsItem.userAnswer != null) {
        const m = String(starsItem.userAnswer).match(/(\d+)/);
        if (m) {
          stars = Number(m[1]);
          chips.push(`<span class="am-chip am-chip-stars">★ ${stars}/5</span>`);
        }
      }
      if (streakItem && streakItem.userAnswer != null) {
        const m = String(streakItem.userAnswer).match(/(\d+)/);
        if (m) {
          streak = Number(m[1]);
          chips.push(`<span class="am-chip am-chip-streak">🔥 ${streak} streak</span>`);
        }
      }
    } else if (category === 'mouse') {
      levelsCount = details.length || (Number(log && log.totalQuestions) || 0);
      if (levelsCount > 0) {
        chips.push(`<span class="am-chip am-chip-mouse">🖱️ ${levelsCount} level(s) mastered</span>`);
      } else {
        chips.push('<span class="am-chip am-chip-mouse">🖱️ Mouse Lab</span>');
      }
    } else {
      chips.push('<span class="am-chip am-chip-quiz">📝 Quiz</span>');
      if (details.length > 0) {
        missedCount = details.filter(d => d && !d.isCorrect).length;
      } else {
        const totalQ = Number(log && log.totalQuestions) || 0;
        const correctQ = Number(log && log.correctCount) || 0;
        missedCount = Math.max(0, totalQ - correctQ);
      }
      if (missedCount > 0) {
        chips.push(`<span class="am-chip am-chip-warn">⚠️ ${missedCount} to review</span>`);
      } else {
        chips.push(`<span class="am-chip am-chip-mouse">✓ All ${esc(log.correctCount || 0)}/${esc(log.totalQuestions || 0)} correct</span>`);
      }
    }

    return {
      category,
      wpm,
      stars,
      streak,
      levelsCount,
      missedCount,
      chipsHtml: chips.length ? `<div class="am-chips-row">${chips.join('')}</div>` : ''
    };
  },

  computeRowStars(log, meta) {
    const resolvedMeta = meta || this.extractMetricsMeta(log);
    if (resolvedMeta && resolvedMeta.stars !== null) {
      return Math.max(1, Math.min(5, Math.round(resolvedMeta.stars)));
    }
    const score = Number(log && log.scorePercent) || 0;
    if (score >= 98) return 5;
    if (score >= 90) return 4;
    if (score >= 80) return 3;
    if (score >= 70) return 2;
    return 1;
  },

  renderStarRatingHtml(stars, category, scorePercent, wpm) {
    const clamped = Math.max(1, Math.min(5, Number(stars) || 1));
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
      starsHtml += `<span class="am-star ${i <= clamped ? 'is-lit' : 'is-dim'}">★</span>`;
    }
    const reasonTip = category === 'typing'
      ? `Typing Mastery Rating (${clamped}/5 stars): combines accuracy (${scorePercent || 0}%)${wpm !== null ? ` & speed (${wpm} WPM)` : ''} vs lesson goal`
      : `Mastery Rating (${clamped}/5 stars) based on ${scorePercent || 0}% score (5★≥98%, 4★≥90%, 3★≥80%, 2★≥70%, 1★<70%)`;

    return `
      <div class="am-stars-cell" title="${this.escapeHtml(reasonTip)}">
        <span class="am-stars-icons" aria-label="${clamped} out of 5 stars">${starsHtml}</span>
        <span class="am-star-num">${clamped}/5</span>
      </div>
    `;
  },

  renderSortableTh(label, colKey, activeSortBy, activeSortDir, fnName = 'App.toggleMetricSort') {
    const isActive = activeSortBy === colKey;
    const arrow = isActive ? (activeSortDir === 'asc' ? '▲' : '▼') : '⇅';
    return `
      <th>
        <button
          type="button"
          class="am-sort-btn ${isActive ? 'is-active' : ''}"
          onclick="${fnName}('${colKey}')"
          title="Sort by ${this.escapeHtml(label)}"
        >
          <span>${this.escapeHtml(label)}</span>
          <span class="am-sort-arrow">${arrow}</span>
        </button>
      </th>
    `;
  },

  sortRecords(items, sortBy = 'date', sortDir = 'desc', isGrouped = false) {
    const dir = sortDir === 'asc' ? 1 : -1;
    const list = Array.isArray(items) ? items.slice() : [];
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

    const extract = (entry) => {
      const log = isGrouped ? entry.latest : entry;
      const score = isGrouped ? entry.latestScore : (Number(log.scorePercent) || 0);
      const stars = isGrouped
        ? (entry.bestStars !== null ? Math.max(1, Math.min(5, entry.bestStars)) : this.computeRowStars(log))
        : this.computeRowStars(log);
      const duration = isGrouped ? entry.totalDuration : (Number(log.durationSeconds) || 0);
      const ts = new Date((log && log.timestamp) || 0).getTime() || 0;
      const student = String((log && log.studentName) || '');
      const moduleTitle = String((log && log.moduleTitle) || (log && log.moduleId) || '');
      const status = score >= 70 ? 1 : 0;
      return { student, moduleTitle, ts, score, stars, duration, status };
    };

    list.sort((a, b) => {
      const va = extract(a);
      const vb = extract(b);
      let cmp = 0;

      if (sortBy === 'student') {
        cmp = collator.compare(va.student, vb.student);
      } else if (sortBy === 'module') {
        cmp = collator.compare(va.moduleTitle, vb.moduleTitle);
      } else if (sortBy === 'score') {
        cmp = va.score - vb.score;
      } else if (sortBy === 'stars') {
        cmp = va.stars - vb.stars;
        if (cmp === 0) cmp = va.score - vb.score;
      } else if (sortBy === 'duration') {
        cmp = va.duration - vb.duration;
      } else if (sortBy === 'status') {
        cmp = va.status - vb.status;
        if (cmp === 0) cmp = va.score - vb.score;
      } else {
        cmp = va.ts - vb.ts;
      }

      if (cmp !== 0) return cmp * dir;
      return (vb.ts - va.ts);
    });

    return list;
  },

  renderInlineDetailsHtml(log, includeFooter = true) {
    const esc = this.escapeHtml;
    const category = this.classifyActivity(log);
    const details = Array.isArray(log && log.details) ? log.details : [];
    const meta = this.extractMetricsMeta(log);
    const score = Number(log.scorePercent) || 0;
    const isPassed = score >= 70;
    const durStr = this.formatDuration(log.durationSeconds);

    let bodyHtml = '';

    if (category === 'typing') {
      bodyHtml += `
        <div class="am-detail-kpi-grid">
          <div class="am-detail-kpi">
            <div class="am-detail-kpi-label">Accuracy</div>
            <div class="am-detail-kpi-val ${isPassed ? 'score-pass' : 'score-fail'}">${score}% (${esc(log.correctCount || 0)}/${esc(log.totalQuestions || 0)})</div>
          </div>
          <div class="am-detail-kpi">
            <div class="am-detail-kpi-label">Typing Speed</div>
            <div class="am-detail-kpi-val">${meta.wpm !== null ? `${meta.wpm} WPM` : '—'}</div>
          </div>
          <div class="am-detail-kpi">
            <div class="am-detail-kpi-label">Stars / Streak</div>
            <div class="am-detail-kpi-val">${meta.stars !== null ? `★ ${meta.stars}/5` : '—'}${meta.streak !== null ? ` • 🔥 ${meta.streak}` : ''}</div>
          </div>
          <div class="am-detail-kpi">
            <div class="am-detail-kpi-label">Duration</div>
            <div class="am-detail-kpi-val">${durStr}</div>
          </div>
        </div>
      `;
    } else if (details.length > 0) {
      bodyHtml += '<div class="am-detail-list">';
      details.forEach((det, idx) => {
        let answerStr = det.userAnswer;
        if (Array.isArray(answerStr)) answerStr = answerStr.join(', ');
        const answerHtml = answerStr
          ? esc(answerStr)
          : '<em class="text-muted">No answer provided</em>';
        const badgeCls = det.isCorrect ? 'passed' : 'review';
        const badgeText = category === 'mouse'
          ? '✓ MASTERED'
          : (det.isCorrect ? '✓ CORRECT' : '✗ REVIEW');

        bodyHtml += `
          <div class="am-attempt-item">
            <div class="am-attempt-head">
              <span class="text-sm text-strong">#${idx + 1}. ${esc(det.prompt || 'Item')}</span>
              <span class="status-pill ${badgeCls}">${badgeText}</span>
            </div>
            <div class="text-sm mt-2">
              <strong>Response:</strong> ${answerHtml}
            </div>
            ${det.explanation ? `<div class="text-xs text-muted mt-2">💡 ${esc(det.explanation)}</div>` : ''}
          </div>
        `;
      });
      bodyHtml += '</div>';
    } else {
      bodyHtml += `
        <div class="text-sm text-muted">
          Result: <strong>${score}%</strong> (${esc(log.correctCount || 0)}/${esc(log.totalQuestions || 0)}) • Duration: ${durStr}
        </div>
      `;
    }

    if (includeFooter) {
      bodyHtml += `
        <div class="am-drawer-footer">
          <button
            type="button"
            class="btn-secondary btn-sm"
            onclick="event.stopPropagation(); App.downloadSingleTxt('${esc(log.id)}')"
          >
            📄 .TXT
          </button>
          <button
            type="button"
            class="btn-secondary btn-sm"
            onclick="event.stopPropagation(); App.inspectMetric('${esc(log.id)}')"
          >
            👁️ Full View
          </button>
        </div>
      `;
    }

    return bodyHtml;
  },

  groupLogsByActivity(logs) {
    const groupsMap = new Map();

    logs.forEach((log) => {
      const nameKey = String(log.studentName || '').trim().toLowerCase();
      const rawModId = String(log.moduleId || '').trim().toLowerCase();
      const actKey = rawModId.startsWith('lab_typing_tc_')
        ? rawModId
        : String(log.moduleTitle || log.moduleId || 'evaluation').trim().toLowerCase();
      const rawKey = `${nameKey}__${actKey}`;

      if (!groupsMap.has(rawKey)) {
        groupsMap.set(rawKey, {
          rawKey,
          safeKey: `grp_${this.toSafeDomKey(rawKey)}`,
          attempts: []
        });
      }
      groupsMap.get(rawKey).attempts.push(log);
    });

    const groups = Array.from(groupsMap.values()).map((g) => {
      // Ensure newest-first order inside each group
      g.attempts.sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));

      const latest = g.attempts[0];
      const oldest = g.attempts[g.attempts.length - 1];
      const attemptCount = g.attempts.length;
      const latestScore = Number(latest.scorePercent) || 0;
      const oldestScore = Number(oldest.scorePercent) || 0;

      let bestScore = -1;
      let bestWpm = null;
      let bestStars = null;
      let totalDuration = 0;

      g.attempts.forEach((a) => {
        const s = Number(a.scorePercent) || 0;
        if (s > bestScore) bestScore = s;
        totalDuration += Number(a.durationSeconds) || 0;
        const m = this.extractMetricsMeta(a);
        if (m.wpm !== null && (bestWpm === null || m.wpm > bestWpm)) bestWpm = m.wpm;
        if (m.stars !== null && (bestStars === null || m.stars > bestStars)) bestStars = m.stars;
      });

      return {
        ...g,
        latest,
        attemptCount,
        latestScore,
        bestScore: bestScore < 0 ? 0 : bestScore,
        bestWpm,
        bestStars,
        totalDuration,
        trendDelta: attemptCount > 1 ? latestScore - oldestScore : 0
      };
    });

    // Sort groups by most recent attempt timestamp
    groups.sort((a, b) => new Date(b.latest.timestamp || 0) - new Date(a.latest.timestamp || 0));
    return groups;
  },

  renderCategorySubtabs({ scopedLogs, activeType }) {
    const logs = Array.isArray(scopedLogs) ? scopedLogs : [];
    const typingCount = logs.filter(l => this.classifyActivity(l) === 'typing').length;
    const mouseCount = logs.filter(l => this.classifyActivity(l) === 'mouse').length;
    const quizCount = logs.filter(l => this.classifyActivity(l) === 'quiz').length;

    const tabs = [
      { key: 'ALL', label: '📊 All Activities', count: logs.length },
      { key: 'practice_typing', label: '⌨️ Keyboard Stats', count: typingCount },
      { key: 'practice_mouse', label: '🖱️ Mouse Stats', count: mouseCount },
      { key: 'quiz', label: '📝 Quizzes', count: quizCount }
    ];

    return `
      <div class="am-category-subtabs" role="tablist" aria-label="Statistics Category View">
        ${tabs.map(t => `
          <button
            type="button"
            class="am-subtab-btn ${activeType === t.key ? 'active' : ''}"
            onclick="App.setMetricFilter('type', '${t.key}')"
          >
            <span>${t.label}</span>
            <span class="am-subtab-count">${t.count}</span>
          </button>
        `).join('')}
      </div>
    `;
  },

  renderKpiCards({ filteredLogs, activeType }) {
    const logs = Array.isArray(filteredLogs) ? filteredLogs : [];
    const totalAttempts = logs.length;
    const avgScore = totalAttempts > 0
      ? Math.round(logs.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / totalAttempts)
      : 0;
    const passedCount = logs.filter(l => (Number(l.scorePercent) || 0) >= 70).length;
    const reviewCount = totalAttempts - passedCount;
    const totalTime = logs.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);

    let cards = [];
    if (activeType === 'practice_typing') {
      let wpmSum = 0;
      let wpmCnt = 0;
      let bestWpm = 0;
      let starsBestByLesson = new Map();
      const passedLessons = new Set();

      const totalLessons = this.getTypingTotalLessons();
      logs.forEach((l) => {
        const meta = this.extractMetricsMeta(l);
        if (meta.wpm !== null) {
          wpmSum += meta.wpm;
          wpmCnt += 1;
          if (meta.wpm > bestWpm) bestWpm = meta.wpm;
        }
        const lessonNum = this.extractTypingLessonNumber(l);
        const rawMod = String(l.moduleId || '').trim().toLowerCase();
        const key = rawMod.startsWith('lab_typing_tc_')
          ? rawMod
          : String(l.moduleTitle || l.moduleId || '').toLowerCase();
        if ((Number(l.scorePercent) || 0) >= 70 && (lessonNum || key)) {
          passedLessons.add(lessonNum || key);
        }
        if (meta.stars !== null) {
          const prev = starsBestByLesson.get(key) || 0;
          if (meta.stars > prev) starsBestByLesson.set(key, meta.stars);
        }
      });

      const avgWpm = wpmCnt ? Math.round(wpmSum / wpmCnt) : 0;
      const totalStars = Array.from(starsBestByLesson.values()).reduce((a, b) => a + b, 0);

      cards = [
        { icon: '⌨️', tone: '', val: `${passedLessons.size}/${totalLessons}`, label: `Lessons (${totalAttempts} runs • ★${totalStars})` },
        { icon: '⚡', tone: 'tone-success', val: wpmCnt ? `${avgWpm} / ${bestWpm}` : '—', label: 'Avg / Best WPM' },
        { icon: '🎯', tone: 'tone-success', val: `${avgScore}%`, label: 'Avg Accuracy' },
        { icon: '🕒', tone: 'tone-warning', val: this.formatDuration(totalTime), label: 'Total Keyboard Practice' }
      ];
    } else if (activeType === 'practice_mouse') {
      const tracks = this.getMouseTracks();
      const masteredCount = tracks.filter(tr => logs.some(l => this.matchMouseTrack(l, tr) && (Number(l.scorePercent) || 0) >= 70)).length;
      cards = [
        { icon: '🖱️', tone: '', val: `${masteredCount}/${tracks.length}`, label: `Tracks (${totalAttempts} runs)` },
        { icon: '📈', tone: 'tone-success', val: `${avgScore}%`, label: 'Avg Mouse Score' },
        { icon: '🏆', tone: 'tone-success', val: `${passedCount}`, label: 'Passed Runs (≥70%)' },
        { icon: '🕒', tone: 'tone-warning', val: this.formatDuration(totalTime), label: 'Total Mouse Practice' }
      ];
    } else if (activeType === 'quiz') {
      cards = [
        { icon: '📝', tone: '', val: `${totalAttempts}`, label: 'Quiz Attempts' },
        { icon: '📈', tone: 'tone-success', val: `${avgScore}%`, label: 'Average Quiz Score' },
        { icon: '🏆', tone: 'tone-success', val: `${passedCount}`, label: `Passed (≥70% • ${reviewCount} review)` },
        { icon: '🕒', tone: 'tone-warning', val: this.formatDuration(totalTime), label: 'Total Quiz Time' }
      ];
    } else {
      cards = [
        { icon: '👥', tone: '', val: `${totalAttempts}`, label: 'Displayed Evaluations' },
        { icon: '📈', tone: 'tone-success', val: `${avgScore}%`, label: 'Average Score' },
        { icon: '🏆', tone: 'tone-success', val: `${passedCount}`, label: 'Successful Passes (≥70%)' },
        { icon: '🕒', tone: 'tone-warning', val: this.formatDuration(totalTime), label: 'Total Practice Time' }
      ];
    }

    return `
      <div class="am-kpi-grid-4">
        ${cards.map(c => `
          <div class="stat-metric-card">
            <div class="stat-icon ${c.tone}">${c.icon}</div>
            <div>
              <div class="stat-value">${c.val}</div>
              <div class="stat-label">${c.label}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  computeStudentTypingStats(logs) {
    const typingLogs = logs.filter(l => this.classifyActivity(l) === 'typing');
    const totalLessons = this.getTypingTotalLessons();
    const maxStars = totalLessons * 5;
    const heatmapBest = new Map();
    const unmappedBest = new Map();
    let wpmSum = 0;
    let wpmCount = 0;
    let bestWpm = 0;
    let typingAccSum = 0;
    let totalTime = 0;

    typingLogs.forEach((l) => {
      const score = Number(l.scorePercent) || 0;
      typingAccSum += score;
      totalTime += Number(l.durationSeconds) || 0;
      const meta = this.extractMetricsMeta(l);
      if (meta.wpm !== null) {
        wpmSum += meta.wpm;
        wpmCount += 1;
        if (meta.wpm > bestWpm) bestWpm = meta.wpm;
      }

      const lessonNum = this.extractTypingLessonNumber(l);
      const stars = meta.stars || 0;
      if (lessonNum && lessonNum >= 1 && lessonNum <= totalLessons) {
        const prev = heatmapBest.get(lessonNum);
        if (!prev || score > prev.score || (score === prev.score && stars > prev.stars)) {
          heatmapBest.set(lessonNum, {
            score,
            wpm: meta.wpm,
            stars,
            title: l.moduleTitle || `Lesson ${lessonNum}`
          });
        }
      } else {
        const fbKey = String(l.moduleId || l.moduleTitle || `extra_${unmappedBest.size}`).toLowerCase();
        const prev = unmappedBest.get(fbKey);
        if (!prev || score > prev.score || (score === prev.score && stars > prev.stars)) {
          unmappedBest.set(fbKey, { score, stars });
        }
      }
    });

    let passedLessons = 0;
    let totalBestStars = 0;
    for (let i = 1; i <= totalLessons; i++) {
      const rec = heatmapBest.get(i);
      if (rec) {
        if (rec.score >= 70) passedLessons += 1;
        totalBestStars += rec.stars || 0;
      }
    }
    unmappedBest.forEach((rec) => {
      if (rec.score >= 70) passedLessons += 1;
      totalBestStars += rec.stars || 0;
    });

    return {
      typingLogs,
      heatmapBest,
      totalLessons,
      maxStars,
      passedLessons,
      totalBestStars,
      avgAcc: typingLogs.length ? Math.round(typingAccSum / typingLogs.length) : 0,
      avgWpm: wpmCount ? Math.round(wpmSum / wpmCount) : 0,
      bestWpm,
      wpmCount,
      totalTime
    };
  },

  renderKeyboardFocusPanel({ studentName, allStudentLogs, avatarSvg, statusFilter, searchQuery, dateFilter = 'ALL' }) {
    const esc = this.escapeHtml;
    const stats = this.computeStudentTypingStats(allStudentLogs);
    const activeQuery = String(searchQuery || '').trim().toLowerCase();
    const lessonsArr = (typeof TypingTrainer !== 'undefined' && Array.isArray(TypingTrainer.lessons))
      ? TypingTrainer.lessons
      : [];

    let tilesHtml = '';
    for (let i = 1; i <= stats.totalLessons; i++) {
      const rec = stats.heatmapBest.get(i);
      const lessonDef = lessonsArr[i - 1];
      const isGameSlot = Boolean(lessonDef && typeof TypingTrainer !== 'undefined' && TypingTrainer.isGameLesson(lessonDef));
      const filterToken = lessonDef
        ? lessonDef.title.replace(/^\d+\.\s*/, '')
        : `Keyboard Lab: ${i}.`;
      const isSelected = activeQuery === filterToken.toLowerCase();
      const slotLabel = lessonDef ? lessonDef.title : `Lesson ${i}`;

      if (!rec) {
        tilesHtml += `
          <div class="am-keyboard-tile ${isGameSlot ? 'is-game-slot' : ''}" title="${esc(slotLabel)}: Not attempted yet">
            <span class="am-kt-num">${isGameSlot ? '🎮' : ''}#${i}</span>
            <span class="am-kt-score">—</span>
          </div>
        `;
      } else {
        const pass = rec.score >= 70;
        const tip = `${rec.title} — Best: ${rec.score}%${rec.wpm !== null ? ` • ${rec.wpm} WPM` : ''}${rec.stars ? ` • ${rec.stars}★` : ''}. Click to filter/toggle.`;
        tilesHtml += `
          <button
            type="button"
            class="am-keyboard-tile ${isGameSlot ? 'is-game-slot' : ''} ${pass ? 'is-pass' : 'is-review'} ${isSelected ? 'is-selected' : ''}"
            title="${esc(tip)}"
            onclick="App.filterMetricsByLesson('${esc(filterToken)}')"
          >
            <span class="am-kt-num">${isGameSlot ? '🎮' : ''}#${i}</span>
            <span class="am-kt-score">${rec.score}%</span>
            <span class="am-kt-wpm">${rec.wpm !== null ? `${rec.wpm}wpm` : '—'}</span>
          </button>
        `;
      }
    }

    const groupedTyping = this.groupLogsByActivity(stats.typingLogs);
    const reviewItems = groupedTyping.filter(g => g.latestScore < 70);
    const isReviewFiltered = statusFilter === 'REVIEW';

    const reviewCalloutHtml = reviewItems.length > 0 ? `
      <div class="am-review-callout">
        <div class="am-review-callout-text">
          <strong>⚠️ Keyboard Lessons to Review (${reviewItems.length}):</strong>
          ${reviewItems.slice(0, 3).map(g => `${esc(g.latest.moduleTitle)} (${g.latestScore}%)`).join(' • ')}${reviewItems.length > 3 ? ` +${reviewItems.length - 3} more` : ''}
        </div>
        <button
          type="button"
          class="btn-secondary btn-sm"
          onclick="App.setMetricFilter('status', '${isReviewFiltered ? 'ALL' : 'REVIEW'}')"
        >
          ${isReviewFiltered ? 'Show All Statuses' : `Show Only Review (${reviewItems.length})`}
        </button>
      </div>
    ` : '';

    return `
      <div class="am-student-overview">
        <div class="am-overview-head">
          <div class="am-overview-identity">
            ${avatarSvg}
            <div>
              <h3>⌨️ ${esc(studentName)} — Keyboard Typing Analytics</h3>
              <div class="am-overview-sub">
                <span>Passed: <strong>${stats.passedLessons}/${stats.totalLessons} lessons</strong></span>
                <span>•</span>
                <span>Avg: <strong>${stats.wpmCount ? `${stats.avgWpm} WPM` : '—'}</strong></span>
                <span>•</span>
                <span>Best: <strong>${stats.bestWpm ? `${stats.bestWpm} WPM` : '—'}</strong></span>
                <span>•</span>
                <span>Accuracy: <strong>${stats.typingLogs.length ? `${stats.avgAcc}%` : '—'}</strong></span>
                <span>•</span>
                <span>Stars: <strong>★ ${stats.totalBestStars}</strong></span>
                <span>•</span>
                <span>Time: <strong>${this.formatDuration(stats.totalTime)}</strong></span>
              </div>
            </div>
          </div>

          <div class="am-overview-actions">
            ${dateFilter && dateFilter !== 'ALL' ? `
              <button
                type="button"
                class="btn-primary-sm"
                onclick="App.exportStudentCertificatePdf('${encodeURIComponent(studentName)}', 'DAY')"
                title="Generate 1-page Certificate PDF for selected day/session"
              >
                🏅 Day Certificate PDF
              </button>
            ` : ''}
            <button
              type="button"
              class="btn-secondary btn-sm"
              onclick="App.exportStudentCertificatePdf('${encodeURIComponent(studentName)}', 'ALL')"
              title="Generate All-Time 1-page Certificate PDF"
            >
              🏅 Certificate PDF
            </button>
            <button type="button" class="btn-secondary btn-sm" onclick="App.setMetricFilter('type', 'ALL')">
              ← All Activities
            </button>
            <button type="button" class="btn-secondary btn-sm" onclick="App.setMetricFilter('student', 'ALL')">
              ✕ All Students
            </button>
          </div>
        </div>

        <div class="am-keyboard-grid-20">${tilesHtml}</div>
        ${reviewCalloutHtml}
      </div>
    `;
  },

  renderMouseFocusPanel({ studentName, allStudentLogs, avatarSvg, searchQuery, dateFilter = 'ALL' }) {
    const esc = this.escapeHtml;
    const tracks = this.getMouseTracks();
    const mouseLogs = allStudentLogs.filter(l => this.classifyActivity(l) === 'mouse');
    const totalTime = mouseLogs.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);
    const avgScore = mouseLogs.length
      ? Math.round(mouseLogs.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / mouseLogs.length)
      : 0;
    const activeQuery = String(searchQuery || '').trim().toLowerCase();

    let masteredCount = 0;
    const cardsHtml = tracks.map((tr) => {
      const trLogs = mouseLogs.filter(l => this.matchMouseTrack(l, tr));
      const bestScore = trLogs.length ? Math.max(...trLogs.map(l => Number(l.scorePercent) || 0)) : 0;
      const trTime = trLogs.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);
      const isMastered = trLogs.length > 0 && bestScore >= 70;
      const isReview = trLogs.length > 0 && bestScore < 70;
      if (isMastered) masteredCount += 1;

      const filterToken = `Mouse Lab: ${tr.title}`;
      const isSelected = activeQuery === filterToken.toLowerCase();
      const cls = isMastered ? 'is-mastered' : (isReview ? 'is-review' : '');
      const statusPill = isMastered
        ? '<span class="status-pill passed">✓ MASTERED</span>'
        : (isReview ? '<span class="status-pill review">REVIEW</span>' : '<span class="badge">Not yet</span>');

      if (trLogs.length === 0) {
        return `
          <div class="am-mouse-track-card">
            <div class="am-track-head">
              <span>${esc(tr.title)}</span>
              ${statusPill}
            </div>
            <div class="am-track-meta">No completed run recorded yet</div>
          </div>
        `;
      }

      return `
        <button
          type="button"
          class="am-mouse-track-card ${cls} ${isSelected ? 'is-selected' : ''}"
          title="Click to filter/toggle ${esc(tr.title)}"
          onclick="App.filterMetricsByLesson('${esc(filterToken)}')"
        >
          <div class="am-track-head">
            <span>${esc(tr.title)}</span>
            ${statusPill}
          </div>
          <div class="am-track-meta">
            <span>Best: <strong>${bestScore}%</strong></span>
            <span>Runs: <strong>${trLogs.length}</strong></span>
            <span>Time: <strong>${this.formatDuration(trTime)}</strong></span>
          </div>
        </button>
      `;
    }).join('');

    return `
      <div class="am-student-overview">
        <div class="am-overview-head">
          <div class="am-overview-identity">
            ${avatarSvg}
            <div>
              <h3>🖱️ ${esc(studentName)} — Mouse Precision Mastery</h3>
              <div class="am-overview-sub">
                <span>Tracks: <strong>${masteredCount}/${tracks.length} mastered</strong></span>
                <span>•</span>
                <span>Runs: <strong>${mouseLogs.length}</strong></span>
                <span>•</span>
                <span>Avg Score: <strong>${mouseLogs.length ? `${avgScore}%` : '—'}</strong></span>
                <span>•</span>
                <span>Time: <strong>${this.formatDuration(totalTime)}</strong></span>
              </div>
            </div>
          </div>

          <div class="am-overview-actions">
            ${dateFilter && dateFilter !== 'ALL' ? `
              <button
                type="button"
                class="btn-primary-sm"
                onclick="App.exportStudentCertificatePdf('${encodeURIComponent(studentName)}', 'DAY')"
                title="Generate 1-page Certificate PDF for selected day/session"
              >
                🏅 Day Certificate PDF
              </button>
            ` : ''}
            <button
              type="button"
              class="btn-secondary btn-sm"
              onclick="App.exportStudentCertificatePdf('${encodeURIComponent(studentName)}', 'ALL')"
              title="Generate All-Time 1-page Certificate PDF"
            >
              🏅 Certificate PDF
            </button>
            <button type="button" class="btn-secondary btn-sm" onclick="App.setMetricFilter('type', 'ALL')">
              ← All Activities
            </button>
            <button type="button" class="btn-secondary btn-sm" onclick="App.setMetricFilter('student', 'ALL')">
              ✕ All Students
            </button>
          </div>
        </div>

        <div class="am-mouse-tracks-grid">${cardsHtml}</div>
      </div>
    `;
  },

  renderCohortKeyboardTable({ logs, studentsList, avatarByStudent, sortBy = 'student', sortDir = 'asc', searchQuery = '' }) {
    const esc = this.escapeHtml;
    const typingLogs = logs.filter(l => this.classifyActivity(l) === 'typing');
    const q = String(searchQuery || '').trim().toLowerCase();
    const names = Array.from(new Set([
      ...(studentsList || []).map(s => s.nickname),
      ...typingLogs.map(l => l.studentName).filter(Boolean)
    ])).filter(n => !q || String(n).toLowerCase().includes(q)).sort();

    if (names.length === 0) return '';

    const totalLessons = this.getTypingTotalLessons();
    const maxStars = totalLessons * 5;
    const dir = sortDir === 'asc' ? 1 : -1;
    const rowsData = names.map((name) => {
      const sLogs = typingLogs.filter(l => (l.studentName || '').toLowerCase() === name.toLowerCase());
      const st = this.computeStudentTypingStats(sLogs);
      return { name, st };
    });

    rowsData.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'lessons') cmp = a.st.passedLessons - b.st.passedLessons;
      else if (sortBy === 'avgWpm') cmp = a.st.avgWpm - b.st.avgWpm;
      else if (sortBy === 'bestWpm') cmp = a.st.bestWpm - b.st.bestWpm;
      else if (sortBy === 'avgAcc') cmp = a.st.avgAcc - b.st.avgAcc;
      else if (sortBy === 'stars') cmp = a.st.totalBestStars - b.st.totalBestStars;
      else if (sortBy === 'time') cmp = a.st.totalTime - b.st.totalTime;
      else cmp = a.name.localeCompare(b.name);
      if (cmp !== 0) return cmp * dir;
      return a.name.localeCompare(b.name);
    });

    const rowsHtml = rowsData.map(({ name, st }) => {
      const avId = (avatarByStudent && avatarByStudent.get(name.trim().toLowerCase())) || 'avatar_hijab_teal';
      const avSvg = typeof AvatarsService !== 'undefined' ? AvatarsService.getSvgHtml(avId, 28) : '';

      return `
        <tr>
          <td>
            <button
              type="button"
              class="am-student-link-btn"
              onclick="App.viewStudentCategoryMetrics('${encodeURIComponent(name)}', 'practice_typing')"
            >
              ${avSvg}
              <span>${esc(name)}</span>
            </button>
          </td>
          <td><strong>${st.passedLessons}/${totalLessons}</strong> <span class="cell-sub">(${st.typingLogs.length} runs)</span></td>
          <td>${st.wpmCount ? `<strong>${st.avgWpm} WPM</strong>` : '—'}</td>
          <td>${st.bestWpm ? `<strong>${st.bestWpm} WPM</strong>` : '—'}</td>
          <td>${st.typingLogs.length ? `${st.avgAcc}%` : '—'}</td>
          <td><span class="am-chip am-chip-stars" title="Sum of best stars across all ${totalLessons} Keyboard Lab lessons (max ${maxStars} ★)">★ ${st.totalBestStars} / ${maxStars}</span></td>
          <td>${this.formatDuration(st.totalTime)}</td>
          <td>
            <button
              type="button"
              class="btn-secondary btn-sm"
              onclick="App.viewStudentCategoryMetrics('${encodeURIComponent(name)}', 'practice_typing')"
            >
              ⌨️ Open →
            </button>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="table-card am-cohort-card">
        <div class="table-card-head">
          <div>
            <h3>⌨️ Keyboard Typing Summary by Student</h3>
            <span>Click column headers to sort or click a student to open their ${totalLessons}-lesson grid</span>
          </div>
        </div>
        <div class="table-scroll">
          <table class="metrics-table am-cohort-table">
            <thead>
              <tr>
                ${this.renderSortableTh('Student', 'student', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Lessons Passed', 'lessons', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Avg WPM', 'avgWpm', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Best WPM', 'bestWpm', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Avg Accuracy', 'avgAcc', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Stars', 'stars', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Time', 'time', sortBy, sortDir, 'App.toggleCohortSort')}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderCohortMouseTable({ logs, studentsList, avatarByStudent, sortBy = 'student', sortDir = 'asc', searchQuery = '' }) {
    const esc = this.escapeHtml;
    const tracks = this.getMouseTracks();
    const mouseLogs = logs.filter(l => this.classifyActivity(l) === 'mouse');
    const q = String(searchQuery || '').trim().toLowerCase();
    const names = Array.from(new Set([
      ...(studentsList || []).map(s => s.nickname),
      ...mouseLogs.map(l => l.studentName).filter(Boolean)
    ])).filter(n => !q || String(n).toLowerCase().includes(q)).sort();

    if (names.length === 0) return '';

    const dir = sortDir === 'asc' ? 1 : -1;
    const rowsData = names.map((name) => {
      const sLogs = mouseLogs.filter(l => (l.studentName || '').toLowerCase() === name.toLowerCase());
      const masteredFlags = tracks.map(tr => sLogs.some(l => this.matchMouseTrack(l, tr) && (Number(l.scorePercent) || 0) >= 70));
      const masteredCnt = masteredFlags.filter(Boolean).length;
      const avgScore = sLogs.length
        ? Math.round(sLogs.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / sLogs.length)
        : 0;
      const totalTime = sLogs.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);
      return { name, sLogs, masteredFlags, masteredCnt, avgScore, totalTime };
    });

    rowsData.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'tracks') cmp = a.masteredCnt - b.masteredCnt;
      else if (sortBy === 'runs') cmp = a.sLogs.length - b.sLogs.length;
      else if (sortBy === 'avgScore') cmp = a.avgScore - b.avgScore;
      else if (sortBy === 'time') cmp = a.totalTime - b.totalTime;
      else cmp = a.name.localeCompare(b.name);
      if (cmp !== 0) return cmp * dir;
      return a.name.localeCompare(b.name);
    });

    const rowsHtml = rowsData.map(({ name, sLogs, masteredFlags, masteredCnt, avgScore, totalTime }) => {
      const avId = (avatarByStudent && avatarByStudent.get(name.trim().toLowerCase())) || 'avatar_hijab_teal';
      const avSvg = typeof AvatarsService !== 'undefined' ? AvatarsService.getSvgHtml(avId, 28) : '';
      const dotsHtml = `<span class="am-mini-track-dots">${masteredFlags.map((ok, i) => `<span class="am-track-dot ${ok ? 'is-pass' : ''}" title="${esc(tracks[i].title)}">${i + 1}</span>`).join('')}</span>`;

      return `
        <tr>
          <td>
            <button
              type="button"
              class="am-student-link-btn"
              onclick="App.viewStudentCategoryMetrics('${encodeURIComponent(name)}', 'practice_mouse')"
            >
              ${avSvg}
              <span>${esc(name)}</span>
            </button>
          </td>
          <td><strong>${masteredCnt}/${tracks.length}</strong> ${dotsHtml}</td>
          <td>${sLogs.length} run(s)</td>
          <td>${sLogs.length ? `${avgScore}%` : '—'}</td>
          <td>${this.formatDuration(totalTime)}</td>
          <td>
            <button
              type="button"
              class="btn-secondary btn-sm"
              onclick="App.viewStudentCategoryMetrics('${encodeURIComponent(name)}', 'practice_mouse')"
            >
              🖱️ Open →
            </button>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="table-card am-cohort-card">
        <div class="table-card-head">
          <div>
            <h3>🖱️ Mouse Lab Mastery by Student</h3>
            <span>Click column headers to sort or click a student to inspect their 6 tracks</span>
          </div>
        </div>
        <div class="table-scroll">
          <table class="metrics-table am-cohort-table">
            <thead>
              <tr>
                ${this.renderSortableTh('Student', 'student', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Tracks Mastered', 'tracks', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Completed Runs', 'runs', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Avg Score', 'avgScore', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Time', 'time', sortBy, sortDir, 'App.toggleCohortSort')}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderCohortOverallTable({ logs, studentsList, avatarByStudent, sortBy = 'student', sortDir = 'asc', searchQuery = '' }) {
    const esc = this.escapeHtml;
    const allLogs = Array.isArray(logs) ? logs : [];
    const tracks = this.getMouseTracks();
    const q = String(searchQuery || '').trim().toLowerCase();
    const names = Array.from(new Set([
      ...(studentsList || []).map(s => s.nickname),
      ...allLogs.map(l => l.studentName).filter(Boolean)
    ])).filter(n => !q || String(n).toLowerCase().includes(q)).sort();

    if (names.length === 0) return '';

    const totalLessons = this.getTypingTotalLessons();
    const maxStars = totalLessons * 5;
    const dir = sortDir === 'asc' ? 1 : -1;
    const rowsData = names.map((name) => {
      const sLogs = allLogs.filter(l => (l.studentName || '').toLowerCase() === name.toLowerCase());
      const kb = this.computeStudentTypingStats(sLogs);
      const mouseLogs = sLogs.filter(l => this.classifyActivity(l) === 'mouse');
      const masteredTracks = tracks.filter(
        tr => mouseLogs.some(l => this.matchMouseTrack(l, tr) && (Number(l.scorePercent) || 0) >= 70)
      ).length;
      const attempts = sLogs.length;
      const avgScore = attempts > 0
        ? Math.round(sLogs.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / attempts)
        : 0;
      const totalTime = sLogs.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);

      return {
        name,
        attempts,
        lessons: kb.passedLessons,
        tracks: masteredTracks,
        avgScore,
        bestWpm: kb.bestWpm,
        avgWpm: kb.avgWpm,
        wpmCount: kb.wpmCount,
        stars: kb.totalBestStars,
        time: totalTime
      };
    });

    rowsData.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'attempts') cmp = a.attempts - b.attempts;
      else if (sortBy === 'lessons') cmp = a.lessons - b.lessons;
      else if (sortBy === 'tracks') cmp = a.tracks - b.tracks;
      else if (sortBy === 'avgScore') cmp = a.avgScore - b.avgScore;
      else if (sortBy === 'bestWpm') cmp = a.bestWpm - b.bestWpm;
      else if (sortBy === 'stars') cmp = a.stars - b.stars;
      else if (sortBy === 'time') cmp = a.time - b.time;
      else cmp = a.name.localeCompare(b.name);
      if (cmp !== 0) return cmp * dir;
      return a.name.localeCompare(b.name);
    });

    const rowsHtml = rowsData.map((r) => {
      const avId = (avatarByStudent && avatarByStudent.get(r.name.trim().toLowerCase())) || 'avatar_hijab_teal';
      const avSvg = typeof AvatarsService !== 'undefined' ? AvatarsService.getSvgHtml(avId, 28) : '';

      return `
        <tr>
          <td>
            <button
              type="button"
              class="am-student-link-btn"
              onclick="App.viewStudentCategoryMetrics('${encodeURIComponent(r.name)}', 'ALL')"
              title="Open individual overview & daily chart for ${esc(r.name)}"
            >
              ${avSvg}
              <span>${esc(r.name)}</span>
            </button>
          </td>
          <td><strong>${r.attempts}</strong></td>
          <td><strong>${r.lessons}/${totalLessons}</strong></td>
          <td><strong>${r.tracks}/${tracks.length}</strong></td>
          <td>${r.attempts ? `<strong>${r.avgScore}%</strong>` : '—'}</td>
          <td>${r.wpmCount ? `<strong>${r.bestWpm}</strong> <span class="cell-sub">(${r.avgWpm} avg)</span>` : '—'}</td>
          <td>
            <span class="am-chip am-chip-stars" title="Sum of best stars across all ${totalLessons} Keyboard Lab lessons (max ${maxStars} ★)">
              ★ ${r.stars} / ${maxStars}
            </span>
          </td>
          <td>${this.formatDuration(r.time)}</td>
          <td>
            <div class="row gap-sm">
              <button
                type="button"
                class="btn-secondary btn-sm"
                onclick="App.viewStudentCategoryMetrics('${encodeURIComponent(r.name)}', 'ALL')"
              >
                📊 Open →
              </button>
              <button
                type="button"
                class="btn-secondary btn-sm"
                onclick="App.exportStudentCertificatePdf('${encodeURIComponent(r.name)}', 'ACTIVE')"
                title="Generate 1-page Certificate PDF for ${esc(r.name)}"
              >
                🏅 PDF
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="table-card am-cohort-card">
        <div class="table-card-head">
          <div>
            <h3>🏆 Overall Student Summary &amp; Leaderboard</h3>
            <span>Cumulative stars across ${totalLessons} Keyboard lessons (max ${maxStars} ★) • Click any student or 'Open →' to view their daily chart</span>
          </div>
        </div>
        <div class="table-scroll">
          <table class="metrics-table am-cohort-table">
            <thead>
              <tr>
                ${this.renderSortableTh('Student', 'student', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Attempts', 'attempts', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh(`Keyboard /${totalLessons}`, 'lessons', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Mouse /6', 'tracks', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Avg Score', 'avgScore', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Best WPM', 'bestWpm', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('★ Total Stars', 'stars', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Total Time', 'time', sortBy, sortDir, 'App.toggleCohortSort')}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderCohortQuizzesTable({ logs, studentsList, avatarByStudent, sortBy = 'student', sortDir = 'asc', searchQuery = '' }) {
    const esc = this.escapeHtml;
    const quizLogs = (Array.isArray(logs) ? logs : []).filter(l => this.classifyActivity(l) === 'quiz');
    const q = String(searchQuery || '').trim().toLowerCase();
    const names = Array.from(new Set([
      ...(studentsList || []).map(s => s.nickname),
      ...quizLogs.map(l => l.studentName).filter(Boolean)
    ])).filter(n => !q || String(n).toLowerCase().includes(q)).sort();

    if (names.length === 0) return '';

    const dir = sortDir === 'asc' ? 1 : -1;
    const rowsData = names.map((name) => {
      const sLogs = quizLogs.filter(l => (l.studentName || '').toLowerCase() === name.toLowerCase());
      const attempts = sLogs.length;
      const passed = sLogs.filter(l => (Number(l.scorePercent) || 0) >= 70).length;
      const avgScore = attempts > 0
        ? Math.round(sLogs.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / attempts)
        : 0;
      const totalTime = sLogs.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);
      return { name, attempts, passed, avgScore, totalTime };
    });

    rowsData.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'attempts') cmp = a.attempts - b.attempts;
      else if (sortBy === 'passed') cmp = a.passed - b.passed;
      else if (sortBy === 'avgScore') cmp = a.avgScore - b.avgScore;
      else if (sortBy === 'time') cmp = a.totalTime - b.totalTime;
      else cmp = a.name.localeCompare(b.name);
      if (cmp !== 0) return cmp * dir;
      return a.name.localeCompare(b.name);
    });

    const rowsHtml = rowsData.map((r) => {
      const avId = (avatarByStudent && avatarByStudent.get(r.name.trim().toLowerCase())) || 'avatar_hijab_teal';
      const avSvg = typeof AvatarsService !== 'undefined' ? AvatarsService.getSvgHtml(avId, 28) : '';

      return `
        <tr>
          <td>
            <button
              type="button"
              class="am-student-link-btn"
              onclick="App.viewStudentCategoryMetrics('${encodeURIComponent(r.name)}', 'quiz')"
            >
              ${avSvg}
              <span>${esc(r.name)}</span>
            </button>
          </td>
          <td><strong>${r.attempts}</strong></td>
          <td><strong>${r.passed}/${r.attempts}</strong></td>
          <td>${r.attempts ? `<strong>${r.avgScore}%</strong>` : '—'}</td>
          <td>${this.formatDuration(r.totalTime)}</td>
          <td>
            <button
              type="button"
              class="btn-secondary btn-sm"
              onclick="App.viewStudentCategoryMetrics('${encodeURIComponent(r.name)}', 'quiz')"
            >
              📝 Open →
            </button>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="table-card am-cohort-card">
        <div class="table-card-head">
          <div>
            <h3>📝 Module Quizzes Summary by Student</h3>
            <span>Click any student or 'Open →' to inspect individual quiz answers and dates</span>
          </div>
        </div>
        <div class="table-scroll">
          <table class="metrics-table am-cohort-table">
            <thead>
              <tr>
                ${this.renderSortableTh('Student', 'student', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Quiz Attempts', 'attempts', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Passed (≥70%)', 'passed', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Avg Score', 'avgScore', sortBy, sortDir, 'App.toggleCohortSort')}
                ${this.renderSortableTh('Time', 'time', sortBy, sortDir, 'App.toggleCohortSort')}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderStudentOverviewCard(studentName, allStudentLogs, avatarSvg, currentStatusFilter, searchQuery, dateFilter = 'ALL') {
    const esc = this.escapeHtml;
    const logs = Array.isArray(allStudentLogs) ? allStudentLogs : [];
    const totalAttempts = logs.length;
    const totalSeconds = logs.reduce((sum, l) => sum + (Number(l.durationSeconds) || 0), 0);
    const activeQuery = String(searchQuery || '').trim().toLowerCase();

    let lastActiveStr = 'No activity recorded yet';
    if (logs.length > 0) {
      const sorted = [...logs].sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
      lastActiveStr = new Date(sorted[0].timestamp).toLocaleString('en-CA', {
        dateStyle: 'short',
        timeStyle: 'short'
      });
    }

    // 1. Keyboard Lab stats & lesson heatmap
    const kb = this.computeStudentTypingStats(logs);
    const lessonsArr = (typeof TypingTrainer !== 'undefined' && Array.isArray(TypingTrainer.lessons))
      ? TypingTrainer.lessons
      : [];
    let heatmapHtml = '';
    for (let i = 1; i <= kb.totalLessons; i++) {
      const rec = kb.heatmapBest.get(i);
      const lessonDef = lessonsArr[i - 1];
      const isGameSlot = Boolean(lessonDef && typeof TypingTrainer !== 'undefined' && TypingTrainer.isGameLesson(lessonDef));
      const filterToken = lessonDef
        ? lessonDef.title.replace(/^\d+\.\s*/, '')
        : `Keyboard Lab: ${i}.`;
      const isSelected = activeQuery === filterToken.toLowerCase();
      const slotLabel = lessonDef ? lessonDef.title : `Lesson ${i}`;
      if (!rec) {
        heatmapHtml += `<span class="am-heat-tile is-empty ${isGameSlot ? 'is-game-slot' : ''}" title="${esc(slotLabel)}: Not attempted yet">${i}</span>`;
      } else {
        const pass = rec.score >= 70;
        const tip = `${rec.title} — Best: ${rec.score}%${rec.wpm !== null ? ` • ${rec.wpm} WPM` : ''}${rec.stars ? ` • ${rec.stars}★` : ''}. Click to filter/toggle.`;
        heatmapHtml += `
          <button
            type="button"
            class="am-heat-tile ${isGameSlot ? 'is-game-slot' : ''} ${pass ? 'is-pass' : 'is-review'} ${isSelected ? 'is-selected' : ''}"
            title="${esc(tip)}"
            onclick="App.filterMetricsByLesson('${esc(filterToken)}')"
          >${i}</button>
        `;
      }
    }

    // 2. Mouse Lab stats + 6-track mini strip
    const tracks = this.getMouseTracks();
    const mouseLogs = logs.filter(l => this.classifyActivity(l) === 'mouse');
    let uniqueMouseTracks = 0;
    const mouseMiniHtml = tracks.map((tr, idx) => {
      const ok = mouseLogs.some(l => this.matchMouseTrack(l, tr) && (Number(l.scorePercent) || 0) >= 70);
      if (ok) uniqueMouseTracks += 1;
      const filterToken = `Mouse Lab: ${tr.title}`;
      const isSelected = activeQuery === filterToken.toLowerCase();
      return `
        <button
          type="button"
          class="am-heat-tile ${ok ? 'is-pass' : 'is-empty'} ${isSelected ? 'is-selected' : ''}"
          title="${esc(tr.title)}: ${ok ? 'Mastered (Click to filter)' : 'Not yet completed'}"
          ${ok ? `onclick="App.filterMetricsByLesson('${esc(filterToken)}')"` : 'disabled'}
        >${idx + 1}</button>
      `;
    }).join('');
    const avgMouseScore = mouseLogs.length
      ? Math.round(mouseLogs.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / mouseLogs.length)
      : 0;
    const mouseTime = mouseLogs.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);

    // 3. Quiz stats
    const quizLogs = logs.filter(l => this.classifyActivity(l) === 'quiz');
    const quizPassed = quizLogs.filter(l => (Number(l.scorePercent) || 0) >= 70).length;
    const avgQuizScore = quizLogs.length
      ? Math.round(quizLogs.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / quizLogs.length)
      : 0;

    // 4. Needs Attention (latest attempt < 70%)
    const groupedStudent = this.groupLogsByActivity(logs);
    const reviewItems = groupedStudent.filter(g => g.latestScore < 70);
    const isReviewFiltered = currentStatusFilter === 'REVIEW';

    const reviewCalloutHtml = reviewItems.length > 0 ? `
      <div class="am-review-callout">
        <div class="am-review-callout-text">
          <strong>⚠️ Needs Attention (${reviewItems.length}):</strong>
          ${reviewItems.slice(0, 3).map(g => `${esc(g.latest.moduleTitle)} (${g.latestScore}%)`).join(' • ')}${reviewItems.length > 3 ? ` +${reviewItems.length - 3} more` : ''}
        </div>
        <button
          type="button"
          class="btn-secondary btn-sm"
          onclick="App.setMetricFilter('status', '${isReviewFiltered ? 'ALL' : 'REVIEW'}')"
        >
          ${isReviewFiltered ? 'Show All Statuses' : `Show Only Review (${reviewItems.length})`}
        </button>
      </div>
    ` : '';

    return `
      <div class="am-student-overview">
        <div class="am-overview-head">
          <div class="am-overview-identity">
            ${avatarSvg}
            <div>
              <h3>${esc(studentName)}</h3>
              <div class="am-overview-sub">
                <span>🕒 Total Practice: <strong>${this.formatDuration(totalSeconds)}</strong></span>
                <span>•</span>
                <span>📅 Last Active: <strong>${esc(lastActiveStr)}</strong></span>
                <span>•</span>
                <span>📊 Attempts: <strong>${totalAttempts}</strong></span>
              </div>
            </div>
          </div>

          <div class="am-overview-actions">
            <button
              type="button"
              class="btn-secondary btn-sm"
              onclick="App.openEditStudentModal('${encodeURIComponent(studentName)}')"
            >
              ✏️ Edit Profile
            </button>
            ${dateFilter && dateFilter !== 'ALL' ? `
              <button
                type="button"
                class="btn-primary-sm"
                onclick="App.exportStudentCertificatePdf('${encodeURIComponent(studentName)}', 'DAY')"
                title="Generate 1-page Certificate PDF for selected day/session"
              >
                🏅 Day Certificate PDF
              </button>
            ` : ''}
            <button
              type="button"
              class="btn-secondary btn-sm"
              onclick="App.exportStudentCertificatePdf('${encodeURIComponent(studentName)}', 'ALL')"
              title="Generate All-Time 1-page Certificate PDF"
            >
              🏅 Certificate PDF
            </button>
            <button
              type="button"
              class="btn-secondary btn-sm"
              onclick="App.downloadStudentLifetimeTxt('${encodeURIComponent(studentName)}')"
            >
              📥 All-Time .TXT
            </button>
            <button
              type="button"
              class="btn-secondary btn-sm"
              onclick="App.setMetricFilter('student', 'ALL')"
            >
              ✕ All Students
            </button>
          </div>
        </div>

        <div class="am-category-grid">
          <div class="am-cat-card">
            <div class="am-cat-top">
              <span class="am-cat-title">⌨️ Keyboard Lab</span>
              <div class="row gap-sm">
                <span class="am-cat-count">${kb.passedLessons}/${kb.totalLessons} passed</span>
                <button type="button" class="am-cat-link-btn" onclick="App.setMetricFilter('type', 'practice_typing')">View →</button>
              </div>
            </div>
            <div class="am-cat-metrics">
              <span>Avg: <strong>${kb.wpmCount ? `${kb.avgWpm} WPM` : '—'}</strong></span>
              <span>Best: <strong>${kb.bestWpm ? `${kb.bestWpm} WPM` : '—'}</strong></span>
              <span>Acc: <strong>${kb.typingLogs.length ? `${kb.avgAcc}%` : '—'}</strong></span>
              <span>Stars: <strong>★ ${kb.totalBestStars}</strong></span>
              <span>Time: <strong>${this.formatDuration(kb.totalTime)}</strong></span>
            </div>
            <div class="am-lesson-heatmap">${heatmapHtml}</div>
          </div>

          <div class="am-cat-card">
            <div class="am-cat-top">
              <span class="am-cat-title">🖱️ Mouse Lab</span>
              <div class="row gap-sm">
                <span class="am-cat-count">${uniqueMouseTracks}/${tracks.length} tracks</span>
                <button type="button" class="am-cat-link-btn" onclick="App.setMetricFilter('type', 'practice_mouse')">View →</button>
              </div>
            </div>
            <div class="am-cat-metrics">
              <span>Completed: <strong>${mouseLogs.length} run(s)</strong></span>
              <span>Avg Score: <strong>${mouseLogs.length ? `${avgMouseScore}%` : '—'}</strong></span>
              <span>Time: <strong>${this.formatDuration(mouseTime)}</strong></span>
            </div>
            <div class="am-mouse-mini-strip">${mouseMiniHtml}</div>
          </div>

          <div class="am-cat-card">
            <div class="am-cat-top">
              <span class="am-cat-title">📝 Module Quizzes</span>
              <div class="row gap-sm">
                <span class="am-cat-count">${quizPassed}/${quizLogs.length} passed</span>
                <button type="button" class="am-cat-link-btn" onclick="App.setMetricFilter('type', 'quiz')">View →</button>
              </div>
            </div>
            <div class="am-cat-metrics">
              <span>Attempts: <strong>${quizLogs.length}</strong></span>
              <span>Avg Score: <strong>${quizLogs.length ? `${avgQuizScore}%` : '—'}</strong></span>
            </div>
            <div class="text-xs text-muted">
              Click <strong>▾ Details</strong> on any row below to inspect learner responses inline without modal popups.
            </div>
          </div>
        </div>

        ${reviewCalloutHtml}
      </div>
    `;
  },

  renderGroupedDrawerHtml(group) {
    const esc = this.escapeHtml;
    if (group.attemptCount === 1) {
      return this.renderInlineDetailsHtml(group.latest, true);
    }

    const attemptsHtml = group.attempts.map((a, idx) => {
      const score = Number(a.scorePercent) || 0;
      const isPassed = score >= 70;
      const dateStr = new Date(a.timestamp).toLocaleString('en-CA', {
        dateStyle: 'short',
        timeStyle: 'short'
      });
      const meta = this.extractMetricsMeta(a);

      return `
        <div class="am-attempt-item">
          <div class="am-attempt-head">
            <div>
              <strong class="text-sm">${idx === 0 ? 'Latest Attempt' : `Attempt #${group.attemptCount - idx}`}</strong>
              <span class="cell-sub"> • ${esc(dateStr)} • ⏱️ ${this.formatDuration(a.durationSeconds)}</span>
            </div>
            <div class="row gap-sm">
              <span class="${isPassed ? 'score-pass' : 'score-fail'}">${score}%</span>
              <span class="cell-sub">(${esc(a.correctCount || 0)}/${esc(a.totalQuestions || 0)})</span>
              <span class="status-pill ${isPassed ? 'passed' : 'review'}">${isPassed ? 'PASSED' : 'REVIEW'}</span>
              <button
                type="button"
                class="btn-secondary btn-sm"
                onclick="event.stopPropagation(); App.inspectMetric('${esc(a.id)}')"
              >
                👁️ Full View
              </button>
              <button
                type="button"
                class="btn-secondary btn-sm"
                onclick="event.stopPropagation(); App.downloadSingleTxt('${esc(a.id)}')"
              >
                📄 .TXT
              </button>
              <button
                type="button"
                class="btn-danger btn-sm"
                onclick="event.stopPropagation(); App.deleteMetric('${esc(a.id)}')"
                title="Delete this attempt"
              >
                🗑️
              </button>
            </div>
          </div>
          ${meta.chipsHtml}
        </div>
      `;
    }).join('');

    return `
      <div class="am-detail-list">
        ${attemptsHtml}
      </div>
      <div class="am-drawer-footer">
        <span class="text-xs text-muted">Latest attempt breakdown:</span>
        <button
          type="button"
          class="btn-secondary btn-sm"
          onclick="event.stopPropagation(); App.inspectMetric('${esc(group.latest.id)}')"
        >
          👁️ Inspect Latest in Modal
        </button>
      </div>
    `;
  },

  renderRecordsSection({
    filteredLogs,
    allStudentLogs,
    allLogs,
    studentsList,
    studentFilter,
    activeType,
    statusFilter,
    searchQuery,
    viewMode,
    expandAll,
    expandedKeys,
    avatarByStudent,
    sortBy = 'date',
    sortDir = 'desc',
    cohortSortBy = 'student',
    cohortSortDir = 'asc',
    dateFilter = 'ALL'
  }) {
    const esc = this.escapeHtml;
    const isSingleStudent = studentFilter && studentFilter !== 'ALL';
    const effectiveMode = viewMode === 'auto'
      ? (isSingleStudent ? 'grouped' : 'timeline')
      : viewMode;

    // Overview / Category Focus / Cohort Summary panel above records table
    let overviewHtml = '';
    if (isSingleStudent) {
      const avId = (avatarByStudent && avatarByStudent.get(studentFilter.trim().toLowerCase())) || 'avatar_hijab_teal';
      const avSvg = typeof AvatarsService !== 'undefined' ? AvatarsService.getSvgHtml(avId, 52) : '';
      if (activeType === 'practice_typing') {
        overviewHtml = this.renderKeyboardFocusPanel({
          studentName: studentFilter,
          allStudentLogs,
          avatarSvg: avSvg,
          statusFilter,
          searchQuery,
          dateFilter
        });
      } else if (activeType === 'practice_mouse') {
        overviewHtml = this.renderMouseFocusPanel({
          studentName: studentFilter,
          allStudentLogs,
          avatarSvg: avSvg,
          searchQuery,
          dateFilter
        });
      } else {
        overviewHtml = this.renderStudentOverviewCard(studentFilter, allStudentLogs, avSvg, statusFilter, searchQuery, dateFilter);
      }
    } else if (activeType === 'practice_typing') {
      overviewHtml = this.renderCohortKeyboardTable({
        logs: allLogs || filteredLogs,
        studentsList,
        avatarByStudent,
        sortBy: cohortSortBy,
        sortDir: cohortSortDir,
        searchQuery
      });
    } else if (activeType === 'practice_mouse') {
      overviewHtml = this.renderCohortMouseTable({
        logs: allLogs || filteredLogs,
        studentsList,
        avatarByStudent,
        sortBy: cohortSortBy,
        sortDir: cohortSortDir,
        searchQuery
      });
    } else if (activeType === 'quiz') {
      overviewHtml = this.renderCohortQuizzesTable({
        logs: allLogs || filteredLogs,
        studentsList,
        avatarByStudent,
        sortBy: cohortSortBy,
        sortDir: cohortSortDir,
        searchQuery
      });
    } else if (activeType === 'ALL') {
      overviewHtml = this.renderCohortOverallTable({
        logs: allLogs || filteredLogs,
        studentsList,
        avatarByStudent,
        sortBy: cohortSortBy,
        sortDir: cohortSortDir,
        searchQuery
      });
    }

    if (!isSingleStudent) {
      return overviewHtml || `
        <div class="table-card am-cohort-card">
          <div class="empty-state">
            <span class="empty-icon">🔍</span>
            <strong class="text-strong">No student summary records match the active filters.</strong>
            <p class="text-sm text-muted mt-4">
              Try resetting your search or selecting a specific student above.
            </p>
          </div>
        </div>
      `;
    }

    const colCount = isSingleStudent ? 6 : 7;
    let rowsHtml = '';
    let visibleKeys = [];

    if (!filteredLogs || filteredLogs.length === 0) {
      rowsHtml = `
        <tr>
          <td colspan="${colCount}">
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
    } else if (effectiveMode === 'grouped') {
      const groups = this.sortRecords(this.groupLogsByActivity(filteredLogs), sortBy, sortDir, true);
      groups.forEach((g) => {
        const log = g.latest;
        const safeKey = g.safeKey;
        visibleKeys.push(safeKey);
        const isOpen = Boolean(expandAll || (expandedKeys && expandedKeys.has(safeKey)));
        const isPassed = g.latestScore >= 70;
        const statusBadge = isPassed
          ? '<span class="status-pill passed">PASSED</span>'
          : '<span class="status-pill review">REVIEW</span>';

        const dateStr = new Date(log.timestamp).toLocaleString('en-CA', {
          dateStyle: 'short',
          timeStyle: 'short'
        });

        const meta = this.extractMetricsMeta(log);

        const extraGroupChips = [];
        if (g.attemptCount > 1) {
          extraGroupChips.push(`<span class="am-chip am-chip-attempts">${g.attemptCount} attempts</span>`);
          if (g.trendDelta > 0) {
            extraGroupChips.push(`<span class="am-chip am-chip-trend-up">↗ +${g.trendDelta}%</span>`);
          } else if (g.trendDelta < 0) {
            extraGroupChips.push(`<span class="am-chip am-chip-trend-down">↘ ${g.trendDelta}%</span>`);
          }
        }
        const combinedChipsHtml = (meta.chipsHtml || extraGroupChips.length)
          ? `<div class="am-chips-row">${extraGroupChips.join('')}${meta.chipsHtml.replace(/^<div class="am-chips-row">|<\/div>$/g, '')}</div>`
          : '';

        const resolvedAvatarId = (avatarByStudent && avatarByStudent.get((log.studentName || '').trim().toLowerCase()))
          || log.avatarId
          || 'avatar_hijab_teal';
        const studentAvatarSvg = typeof AvatarsService !== 'undefined'
          ? AvatarsService.getSvgHtml(resolvedAvatarId, 28)
          : '';

        const studentCellHtml = isSingleStudent ? '' : `
          <td>
            <button
              type="button"
              class="am-student-link-btn"
              onclick="event.stopPropagation(); App.viewStudentMetrics('${encodeURIComponent(log.studentName)}')"
              title="Filter & open Progress Overview for ${esc(log.studentName)}"
            >
              ${studentAvatarSvg}
              <span>${esc(log.studentName)}</span>
            </button>
          </td>
        `;

        const bestNoteHtml = g.attemptCount > 1 && g.bestScore !== g.latestScore
          ? `<div class="cell-sub">Best: ${g.bestScore}%</div>`
          : `<span class="cell-sub">(${esc(log.correctCount || 0)}/${esc(log.totalQuestions || 0)})</span>`;

        rowsHtml += `
          <tr
            id="am-main-row-${safeKey}"
            class="am-main-row ${isOpen ? 'is-open' : ''}"
            onclick="App.toggleMetricExpand('${safeKey}')"
          >
            ${studentCellHtml}
            <td>
              <strong>${esc(log.moduleTitle)}</strong>
              <div class="cell-sub">${esc(log.moduleCode || log.moduleId || 'Evaluation')}</div>
              ${combinedChipsHtml}
            </td>
            <td>${esc(dateStr)}</td>
            <td>
              <span class="${isPassed ? 'score-pass' : 'score-fail'}">${g.latestScore}%</span>
              ${bestNoteHtml}
            </td>
            <td>${this.formatDuration(g.totalDuration)}</td>
            <td>${statusBadge}</td>
            <td>
              <div class="cell-actions">
                <button
                  type="button"
                  id="am-expand-btn-${safeKey}"
                  class="btn-secondary btn-sm am-expand-toggle-btn"
                  onclick="event.stopPropagation(); App.toggleMetricExpand('${safeKey}')"
                  title="Expand inline breakdown"
                >
                  ${isOpen ? '▴ Hide' : '▾ Details'}
                </button>
                <button
                  type="button"
                  class="btn-secondary btn-sm"
                  onclick="event.stopPropagation(); App.downloadSingleTxt('${esc(log.id)}')"
                  title="Download .txt report for latest attempt"
                >
                  📄 .TXT
                </button>
                <button
                  type="button"
                  class="btn-danger btn-sm"
                  onclick="event.stopPropagation(); App.deleteMetric('${esc(log.id)}')"
                  title="Delete latest attempt"
                >
                  🗑️
                </button>
              </div>
            </td>
          </tr>
          <tr id="am-detail-row-${safeKey}" class="am-detail-row ${isOpen ? 'is-open' : ''}">
            <td colspan="${colCount}">
              <div class="am-detail-drawer">
                ${this.renderGroupedDrawerHtml(g)}
              </div>
            </td>
          </tr>
        `;
      });
    } else {
      const sortedLogs = this.sortRecords(filteredLogs, sortBy, sortDir, false);
      sortedLogs.forEach((log) => {
        const safeKey = `row_${this.toSafeDomKey(log.id)}`;
        visibleKeys.push(safeKey);
        const isOpen = Boolean(expandAll || (expandedKeys && expandedKeys.has(safeKey)));
        const score = Number(log.scorePercent) || 0;
        const isPassed = score >= 70;
        const statusBadge = isPassed
          ? '<span class="status-pill passed">PASSED</span>'
          : '<span class="status-pill review">REVIEW</span>';

        const dateStr = new Date(log.timestamp).toLocaleString('en-CA', {
          dateStyle: 'short',
          timeStyle: 'short'
        });

        const meta = this.extractMetricsMeta(log);
        const resolvedAvatarId = (avatarByStudent && avatarByStudent.get((log.studentName || '').trim().toLowerCase()))
          || log.avatarId
          || 'avatar_hijab_teal';
        const studentAvatarSvg = typeof AvatarsService !== 'undefined'
          ? AvatarsService.getSvgHtml(resolvedAvatarId, 28)
          : '';

        const studentCellHtml = isSingleStudent ? '' : `
          <td>
            <button
              type="button"
              class="am-student-link-btn"
              onclick="event.stopPropagation(); App.viewStudentMetrics('${encodeURIComponent(log.studentName)}')"
              title="Filter & open Progress Overview for ${esc(log.studentName)}"
            >
              ${studentAvatarSvg}
              <span>${esc(log.studentName)}</span>
            </button>
          </td>
        `;

        rowsHtml += `
          <tr
            id="am-main-row-${safeKey}"
            class="am-main-row ${isOpen ? 'is-open' : ''}"
            onclick="App.toggleMetricExpand('${safeKey}')"
          >
            ${studentCellHtml}
            <td>
              <strong>${esc(log.moduleTitle)}</strong>
              <div class="cell-sub">${esc(log.moduleCode || log.moduleId || 'Evaluation')}</div>
              ${meta.chipsHtml}
            </td>
            <td>${esc(dateStr)}</td>
            <td>
              <span class="${isPassed ? 'score-pass' : 'score-fail'}">${score}%</span>
              <span class="cell-sub">(${esc(log.correctCount || 0)}/${esc(log.totalQuestions || 0)})</span>
            </td>
            <td>${this.formatDuration(log.durationSeconds)}</td>
            <td>${statusBadge}</td>
            <td>
              <div class="cell-actions">
                <button
                  type="button"
                  id="am-expand-btn-${safeKey}"
                  class="btn-secondary btn-sm am-expand-toggle-btn"
                  onclick="event.stopPropagation(); App.toggleMetricExpand('${safeKey}')"
                  title="Expand inline breakdown"
                >
                  ${isOpen ? '▴ Hide' : '▾ Details'}
                </button>
                <button
                  type="button"
                  class="btn-secondary btn-sm"
                  onclick="event.stopPropagation(); App.downloadSingleTxt('${esc(log.id)}')"
                  title="Download .txt report for this attempt"
                >
                  📄 .TXT
                </button>
                <button
                  type="button"
                  class="btn-danger btn-sm"
                  onclick="event.stopPropagation(); App.deleteMetric('${esc(log.id)}')"
                  title="Delete this evaluation record"
                >
                  🗑️
                </button>
              </div>
            </td>
          </tr>
          <tr id="am-detail-row-${safeKey}" class="am-detail-row ${isOpen ? 'is-open' : ''}">
            <td colspan="${colCount}">
              <div class="am-detail-drawer">
                ${this.renderInlineDetailsHtml(log, true)}
              </div>
            </td>
          </tr>
        `;
      });
    }

    const tableTitleByType = {
      practice_typing: '⌨️ Keyboard Lab Records',
      practice_mouse: '🖱️ Mouse Lab Records',
      quiz: '📝 Module Quiz Records',
      ALL: 'Student Evaluation Records'
    };

    return `
      ${overviewHtml}

      <div class="table-card">
        <div class="table-card-head">
          <div>
            <h3>${tableTitleByType[activeType] || 'Student Evaluation Records'}</h3>
            <span>Click any column header to sort • Click any row or '▾ Details' to expand full results</span>
          </div>

          <div class="am-table-controls">
            ${isSingleStudent ? `<span class="badge badge-info">Filtered by: ${esc(studentFilter)}</span>` : ''}
            <div class="am-seg-toggle" role="group" aria-label="Metrics View Mode">
              <button
                type="button"
                class="am-seg-btn ${effectiveMode === 'grouped' ? 'active' : ''}"
                onclick="App.setMetricViewMode('grouped')"
              >
                🗂️ Grouped
              </button>
              <button
                type="button"
                class="am-seg-btn ${effectiveMode === 'timeline' ? 'active' : ''}"
                onclick="App.setMetricViewMode('timeline')"
              >
                📋 Timeline
              </button>
            </div>
            ${visibleKeys.length > 0 ? `
              <button
                type="button"
                id="am-expand-all-btn"
                class="btn-secondary btn-sm"
                onclick="App.toggleExpandAllMetrics()"
              >
                ${expandAll ? '📁 Collapse All' : '📂 Expand All'}
              </button>
            ` : ''}
          </div>
        </div>

        <div class="table-scroll">
          <table class="metrics-table am-metrics-table">
            <thead>
              <tr>
                ${isSingleStudent ? '' : this.renderSortableTh('Student Profile', 'student', sortBy, sortDir)}
                ${this.renderSortableTh('Module / Lab & Summary', 'module', sortBy, sortDir)}
                ${this.renderSortableTh(effectiveMode === 'grouped' ? 'Last Active' : 'Date & Time', 'date', sortBy, sortDir)}
                ${this.renderSortableTh(effectiveMode === 'grouped' ? 'Latest / Best' : 'Score', 'score', sortBy, sortDir)}
                ${this.renderSortableTh(effectiveMode === 'grouped' ? 'Total Time' : 'Duration', 'duration', sortBy, sortDir)}
                ${this.renderSortableTh('Status', 'status', sortBy, sortDir)}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
};

if (typeof window !== 'undefined') {
  window.AdminMetricsView = AdminMetricsView;
}
