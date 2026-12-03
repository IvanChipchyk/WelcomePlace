/**
 * WelcomePlace - Admin Analytics Charts & Day-to-Day Comparison
 * Provides date/session grouping helpers, All-Period progress trend SVG charts,
 * Single-Day/Session breakdown charts, and Day-to-Day comparison dashboards.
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
      shortLabel: /^\d{4}-\d{2}-\d{2}$/.test(label) ? label.slice(5) : label,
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

  buildDualMetricSvg({ points, showTime, showAcc, showWpm, isBarGrouped = false }) {
    const esc = this.escapeHtml;
    const W = 760;
    const H = 250;
    const padL = 48;
    const padR = 46;
    const padT = 26;
    const padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const safePoints = Array.isArray(points) ? points : [];
    if (safePoints.length === 0) {
      return '<div class="empty-state text-sm">No chart data points to plot.</div>';
    }

    const maxMinRaw = Math.max(...safePoints.map(p => p.totalMinutes || 0), 0);
    const maxMin = Math.max(5, Math.ceil(maxMinRaw * 1.2));
    const maxWpmRaw = Math.max(...safePoints.map(p => p.avgWpm || 0), 0);
    const maxWpm = Math.max(20, Math.ceil(maxWpmRaw * 1.25));

    // Horizontal gridlines (0%, 25%, 50%, 75%, 100%)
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
        const barW = Math.min(24, Math.max(10, (slotW * 0.72) / subCount));
        const totalGroupW = barW * subCount + (subCount - 1) * 4;
        let offset = cx - totalGroupW / 2;

        if (showTime) {
          const bh = Math.max(3, ((pt.totalMinutes || 0) / maxMin) * plotH);
          const by = padT + plotH - bh;
          barsSvg += `
            <rect class="am-chart-bar" x="${offset.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="#6366f1">
              <title>${esc(tipText)}</title>
            </rect>
            <text x="${(offset + barW / 2).toFixed(1)}" y="${(by - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#4338ca">${pt.totalMinutes}m</text>
          `;
          offset += barW + 4;
        }
        if (showAcc) {
          const bh = Math.max(3, ((pt.avgScore || 0) / 100) * plotH);
          const by = padT + plotH - bh;
          barsSvg += `
            <rect class="am-chart-bar" x="${offset.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="#10b981">
              <title>${esc(tipText)}</title>
            </rect>
            <text x="${(offset + barW / 2).toFixed(1)}" y="${(by - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#047857">${pt.avgScore}%</text>
          `;
          offset += barW + 4;
        }
        if (showWpm && pt.avgWpm !== null) {
          const bh = Math.max(3, ((pt.avgWpm || 0) / maxWpm) * plotH);
          const by = padT + plotH - bh;
          barsSvg += `
            <rect class="am-chart-bar" x="${offset.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="#f59e0b">
              <title>${esc(tipText)}</title>
            </rect>
            <text x="${(offset + barW / 2).toFixed(1)}" y="${(by - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#b45309">${pt.avgWpm}</text>
          `;
        }
      } else {
        if (showTime) {
          const barW = Math.min(34, Math.max(12, slotW * 0.45));
          const bh = Math.max(4, ((pt.totalMinutes || 0) / maxMin) * plotH);
          const bx = cx - barW / 2;
          const by = padT + plotH - bh;
          barsSvg += `
            <rect class="am-chart-bar" x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="5" fill="#818cf8" opacity="0.82">
              <title>${esc(tipText)}</title>
            </rect>
            <text x="${cx.toFixed(1)}" y="${(by - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#4338ca">${pt.totalMinutes}m</text>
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

      const labelStr = String(pt.shortLabel || pt.label || '').slice(0, 12);
      labelsSvg += `
        <text x="${cx.toFixed(1)}" y="${H - 22}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">${esc(labelStr)}</text>
        <text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="#64748b">${pt.attempts} att.</text>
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
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#10b981" stroke="#ffffff" stroke-width="1.5">
            <title>${esc(c.tip)}</title>
          </circle>
          <text x="${c.x.toFixed(1)}" y="${(c.y - 8).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#047857">${c.val}</text>
        `;
      });
    }

    if (!isBarGrouped && wpmCoords.length > 0) {
      if (wpmCoords.length > 1) {
        const ptsAttr = wpmCoords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
        linesSvg += `<polyline fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="5,4" points="${ptsAttr}" />`;
      }
      wpmCoords.forEach((c) => {
        linesSvg += `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5">
            <title>${esc(c.tip)}</title>
          </circle>
          <text x="${c.x.toFixed(1)}" y="${(c.y + 13).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#b45309">${c.val}</text>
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

  renderAllPeriodChart({ logs, activeType, chartMetric, canCompare }) {
    const extracted = this.extractSessions(logs);
    const daysChrono = extracted.days.slice().reverse().filter(d => d.dateKey !== 'unknown');

    let points = daysChrono;
    let subtitle = `Progress across ${daysChrono.length} active day(s): total practice time, accuracy, and speed`;

    if (daysChrono.length <= 1 && logs.length >= 2) {
      const chronoLogs = logs.slice().sort((a, b) => new Date(a.timestamp || 0) - new Date(b.timestamp || 0));
      points = chronoLogs.map((l, i) => this.summarizeBucket(
        this.formatTimeShort(l.timestamp) || `#${i + 1}`,
        String(l.id || i),
        [l]
      ));
      subtitle = '1 day recorded — showing chronological progression across activities';
    }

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
      deltaHtml = `<span>First → Latest Accuracy: <strong>${sign}</strong></span>`;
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
            <h3>📈 All-Period Progress Chart (${activeType === 'practice_typing' ? 'Keyboard' : activeType === 'practice_mouse' ? 'Mouse' : activeType === 'quiz' ? 'Quizzes' : 'All Activities'})</h3>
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
                ⚖️ Compare Days
              </button>
            ` : ''}
          </div>
        </div>

        <div class="am-chart-legend">
          ${showTime ? '<span class="am-legend-item"><span class="am-legend-dot is-time"></span>Practice Time (min)</span>' : ''}
          ${showAcc ? '<span class="am-legend-item"><span class="am-legend-dot is-acc"></span>Avg Accuracy (%)</span>' : ''}
          ${showWpm ? '<span class="am-legend-item"><span class="am-legend-dot is-wpm"></span>Avg WPM</span>' : ''}
        </div>

        ${svgHtml}

        <div class="am-chart-summary-strip">
          <span>📅 Active Days: <strong>${daysChrono.length}</strong></span>
          <span>🕒 Total Practice Time: <strong>${this.formatDuration(totalSec)}</strong></span>
          <span>🎯 Overall Accuracy: <strong>${avgAcc}%</strong></span>
          ${overallWpm !== null ? `<span>⚡ Avg Speed: <strong>${overallWpm} WPM</strong></span>` : ''}
          ${deltaHtml}
        </div>
      </div>
    `;
  },

  renderSingleDayChart({ logs, dateFilter, activeType, canCompare }) {
    const esc = this.escapeHtml;
    const chronoLogs = (Array.isArray(logs) ? logs : []).slice().sort(
      (a, b) => new Date(a.timestamp || 0) - new Date(b.timestamp || 0)
    );
    const points = chronoLogs.map((l, i) => this.summarizeBucket(
      this.formatTimeShort(l.timestamp) || `#${i + 1}`,
      String(l.id || i),
      [l]
    ));
    const hasWpm = points.some(p => p.avgWpm !== null);
    const labelStr = dateFilter.startsWith('session:')
      ? dateFilter.slice(8).replace('#', ' • Session ')
      : dateFilter.slice(4);
    const totalSec = chronoLogs.reduce((s, l) => s + (Number(l.durationSeconds) || 0), 0);
    const avgAcc = chronoLogs.length ? Math.round(chronoLogs.reduce((s, l) => s + (Number(l.scorePercent) || 0), 0) / chronoLogs.length) : 0;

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
            <h3>📅 Session / Day Breakdown: ${esc(labelStr)}</h3>
            <div class="am-chart-sub">
              ${chronoLogs.length} activity(ies) in chronological order • Total: ${this.formatDuration(totalSec)} • Avg: ${avgAcc}%
            </div>
          </div>

          <div class="am-chart-controls">
            ${canCompare ? `
              <button type="button" class="btn-secondary btn-sm" onclick="App.toggleMetricCompareMode(true)">
                ⚖️ Compare with Another Day
              </button>
            ` : ''}
            <button type="button" class="btn-secondary btn-sm" onclick="App.setMetricFilter('date', 'ALL')">
              ← All Days Trend
            </button>
          </div>
        </div>

        <div class="am-chart-legend">
          <span class="am-legend-item"><span class="am-legend-dot is-time"></span>Duration (min)</span>
          <span class="am-legend-item"><span class="am-legend-dot is-acc"></span>Score (%)</span>
          ${hasWpm ? '<span class="am-legend-item"><span class="am-legend-dot is-wpm"></span>WPM</span>' : ''}
        </div>

        ${svgHtml}
      </div>
    `;
  },

  renderComparisonPanel({ scopedLogs, compareDays }) {
    const esc = this.escapeHtml;
    const extracted = this.extractSessions(scopedLogs);
    let candidates = extracted.days.filter(d => d.dateKey !== 'unknown');
    let unitLabel = 'Day';

    // If everything happened on 1 day with >= 2 sessions, allow comparing sessions!
    if (candidates.length === 1 && candidates[0].sessions.length >= 2) {
      candidates = candidates[0].sessions.slice().reverse();
      unitLabel = 'Session';
    }

    if (candidates.length < 2) {
      return `
        <div class="am-chart-card">
          <div class="am-chart-head">
            <div>
              <h3>⚖️ Day-to-Day Comparison</h3>
              <div class="am-chart-sub">At least 2 separate days or class sessions are required to compare progress.</div>
            </div>
            <button type="button" class="btn-secondary btn-sm" onclick="App.toggleMetricCompareMode(false)">✕ Close Comparison</button>
          </div>
        </div>
      `;
    }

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

    return `
      <div class="am-chart-card">
        <div class="am-chart-head">
          <div>
            <h3>⚖️ ${unitLabel}-to-${unitLabel} Progress Comparison</h3>
            <div class="am-chart-sub">Compare practice time, accuracy, speed, and activity counts across selected ${unitLabel.toLowerCase()}s</div>
          </div>
          <button type="button" class="btn-secondary btn-sm" onclick="App.toggleMetricCompareMode(false)">
            ✕ Close Comparison
          </button>
        </div>

        <div class="am-compare-bar">
          <div class="am-compare-pair-row">
            <label class="filter-label">${unitLabel} A:</label>
            <select class="admin-filter-select" onchange="App.setMetricComparePair(0, this.value)">
              ${candidates.map(c => `<option value="${esc(c.key)}" ${c.key === dayAKey ? 'selected' : ''}>${esc(c.label)} (${c.attempts} att • ${c.avgScore}%)</option>`).join('')}
            </select>
            <span class="am-compare-vs">VS</span>
            <label class="filter-label">${unitLabel} B:</label>
            <select class="admin-filter-select" onchange="App.setMetricComparePair(1, this.value)">
              ${candidates.map(c => `<option value="${esc(c.key)}" ${c.key === dayBKey ? 'selected' : ''}>${esc(c.label)} (${c.attempts} att • ${c.avgScore}%)</option>`).join('')}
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
            <div class="am-delta-title">Practice Time (${esc(dayA.shortLabel)} → ${esc(dayB.shortLabel)})</div>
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
            <div class="am-delta-title">Completed Activities</div>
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

        <div class="table-scroll am-compare-table-wrap">
          <table class="metrics-table">
            <thead>
              <tr>
                <th>${unitLabel}</th>
                <th>Attempts</th>
                <th>Passed</th>
                <th>Practice Time</th>
                <th>Avg Accuracy</th>
                <th>Avg / Best WPM</th>
                <th>KB / Mouse / Quiz</th>
              </tr>
            </thead>
            <tbody>
              ${selectedBuckets.map(b => `
                <tr>
                  <td><strong>${esc(b.label)}</strong></td>
                  <td>${b.attempts}</td>
                  <td>${b.passedCount} (${b.passRate}%)</td>
                  <td><strong>${this.formatDuration(b.totalSeconds)}</strong></td>
                  <td><strong>${b.avgScore}%</strong></td>
                  <td>${b.avgWpm !== null ? `${b.avgWpm} / ${b.bestWpm} WPM` : '—'}</td>
                  <td>${b.typingCount} / ${b.mouseCount} / ${b.quizCount}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderAnalyticsSection({ scopedLogs, filteredLogs, activeType, dateFilter, compareMode, compareDays, chartMetric }) {
    const allLogs = Array.isArray(scopedLogs) ? scopedLogs : [];
    const currentLogs = Array.isArray(filteredLogs) ? filteredLogs : [];
    if (allLogs.length === 0) return '';

    const extracted = this.extractSessions(allLogs);
    const validDays = extracted.days.filter(d => d.dateKey !== 'unknown');
    const canCompare = validDays.length >= 2 || (validDays.length === 1 && validDays[0].sessions.length >= 2);

    if (compareMode && canCompare) {
      return this.renderComparisonPanel({
        scopedLogs: allLogs,
        compareDays
      });
    }

    if (dateFilter && dateFilter !== 'ALL') {
      return this.renderSingleDayChart({
        logs: currentLogs,
        dateFilter,
        activeType,
        canCompare
      });
    }

    return this.renderAllPeriodChart({
      logs: allLogs,
      activeType,
      chartMetric,
      canCompare
    });
  }
};

if (typeof window !== 'undefined') {
  window.AdminChartsView = AdminChartsView;
}
