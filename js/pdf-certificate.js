/**
 * js/pdf-certificate.js
 * Generates print-ready 1-page A4 Landscape Certificate of Achievement ("Грамота")
 * PDF reports for individual students (All-Time or Single Day / Session).
 * Detailed technical logs remain in .TXT format via TxtReportGenerator.
 */
(function (global) {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDuration(totalSeconds) {
    const secs = Math.max(0, Math.round(Number(totalSeconds) || 0));
    if (secs === 0) return '0m';
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const remSecs = secs % 60;
    if (hrs > 0) return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
    if (mins > 0) return remSecs > 0 ? `${mins}m ${remSecs}s` : `${mins}m`;
    return `${remSecs}s`;
  }

  function formatLongDate(input) {
    if (!input) return '';
    const d = input instanceof Date ? input : new Date(input);
    if (Number.isNaN(d.getTime())) return String(input);
    try {
      return d.toLocaleDateString('en-CA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (_) {
      return d.toISOString().slice(0, 10);
    }
  }

  function getLocalDateKeyFallback(ts) {
    if (typeof AdminChartsView !== 'undefined' && typeof AdminChartsView.getLocalDateKey === 'function') {
      return AdminChartsView.getLocalDateKey(ts);
    }
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function computeScorePercent(log) {
    if (!log) return 0;
    if (log.scorePercent !== undefined && log.scorePercent !== null && Number.isFinite(Number(log.scorePercent))) {
      return Math.round(Number(log.scorePercent));
    }
    const total = Number(log.totalQuestions || log.total) || 0;
    const score = Number(log.correctCount != null ? log.correctCount : log.score) || 0;
    return total > 0 ? Math.round((score / total) * 100) : 0;
  }

  function classifyCategoryFallback(log) {
    if (typeof AdminMetricsView !== 'undefined' && typeof AdminMetricsView.classifyActivity === 'function') {
      return AdminMetricsView.classifyActivity(log);
    }
    const id = String((log && (log.moduleId || log.moduleTitle || log.moduleName)) || '');
    if (id.includes('LAB_KEYBOARD') || id.includes('TYPING_GAME')) return 'typing';
    if (id.includes('LAB_MOUSE') || id.includes('MOUSE')) return 'mouse';
    return 'quiz';
  }

  function buildStudentSummary(studentName, allStudentLogs, dateFilter = 'ALL', options = {}) {
    const cleanName = String(studentName || 'Student').trim() || 'Student';
    const logs = Array.isArray(allStudentLogs) ? allStudentLogs.slice() : [];
    const filter = dateFilter || 'ALL';

    const hasChartsHelper = typeof AdminChartsView !== 'undefined';
    const extracted =
      hasChartsHelper && typeof AdminChartsView.extractSessions === 'function'
        ? AdminChartsView.extractSessions(logs)
        : { days: [], sessionByLogKey: new Map() };

    const scopedLogs =
      filter === 'ALL'
        ? logs
        : logs.filter((log, idx) => {
            if (
              hasChartsHelper &&
              typeof AdminChartsView.matchesDateFilter === 'function' &&
              (filter.startsWith('day:') || filter.startsWith('session:'))
            ) {
              return AdminChartsView.matchesDateFilter(log, filter, extracted, idx);
            }
            const cleanDay = filter.startsWith('day:') ? filter.slice(4) : filter;
            return getLocalDateKeyFallback(log.timestamp) === cleanDay;
          });

    const isDaily = filter !== 'ALL';
    let periodLabel = 'All-Time Program Achievement';
    let periodShortTag = 'All_Time';

    if (filter.startsWith('session:')) {
      const targetKey = filter.slice(8);
      let matchedSession = null;
      if (Array.isArray(extracted.days)) {
        for (let i = 0; i < extracted.days.length; i += 1) {
          const day = extracted.days[i];
          const found = (day.sessions || []).find((s) => s.sessionKey === targetKey);
          if (found) {
            matchedSession = found;
            break;
          }
        }
      }
      periodLabel = matchedSession
        ? `Class Session — ${formatLongDate(`${matchedSession.dateKey}T12:00:00`)} • ${matchedSession.label}`
        : `Class Session Achievement (${targetKey})`;
      periodShortTag = targetKey.replace('#', '_S');
    } else if (isDaily) {
      const dayKey = filter.startsWith('day:') ? filter.slice(4) : filter;
      periodLabel = `Daily Report — ${formatLongDate(`${dayKey}T12:00:00`)}`;
      periodShortTag = dayKey;
    }

    const typingLogs = [];
    const mouseLogs = [];
    const quizLogs = [];
    const daySet = new Set();

    let totalDurationSeconds = 0;
    let passedAttempts = 0;
    let accuracySum = 0;
    let accuracyCount = 0;
    let latestTs = 0;
    let earliestTs = Infinity;

    scopedLogs.forEach((log) => {
      const cat = classifyCategoryFallback(log);
      if (cat === 'typing') typingLogs.push(log);
      else if (cat === 'mouse') mouseLogs.push(log);
      else quizLogs.push(log);

      const dKey = getLocalDateKeyFallback(log.timestamp);
      if (dKey && dKey !== 'unknown') daySet.add(dKey);

      const ts = new Date(log.timestamp).getTime();
      if (!Number.isNaN(ts) && ts > 0) {
        if (ts > latestTs) latestTs = ts;
        if (ts < earliestTs) earliestTs = ts;
      }

      const dur = Number(log.durationSeconds) || 0;
      totalDurationSeconds += dur;

      const pct = computeScorePercent(log);
      if (pct >= 0 && pct <= 100) {
        accuracySum += pct;
        accuracyCount += 1;
      }
      if (log.passed || pct >= 70) {
        passedAttempts += 1;
      }
    });

    // Keyboard stats aligned with AdminMetricsView.computeStudentTypingStats
    let typingSummary;
    if (typeof AdminMetricsView !== 'undefined' && typeof AdminMetricsView.computeStudentTypingStats === 'function') {
      const stats = AdminMetricsView.computeStudentTypingStats(typingLogs);
      const totalLessons = stats.totalLessons || 30;
      const maxStars = stats.maxStars || (totalLessons * 5);
      typingSummary = {
        attempts: (stats.typingLogs && stats.typingLogs.length) || typingLogs.length,
        passedLessons: stats.passedLessons || 0,
        totalLessons,
        starsEarned: stats.totalBestStars || 0,
        maxStars,
        avgWpm: stats.avgWpm || 0,
        bestWpm: stats.bestWpm || 0,
        avgAccuracy: stats.avgAcc || 0,
        durationSeconds: stats.totalTime || 0
      };
    } else {
      let tSum = 0;
      let tWpmSum = 0;
      let tWpmCount = 0;
      let tBestWpm = 0;
      let tSec = 0;
      typingLogs.forEach((log) => {
        tSec += Number(log.durationSeconds) || 0;
        const meta = (log.details && log.details.metricsMeta) || {};
        const wpm = Number(meta.wpm) || 0;
        if (wpm > 0) {
          tWpmSum += wpm;
          tWpmCount += 1;
          if (wpm > tBestWpm) tBestWpm = wpm;
        }
        tSum += computeScorePercent(log);
      });
      const fallbackTotalLessons =
        (typeof TypingTrainer !== 'undefined' && Array.isArray(TypingTrainer.lessons) && TypingTrainer.lessons.length)
          ? TypingTrainer.lessons.length
          : 30;
      typingSummary = {
        attempts: typingLogs.length,
        passedLessons: 0,
        totalLessons: fallbackTotalLessons,
        starsEarned: 0,
        maxStars: fallbackTotalLessons * 5,
        avgWpm: tWpmCount > 0 ? Math.round(tWpmSum / tWpmCount) : 0,
        bestWpm: tBestWpm,
        avgAccuracy: typingLogs.length > 0 ? Math.round(tSum / typingLogs.length) : 0,
        durationSeconds: tSec
      };
    }

    // Mouse stats aligned with AdminMetricsView tracks
    const mouseTracks =
      typeof AdminMetricsView !== 'undefined' && typeof AdminMetricsView.getMouseTracks === 'function'
        ? AdminMetricsView.getMouseTracks()
        : [
            { id: 'CLICK_PRECISION' },
            { id: 'DOUBLE_CLICK' },
            { id: 'RIGHT_CLICK' },
            { id: 'DRAG_DROP' },
            { id: 'TEXT_SELECT' },
            { id: 'SCROLL_WHEEL' }
          ];
    let mousePassedTracks = 0;
    let mouseAccSum = 0;
    let mouseSec = 0;

    mouseTracks.forEach((track) => {
      const tLogs = mouseLogs.filter((l) => {
        if (typeof AdminMetricsView !== 'undefined' && typeof AdminMetricsView.matchMouseTrack === 'function') {
          return AdminMetricsView.matchMouseTrack(l, track);
        }
        return String(l.moduleId || '').includes(track.id);
      });
      if (tLogs.some((l) => l.passed || computeScorePercent(l) >= 70)) {
        mousePassedTracks += 1;
      }
    });

    mouseLogs.forEach((l) => {
      mouseSec += Number(l.durationSeconds) || 0;
      mouseAccSum += computeScorePercent(l);
    });

    const mouseAvgAccuracy = mouseLogs.length > 0 ? Math.round(mouseAccSum / mouseLogs.length) : 0;

    // Quiz stats
    let quizPassed = 0;
    let quizAccSum = 0;
    quizLogs.forEach((l) => {
      const pct = computeScorePercent(l);
      quizAccSum += pct;
      if (l.passed || pct >= 70) quizPassed += 1;
    });
    const quizAvgScore = quizLogs.length > 0 ? Math.round(quizAccSum / quizLogs.length) : 0;

    const overallAvgAccuracy = accuracyCount > 0 ? Math.round(accuracySum / accuracyCount) : 0;
    const totalAttempts = scopedLogs.length;

    let honorsTitle = 'Certificate of Achievement';
    let recognitionLine = 'has demonstrated dedicated effort and steady progress in Canadian digital literacy fundamentals.';
    if (totalAttempts === 0) {
      recognitionLine = 'is enrolled in the WelcomePlace Digital Literacy Program for newcomers to Canada.';
    } else if (overallAvgAccuracy >= 90 && totalAttempts >= 5) {
      honorsTitle = 'Certificate of Excellence';
      recognitionLine =
        'is hereby recognized with Distinction for outstanding accuracy, consistency, and mastery of foundational computer skills.';
    } else if (passedAttempts > 0) {
      recognitionLine =
        'has successfully completed practical computer literacy evaluations across keyboarding, mouse navigation, and digital readiness.';
    }

    let avatarId = options.avatarId || 'avatar_hijab_teal';
    if (!options.avatarId && typeof StorageService !== 'undefined' && typeof StorageService.getStudentAvatarId === 'function') {
      avatarId = StorageService.getStudentAvatarId(cleanName, avatarId);
    }
    const avatarSvg =
      typeof AvatarsService !== 'undefined' && typeof AvatarsService.getSvgHtml === 'function'
        ? AvatarsService.getSvgHtml(avatarId, 72)
        : '';

    let instructorName = options.instructorName || '';
    if (!instructorName && typeof StorageService !== 'undefined' && typeof StorageService.getActiveTeacher === 'function') {
      const activeTeacher = StorageService.getActiveTeacher();
      if (activeTeacher) {
        instructorName = activeTeacher.name || activeTeacher.username || '';
      }
    }
    if (!instructorName) instructorName = 'WelcomePlace Instructor';

    const issueDate = formatLongDate(new Date());
    const serialHash = Math.abs(
      cleanName.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 99991, 7) + totalAttempts * 17
    )
      .toString()
      .padStart(5, '0');
    const certificateId = `WP-${new Date().getFullYear()}-${serialHash}`;

    let periodRangeNote = '';
    if (!isDaily && Number.isFinite(earliestTs) && latestTs > 0) {
      const startStr = formatLongDate(earliestTs);
      const endStr = formatLongDate(latestTs);
      periodRangeNote = startStr === endStr ? `Recorded on ${startStr}` : `${startStr} – ${endStr}`;
    } else if (isDaily && latestTs > 0) {
      periodRangeNote = `Active Date: ${formatLongDate(latestTs)}`;
    }

    return {
      studentName: cleanName,
      dateFilter: filter,
      isDaily,
      periodLabel,
      periodShortTag,
      periodRangeNote,
      issueDate,
      honorsTitle,
      recognitionLine,
      avatarSvg,
      instructorName,
      certificateId,
      totalAttempts,
      passedAttempts,
      overallAvgAccuracy,
      totalDurationSeconds,
      activeDaysCount: daySet.size,
      typing: typingSummary,
      mouse: {
        attempts: mouseLogs.length,
        passedTracks: mousePassedTracks,
        totalTracks: mouseTracks.length || 6,
        avgAccuracy: mouseAvgAccuracy,
        durationSeconds: mouseSec
      },
      quizzes: {
        attempts: quizLogs.length,
        passed: quizPassed,
        avgScore: quizAvgScore
      }
    };
  }

  function cornerOrnamentSvg(positionClass) {
    return `
      <svg class="corner-ornament ${positionClass}" viewBox="0 0 80 80" width="64" height="64" aria-hidden="true">
        <path d="M4 76 L4 12 Q4 4 12 4 L76 4" fill="none" stroke="#B8860B" stroke-width="2.5"/>
        <path d="M12 68 L12 18 Q12 12 18 12 L68 12" fill="none" stroke="#0F294A" stroke-width="1.4"/>
        <circle cx="14" cy="14" r="4" fill="#D4AF37" stroke="#0F294A" stroke-width="1"/>
        <path d="M22 4 C26 12, 18 18, 12 18 M4 22 C12 26, 18 18, 18 12" fill="none" stroke="#B8860B" stroke-width="1.3"/>
      </svg>`;
  }

  function generateCertificateHtml(summary) {
    const s = summary || buildStudentSummary('Student', [], 'ALL');

    const keyboardMain =
      s.typing.attempts > 0 ? `${s.typing.passedLessons}/${s.typing.totalLessons} Lessons` : 'In Progress';
    const keyboardSub =
      s.typing.attempts > 0
        ? `★ ${s.typing.starsEarned}/${s.typing.maxStars} Stars • ${s.typing.avgWpm} avg / ${s.typing.bestWpm} best WPM`
        : 'No keyboard sessions recorded in this period';

    const mouseMain =
      s.mouse.attempts > 0 ? `${s.mouse.passedTracks}/${s.mouse.totalTracks} Skills Mastered` : 'Not Attempted';
    const mouseSub =
      s.mouse.attempts > 0
        ? `${s.mouse.avgAccuracy}% avg accuracy across ${s.mouse.attempts} session${s.mouse.attempts === 1 ? '' : 's'}`
        : 'Click, Drag, Right-Click & Scroll modules';

    const accuracyMain = s.totalAttempts > 0 ? `${s.overallAvgAccuracy}%` : '—';
    const accuracySub =
      s.totalAttempts > 0
        ? `${s.passedAttempts} of ${s.totalAttempts} evaluation${s.totalAttempts === 1 ? '' : 's'} passed (≥70%)`
        : 'Awaiting evaluation records';

    const timeMain = formatDuration(s.totalDurationSeconds);
    const timeSub =
      s.activeDaysCount > 0
        ? `Across ${s.activeDaysCount} active study day${s.activeDaysCount === 1 ? '' : 's'}`
        : 'Digital Literacy Lab Practice';

    const quizBadge =
      s.quizzes.attempts > 0
        ? `<span class="meta-pill">📘 Knowledge Quizzes: ${s.quizzes.passed}/${s.quizzes.attempts} passed (${s.quizzes.avgScore}% avg)</span>`
        : '';

    const rangeBadge = s.periodRangeNote
      ? `<span class="meta-pill">🗓️ ${escapeHtml(s.periodRangeNote)}</span>`
      : '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>WelcomePlace Certificate — ${escapeHtml(s.studentName)}</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 297mm;
      height: 210mm;
      background: #FCF9F2;
      font-family: Georgia, "Times New Roman", serif;
      color: #0F294A;
      overflow: hidden;
    }
    .cert-page {
      position: relative;
      width: 297mm;
      height: 210mm;
      padding: 10mm 12mm;
      background: radial-gradient(circle at 50% 42%, #FFFDF8 0%, #FBF6EA 68%, #F4ECDA 100%);
      overflow: hidden;
    }
    .outer-frame {
      position: relative;
      width: 100%;
      height: 100%;
      border: 3px solid #0F294A;
      padding: 4mm;
      background: rgba(255, 255, 255, 0.45);
    }
    .inner-frame {
      position: relative;
      width: 100%;
      height: 100%;
      border: 1.5px solid #B8860B;
      padding: 7mm 12mm 6mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .corner-ornament {
      position: absolute;
      z-index: 2;
      pointer-events: none;
    }
    .corner-tl { top: 4px; left: 4px; }
    .corner-tr { top: 4px; right: 4px; transform: scaleX(-1); }
    .corner-bl { bottom: 4px; left: 4px; transform: scaleY(-1); }
    .corner-br { bottom: 4px; right: 4px; transform: scale(-1, -1); }

    .watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -48%);
      width: 118mm;
      height: 118mm;
      opacity: 0.045;
      pointer-events: none;
      z-index: 0;
    }

    .header-row {
      position: relative;
      z-index: 1;
      text-align: center;
    }
    .brand-bar {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 3px 14px;
      border: 1px solid rgba(184, 134, 11, 0.45);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.85);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #0F294A;
      margin-bottom: 5px;
    }
    .maple-dot {
      color: #C8102E;
      font-size: 11px;
    }
    .cert-title {
      margin: 2px 0 3px;
      font-size: 31px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #0F294A;
    }
    .cert-subtitle-band {
      display: inline-block;
      padding: 3px 16px;
      border-top: 1px solid #D4AF37;
      border-bottom: 1px solid #D4AF37;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #8A6200;
    }

    .recipient-block {
      position: relative;
      z-index: 1;
      text-align: center;
      margin: 4px 0 2px;
    }
    .presented-to {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 10.5px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #475569;
      margin-bottom: 4px;
    }
    .student-identity {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      padding: 4px 20px 6px;
      border-bottom: 2px solid #D4AF37;
    }
    .avatar-ring {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      border: 2px solid #B8860B;
      background: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(15, 41, 74, 0.12);
    }
    .avatar-ring svg {
      width: 54px;
      height: 54px;
    }
    .student-name {
      margin: 0;
      font-size: 34px;
      font-weight: 700;
      color: #0F294A;
      letter-spacing: 0.02em;
      line-height: 1.1;
    }
    .citation-copy {
      max-width: 215mm;
      margin: 7px auto 0;
      font-size: 13.5px;
      line-height: 1.45;
      color: #1E293B;
      font-style: italic;
    }

    .summary-grid {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin: 6px 0 4px;
    }
    .summary-card {
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid #DEC990;
      border-top: 3px solid #0F294A;
      border-radius: 8px;
      padding: 9px 10px;
      text-align: center;
      box-shadow: 0 2px 6px rgba(15, 41, 74, 0.05);
    }
    .card-kicker {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748B;
      margin-bottom: 4px;
    }
    .card-value {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 18px;
      font-weight: 800;
      color: #0F294A;
      margin-bottom: 3px;
    }
    .card-note {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 10px;
      line-height: 1.3;
      color: #475569;
    }

    .meta-strip {
      position: relative;
      z-index: 1;
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      min-height: 18px;
    }
    .meta-pill {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 10px;
      font-weight: 600;
      color: #334155;
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid #E2D4AA;
      border-radius: 999px;
      padding: 2px 10px;
    }

    .footer-row {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: end;
      gap: 18px;
      padding-top: 4px;
    }
    .sig-block {
      text-align: center;
    }
    .sig-value {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 14px;
      font-weight: 700;
      color: #0F294A;
      padding-bottom: 4px;
      border-bottom: 1.2px solid #64748B;
      width: 68mm;
      margin: 0 auto 4px;
    }
    .sig-label {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 9.5px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #64748B;
    }
    .serial-tag {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 9px;
      color: #64748B;
      margin-top: 2px;
    }
    .seal-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
  </style>
</head>
<body>
  <div class="cert-page">
    <div class="outer-frame">
      <div class="inner-frame">
        ${cornerOrnamentSvg('corner-tl')}
        ${cornerOrnamentSvg('corner-tr')}
        ${cornerOrnamentSvg('corner-bl')}
        ${cornerOrnamentSvg('corner-br')}

        <svg class="watermark" viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50 8 L56 26 L70 21 L63 36 L82 40 L74 50 L85 58 L66 61 L69 72 L52 67 L52 92 L48 92 L48 67 L31 72 L34 61 L15 58 L26 50 L18 40 L37 36 L30 21 L44 26 Z" fill="#C8102E"/>
        </svg>

        <header class="header-row">
          <div class="brand-bar">
            <span class="maple-dot">&#127809;</span>
            <span>WelcomePlace Digital Literacy Program &bull; Canada</span>
          </div>
          <h1 class="cert-title">${escapeHtml(s.honorsTitle)}</h1>
          <div class="cert-subtitle-band">${escapeHtml(s.periodLabel)}</div>
        </header>

        <section class="recipient-block">
          <div class="presented-to">Proudly Presented To</div>
          <div class="student-identity">
            ${s.avatarSvg ? `<div class="avatar-ring">${s.avatarSvg}</div>` : ''}
            <h2 class="student-name">${escapeHtml(s.studentName)}</h2>
          </div>
          <p class="citation-copy">
            This official record certifies that <strong>${escapeHtml(s.studentName)}</strong>
            ${escapeHtml(s.recognitionLine)}
          </p>
        </section>

        <section class="summary-grid" aria-label="Achievement Summary">
          <div class="summary-card">
            <div class="card-kicker">&#9000; Keyboard Literacy</div>
            <div class="card-value">${escapeHtml(keyboardMain)}</div>
            <div class="card-note">${escapeHtml(keyboardSub)}</div>
          </div>
          <div class="summary-card">
            <div class="card-kicker">&#128433; Mouse Mastery</div>
            <div class="card-value">${escapeHtml(mouseMain)}</div>
            <div class="card-note">${escapeHtml(mouseSub)}</div>
          </div>
          <div class="summary-card">
            <div class="card-kicker">&#127919; Overall Accuracy</div>
            <div class="card-value">${escapeHtml(accuracyMain)}</div>
            <div class="card-note">${escapeHtml(accuracySub)}</div>
          </div>
          <div class="summary-card">
            <div class="card-kicker">&#9201; Total Practice</div>
            <div class="card-value">${escapeHtml(timeMain)}</div>
            <div class="card-note">${escapeHtml(timeSub)}</div>
          </div>
        </section>

        <div class="meta-strip">
          ${rangeBadge}
          ${quizBadge}
        </div>

        <footer class="footer-row">
          <div class="sig-block">
            <div class="sig-value">${escapeHtml(s.issueDate)}</div>
            <div class="sig-label">Date Issued</div>
            <div class="serial-tag">Certificate ID: ${escapeHtml(s.certificateId)}</div>
          </div>

          <div class="seal-wrap" aria-hidden="true">
            <svg viewBox="0 0 110 110" width="76" height="76">
              <defs>
                <radialGradient id="goldSeal" cx="40%" cy="35%" r="65%">
                  <stop offset="0%" stop-color="#FFF0A8"/>
                  <stop offset="55%" stop-color="#D4AF37"/>
                  <stop offset="100%" stop-color="#9A7209"/>
                </radialGradient>
              </defs>
              <circle cx="55" cy="55" r="46" fill="url(#goldSeal)" stroke="#785600" stroke-width="2" stroke-dasharray="4 2"/>
              <circle cx="55" cy="55" r="37" fill="#0F294A" stroke="#F7DF88" stroke-width="1.5"/>
              <text x="55" y="47" text-anchor="middle" fill="#F7DF88" font-family="sans-serif" font-size="8" font-weight="bold" letter-spacing="1.2">WELCOMEPLACE</text>
              <text x="55" y="59" text-anchor="middle" fill="#FFFFFF" font-family="serif" font-size="11" font-weight="bold">VERIFIED</text>
              <text x="55" y="71" text-anchor="middle" fill="#F7DF88" font-family="sans-serif" font-size="7.5" letter-spacing="1">CANADA</text>
            </svg>
          </div>

          <div class="sig-block">
            <div class="sig-value">${escapeHtml(s.instructorName)}</div>
            <div class="sig-label">Instructor / Coordinator</div>
            <div class="serial-tag">Detailed logs available in .TXT export</div>
          </div>
        </footer>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  function printStudentCertificate(studentName, allStudentLogs, dateFilter = 'ALL', options = {}) {
    const summary = buildStudentSummary(studentName, allStudentLogs, dateFilter, options);
    const html = generateCertificateHtml(summary);
    const safeName = summary.studentName.replace(/[^a-zA-Z0-9_-]/g, '_');
    const title = `WelcomePlace_Certificate_${safeName}_${summary.periodShortTag}`;

    if (typeof document !== 'undefined' && document.createElement && document.body && typeof document.body.appendChild === 'function') {
      const existing = typeof document.getElementById === 'function' ? document.getElementById('wp-cert-print-frame') : null;
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }

      const prevTitle = document.title;
      const iframe = document.createElement('iframe');
      iframe.id = 'wp-cert-print-frame';
      iframe.setAttribute('aria-hidden', 'true');
      if (iframe.style) {
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        iframe.style.visibility = 'hidden';
      }

      document.body.appendChild(iframe);

      const cw = iframe.contentWindow;
      if (cw && cw.document && typeof cw.document.open === 'function') {
        cw.document.open();
        cw.document.write(html);
        cw.document.close();

        try {
          document.title = title;
        } catch (_) {}

        const restoreAndCleanup = () => {
          try {
            document.title = prevTitle;
          } catch (_) {}
          if (iframe.parentNode) {
            iframe.parentNode.removeChild(iframe);
          }
        };

        if (typeof cw.focus === 'function') cw.focus();
        if (typeof cw.print === 'function') {
          try {
            cw.print();
          } catch (_) {}
        }

        if (typeof setTimeout === 'function') {
          setTimeout(restoreAndCleanup, 1200);
        } else {
          restoreAndCleanup();
        }
      } else {
        iframe.srcdoc = html;
      }
    }

    return { title, html, summary };
  }

  const api = {
    escapeHtml,
    formatDuration,
    formatLongDate,
    buildStudentSummary,
    generateCertificateHtml,
    printStudentCertificate
  };

  global.PdfCertificateGenerator = api;
  if (typeof window !== 'undefined' && window !== global) {
    window.PdfCertificateGenerator = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
