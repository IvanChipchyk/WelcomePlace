/**
 * WelcomePlace - Admin Metrics & Student Progress Analytics View
 * Renders Student Progress Overview Card (with 20-lesson Keyboard mastery heatmap),
 * inline summary chips (WPM, stars, streak, levels, missed quiz items),
 * Grouped-by-Activity vs. Timeline mode, and 1-click inline expandable details.
 */

const AdminMetricsView = {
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

  extractTypingLessonNumber(log) {
    const modId = String((log && log.moduleId) || '');
    const idMatch = modId.match(/lab_typing_(\d+)/i);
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
      const actKey = String(log.moduleTitle || log.moduleId || 'evaluation').trim().toLowerCase();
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

  renderStudentOverviewCard(studentName, allStudentLogs, avatarSvg, currentStatusFilter) {
    const esc = this.escapeHtml;
    const logs = Array.isArray(allStudentLogs) ? allStudentLogs : [];
    const totalAttempts = logs.length;
    const totalSeconds = logs.reduce((sum, l) => sum + (Number(l.durationSeconds) || 0), 0);

    let lastActiveStr = 'No activity recorded yet';
    if (logs.length > 0) {
      const sorted = [...logs].sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
      lastActiveStr = new Date(sorted[0].timestamp).toLocaleString('en-CA', {
        dateStyle: 'short',
        timeStyle: 'short'
      });
    }

    // 1. Keyboard Lab stats & 20-lesson heatmap
    const typingLogs = logs.filter(l => this.classifyActivity(l) === 'typing');
    const heatmapBest = new Map();
    let wpmSum = 0;
    let wpmCount = 0;
    let bestWpm = 0;
    let typingAccSum = 0;

    typingLogs.forEach((l) => {
      const score = Number(l.scorePercent) || 0;
      typingAccSum += score;
      const meta = this.extractMetricsMeta(l);
      if (meta.wpm !== null) {
        wpmSum += meta.wpm;
        wpmCount += 1;
        if (meta.wpm > bestWpm) bestWpm = meta.wpm;
      }

      const lessonNum = this.extractTypingLessonNumber(l);
      if (lessonNum && lessonNum >= 1 && lessonNum <= 20) {
        const prev = heatmapBest.get(lessonNum);
        const stars = meta.stars || 0;
        if (!prev || score > prev.score || (score === prev.score && stars > prev.stars)) {
          heatmapBest.set(lessonNum, {
            score,
            wpm: meta.wpm,
            stars,
            title: l.moduleTitle || `Lesson ${lessonNum}`
          });
        }
      }
    });

    let typingPassedLessons = 0;
    let totalBestStars = 0;
    let heatmapHtml = '';
    for (let i = 1; i <= 20; i++) {
      const rec = heatmapBest.get(i);
      if (!rec) {
        heatmapHtml += `<span class="am-heat-tile is-empty" title="Lesson ${i}: Not attempted yet">${i}</span>`;
      } else {
        const pass = rec.score >= 70;
        if (pass) typingPassedLessons += 1;
        totalBestStars += rec.stars || 0;
        const tip = `${rec.title} — Best: ${rec.score}%${rec.wpm !== null ? ` • ${rec.wpm} WPM` : ''}${rec.stars ? ` • ${rec.stars}★` : ''}. Click to filter.`;
        heatmapHtml += `
          <button
            type="button"
            class="am-heat-tile ${pass ? 'is-pass' : 'is-review'}"
            title="${esc(tip)}"
            onclick="App.filterMetricsByLesson('${i}.')"
          >${i}</button>
        `;
      }
    }

    const avgTypingAcc = typingLogs.length ? Math.round(typingAccSum / typingLogs.length) : 0;
    const avgWpm = wpmCount ? Math.round(wpmSum / wpmCount) : 0;

    // 2. Mouse Lab stats
    const mouseLogs = logs.filter(l => this.classifyActivity(l) === 'mouse');
    const uniqueMouseTracks = new Set(mouseLogs.map(l => String(l.moduleId || l.moduleTitle || '').toLowerCase())).size;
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
              <span class="am-cat-count">${typingPassedLessons}/20 passed</span>
            </div>
            <div class="am-cat-metrics">
              <span>Avg: <strong>${wpmCount ? `${avgWpm} WPM` : '—'}</strong></span>
              <span>Best: <strong>${bestWpm ? `${bestWpm} WPM` : '—'}</strong></span>
              <span>Acc: <strong>${typingLogs.length ? `${avgTypingAcc}%` : '—'}</strong></span>
              <span>Stars: <strong>★ ${totalBestStars}</strong></span>
            </div>
            <div class="am-lesson-heatmap">${heatmapHtml}</div>
          </div>

          <div class="am-cat-card">
            <div class="am-cat-top">
              <span class="am-cat-title">🖱️ Mouse Lab</span>
              <span class="am-cat-count">${uniqueMouseTracks}/6 tracks</span>
            </div>
            <div class="am-cat-metrics">
              <span>Completed: <strong>${mouseLogs.length} run(s)</strong></span>
              <span>Avg Score: <strong>${mouseLogs.length ? `${avgMouseScore}%` : '—'}</strong></span>
              <span>Time: <strong>${this.formatDuration(mouseTime)}</strong></span>
            </div>
            <div class="text-xs text-muted">
              Tracks mastered are recorded automatically upon finishing all levels in Mouse Precision Studio.
            </div>
          </div>

          <div class="am-cat-card">
            <div class="am-cat-top">
              <span class="am-cat-title">📝 Module Quizzes</span>
              <span class="am-cat-count">${quizPassed}/${quizLogs.length} passed</span>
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
    studentFilter,
    statusFilter,
    viewMode,
    expandAll,
    expandedKeys,
    avatarByStudent
  }) {
    const esc = this.escapeHtml;
    const isSingleStudent = studentFilter && studentFilter !== 'ALL';
    const effectiveMode = viewMode === 'auto'
      ? (isSingleStudent ? 'grouped' : 'timeline')
      : viewMode;

    // Overview Card when a single student is selected
    let overviewHtml = '';
    if (isSingleStudent) {
      const avId = (avatarByStudent && avatarByStudent.get(studentFilter.trim().toLowerCase())) || 'avatar_hijab_teal';
      const avSvg = typeof AvatarsService !== 'undefined' ? AvatarsService.getSvgHtml(avId, 52) : '';
      overviewHtml = this.renderStudentOverviewCard(studentFilter, allStudentLogs, avSvg, statusFilter);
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
      const groups = this.groupLogsByActivity(filteredLogs);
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
      filteredLogs.forEach((log) => {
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

    return `
      ${overviewHtml}

      <div class="table-card">
        <div class="table-card-head">
          <div>
            <h3>Student Evaluation Records</h3>
            <span>Click any row or '▾ Details' to expand full results right here</span>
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
                ${isSingleStudent ? '' : '<th>Student Profile</th>'}
                <th>Module / Lab &amp; Summary</th>
                <th>${effectiveMode === 'grouped' ? 'Last Active' : 'Date & Time'}</th>
                <th>${effectiveMode === 'grouped' ? 'Latest / Best' : 'Score'}</th>
                <th>${effectiveMode === 'grouped' ? 'Total Time' : 'Duration'}</th>
                <th>Status</th>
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
