/**
 * WelcomePlace - Admin Analytics Charts & Day-to-Day Comparison
 * Strictly per-student daily charts (1 day = 1 point), per-activity date comparisons,
 * Single-Day breakdowns, and Per-Activity Date A vs Date B comparison matrices.
 */

const AdminChartsView = {
  escapeHtml(str) {
    if (typeof AdminMetricsView !== 'undefined' && AdminMetricsView.escapeHtml) {
      return AdminMetricsView.escapeHtml(str);
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  formatDuration(seconds) {
    if (typeof AdminMetricsView !== 'undefined' && AdminMetricsView.formatDuration) {
      return AdminMetricsView.formatDuration(seconds);
    }
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m ${s}s`;
  },

  getLocalDateKey(timestamp) {
    if (!timestamp) return 'unknown';
    const d = new Date(timestamp);
    if (Number.isNaN(d.getTime())) return 'unknown';
    try {
      const ca = d.toLocaleDateString('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      if (/^\d{4}-\d{2}-\d{2}$/.test(ca)) return ca;
    } catch (e) { }
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  formatTimeShort(timestamp) {
    if (!timestamp) return '';
    const d = new Date(timestamp);
    if (Number.isNaN(d.getTime())) return '';
    try {
      return d.toLocaleTimeString('en-CA', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    } catch (e) {
      return d.toISOString().slice(11, 16);
    }
  },

  getLogKey(log, idx = 0) {
    if (log && log.id) return String(log.id);
    return `${log && log.studentName || 's'}::${log && log.moduleId || 'm'}::${log && log.timestamp || idx}`;
  },

  getActivityKey(log) {
    const modId = String((log && log.moduleId) || '').trim();
    if (modId && typeof TypingTrainer !== 'undefined' && Array.isArray(TypingTrainer.lessons)) {
      const norm = modId.toLowerCase();
      const matched = TypingTrainer.lessons.find(
        l => l && l.id && (`lab_typing_${l.id}`).toLowerCase() === norm
      );
      if (matched) return `Keyboard Lab: ${matched.title}`;
    }
    return String((log && (log.moduleTitle || log.moduleId)) || 'Evaluation').trim();
  },

  extractWpm(log) {
    const details = Array.isArray(log && log.details) ? log.details : [];
    const wpmItem = details.find(d => d && (d.qId === 'wpm' || d.type === 'speed'));
    if (!wpmItem || wpmItem.userAnswer == null) return null;
    const m = String(wpmItem.userAnswer).match(/(\d+(?:\.\d+)?)/);
    return m ? Math.round(Number(m[1])) : null;
  },

  classify(log) {
    if (typeof AdminMetricsView !== 'undefined' && AdminMetricsView.classifyActivity) {
      return AdminMetricsView.classifyActivity(log);
    }
    const modId = String((log && log.moduleId) || '');
    const modCode = String((log && log.moduleCode) || '');
    if (modId.startsWith('lab_typing') || modCode === 'LAB_KEYBOARD_STAMINA') return 'typing';
    if (modId.startsWith('lab_mouse') || modCode === 'LAB_MOUSE_PRECISION') return 'mouse';
    return 'quiz';
  },

  getActivityOptions(logs) {
    const map = new Map();
    const orderRank = { mouse: 1, typing: 2, quiz: 3 };

    (Array.isArray(logs) ? logs : []).forEach((log) => {
      const title = this.getActivityKey(log);
      const norm = title.toLowerCase();
      if (!map.has(norm)) {
        map.set(norm, {
          key: title,
          title,
          category: this.classify(log),
          daysSet: new Set(),
          attempts: 0
        });
      }
      const entry = map.get(norm);
      entry.attempts += 1;
      const dKey = this.getLocalDateKey(log.timestamp);
      if (dKey !== 'unknown') entry.daysSet.add(dKey);
    });

    return Array.from(map.values())
      .map(e => ({
        key: e.key,
        title: e.title,
        category: e.category,
        daysCount: e.daysSet.size,
        attempts: e.attempts
      }))
      .sort((a, b) => {
        const ra = orderRank[a.category] || 9;
        const rb = orderRank[b.category] || 9;
        if (ra !== rb) return ra - rb;
        return a.title.localeCompare(b.title);
      });
  },

  filterByActivity(logs, chartActivity) {
    if (!chartActivity || chartActivity === 'ALL') return Array.isArray(logs) ? logs : [];
    const target = String(chartActivity).trim().toLowerCase();
    return (Array.isArray(logs) ? logs : []).filter(
      l => this.getActivityKey(l).toLowerCase() === target
    );
  },

  summarizeBucket(label, key, logs) {
    const list = Array.isArray(logs) ? logs : [];
    const attempts = list.length;
    const passedCount = list.filter(l => (Number(l.scorePercent) || 0) >= 70).length;
    const totalSeconds = list.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);
    const avgScore = attempts > 0
      ? Math.round(list.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / attempts)
      : 0;

    let wpmSum = 0;
    let wpmCount = 0;
    let bestWpm = 0;
    let typingCount = 0;
    let mouseCount = 0;
    let quizCount = 0;

    list.forEach((l) => {
      const cat = this.classify(l);
      if (cat === 'typing') typingCount += 1;
      else if (cat === 'mouse') mouseCount += 1;
      else quizCount += 1;

      const wpm = this.extractWpm(l);
      if (wpm !== null) {
        wpmSum += wpm;
        wpmCount += 1;
        if (wpm > bestWpm) bestWpm = wpm;
      }
    });

    return {
      key,
      label,
      shortLabel: label,
      attempts,
      passedCount,
      passRate: attempts > 0 ? Math.round((passedCount / attempts) * 100) : 0,
      totalSeconds,
      totalMinutes: Number((totalSeconds / 60).toFixed(1)),
      avgScore,
      avgWpm: wpmCount > 0 ? Math.round(wpmSum / wpmCount) : null,
      bestWpm: wpmCount > 0 ? bestWpm : null,
      wpmCount,
      typingCount,
      mouseCount,
      quizCount
    };
  },

  extractSessions(logs, gapMinutes = 45) {
    const dayMap = new Map();
    const sessionByLogKey = new Map();
    const gapMs = gapMinutes * 60 * 1000;

    (Array.isArray(logs) ? logs : []).forEach((log, idx) => {
      const dateKey = this.getLocalDateKey(log.timestamp);
      if (!dayMap.has(dateKey)) dayMap.set(dateKey, []);
      dayMap.get(dateKey).push({ log, idx });
    });

    const days = [];
    const sortedKeys = Array.from(dayMap.keys()).sort((a, b) => {
      if (a === 'unknown') return 1;
      if (b === 'unknown') return -1;
      return b.localeCompare(a); // newest day first
    });

    sortedKeys.forEach((dateKey) => {
      const entries = dayMap.get(dateKey).slice().sort((a, b) => {
        return new Date(a.log.timestamp || 0) - new Date(b.log.timestamp || 0);
      });

      const sessionGroups = [];
      let current = [];
      let prevTime = null;

      entries.forEach((entry) => {
        const ts = new Date(entry.log.timestamp || 0).getTime();
        if (current.length > 0 && prevTime !== null && !Number.isNaN(ts) && (ts - prevTime) > gapMs) {
          sessionGroups.push(current);
          current = [];
        }
        current.push(entry);
        if (!Number.isNaN(ts)) prevTime = ts;
      });
      if (current.length > 0) sessionGroups.push(current);

      const sessions = sessionGroups.map((grp, sIdx) => {
        const sessionKey = `${dateKey}#${sIdx + 1}`;
        const sLogs = grp.map(e => e.log);
        grp.forEach(e => {
          sessionByLogKey.set(this.getLogKey(e.log, e.idx), sessionKey);
        });
        const startTime = this.formatTimeShort(sLogs[0].timestamp);
        const endTime = this.formatTimeShort(sLogs[sLogs.length - 1].timestamp);
        const summary = this.summarizeBucket(
          `${dateKey} • Session ${sIdx + 1}`,
          sessionKey,
          sLogs
        );
        return {
          ...summary,
          dateKey,
          sessionKey,
          index: sIdx + 1,
          startTime,
          endTime,
          label: startTime === endTime
            ? `Session ${sIdx + 1} (${startTime || 'All'})`
            : `Session ${sIdx + 1} (${startTime}–${endTime})`,
          logs: sLogs
        };
      });

      const dayLogs = entries.map(e => e.log);
      const daySummary = this.summarizeBucket(dateKey, dateKey, dayLogs);
      days.push({
        ...daySummary,
        dateKey,
        logs: dayLogs,
        sessions
      });
    });

    return { days, sessionByLogKey };
  },

  matchesDateFilter(log, filterValue, extracted, logIdx = 0) {
    if (!filterValue || filterValue === 'ALL') return true;
    if (filterValue.startsWith('day:')) {
      const targetDay = filterValue.slice(4);
      return this.getLocalDateKey(log.timestamp) === targetDay;
    }
    if (filterValue.startsWith('session:')) {
      const targetSession = filterValue.slice(8);
      if (!extracted || !extracted.sessionByLogKey) return false;
      const mapped = extracted.sessionByLogKey.get(this.getLogKey(log, logIdx));
      return mapped === targetSession;
    }
    return true;
  },

  renderStudentChartPrompt({ studentsList, allLogs, avatarByStudent, activeType }) {
    const esc = this.escapeHtml;
    const names = Array.from(new Set([
      ...(studentsList || []).map(s => s.nickname),
      ...(allLogs || []).map(l => l.studentName).filter(Boolean)
    ])).sort();

    if (names.length === 0) return '';

    const pillsHtml = names.map((name) => {
      const sLogs = (allLogs || []).filter(l => (l.studentName || '').toLowerCase() === name.toLowerCase());
      const daysCount = new Set(
        sLogs.map(l => this.getLocalDateKey(l.timestamp)).filter(k => k !== 'unknown')
      ).size;
      const avId = (avatarByStudent && avatarByStudent.get(name.trim().toLowerCase())) || 'avatar_hijab_teal';
      const avSvg = typeof AvatarsService !== 'undefined' ? AvatarsService.getSvgHtml(avId, 24) : '';

      return `
        <button
          type="button"
          class="am-student-pill-btn"
          onclick="App.viewStudentCategoryMetrics('${encodeURIComponent(name)}', '${esc(activeType || 'ALL')}')"
          title="Open daily chart & activity comparison for ${esc(name)}"
        >
          ${avSvg}
          <span>${esc(name)}</span>
          <span class="am-student-pill-meta">${daysCount}d • ${sLogs.length}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="am-student-chart-picker">
        <h3>📈 Select a Student to View Individual Daily Progress &amp; Compare Dates</h3>
        <div class="am-chart-sub">
          Charts track each learner individually (1 day = 1 point) and let you compare the exact same Mouse, Keyboard, or Quiz activity across dates.
        </div>
        <div class="am-student-pill-row">${pillsHtml}</div>
      </div>
    `;
  },

  buildDualMetricSvg({ points, showTime, showAcc, showWpm, isBarGrouped = false }) {
    const esc = this.escapeHtml;
    const W = 760;
    const H = 268;
    const padL = 48;
    const padR = 46;
    const padT = 30;
    const padB = 48;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const safePoints = Array.isArray(points) ? points : [];
    if (safePoints.length === 0) {
      return '<div class="empty-state text-sm">No chart data points to plot.</div>';
    }

    const compactDateLabels = safePoints.length > 8;
    const maxMinRaw = Math.max(...safePoints.map(p => p.totalMinutes || 0), 0);
    const maxMin = Math.max(5, Math.ceil(maxMinRaw * 1.2));
    const maxWpmRaw = Math.max(...safePoints.map(p => p.avgWpm || 0), 0);
    const maxWpm = Math.max(20, Math.ceil(maxWpmRaw * 1.25));

    let gridSvg = '';
    for (let i = 0; i <= 4; i++) {
      const pct = i * 25;
      const y = padT + plotH - (pct / 100) * plotH;
      const leftVal = showTime ? `${Math.round((pct / 100) * maxMin)}m` : (showWpm ? `${Math.round((pct / 100) * maxWpm)}` : `${pct}%`);
      gridSvg += `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1" />
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#64748b">${leftVal}</text>
      `;
      if (showAcc && showTime) {
        gridSvg += `
          <text x="${W - padR + 8}" y="${(y + 4).toFixed(1)}" text-anchor="start" font-size="10.5" fill="#059669">${pct}%</text>
        `;
      }
    }

    const count = safePoints.length;
    const slotW = plotW / count;
    const singleCenter = count === 1;

    let barsSvg = '';
    const accCoords = [];
    const wpmCoords = [];
    let labelsSvg = '';

    safePoints.forEach((pt, idx) => {
      const cx = singleCenter ? (padL + plotW / 2) : (padL + slotW * idx + slotW / 2);
      const durText = this.formatDuration(pt.totalSeconds);
      const tipText = `${pt.label}: ${pt.attempts} attempt(s), ${durText}, Avg ${pt.avgScore}%${pt.avgWpm !== null ? `, ${pt.avgWpm} WPM` : ''}`;

      if (isBarGrouped) {
        const subCount = (showTime ? 1 : 0) + (showAcc ? 1 : 0) + (showWpm && pt.avgWpm !== null ? 1 : 0) || 1;
        const barW = Math.min(28, Math.max(12, (slotW * 0.7) / subCount));
        const totalGroupW = barW * subCount + (subCount - 1) * 5;
        let offset = cx - totalGroupW / 2;

        if (showTime) {
          const bh = Math.max(4, ((pt.totalMinutes || 0) / maxMin) * plotH);
          const by = padT + plotH - bh;
          barsSvg += `
            <rect class="am-chart-bar" x="${offset.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="#6366f1">
              <title>${esc(tipText)}</title>
            </rect>
            <text x="${(offset + barW / 2).toFixed(1)}" y="${(by - 6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#4338ca">${pt.totalMinutes}m</text>
          `;
          offset += barW + 5;
        }
        if (showAcc) {
          const bh = Math.max(4, ((pt.avgScore || 0) / 100) * plotH);
          const by = padT + plotH - bh;
          barsSvg += `
            <rect class="am-chart-bar" x="${offset.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="#10b981">
              <title>${esc(tipText)}</title>
            </rect>
            <text x="${(offset + barW / 2).toFixed(1)}" y="${(by - 6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#047857">${pt.avgScore}%</text>
          `;
          offset += barW + 5;
        }
        if (showWpm && pt.avgWpm !== null) {
          const bh = Math.max(4, ((pt.avgWpm || 0) / maxWpm) * plotH);
          const by = padT + plotH - bh;
          barsSvg += `
            <rect class="am-chart-bar" x="${offset.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="#f59e0b">
              <title>${esc(tipText)}</title>
            </rect>
            <text x="${(offset + barW / 2).toFixed(1)}" y="${(by - 6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#b45309">${pt.avgWpm}w</text>
          `;
        }
      } else {
        if (showTime) {
          const barW = Math.min(44, Math.max(16, slotW * 0.42));
          const bh = Math.max(5, ((pt.totalMinutes || 0) / maxMin) * plotH);
          const bx = cx - barW / 2;
          const by = padT + plotH - bh;
          const insideBar = bh >= 24;
          const timeLabelY = insideBar ? (by + 14) : (by - 6);
          const timeLabelFill = insideBar ? '#ffffff' : '#4338ca';
          barsSvg += `
            <rect class="am-chart-bar" x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="5" fill="#6366f1" opacity="0.88">
              <title>${esc(tipText)}</title>
            </rect>
            <text x="${cx.toFixed(1)}" y="${timeLabelY.toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="${timeLabelFill}">${pt.totalMinutes}m</text>
          `;
        }

        if (showAcc) {
          const ay = padT + plotH - ((pt.avgScore || 0) / 100) * plotH;
          accCoords.push({ x: cx, y: ay, val: `${pt.avgScore}%`, tip: tipText });
        }

        if (showWpm && pt.avgWpm !== null) {
          const wy = padT + plotH - ((pt.avgWpm || 0) / maxWpm) * plotH;
          wpmCoords.push({ x: cx, y: wy, val: `${pt.avgWpm}w`, tip: tipText });
        }
      }

      const rawLabel = String(pt.label || '');
      const displayLabel = compactDateLabels && /^\d{4}-\d{2}-\d{2}$/.test(rawLabel)
        ? rawLabel.slice(5)
        : rawLabel.slice(0, 16);
      labelsSvg += `
        <text x="${cx.toFixed(1)}" y="${H - 24}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">${esc(displayLabel)}</text>
        <text x="${cx.toFixed(1)}" y="${H - 9}" text-anchor="middle" font-size="9.5" fill="#64748b">${pt.attempts} att • ${durText}</text>
      `;
    });

    let linesSvg = '';
    if (!isBarGrouped && accCoords.length > 0) {
      if (accCoords.length > 1) {
        const ptsAttr = accCoords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
        linesSvg += `<polyline fill="none" stroke="#10b981" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${ptsAttr}" />`;
      }
      accCoords.forEach((c) => {
        linesSvg += `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="#10b981" stroke="#ffffff" stroke-width="1.6">
            <title>${esc(c.tip)}</title>
          </circle>
          <text x="${c.x.toFixed(1)}" y="${(c.y - 9).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#047857">${c.val}</text>
        `;
      });
    }

    if (!isBarGrouped && wpmCoords.length > 0) {
      if (wpmCoords.length > 1) {
        const ptsAttr = wpmCoords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
        linesSvg += `<polyline fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="5,4" points="${ptsAttr}" />`;
      }
      const maxYLabel = padT + plotH - 4;
      wpmCoords.forEach((c) => {
        const ly = Math.min(maxYLabel, c.y + 14);
        linesSvg += `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.2" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5">
            <title>${esc(c.tip)}</title>
          </circle>
          <text x="${c.x.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#b45309">${c.val}</text>
        `;
      });
    }

    return `
      <div class="am-svg-wrap">
        <svg class="am-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Student Progress Chart">
          ${gridSvg}
          ${barsSvg}
          ${linesSvg}
          ${labelsSvg}
        </svg>
      </div>
    `;
  },

  renderActivitySelectHtml(activityOptions, chartActivity, labelText = '🎯 Chart Activity:') {
    const esc = this.escapeHtml;
    if (!activityOptions || activityOptions.length === 0) return '';
    return `
      <div class="am-activity-filter-bar">
        <div class="filter-group">
          <label class="filter-label">${labelText}</label>
          <select class="admin-filter-select" onchange="App.setMetricChartActivity(this.value)">
            <option value="ALL" ${(!chartActivity || chartActivity === 'ALL') ? 'selected' : ''}>All in Current View (${activityOptions.length} activities)</option>
            ${activityOptions.map(opt => `
              <option value="${esc(opt.key)}" ${String(chartActivity || '').toLowerCase() === opt.key.toLowerCase() ? 'selected' : ''}>
                ${esc(opt.title)} (${opt.daysCount}d • ${opt.attempts} att)
              </option>
            `).join('')}
          </select>
        </div>
        ${chartActivity && chartActivity !== 'ALL' ? `
          <button type="button" class="btn-secondary btn-sm" onclick="App.setMetricChartActivity('ALL')">
            ✕ Show All Activities
          </button>
        ` : ''}
      </div>
    `;
  },

  renderAllPeriodChart({ studentName, logs, activityOptions, activeType, chartActivity, chartMetric, canCompare }) {
    const esc = this.escapeHtml;
    const extracted = this.extractSessions(logs);
    // Strictly 1 day = 1 data point (oldest -> newest)
    const points = extracted.days.slice().reverse().filter(d => d.dateKey !== 'unknown');

    const activeLabel = (chartActivity && chartActivity !== 'ALL')
      ? chartActivity
      : (activeType === 'practice_typing' ? 'Keyboard Lab' : activeType === 'practice_mouse' ? 'Mouse Lab' : activeType === 'quiz' ? 'Quizzes' : 'All Activities');

    const subtitle = points.length <= 1
      ? `1 practice day recorded for ${esc(activeLabel)} — each date appears as 1 daily bar`
      : `Daily trend across ${points.length} practice day(s) for ${esc(activeLabel)} (1 day = 1 point)`;

    const hasWpm = points.some(p => p.avgWpm !== null);
    const activeMetric = (chartMetric === 'wpm' && !hasWpm) ? 'combined' : (chartMetric || 'combined');
    const showTime = activeMetric === 'combined' || activeMetric === 'time';
    const showAcc = activeMetric === 'combined' || activeMetric === 'accuracy';
    const showWpm = hasWpm && (activeMetric === 'combined' || activeMetric === 'wpm');

    const totalSec = logs.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);
    const avgAcc = logs.length ? Math.round(logs.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / logs.length) : 0;
    const overallWpmPts = points.filter(p => p.avgWpm !== null);
    const overallWpm = overallWpmPts.length
      ? Math.round(overallWpmPts.reduce((s, p) => s + p.avgWpm, 0) / overallWpmPts.length)
      : null;

    let deltaHtml = '';
    if (points.length >= 2) {
      const accDiff = points[points.length - 1].avgScore - points[0].avgScore;
      const sign = accDiff > 0 ? `+${accDiff}%` : `${accDiff}%`;
      deltaHtml = `<span>First → Latest Day Accuracy: <strong>${sign}</strong></span>`;
    }

    const metricPills = [
      { key: 'combined', label: '📊 Combined' },
      { key: 'time', label: '🕒 Time' },
      { key: 'accuracy', label: '🎯 Accuracy' }
    ];
    if (hasWpm) metricPills.push({ key: 'wpm', label: '⚡ WPM' });

    const svgHtml = this.buildDualMetricSvg({ points, showTime, showAcc, showWpm, isBarGrouped: false });

    return `
      <div class="am-chart-card">
        <div class="am-chart-head">
          <div>
            <h3>📈 ${esc(studentName)} — Daily Progress (${esc(activeLabel)})</h3>
            <div class="am-chart-sub">${subtitle}</div>
          </div>

          <div class="am-chart-controls">
            <div class="am-seg-toggle" role="group" aria-label="Chart Metric">
              ${metricPills.map(p => `
                <button
                  type="button"
                  class="am-seg-btn ${activeMetric === p.key ? 'active' : ''}"
                  onclick="App.setMetricChartMetric('${p.key}')"
                >${p.label}</button>
              `).join('')}
            </div>
            ${canCompare ? `
              <button
                type="button"
                class="btn-secondary btn-sm"
                onclick="App.toggleMetricCompareMode(true)"
              >
                ⚖️ Compare Dates
              </button>
            ` : ''}
          </div>
        </div>

        ${this.renderActivitySelectHtml(activityOptions, chartActivity)}

        <div class="am-chart-legend">
          ${showTime ? '<span class="am-legend-item"><span class="am-legend-dot is-time"></span>Practice Time (min)</span>' : ''}
          ${showAcc ? '<span class="am-legend-item"><span class="am-legend-dot is-acc"></span>Avg Accuracy (%)</span>' : ''}
          ${showWpm ? '<span class="am-legend-item"><span class="am-legend-dot is-wpm"></span>Avg WPM</span>' : ''}
        </div>

        ${svgHtml}

        <div class="am-chart-summary-strip">
          <span>📅 Active Days: <strong>${points.length}</strong></span>
          <span>🕒 Total Practice Time: <strong>${this.formatDuration(totalSec)}</strong></span>
          <span>🎯 Avg Accuracy: <strong>${avgAcc}%</strong></span>
          ${overallWpm !== null ? `<span>⚡ Avg Speed: <strong>${overallWpm} WPM</strong></span>` : ''}
          ${deltaHtml}
        </div>
      </div>
    `;
  },

  renderSingleDayChart({ studentName, logs, activityOptions, dateFilter, chartActivity, canCompare }) {
    const esc = this.escapeHtml;
    const list = Array.isArray(logs) ? logs : [];
    const labelStr = dateFilter.startsWith('session:')
      ? dateFilter.slice(8).replace('#', ' • Session ')
      : dateFilter.slice(4);

    // Group selected day's logs by activity (1 bar per distinct activity on that day)
    const byActivity = new Map();
    list.forEach((l) => {
      const k = this.getActivityKey(l);
      if (!byActivity.has(k)) byActivity.set(k, []);
      byActivity.get(k).push(l);
    });
    const points = Array.from(byActivity.entries()).map(([title, aLogs]) => (
      this.summarizeBucket(title.replace(/^(Mouse Lab|Keyboard Lab):\s*/i, ''), title, aLogs)
    ));

    const hasWpm = points.some(p => p.avgWpm !== null);
    const totalSec = list.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);
    const avgAcc = list.length ? Math.round(list.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / list.length) : 0;

    const svgHtml = this.buildDualMetricSvg({
      points,
      showTime: true,
      showAcc: true,
      showWpm: hasWpm,
      isBarGrouped: false
    });

    return `
      <div class="am-chart-card">
        <div class="am-chart-head">
          <div>
            <h3>📅 ${esc(studentName)} — ${esc(labelStr)}${chartActivity && chartActivity !== 'ALL' ? ` (${esc(chartActivity)})` : ''}</h3>
            <div class="am-chart-sub">
              ${points.length} activity(ies) on this date • Total: ${this.formatDuration(totalSec)} • Avg: ${avgAcc}%
            </div>
          </div>

          <div class="am-chart-controls">
            ${canCompare ? `
              <button type="button" class="btn-secondary btn-sm" onclick="App.toggleMetricCompareMode(true)">
                ⚖️ Compare with Another Date
              </button>
            ` : ''}
            <button type="button" class="btn-secondary btn-sm" onclick="App.setMetricFilter('date', 'ALL')">
              ← All Dates Daily Trend
            </button>
          </div>
        </div>

        ${this.renderActivitySelectHtml(activityOptions, chartActivity)}

        <div class="am-chart-legend">
          <span class="am-legend-item"><span class="am-legend-dot is-time"></span>Practice Time (min)</span>
          <span class="am-legend-item"><span class="am-legend-dot is-acc"></span>Accuracy (%)</span>
          ${hasWpm ? '<span class="am-legend-item"><span class="am-legend-dot is-wpm"></span>WPM</span>' : ''}
        </div>

        ${svgHtml}
      </div>
    `;
  },

  renderPerActivityComparisonMatrix(dayALogs, dayBLogs, dayALabel, dayBLabel) {
    const esc = this.escapeHtml;
    const allActivities = this.getActivityOptions([...dayALogs, ...dayBLogs]);
    if (allActivities.length === 0) return '';

    const fmtInlineDelta = (diff, suffix, isTime = false) => {
      if (diff === null) return '<span class="am-delta-inline-flat">—</span>';
      if (diff === 0) return `<span class="am-delta-inline-flat">0${suffix}</span>`;
      const cls = diff > 0 ? 'am-delta-inline-up' : 'am-delta-inline-down';
      const sign = diff > 0 ? '+' : '-';
      const txt = isTime ? `${sign}${this.formatDuration(Math.abs(diff))}` : `${diff > 0 ? '↗ +' : '↘ '}${diff}${suffix}`;
      return `<span class="${cls}">${txt}</span>`;
    };

    const rowsHtml = allActivities.map((act) => {
      const aLogs = this.filterByActivity(dayALogs, act.key);
      const bLogs = this.filterByActivity(dayBLogs, act.key);
      const sumA = aLogs.length ? this.summarizeBucket(dayALabel, dayALabel, aLogs) : null;
      const sumB = bLogs.length ? this.summarizeBucket(dayBLabel, dayBLabel, bLogs) : null;

      const cellStr = (sum) => {
        if (!sum) return '<span class="text-muted">—</span>';
        const wpmPart = sum.avgWpm !== null ? ` • ${sum.avgWpm} WPM` : '';
        return `<strong>${this.formatDuration(sum.totalSeconds)}</strong> • ${sum.avgScore}%${wpmPart}`;
      };

      const timeDiff = (sumA && sumB) ? (sumB.totalSeconds - sumA.totalSeconds) : null;
      const accDiff = (sumA && sumB) ? (sumB.avgScore - sumA.avgScore) : null;

      return `
        <tr class="am-matrix-row" onclick="App.setMetricChartActivity('${esc(act.key)}')" title="Click to focus chart on ${esc(act.title)}">
          <td><strong>${esc(act.title)}</strong></td>
          <td>${cellStr(sumA)}</td>
          <td>${cellStr(sumB)}</td>
          <td>${fmtInlineDelta(timeDiff, '', true)}</td>
          <td>${fmtInlineDelta(accDiff, '%', false)}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="table-scroll am-compare-table-wrap">
        <table class="metrics-table">
          <thead>
            <tr>
              <th>Activity (Click to isolate chart)</th>
              <th>${esc(dayALabel)}</th>
              <th>${esc(dayBLabel)}</th>
              <th>Δ Time</th>
              <th>Δ Accuracy</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  },

  renderComparisonPanel({ studentName, scopedLogs, allCategoryLogs, activityOptions, chartActivity, compareDays }) {
    const esc = this.escapeHtml;
    const allExtracted = this.extractSessions(allCategoryLogs);
    let candidateDays = allExtracted.days.filter(d => d.dateKey !== 'unknown');
    let unitLabel = 'Date';

    // If all attempts are on 1 day with >= 2 sessions, compare sessions!
    if (candidateDays.length === 1 && candidateDays[0].sessions.length >= 2) {
      candidateDays = candidateDays[0].sessions.slice().reverse();
      unitLabel = 'Session';
    }

    if (candidateDays.length < 2) {
      return `
        <div class="am-chart-card">
          <div class="am-chart-head">
            <div>
              <h3>⚖️ ${esc(studentName)} — Date-to-Date Comparison</h3>
              <div class="am-chart-sub">At least 2 separate dates or sessions are needed to compare ${esc(studentName)}.</div>
            </div>
            <button type="button" class="btn-secondary btn-sm" onclick="App.toggleMetricCompareMode(false)">✕ Close Comparison</button>
          </div>
        </div>
      `;
    }

    // Build summaries scoped to selected chartActivity across each candidate date/session
    const candidates = candidateDays.map((c) => {
      const cLogs = unitLabel === 'Session'
        ? this.filterByActivity(c.logs, chartActivity)
        : this.filterByActivity(c.logs, chartActivity);
      return this.summarizeBucket(c.label, c.key, cLogs);
    });

    const byKey = new Map(candidates.map(c => [c.key, c]));
    let selectedKeys = (Array.isArray(compareDays) ? compareDays : []).filter(k => byKey.has(k));
    if (selectedKeys.length < 2) {
      selectedKeys = [candidates[1].key, candidates[0].key];
    }

    const dayAKey = selectedKeys[0];
    const dayBKey = selectedKeys[1];
    const dayA = byKey.get(dayAKey);
    const dayB = byKey.get(dayBKey);

    const timeDiff = dayB.totalSeconds - dayA.totalSeconds;
    const accDiff = dayB.avgScore - dayA.avgScore;
    const attDiff = dayB.attempts - dayA.attempts;
    const hasWpmPair = dayA.avgWpm !== null && dayB.avgWpm !== null;
    const thirdDiff = hasWpmPair ? (dayB.avgWpm - dayA.avgWpm) : (dayB.passRate - dayA.passRate);

    const fmtDeltaPill = (diff, suffix) => {
      const cls = diff > 0 ? 'is-up' : (diff < 0 ? 'is-down' : 'is-flat');
      const arrow = diff > 0 ? '↗ +' : (diff < 0 ? '↘ ' : '');
      return `<span class="am-delta-pill ${cls}">${arrow}${diff}${suffix}</span>`;
    };

    const timeSign = timeDiff >= 0 ? '+' : '-';
    const timeDiffStr = `${timeSign}${this.formatDuration(Math.abs(timeDiff))}`;
    const timeCls = timeDiff > 0 ? 'is-up' : (timeDiff < 0 ? 'is-down' : 'is-flat');

    const selectedBuckets = selectedKeys.map(k => byKey.get(k)).filter(Boolean);
    const hasAnyWpm = selectedBuckets.some(b => b.avgWpm !== null);
    const groupedSvg = this.buildDualMetricSvg({
      points: selectedBuckets,
      showTime: true,
      showAcc: true,
      showWpm: hasAnyWpm,
      isBarGrouped: true
    });

    const rawCandidateA = candidateDays.find(c => c.key === dayAKey);
    const rawCandidateB = candidateDays.find(c => c.key === dayBKey);
    const matrixHtml = (chartActivity === 'ALL' && rawCandidateA && rawCandidateB)
      ? this.renderPerActivityComparisonMatrix(rawCandidateA.logs, rawCandidateB.logs, dayA.label, dayB.label)
      : '';

    const activityTitleNote = chartActivity && chartActivity !== 'ALL' ? chartActivity : 'All Activities';

    return `
      <div class="am-chart-card">
        <div class="am-chart-head">
          <div>
            <h3>⚖️ ${esc(studentName)} — ${unitLabel} Comparison (${esc(activityTitleNote)})</h3>
            <div class="am-chart-sub">Compare time, accuracy, and speed for a specific activity or across all exercises between dates</div>
          </div>
          <button type="button" class="btn-secondary btn-sm" onclick="App.toggleMetricCompareMode(false)">
            ✕ Close Comparison
          </button>
        </div>

        <div class="am-compare-bar">
          ${this.renderActivitySelectHtml(activityOptions, chartActivity, '🎯 Compare Activity:')}

          <div class="am-compare-pair-row">
            <label class="filter-label">${unitLabel} A:</label>
            <select class="admin-filter-select" onchange="App.setMetricComparePair(0, this.value)">
              ${candidates.map(c => `<option value="${esc(c.key)}" ${c.key === dayAKey ? 'selected' : ''}>${esc(c.label)} (${c.attempts} att • ${this.formatDuration(c.totalSeconds)} • ${c.avgScore}%)</option>`).join('')}
            </select>
            <span class="am-compare-vs">VS</span>
            <label class="filter-label">${unitLabel} B:</label>
            <select class="admin-filter-select" onchange="App.setMetricComparePair(1, this.value)">
              ${candidates.map(c => `<option value="${esc(c.key)}" ${c.key === dayBKey ? 'selected' : ''}>${esc(c.label)} (${c.attempts} att • ${this.formatDuration(c.totalSeconds)} • ${c.avgScore}%)</option>`).join('')}
            </select>
          </div>

          <div class="am-day-chips">
            <span class="text-xs text-muted">Multi-select in chart:</span>
            ${candidates.slice(0, 10).map(c => `
              <button
                type="button"
                class="am-day-chip ${selectedKeys.includes(c.key) ? 'active' : ''}"
                onclick="App.toggleMetricCompareDay('${esc(c.key)}')"
              >${esc(c.shortLabel)}</button>
            `).join('')}
          </div>
        </div>

        <div class="am-compare-deltas">
          <div class="am-delta-card">
            <div class="am-delta-title">Practice Time (${esc(dayA.label)} → ${esc(dayB.label)})</div>
            <div class="am-delta-values">
              <span class="am-delta-main">${this.formatDuration(dayA.totalSeconds)} → ${this.formatDuration(dayB.totalSeconds)}</span>
              <span class="am-delta-pill ${timeCls}">${timeDiff > 0 ? '↗ ' : (timeDiff < 0 ? '↘ ' : '')}${timeDiffStr}</span>
            </div>
          </div>

          <div class="am-delta-card">
            <div class="am-delta-title">Avg Accuracy</div>
            <div class="am-delta-values">
              <span class="am-delta-main">${dayA.avgScore}% → ${dayB.avgScore}%</span>
              ${fmtDeltaPill(accDiff, '%')}
            </div>
          </div>

          <div class="am-delta-card">
            <div class="am-delta-title">${hasWpmPair ? 'Avg Typing Speed' : 'Pass Rate (≥70%)'}</div>
            <div class="am-delta-values">
              <span class="am-delta-main">${hasWpmPair ? `${dayA.avgWpm} → ${dayB.avgWpm} WPM` : `${dayA.passRate}% → ${dayB.passRate}%`}</span>
              ${fmtDeltaPill(thirdDiff, hasWpmPair ? ' WPM' : '%')}
            </div>
          </div>

          <div class="am-delta-card">
            <div class="am-delta-title">Completed Attempts</div>
            <div class="am-delta-values">
              <span class="am-delta-main">${dayA.attempts} → ${dayB.attempts}</span>
              ${fmtDeltaPill(attDiff, '')}
            </div>
          </div>
        </div>

        <div class="am-chart-legend">
          <span class="am-legend-item"><span class="am-legend-dot is-time"></span>Practice Time (min)</span>
          <span class="am-legend-item"><span class="am-legend-dot is-acc"></span>Avg Accuracy (%)</span>
          ${hasAnyWpm ? '<span class="am-legend-item"><span class="am-legend-dot is-wpm"></span>Avg WPM</span>' : ''}
        </div>

        ${groupedSvg}

        ${matrixHtml}
      </div>
    `;
  },

  renderAnalyticsSection({
    studentFilter,
    studentsList,
    avatarByStudent,
    allLogs,
    scopedLogs,
    filteredLogs,
    activeType,
    dateFilter,
    compareMode,
    compareDays,
    chartMetric,
    chartActivity
  }) {
    if (!studentFilter || studentFilter === 'ALL') {
      return '';
    }

    const allCategoryLogs = Array.isArray(scopedLogs) ? scopedLogs : [];
    const currentLogs = Array.isArray(filteredLogs) ? filteredLogs : [];
    if (allCategoryLogs.length === 0) return '';

    const activityOptions = this.getActivityOptions(allCategoryLogs);
    const chosenActivity = chartActivity || 'ALL';
    const activityScopedAllPeriod = this.filterByActivity(allCategoryLogs, chosenActivity);
    const activityScopedFiltered = this.filterByActivity(currentLogs, chosenActivity);

    const extracted = this.extractSessions(allCategoryLogs);
    const validDays = extracted.days.filter(d => d.dateKey !== 'unknown');
    const canCompare = validDays.length >= 2 || (validDays.length === 1 && validDays[0].sessions.length >= 2);

    if (compareMode && canCompare) {
      return this.renderComparisonPanel({
        studentName: studentFilter,
        scopedLogs: activityScopedAllPeriod,
        allCategoryLogs,
        activityOptions,
        chartActivity: chosenActivity,
        compareDays
      });
    }

    if (dateFilter && dateFilter !== 'ALL') {
      return this.renderSingleDayChart({
        studentName: studentFilter,
        logs: activityScopedFiltered,
        activityOptions,
        dateFilter,
        chartActivity: chosenActivity,
        canCompare
      });
    }

    return this.renderAllPeriodChart({
      studentName: studentFilter,
      logs: activityScopedAllPeriod,
      activityOptions,
      activeType,
      chartActivity: chosenActivity,
      chartMetric,
      canCompare
    });
  }
};

if (typeof window !== 'undefined') {
  window.AdminChartsView = AdminChartsView;
}
