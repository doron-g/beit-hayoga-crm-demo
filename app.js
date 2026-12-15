/**
 * בית היוגה — מערכת ניהול לידים ומשימות (CRM)
 * Includes:
 * 1. Full "הלידים שלי" (/crm) Kanban & List View
 * 2. Full "המשימות שלי" (/today) Tasks screen (Today, Tomorrow, Yesterday, Date Range, Overdue)
 *    bound directly to leads and their "הפעולה הבאה" indicator
 * 3. Expandable Custom Statuses (add, rename, recolor, reorder, toggle board column visibility)
 * 4. Time-based Column Transition Engine (e.g. "מכירה" -> after 1 week -> "לאחר שבוע")
 */

const STORAGE_KEY = "tc_crm_local_state_v2";

const UNIT_MS = {
  seconds: 1000,
  minutes: 60 * 1000,
  hours: 60 * 60 * 1000,
  days: 24 * 60 * 60 * 1000,
  weeks: 7 * 24 * 60 * 60 * 1000,
};

const UNIT_LABELS = {
  seconds: "שניות",
  minutes: "דקות",
  hours: "שעות",
  days: "ימים",
  weeks: "שבועות",
};

const TASK_TYPE_META = {
  call: { label: "📞 שיחת טלפון", short: "שיחת טלפון" },
  whatsapp: { label: "💬 וואטסאפ", short: "וואטסאפ" },
  meeting: { label: "🤝 פגישה", short: "פגישה" },
  intro_session: { label: "🏋️ אימון היכרות", short: "אימון היכרות" },
  follow_up: { label: "🔔 מעקב", short: "מעקב" },
  task: { label: "✅ משימה", short: "משימה" },
};

function toDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getOffsetDateKey(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return toDateKey(d);
}

function formatDateDisplay(yyyyMmDd) {
  if (!yyyyMmDd) return "";
  const parts = yyyyMmDd.split("-");
  if (parts.length !== 3) return yyyyMmDd;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getDefaultState() {
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;

  const todayKey = getOffsetDateKey(0);
  const tomorrowKey = getOffsetDateKey(1);
  const yesterdayKey = getOffsetDateKey(-1);

  return {
    activePage: "crm", // 'crm' | 'today'
    viewMode: "kanban",
    tasksTab: "today", // 'today' | 'tomorrow' | 'yesterday' | 'range' | 'overdue'
    showAllColumns: true,
    searchQuery: "",
    stages: [
      { id: "249", name: "ליד חדש", color: "#4f8cff", showInBoard: true, isSystem: true },
      { id: "250", name: "בוצע ניסיון שיחה", color: "#38bdf8", showInBoard: true, isSystem: true },
      { id: "251", name: "שיחה שהתקיימה", color: "#a78bfa", showInBoard: true, isSystem: true },
      { id: "252", name: "אימון היכרות", color: "#ffb74d", showInBoard: true, isSystem: true },
      { id: "253", name: "מעקב אחרי אימון היכרות", color: "#f472b6", showInBoard: true, isSystem: true },
      { id: "254", name: "מכירה", color: "#16b364", showInBoard: true, isTerminal: true },
      { id: "256", name: "לאחר שבוע", color: "#8b5cf6", showInBoard: true, isTerminal: true },
      { id: "255", name: "לא נסגר", color: "#ef4444", showInBoard: false, isTerminal: true },
    ],
    rules: [
      {
        id: "rule_default_1",
        fromStageId: "254", // מכירה
        toStageId: "256",   // לאחר שבוע
        durationValue: 1,
        durationUnit: "weeks",
        enabled: true,
      },
    ],
    tasks: [
      {
        id: "T1",
        leadId: "L104",
        type: "call",
        dueDate: todayKey,
        dueTime: "17:00",
        note: "ביקשה שנחזור אליה אחרי העבודה להסבר על כרטיסיית היכרות",
        done: false,
      },
      {
        id: "T2",
        leadId: "L101",
        type: "whatsapp",
        dueDate: todayKey,
        dueTime: "13:40",
        note: "לשלוח מערכת שעות של השבוע הקרוב בוואטסאפ",
        done: false,
      },
      {
        id: "T3",
        leadId: "L106",
        type: "intro_session",
        dueDate: tomorrowKey,
        dueTime: "10:30",
        note: "תואם שיעור ניסיון יוגה נשית — לוודא הגעה בבוקר",
        done: false,
      },
      {
        id: "T4",
        leadId: "L107",
        type: "follow_up",
        dueDate: tomorrowKey,
        dueTime: "14:00",
        note: "שיחת סיכום אחרי אימון היכרות והצעת מנוי שנתי",
        done: false,
      },
      {
        id: "T5",
        leadId: "L105",
        type: "call",
        dueDate: yesterdayKey,
        dueTime: "11:00",
        note: "לסגור סופית הגעה עם חברה שלה דורין",
        done: false,
      },
      {
        id: "T6",
        leadId: "L108",
        type: "whatsapp",
        dueDate: yesterdayKey,
        dueTime: "09:30",
        note: "ווטסאפ ברוכים הבאים לאחר רכישת כרטיסייה",
        done: true,
      },
    ],
    leads: [
      {
        id: "L101",
        name: "ליסה נתנאל",
        phone: "+972533011333",
        email: "alisa31986@gmail.com",
        stageId: "249",
        platform: "אינסטגרם",
        meta: "קמפיין חדש1 · 35-60 נשים · 8.10, 10.11",
        formName: "טופס לידים חדש",
        leadType: "טופס לידים",
        createdAt: now - 6 * hour,
        stageEnteredAt: now - 6 * hour,
        notes: [
          { text: "ליד נקלט אוטומטית מקמפיין אינסטגרם", date: "היום, 07:00", author: "מערכת" }
        ],
      },
      {
        id: "L102",
        name: "מיכל אברהמי",
        phone: "052-8441920",
        email: "michal.av@gmail.com",
        stageId: "249",
        platform: "פייסבוק",
        meta: "קמפיין חדש1 · 35-60 נשים · מודעת וידאו",
        formName: "טופס לידים חדש",
        leadType: "טופס לידים",
        createdAt: now - 3 * hour,
        stageEnteredAt: now - 3 * hour,
        notes: [],
      },
      {
        id: "L103",
        name: "Lena Mullokandov Hariton",
        phone: "+972544203837",
        email: "elena290674@gmail.com",
        stageId: "250",
        platform: "פייסבוק",
        meta: "קמפיין חדש1 · 35-60 נשים · 8.10, 10.11",
        formName: "טופס לידים חדש",
        leadType: "טופס לידים",
        createdAt: now - 8 * day,
        stageEnteredAt: now - 2 * day,
        notes: [
          { text: "ניסיון חיוג ראשון, לא היה מענה, נשלחה הודעת וואטסאפ", date: "לפני יומיים", author: "בית היוגה" }
        ],
      },
      {
        id: "L104",
        name: "רונית שחר",
        phone: "054-6691203",
        email: "ronit.sh@gmail.com",
        stageId: "250",
        platform: "אינסטגרם",
        meta: "קמפיין סתיו · יוגה נשית",
        formName: "טופס לידים חדש",
        leadType: "טופס לידים",
        createdAt: now - 1 * day,
        stageEnteredAt: now - 18 * hour,
        notes: [],
      },
      {
        id: "L105",
        name: "קרן ציפר",
        phone: "0509923881",
        email: "kerenzip14@gmail.com",
        stageId: "251",
        platform: "חבר מביא חבר",
        meta: "חבר מביא חבר · המליץ: דורין סבחה 0504564536",
        formName: "המלצת חבר",
        leadType: "referral",
        createdAt: now - 15 * day,
        stageEnteredAt: now - 4 * day,
        notes: [
          { text: "לסגור סופית אבל ככל הנראה תגיע ביום שני עם דורין", date: "11.11, 08:23", author: "בית היוגה" },
          { text: "🎁 הגיע דרך «חבר מביא חבר» — המליץ: דורין סבחה (0504564536) / ללא ניסיון", date: "10.11, 19:10", author: "מערכת" }
        ],
      },
      {
        id: "L106",
        name: "נועה ברקוביץ",
        phone: "058-4410922",
        email: "noa.berko@gmail.com",
        stageId: "252",
        platform: "אינסטגרם",
        meta: "קמפיין חדש1 · תיאמה שיעור ניסיון ליום שלישי",
        formName: "טופס לידים חדש",
        leadType: "טופס לידים",
        createdAt: now - 5 * day,
        stageEnteredAt: now - 2 * day,
        notes: [],
      },
      {
        id: "L107",
        name: "יעל גולן",
        phone: "050-7123987",
        email: "yael.golan@walla.co.il",
        stageId: "253",
        platform: "לקוח עבר",
        meta: "חזרה לאימון היכרות מחודש · מתעניינת במנוי שנתי",
        formName: "ידני",
        leadType: "ידני",
        createdAt: now - 6 * day,
        stageEnteredAt: now - 1 * day,
        notes: [],
      },
      {
        id: "L108",
        name: "שירה לוי (דוגמא במכירה)",
        phone: "052-3391044",
        email: "shira.levi@gmail.com",
        stageId: "254",
        platform: "חבר מביא חבר",
        meta: "רכשה כרטיסיית היכרות · נמצאת בעמודת מכירה (תעבור אוטומטית ל'לאחר שבוע')",
        formName: "המלצת חבר",
        leadType: "referral",
        createdAt: now - 3 * day,
        stageEnteredAt: now - 2 * day,
        notes: [
          { text: "נסגרה מכירה! החוק האוטומטי יעביר אותה לעמודת 'לאחר שבוע' כשיחלפו 7 ימים מרגע הכניסה לעמודה.", date: "לפני יומיים", author: "בית היוגה" }
        ],
      }
    ],
  };
}

let state = loadState();
let activeDrawerLeadId = null;
let draggedLeadId = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.stages) && Array.isArray(parsed.leads)) {
        if (!Array.isArray(parsed.tasks)) parsed.tasks = getDefaultState().tasks;
        if (!parsed.activePage) parsed.activePage = "crm";
        if (!parsed.tasksTab) parsed.tasksTab = "today";
        // Always start fresh with no hidden search filter on page reload
        parsed.searchQuery = "";
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Could not read state from localStorage", e);
  }
  return getDefaultState();
}

function saveState() {
  try {
    // Never persist transient searchQuery into localStorage
    const snapshot = { ...state, searchQuery: "" };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch (e) {
    console.warn("Could not save state", e);
  }
}

function resetDemoData() {
  const currentPage = state.activePage || "crm";
  state = getDefaultState();
  state.activePage = currentPage;
  saveState();
  renderAll();
  showToast("🔄 נתוני הדמו, המשימות והאוטומציות אופסו לברירת המחדל");
}

// ============================================================================
// Helpers & Lead Next-Action Computation from Tasks
// ============================================================================

function getStageById(stageId) {
  return state.stages.find((s) => s.id === stageId);
}

function getLeadById(leadId) {
  return state.leads.find((l) => l.id === leadId);
}

function getOpenTasksForLead(leadId) {
  return (state.tasks || [])
    .filter((t) => t.leadId === leadId && !t.done)
    .sort((a, b) => `${a.dueDate}T${a.dueTime}`.localeCompare(`${b.dueDate}T${b.dueTime}`));
}

function computeLeadNextActionInfo(lead) {
  const openTasks = getOpenTasksForLead(lead.id);
  const todayKey = getOffsetDateKey(0);
  const tomorrowKey = getOffsetDateKey(1);

  if (openTasks.length > 0) {
    const nextTask = openTasks[0];
    const typeInfo = TASK_TYPE_META[nextTask.type] || TASK_TYPE_META.task;
    if (nextTask.dueDate < todayKey) {
      return {
        label: `⚠️ באיחור: ${typeInfo.short} (${formatDateDisplay(nextTask.dueDate)} ${nextTask.dueTime})`,
        type: "overdue",
      };
    }
    if (nextTask.dueDate === todayKey) {
      return {
        label: `${typeInfo.label} · היום ב-${nextTask.dueTime}`,
        type: "today",
      };
    }
    if (nextTask.dueDate === tomorrowKey) {
      return {
        label: `${typeInfo.label} · מחר ב-${nextTask.dueTime}`,
        type: "future",
      };
    }
    return {
      label: `${typeInfo.label} · ${formatDateDisplay(nextTask.dueDate)} ${nextTask.dueTime}`,
      type: "future",
    };
  }

  // No open task scheduled — check if cooling/rotting (7+ days old)
  const ageDays = (Date.now() - (lead.createdAt || Date.now())) / (24 * 60 * 60 * 1000);
  if (ageDays >= 7) {
    return {
      label: "🥶 מתקרר — אין מעקב",
      type: "rotting",
    };
  }
  return {
    label: "אין פעולה הבאה",
    type: "none",
  };
}

function getWhatsAppUrl(phone) {
  const digits = String(phone || "").replace(/[^0-9]/g, "");
  if (!digits) return "#";
  const intl = digits.startsWith("0") ? "972" + digits.slice(1) : digits;
  return `https://wa.me/${intl}`;
}

function getPlatformBadgeClass(platform) {
  switch (platform) {
    case "אינסטגרם":
      return "pf-ig";
    case "פייסבוק":
      return "pf-fb";
    case "לקוח עבר":
      return "pf-past";
    case "חבר מביא חבר":
      return "pf-ref";
    default:
      return "pf-web";
  }
}

function formatRelativeAge(timestampMs) {
  const diff = Math.max(0, Date.now() - timestampMs);
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `לפני ${sec} שנ׳`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `לפני ${min} ד׳`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `לפני ${hr} ש׳`;
  const days = Math.floor(hr / 24);
  return `לפני ${days} י׳`;
}

function formatDurationShort(ms) {
  if (ms <= 0) return "כעת";
  const sec = Math.ceil(ms / 1000);
  if (sec < 60) return `${sec} שנ׳`;
  const min = Math.ceil(sec / 60);
  if (min < 60) return `${min} דק׳`;
  const hr = Math.ceil(min / 60);
  if (hr < 24) return `${hr} שע׳`;
  const days = (ms / (24 * 60 * 60 * 1000)).toFixed(1).replace(/\.0$/, "");
  return `${days} ימים`;
}

function getRuleForStage(stageId) {
  return state.rules.find((r) => r.enabled && r.fromStageId === stageId);
}

function getRuleDurationMs(rule) {
  const mult = UNIT_MS[rule.durationUnit] || UNIT_MS.days;
  return Number(rule.durationValue) * mult;
}

// ============================================================================
// Page Navigation: "הלידים שלי" (/crm) <-> "המשימות שלי" (/today)
// ============================================================================

function switchPage(pageName) {
  state.activePage = pageName;
  saveState(true);

  const isCrm = pageName === "crm";
  const isToday = pageName === "today";
  const isSubs = pageName === "subscriptions";

  document.getElementById("pageCrm").style.display = isCrm ? "flex" : "none";
  document.getElementById("pageToday").style.display = isToday ? "flex" : "none";
  const pageSubs = document.getElementById("pageSubscriptions");
  if (pageSubs) pageSubs.style.display = isSubs ? "flex" : "none";

  document.getElementById("navLeads").classList.toggle("active", isCrm);
  document.getElementById("navTasks").classList.toggle("active", isToday);
  const navSubs = document.getElementById("navSubscriptions");
  if (navSubs) navSubs.classList.toggle("active", isSubs);

  const headerTitle = document.getElementById("pageHeaderTitle");
  const headerSub = document.getElementById("pageHeaderSubtitle");
  const headerSwitchBtn = document.getElementById("headerSwitchPageBtn");

  if (isCrm) {
    headerTitle.textContent = "הלידים שלי";
    headerSub.textContent = "פייפליין המכירה של בית היוגה · תומך בהרחבת סטטוסים ומעבר עמודות אוטומטי מבוסס זמן";
    headerSwitchBtn.textContent = "📋 המשימות שלי";
    headerSwitchBtn.onclick = () => switchPage("today");
  } else if (isToday) {
    headerTitle.textContent = "📋 המשימות שלי";
    headerSub.textContent = "כל המשימות והשיחות שמחכות לך בבית היוגה — לפי יום";
    headerSwitchBtn.textContent = "🗂️ הלידים שלי";
    headerSwitchBtn.onclick = () => switchPage("crm");
  } else if (isSubs) {
    headerTitle.textContent = "📊 דוח מנויים";
    headerSub.textContent = "ריכוז כל המנויים והכרטיסיות בבית היוגה — שם, טלפון, סוג מנוי ותאריך עדכון";
    headerSwitchBtn.textContent = "🗂️ הלידים שלי";
    headerSwitchBtn.onclick = () => switchPage("crm");
  }

  renderAll();
}

// ============================================================================
// Time-Based Column Transition Engine
// ============================================================================

function evaluateAutomationRules() {
  // Never auto-mutate or overwrite cloud state before initial sync completes
  if (typeof hasLoadedFromCloud !== "undefined" && !hasLoadedFromCloud) {
    updateLiveCountdowns();
    return;
  }

  const now = Date.now();
  let movedCount = 0;

  state.leads.forEach((lead) => {
    const rule = getRuleForStage(lead.stageId);
    if (!rule) return;

    const targetStage = getStageById(rule.toStageId);
    if (!targetStage) return;

    const enteredAt = lead.stageEnteredAt || lead.createdAt || now;
    const requiredMs = getRuleDurationMs(rule);
    const elapsedMs = now - enteredAt;

    if (elapsedMs >= requiredMs) {
      const fromStageName = getStageById(lead.stageId)?.name || "עמודה קודמת";
      lead.stageId = targetStage.id;
      lead.stageEnteredAt = now;
      lead.lastAutoMovedInfo = `הועבר אוטומטית מ"${fromStageName}" אחרי ${rule.durationValue} ${UNIT_LABELS[rule.durationUnit]}`;
      lead.notes = lead.notes || [];
      lead.notes.unshift({
        text: `⚡ אוטומציה: הליד הועבר אוטומטית מעמודת "${fromStageName}" לעמודת "${targetStage.name}" לאחר ${rule.durationValue} ${UNIT_LABELS[rule.durationUnit]}.`,
        date: new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }),
        author: "מנוע אוטומציה",
      });
      movedCount++;
      showToast(`⚡ הליד "${lead.name}" עבר אוטומטית מ"${fromStageName}" ל"${targetStage.name}"!`);
    }
  });

  if (movedCount > 0) {
    saveState();
    renderAll();
    if (activeDrawerLeadId) {
      renderDrawerContent(activeDrawerLeadId);
    }
  } else {
    updateLiveCountdowns();
  }
}

function updateLiveCountdowns() {
  const now = Date.now();
  document.querySelectorAll("[data-countdown-lead]").forEach((el) => {
    const leadId = el.getAttribute("data-countdown-lead");
    const lead = state.leads.find((l) => l.id === leadId);
    if (!lead) return;
    const rule = getRuleForStage(lead.stageId);
    if (!rule) return;
    const targetStage = getStageById(rule.toStageId);
    if (!targetStage) return;
    const remaining = Math.max(0, getRuleDurationMs(rule) - (now - (lead.stageEnteredAt || lead.createdAt)));
    el.textContent = `⏱️ יעבור ל"${targetStage.name}" בעוד ${formatDurationShort(remaining)}`;
  });
}

function simulateTimeTravel(minutesForward) {
  const shiftMs = minutesForward * 60 * 1000;
  state.leads.forEach((lead) => {
    lead.stageEnteredAt = (lead.stageEnteredAt || lead.createdAt) - shiftMs;
    lead.createdAt = lead.createdAt - shiftMs;
  });
  saveState();
  const label = minutesForward >= 7 * 24 * 60 ? "7 ימים" : `${Math.round(minutesForward / (60 * 24))} יום`;
  showToast(`⏩ סימולציית זמן: קידמנו את זמן השהייה של הלידים ב-${label} קדימה`);
  evaluateAutomationRules();
  renderAll();
}

// ============================================================================
// Stage Move & Drag-and-Drop
// ============================================================================

function moveLeadToStage(leadId, newStageId, sourceLabel = "ידני", extraOverride = null) {
  const lead = state.leads.find((l) => l.id === leadId);
  if (!lead || lead.stageId === newStageId) return;

  const oldStage = getStageById(lead.stageId);
  const newStage = getStageById(newStageId);
  if (!newStage) return;

  const lostReasonOverride =
    typeof extraOverride === "string"
      ? extraOverride
      : extraOverride && extraOverride.lostReason
      ? extraOverride.lostReason
      : null;

  const saleOptionOverride =
    extraOverride && typeof extraOverride === "object" && extraOverride.saleOption
      ? extraOverride.saleOption
      : null;

  const saleExtraNote =
    extraOverride && typeof extraOverride === "object" && extraOverride.saleExtraNote
      ? extraOverride.saleExtraNote
      : "";

  // Mandatory Lost Reason Gate when moving to "לא נסגר"
  if (isNotClosedStage(newStage) && !lostReasonOverride) {
    openLostReasonModal(leadId, newStageId, sourceLabel);
    return;
  }

  // Mandatory Sale Option Gate when moving to "מכירה"
  if (isSaleStage(newStage) && !saleOptionOverride) {
    openSaleOptionModal(leadId, newStageId, sourceLabel);
    return;
  }

  lead.stageId = newStageId;
  lead.stageEnteredAt = Date.now();
  delete lead.lastAutoMovedInfo;

  lead.notes = Array.isArray(lead.notes) ? lead.notes : [];
  if (isNotClosedStage(newStage)) {
    const cleanReason = String(lostReasonOverride || "").trim();
    lead.lostReason = cleanReason;
    lead.notes.unshift({
      text: `❌ הועבר ל"${newStage.name}" — סיבה: ${cleanReason} (${sourceLabel})`,
      date: new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }),
      author: "בית היוגה",
    });
  } else if (isSaleStage(newStage)) {
    if (lead.lostReason) {
      lead.lostReason = "";
    }
    const cleanSale = String(saleOptionOverride || "").trim();
    const extraPart = saleExtraNote ? ` — ${saleExtraNote}` : "";
    // Prepends to existing notes without ever overwriting previous notes
    lead.notes.unshift({
      text: `🎉 נסגרה מכירה: ${cleanSale}${extraPart} (${sourceLabel})`,
      date: formatFullNoteDateNow(),
      timestamp: Date.now(),
      author: "בית היוגה",
    });
  } else {
    if (lead.lostReason) {
      lead.lostReason = "";
    }
    lead.notes.unshift({
      text: `שלב שונה מ"${oldStage ? oldStage.name : ""}" ל"${newStage.name}" (${sourceLabel})`,
      date: new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }),
      author: "בית היוגה",
    });
  }

  saveState();
  renderAll();
  if (activeDrawerLeadId === leadId) {
    renderDrawerContent(leadId);
  }

  const matchingRule = getRuleForStage(newStageId);
  if (isNotClosedStage(newStage)) {
    showToast(`❌ "${lead.name}" הועבר ל"${newStage.name}" (סיבה נשמרה)`);
  } else if (isSaleStage(newStage)) {
    const ruleHint = matchingRule
      ? ` · ⏱️ יעבור ל"${getStageById(matchingRule.toStageId)?.name}" בעוד ${matchingRule.durationValue} ${UNIT_LABELS[matchingRule.durationUnit]}`
      : "";
    showToast(`🎉 "${lead.name}" הועבר למכירה (${saleOptionOverride}) — נשמר בהערות${ruleHint}`);
  } else if (matchingRule) {
    const destStage = getStageById(matchingRule.toStageId);
    showToast(
      `✅ "${lead.name}" הועבר ל"${newStage.name}". ⏱️ מתוזמן לעבור ל"${destStage?.name}" בעוד ${matchingRule.durationValue} ${UNIT_LABELS[matchingRule.durationUnit]}`
    );
  } else {
    showToast(`✅ "${lead.name}" הועבר לעמודה "${newStage.name}"`);
  }
}

function handleDragStart(event, leadId) {
  draggedLeadId = leadId;
  event.dataTransfer.setData("text/plain", leadId);
  event.currentTarget.classList.add("dragging");
}

function handleDragEnd(event) {
  event.currentTarget.classList.remove("dragging");
  document.querySelectorAll(".kanban-col.drag-over").forEach((col) => col.classList.remove("drag-over"));
}

function handleDragOver(event) {
  event.preventDefault();
  event.currentTarget.classList.add("drag-over");
}

function handleDragLeave(event) {
  event.currentTarget.classList.remove("drag-over");
}

function handleDrop(event, targetStageId) {
  event.preventDefault();
  event.currentTarget.classList.remove("drag-over");
  const leadId = event.dataTransfer.getData("text/plain") || draggedLeadId;
  if (leadId) {
    moveLeadToStage(leadId, targetStageId, "גרירה בלוח");
  }
  draggedLeadId = null;
}

// ============================================================================
// My Tasks Screen ("📋 המשימות שלי" - /today)
// ============================================================================

function setTasksTab(tabName) {
  state.tasksTab = tabName;
  saveState(true);
  renderTasksPage();
}

function renderTasksPage() {
  const todayKey = getOffsetDateKey(0);
  const tomorrowKey = getOffsetDateKey(1);
  const yesterdayKey = getOffsetDateKey(-1);

  const rangeFromInput = document.getElementById("taskRangeFrom");
  const rangeToInput = document.getElementById("taskRangeTo");
  if (!rangeFromInput.value) rangeFromInput.value = yesterdayKey;
  if (!rangeToInput.value) rangeToInput.value = getOffsetDateKey(7);

  const allTasks = state.tasks || [];

  // Bucket counts
  const todayTasks = allTasks.filter((t) => t.dueDate === todayKey);
  const tomorrowTasks = allTasks.filter((t) => t.dueDate === tomorrowKey);
  const yesterdayTasks = allTasks.filter((t) => t.dueDate === yesterdayKey);
  const overdueTasks = allTasks.filter((t) => !t.done && t.dueDate < todayKey);

  document.getElementById("taskCount_today").textContent = `(${todayTasks.length})`;
  document.getElementById("taskCount_tomorrow").textContent = `(${tomorrowTasks.length})`;
  document.getElementById("taskCount_yesterday").textContent = `(${yesterdayTasks.length})`;
  document.getElementById("taskCount_overdue").textContent = `(${overdueTasks.length})`;

  // Sidebar open tasks count badge
  const totalOpenTasks = allTasks.filter((t) => !t.done).length;
  const sidebarBadge = document.getElementById("sidebarOpenTasksBadge");
  if (sidebarBadge) sidebarBadge.textContent = totalOpenTasks;

  // Toggle active tab class
  ["today", "tomorrow", "yesterday", "range", "overdue"].forEach((tab) => {
    const btn = document.getElementById("taskTab_" + tab);
    if (btn) btn.classList.toggle("active", state.tasksTab === tab);
  });

  // Show/hide range inputs
  document.getElementById("tasksRangeInputs").style.display = state.tasksTab === "range" ? "flex" : "none";

  // Filter tasks for active tab
  let bucketTasks = [];
  if (state.tasksTab === "today") {
    bucketTasks = todayTasks;
  } else if (state.tasksTab === "tomorrow") {
    bucketTasks = tomorrowTasks;
  } else if (state.tasksTab === "yesterday") {
    bucketTasks = yesterdayTasks;
  } else if (state.tasksTab === "overdue") {
    bucketTasks = overdueTasks;
  } else if (state.tasksTab === "range") {
    const fromKey = rangeFromInput.value || "0000-00-00";
    const toKey = rangeToInput.value || "9999-12-31";
    bucketTasks = allTasks.filter((t) => t.dueDate >= fromKey && t.dueDate <= toKey);
  }

  // Search query filter inside tasks page
  const q = (document.getElementById("tasksSearchInput")?.value || "").trim().toLowerCase();
  if (q) {
    bucketTasks = bucketTasks.filter((t) => {
      const lead = getLeadById(t.leadId);
      const typeInfo = TASK_TYPE_META[t.type] || TASK_TYPE_META.task;
      return (
        (lead && lead.name.toLowerCase().includes(q)) ||
        (lead && lead.phone.toLowerCase().includes(q)) ||
        (t.note && t.note.toLowerCase().includes(q)) ||
        typeInfo.label.toLowerCase().includes(q)
      );
    });
  }

  // Sort by dueDate + dueTime, open tasks first
  bucketTasks.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return `${a.dueDate}T${a.dueTime}`.localeCompare(`${b.dueDate}T${b.dueTime}`);
  });

  const openInBucket = bucketTasks.filter((t) => !t.done).length;
  document.getElementById("tasksSummaryCount").textContent = `${bucketTasks.length} פעילויות · ${openInBucket} פתוחות`;

  const contentArea = document.getElementById("tasksContentArea");

  if (bucketTasks.length === 0) {
    const emptyMsg =
      state.tasksTab === "overdue"
        ? "אין פעילויות שלא בוצעו 🎉 פותחים ליד בפייפליין וקובעים לו פעולה הבאה."
        : "אין פעילויות מתוזמנות לתצוגה זו. ניתן לקבוע פעילות חדשה מהכפתור למעלה או מתוך כרטיס הליד.";
    contentArea.innerHTML = `<div class="panel-empty"><p style="margin: 0;">${emptyMsg}</p></div>`;
    return;
  }

  const cardsHtml = bucketTasks
    .map((task) => {
      const lead = getLeadById(task.leadId);
      const stage = lead ? getStageById(lead.stageId) : null;
      const typeInfo = TASK_TYPE_META[task.type] || TASK_TYPE_META.task;
      const isOverdue = !task.done && task.dueDate < todayKey;
      const isToday = task.dueDate === todayKey;

      const dateClass = isOverdue ? "tasks-due-overdue" : isToday ? "tasks-due-today" : "";
      const overdueTag = isOverdue ? `<span class="tasks-due-tag">באיחור</span>` : "";
      const stageColor = stage ? stage.color : "#98a2b3";

      return `
        <article class="task-card-item ${task.done ? "task-card-done" : ""} ${isOverdue ? "task-card-overdue" : ""}" onclick="if('${lead?.id || ""}') openLeadDrawer('${lead?.id || ""}', event)">
          <div class="task-card-top">
            <div class="task-card-check-wrap" onclick="event.stopPropagation()">
              <button
                type="button"
                class="act-check ${task.done ? "task-check-done" : ""}"
                title="${task.done ? "החזרה לפתוחות" : "סמן כבוצע"}"
                onclick="toggleTaskDone('${task.id}')"
              >✓</button>
            </div>

            <div class="task-card-main">
              <div class="task-card-header-row">
                <span class="tasks-title-chip">${typeInfo.label}</span>
                <span class="task-card-datetime ${dateClass}">
                  📅 ${formatDateDisplay(task.dueDate)} · 🕒 <span dir="ltr">${escapeHtml(task.dueTime || "10:00")}</span>
                  ${overdueTag}
                </span>
              </div>

              ${task.note ? `<div class="task-card-note">${escapeHtml(task.note)}</div>` : ""}
            </div>

            <div class="task-card-del" onclick="event.stopPropagation()">
              <button class="btn danger sm" type="button" onclick="deleteTask('${task.id}')" title="מחק פעילות">🗑️</button>
            </div>
          </div>

          <div class="task-card-foot" onclick="event.stopPropagation()">
            <div class="task-card-lead-info">
              ${
                lead
                  ? `
                    <a class="tasks-studio-link" onclick="openLeadDrawer('${lead.id}', event)" title="לכרטיס הליד">
                      👤 ${escapeHtml(lead.name)}
                    </a>
                    <div class="lead-contact-row" style="margin: 0;">
                      <a class="tasks-phone" href="tel:${escapeHtml(lead.phone)}" dir="ltr">
                        📞 ${escapeHtml(lead.phone)}
                      </a>
                      <a class="wa-inline-btn" href="${getWhatsAppUrl(lead.phone)}" target="_blank" rel="noreferrer" title="פתח שיחת וואטסאפ">
                        💬 וואטסאפ
                      </a>
                    </div>
                  `
                  : `<span style="color: var(--muted);">ליד שנמחק</span>`
              }
            </div>

            <div class="task-card-stage-pill">
              <span class="stage-dot" style="--stage-color: ${stageColor};"></span>
              <span>${escapeHtml(stage ? stage.name : "—")}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  contentArea.innerHTML = `
    <div class="tasks-cards-grid">
      ${cardsHtml}
    </div>
  `;
}

function toggleTaskDone(taskId) {
  const task = (state.tasks || []).find((t) => t.id === taskId);
  if (!task) return;
  task.done = !task.done;

  const lead = getLeadById(task.leadId);
  const typeInfo = TASK_TYPE_META[task.type] || TASK_TYPE_META.task;
  if (lead && task.done) {
    lead.notes = lead.notes || [];
    lead.notes.unshift({
      text: `✅ בוצעה פעילות: ${typeInfo.short}${task.note ? " — " + task.note : ""}`,
      date: new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }),
      author: "בית היוגה",
    });
  }

  saveState();
  renderAll();
  if (activeDrawerLeadId) renderDrawerContent(activeDrawerLeadId);
  showToast(task.done ? "✅ הפעילות סומנה כבוצעה!" : "↩️ הפעילות הוחזרה לפתוחות");
}

function deleteTask(taskId) {
  const task = (state.tasks || []).find((t) => t.id === taskId);
  if (!task) return;

  const lead = getLeadById(task.leadId);
  const typeInfo = TASK_TYPE_META[task.type] || TASK_TYPE_META.task;
  const archiveId = "ARC_T_" + Date.now();
  const currentUser = document.getElementById("currentUserBadge")?.textContent || "בית היוגה";

  state.deletedArchive = state.deletedArchive || [];
  state.deletedArchive.unshift({
    archiveId,
    itemType: "task",
    title: `${typeInfo.label}${lead ? " · " + lead.name : ""}`,
    subtitle: `${formatDateDisplay(task.dueDate)} בשעה ${task.dueTime || "10:00"}${task.note ? " — " + task.note : ""}`,
    deletedAt: new Date().toLocaleString("he-IL"),
    deletedBy: currentUser,
    itemJson: JSON.stringify(task),
    relatedTasksJson: "[]",
  });

  state.tasks = (state.tasks || []).filter((t) => t.id !== taskId);
  saveState();
  renderAll();
  if (activeDrawerLeadId) renderDrawerContent(activeDrawerLeadId);
  showUndoToast(`🗑️ הפעילות הועברה לסל המיחזור`, archiveId);
}

function openNewTaskModal(preselectedLeadId = null) {
  const leadSel = document.getElementById("ntLeadSelect");
  leadSel.innerHTML = state.leads
    .map(
      (l) =>
        `<option value="${l.id}" ${l.id === preselectedLeadId ? "selected" : ""}>${escapeHtml(l.name)} (${escapeHtml(
          l.phone
        )})</option>`
    )
    .join("");

  const dueInput = document.getElementById("ntDueInput");
  dueInput.value = `${getOffsetDateKey(0)}T10:00`;
  document.getElementById("ntNoteInput").value = "";
  document.getElementById("newTaskModal").classList.add("open");
}

function closeNewTaskModal() {
  document.getElementById("newTaskModal").classList.remove("open");
}

function handleCreateTaskModal(event) {
  event.preventDefault();
  const leadId = document.getElementById("ntLeadSelect").value;
  const type = document.getElementById("ntTypeSelect").value;
  const dueRaw = document.getElementById("ntDueInput").value;
  const note = document.getElementById("ntNoteInput").value.trim();

  createTaskForLead(leadId, type, dueRaw, note);
  closeNewTaskModal();
}

function normalizeDateString(val) {
  const s = String(val || "").trim();
  if (!s) return getOffsetDateKey(0);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (s.includes("T")) {
    const dPart = s.split("T")[0];
    if (/^\d{4}-\d{2}-\d{2}$/.test(dPart)) return dPart;
  }
  if (s.includes("/")) {
    const p = s.split("/");
    if (p.length === 3 && p[2].length === 4) {
      return `${p[2]}-${p[1].padStart(2, "0")}-${p[0].padStart(2, "0")}`;
    }
  }
  const parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    return toDateKey(parsed);
  }
  return getOffsetDateKey(0);
}

function normalizeTimeString(val) {
  const s = String(val || "").trim();
  if (!s) return "10:00";
  const match = s.match(/(\d{1,2}):(\d{2})/);
  if (match) {
    return `${match[1].padStart(2, "0")}:${match[2]}`;
  }
  return "10:00";
}

function createTaskForLead(leadId, type, dueDateTimeStr, note) {
  const [datePart, timePart] = String(dueDateTimeStr || "").split("T");
  const dueDate = normalizeDateString(datePart);
  const dueTime = normalizeTimeString(timePart || "10:00");

  const newTask = {
    id: "T" + Date.now(),
    leadId,
    type,
    dueDate,
    dueTime,
    note,
    done: false,
  };

  state.tasks = state.tasks || [];
  state.tasks.push(newTask);

  const lead = getLeadById(leadId);
  const typeInfo = TASK_TYPE_META[type] || TASK_TYPE_META.task;
  if (lead) {
    lead.notes = lead.notes || [];
    lead.notes.unshift({
      text: `⏭️ נקבעה פעילות: ${typeInfo.short} ל-${formatDateDisplay(dueDate)} בשעה ${dueTime}${note ? " (" + note + ")" : ""}`,
      date: new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }),
      author: "בית היוגה",
    });
  }

  // If user is on the My Tasks page, automatically switch to the matching tab (Today / Tomorrow / Range) so they immediately see the newly created task!
  const todayKey = getOffsetDateKey(0);
  const tomorrowKey = getOffsetDateKey(1);
  const yesterdayKey = getOffsetDateKey(-1);
  if (dueDate === todayKey) {
    state.tasksTab = "today";
  } else if (dueDate === tomorrowKey) {
    state.tasksTab = "tomorrow";
  } else if (dueDate === yesterdayKey) {
    state.tasksTab = "yesterday";
  } else if (dueDate < todayKey) {
    state.tasksTab = "overdue";
  } else {
    state.tasksTab = "range";
    const rangeFromInput = document.getElementById("taskRangeFrom");
    const rangeToInput = document.getElementById("taskRangeTo");
    if (rangeFromInput) rangeFromInput.value = todayKey;
    if (rangeToInput && (!rangeToInput.value || rangeToInput.value < dueDate)) rangeToInput.value = dueDate;
  }

  saveState();
  renderAll();
  if (activeDrawerLeadId === leadId) renderDrawerContent(leadId);
  showToast(`⏭️ נקבעה פעילות "${typeInfo.short}" ל-${formatDateDisplay(dueDate)} בשעה ${dueTime}`);
}

// ============================================================================
// Rendering CRM Board & List
// ============================================================================

function getFilteredLeads() {
  const q = (state.searchQuery || "").trim().toLowerCase();
  return state.leads.filter((lead) => {
    if (!q) return true;
    return (
      (lead.name && lead.name.toLowerCase().includes(q)) ||
      (lead.phone && lead.phone.toLowerCase().includes(q)) ||
      (lead.email && lead.email.toLowerCase().includes(q)) ||
      (lead.meta && lead.meta.toLowerCase().includes(q)) ||
      (lead.platform && lead.platform.toLowerCase().includes(q))
    );
  });
}

function renderActiveRulesStrip() {
  const strip = document.getElementById("activeRulesStrip");
  const badge = document.getElementById("rulesCountBadge");
  const enabledRules = state.rules.filter((r) => r.enabled);
  badge.textContent = enabledRules.length;

  if (enabledRules.length === 0) {
    strip.innerHTML = `<span style="color: var(--muted); font-size: 13px; font-weight: 600;">⚡ אין כרגע חוקי מעבר אוטומטי פעילים. לחץ על "הגדר חוק חדש" כדי להוסיף.</span>`;
    return;
  }

  const pillsHtml = enabledRules
    .map((rule) => {
      const fromName = getStageById(rule.fromStageId)?.name || "?";
      const toName = getStageById(rule.toStageId)?.name || "?";
      return `
        <span class="automation-pill">
          <span>⚡ בסטטוס <strong>"${escapeHtml(fromName)}"</strong></span>
          <span class="rule-arrow">⬅️</span>
          <span>אחרי <strong>${rule.durationValue} ${UNIT_LABELS[rule.durationUnit]}</strong></span>
          <span class="rule-arrow">⬅️</span>
          <span>עובר ל-<strong>"${escapeHtml(toName)}"</strong></span>
        </span>
      `;
    })
    .join("");

  strip.innerHTML = `
    <span style="font-weight: 700; font-size: 13px; color: #4c1d95;">אוטומציות פעילות:</span>
    ${pillsHtml}
  `;
}

function renderKanban() {
  const container = document.getElementById("kanbanView");
  const filteredLeads = getFilteredLeads();

  const visibleStages = state.stages.filter((s) => {
    if (state.showAllColumns) return s.showInBoard !== false;
    return !s.isTerminal && s.showInBoard !== false;
  });

  let totalInVisibleBoard = 0;

  const colsHtml = visibleStages
    .map((stage) => {
      const stageLeads = filteredLeads.filter((l) => l.stageId === stage.id);
      totalInVisibleBoard += stageLeads.length;
      const stageRule = getRuleForStage(stage.id);
      const ruleTarget = stageRule ? getStageById(stageRule.toStageId) : null;

      const cardsHtml =
        stageLeads.length === 0
          ? `<div class="kanban-empty">אין לידים בעמודה זו<br/><span style="font-size:11.5px;">גרור ליד לכאן</span></div>`
          : stageLeads.map((lead) => renderLeadCardHtml(lead)).join("");

      return `
        <div
          class="kanban-col"
          ondragover="handleDragOver(event)"
          ondragleave="handleDragLeave(event)"
          ondrop="handleDrop(event, '${stage.id}')"
        >
          <div class="kanban-col-head">
            <div class="col-title-wrap">
              <span class="stage-dot" style="--stage-color: ${stage.color};"></span>
              <span class="col-title" title="${escapeHtml(stage.name)}">${escapeHtml(stage.name)}</span>
              ${
                stageRule && ruleTarget
                  ? `<span class="col-rule-indicator" title="אחרי ${stageRule.durationValue} ${UNIT_LABELS[stageRule.durationUnit]} עובר אוטומטית ל-${escapeHtml(ruleTarget.name)}">⚡ ${stageRule.durationValue} ${UNIT_LABELS[stageRule.durationUnit]} ⬅️ ${escapeHtml(ruleTarget.name)}</span>`
                  : ""
              }
            </div>
            <span class="kanban-count">${stageLeads.length}</span>
          </div>
          <div class="kanban-cards">
            ${cardsHtml}
          </div>
        </div>
      `;
    })
    .join("");

  const addColButtonHtml = `
    <button class="kanban-add-col" type="button" onclick="openStatusesModal()">
      <span style="font-size: 24px;">➕</span>
      <span>הוסף עמודה / סטטוס</span>
    </button>
  `;

  container.innerHTML = colsHtml + addColButtonHtml;

  const countLabel = document.getElementById("leadsCountLabel");
  countLabel.textContent =
    state.viewMode === "kanban"
      ? `${totalInVisibleBoard} לידים בצינור (${state.leads.length} סה״כ)`
      : `${filteredLeads.length} לידים`;
}

function renderLeadCardHtml(lead) {
  const pfClass = getPlatformBadgeClass(lead.platform);
  const rule = getRuleForStage(lead.stageId);
  const ruleTarget = rule ? getStageById(rule.toStageId) : null;
  const now = Date.now();
  const enteredAt = lead.stageEnteredAt || lead.createdAt || now;
  const nextInfo = computeLeadNextActionInfo(lead);

  let autoBannerHtml = "";
  if (rule && ruleTarget) {
    const remainingMs = Math.max(0, getRuleDurationMs(rule) - (now - enteredAt));
    autoBannerHtml = `
      <div class="auto-move-banner">
        <span data-countdown-lead="${lead.id}">⏱️ יעבור ל"${escapeHtml(ruleTarget.name)}" בעוד ${formatDurationShort(remainingMs)}</span>
      </div>
    `;
  } else if (lead.lastAutoMovedInfo) {
    autoBannerHtml = `
      <div class="auto-move-banner moved-already">
        <span>✅ ${escapeHtml(lead.lastAutoMovedInfo)}</span>
      </div>
    `;
  }

  const nextActionClass =
    nextInfo.type === "rotting"
      ? "next-rotting"
      : nextInfo.type === "today"
      ? "next-today"
      : nextInfo.type === "overdue"
      ? "next-overdue"
      : "next-none";

  const stripeClass = rule
    ? "stripe-auto"
    : nextInfo.type === "overdue"
    ? "stripe-overdue"
    : nextInfo.type === "today"
    ? "stripe-today"
    : nextInfo.type === "future"
    ? "stripe-future"
    : "stripe-none";

  const stageOptionsHtml = state.stages
    .map(
      (s) =>
        `<option value="${s.id}" ${s.id === lead.stageId ? "selected" : ""}>${escapeHtml(s.name)}</option>`
    )
    .join("");

  return `
    <article
      class="lead-card ${stripeClass}"
      draggable="true"
      ondragstart="handleDragStart(event, '${lead.id}')"
      ondragend="handleDragEnd(event)"
      onclick="openLeadDrawer('${lead.id}', event)"
    >
      <div class="lead-card-top">
        <strong>${escapeHtml(lead.name)}</strong>
        <div class="lead-badges">
          <span class="pf-badge ${pfClass}">${escapeHtml(lead.platform || "אתר")}</span>
        </div>
      </div>

      <div class="lead-contact-row" onclick="event.stopPropagation()">
        <a class="lead-phone" href="tel:${escapeHtml(lead.phone)}" title="חייג לליד">
          📞 ${escapeHtml(lead.phone)}
        </a>
        <a class="wa-inline-btn" href="${getWhatsAppUrl(lead.phone)}" target="_blank" rel="noreferrer" title="שלח הודעת וואטסאפ">
          💬 וואטסאפ
        </a>
      </div>

      ${lead.meta ? `<div class="lead-meta">${escapeHtml(lead.meta)}</div>` : ""}

      ${
        (() => {
          const saleInfo = getLeadSalePackageInfo(lead);
          if (!saleInfo) return "";
          return `<div class="sale-package-banner" title="${escapeHtml(saleInfo.extraNote ? saleInfo.label + " — " + saleInfo.extraNote : saleInfo.label)}">
            <span>🎉</span>
            <span><strong>מנוי:</strong> ${escapeHtml(saleInfo.label)}${saleInfo.extraNote ? ` <span style="font-weight: 500; opacity: 0.9;">· ${escapeHtml(saleInfo.extraNote)}</span>` : ""}</span>
          </div>`;
        })()
      }

      ${
        lead.lostReason
          ? `<div class="lost-reason-banner"><span>❌</span><span>סיבה: ${escapeHtml(lead.lostReason)}</span></div>`
          : ""
      }

      <div class="next-action ${nextActionClass}">
        <span>${escapeHtml(nextInfo.label)}</span>
      </div>

      ${autoBannerHtml}

      <div class="lead-card-foot" onclick="event.stopPropagation()">
        <span class="lead-age" title="זמן בעמודה הנוכחית">${formatRelativeAge(enteredAt)}</span>
        <select
          class="lead-stage-select"
          aria-label="שינוי סטטוס מהיר"
          onchange="this.blur(); moveLeadToStage('${lead.id}', this.value, 'בחירה מהכרטיס')"
        >
          ${stageOptionsHtml}
        </select>
      </div>
    </article>
  `;
}

function renderListView() {
  const stageFilterSelect = document.getElementById("listFilterStage");
  const currentStageFilter = stageFilterSelect.value || "ALL";
  const currentPlatformFilter = document.getElementById("listFilterPlatform").value || "ALL";

  stageFilterSelect.innerHTML =
    `<option value="ALL">הכל</option>` +
    state.stages
      .map(
        (s) =>
          `<option value="${s.id}" ${s.id === currentStageFilter ? "selected" : ""}>${escapeHtml(s.name)}</option>`
      )
      .join("");

  const filtered = getFilteredLeads().filter((lead) => {
    if (currentStageFilter !== "ALL" && lead.stageId !== currentStageFilter) return false;
    if (currentPlatformFilter !== "ALL" && lead.platform !== currentPlatformFilter) return false;
    return true;
  });

  const tbody = document.getElementById("listTableBody");
  const now = Date.now();

  tbody.innerHTML = filtered
    .map((lead) => {
      const rule = getRuleForStage(lead.stageId);
      const ruleTarget = rule ? getStageById(rule.toStageId) : null;
      const enteredAt = lead.stageEnteredAt || lead.createdAt || now;
      const pfClass = getPlatformBadgeClass(lead.platform);

      const saleInfo = getLeadSalePackageInfo(lead);
      const cellParts = [];
      if (saleInfo) {
        cellParts.push(`<span class="sale-inline-pill">🎉 ${escapeHtml(saleInfo.label)}</span>`);
      }
      if (lead.lostReason) {
        cellParts.push(`<span style="color: var(--red-ink); font-weight: 600;">❌ ${escapeHtml(lead.lostReason)}</span>`);
      } else if (rule && ruleTarget) {
        const rem = Math.max(0, getRuleDurationMs(rule) - (now - enteredAt));
        cellParts.push(`<span style="color: #5b21b6; font-weight: 700;">⚡ ל"${escapeHtml(ruleTarget.name)}" בעוד ${formatDurationShort(rem)}</span>`);
      } else if (lead.lastAutoMovedInfo) {
        cellParts.push(`<span style="color: var(--green-ink); font-weight: 600;">✅ ${escapeHtml(lead.lastAutoMovedInfo)}</span>`);
      }
      const autoCell = cellParts.length > 0 ? `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px;">${cellParts.join("")}</div>` : `<span style="color: var(--faint);">—</span>`;

      const stageOptions = state.stages
        .map((s) => `<option value="${s.id}" ${s.id === lead.stageId ? "selected" : ""}>${escapeHtml(s.name)}</option>`)
        .join("");

      return `
        <tr onclick="openLeadDrawer('${lead.id}', event)">
          <td><strong>${escapeHtml(lead.name)}</strong></td>
          <td onclick="event.stopPropagation()">
            <div class="lead-contact-row">
              <a class="lead-phone" href="tel:${escapeHtml(lead.phone)}" dir="ltr">📞 ${escapeHtml(lead.phone)}</a>
              <a class="wa-inline-btn" href="${getWhatsAppUrl(lead.phone)}" target="_blank" rel="noreferrer" title="שלח הודעת וואטסאפ">💬 וואטסאפ</a>
            </div>
          </td>
          <td dir="ltr">${escapeHtml(lead.email || "—")}</td>
          <td onclick="event.stopPropagation()">
            <select class="lead-stage-select" onchange="this.blur(); moveLeadToStage('${lead.id}', this.value, 'תצוגת רשימה')">
              ${stageOptions}
            </select>
          </td>
          <td>${formatRelativeAge(enteredAt)}</td>
          <td>${autoCell}</td>
          <td><span class="pf-badge ${pfClass}">${escapeHtml(lead.platform || "אתר")}</span></td>
          <td style="color: var(--muted); font-size: 12.5px;">${escapeHtml(lead.meta || "—")}</td>
        </tr>
      `;
    })
    .join("");
}

function renderAll() {
  document.getElementById("showTerminalColsToggle").checked = state.showAllColumns;
  const searchEl = document.getElementById("searchInput");
  if (searchEl && document.activeElement !== searchEl && searchEl.value !== (state.searchQuery || "")) {
    searchEl.value = state.searchQuery || "";
  }
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  if (clearSearchBtn) {
    const hasQ = Boolean((state.searchQuery || "").trim());
    clearSearchBtn.style.display = hasQ ? "inline-flex" : "none";
  }
  renderActiveRulesStrip();
  renderKanban();
  renderListView();
  renderTasksPage();
}

// ============================================================================
// View Mode & Search Controls
// ============================================================================

function setViewMode(mode) {
  state.viewMode = mode;
  saveState(true);
  document.getElementById("tabKanban").classList.toggle("active", mode === "kanban");
  document.getElementById("tabList").classList.toggle("active", mode === "list");
  document.getElementById("kanbanView").style.display = mode === "kanban" ? "flex" : "none";
  const scrollCtrl = document.getElementById("kanbanScrollControls");
  if (scrollCtrl) scrollCtrl.style.display = mode === "kanban" ? "" : "none";
  document.getElementById("listView").style.display = mode === "list" ? "block" : "none";
  renderAll();
}

function toggleShowAllColumns(checked) {
  state.showAllColumns = checked;
  saveState(true);
  renderAll();
}

function handleSearch(val) {
  state.searchQuery = val;
  renderAll();
}

function clearSearchQuery() {
  state.searchQuery = "";
  const searchEl = document.getElementById("searchInput");
  if (searchEl) searchEl.value = "";
  renderAll();
}

// ============================================================================
// Modal 1: Manage & Expand Custom Statuses
// ============================================================================

function openStatusesModal() {
  renderStatusesManagerList();
  renderLostReasonsEditors();
  renderSaleOptionsEditors();
  document.getElementById("statusesModal").classList.add("open");
}

function closeStatusesModal() {
  document.getElementById("statusesModal").classList.remove("open");
  renderAll();
}

function renderStatusesManagerList() {
  const container = document.getElementById("statusesManagerList");
  container.innerHTML = state.stages
    .map((stage, idx) => {
      const count = state.leads.filter((l) => l.stageId === stage.id).length;
      return `
        <div class="manager-row">
          <input
            type="color"
            class="color-swatch-input"
            value="${stage.color}"
            onchange="updateStageField('${stage.id}', 'color', this.value)"
            title="שנה צבע סטטוס"
          />
          <input
            type="text"
            class="input-control"
            style="flex: 1; height: 34px; font-weight: 700;"
            value="${escapeHtml(stage.name)}"
            onchange="updateStageField('${stage.id}', 'name', this.value)"
          />
          <span class="kanban-count" title="כמות לידים בסטטוס זה">${count} לידים</span>
          <label class="checkbox-label">
            <input
              type="checkbox"
              ${stage.showInBoard !== false ? "checked" : ""}
              onchange="updateStageField('${stage.id}', 'showInBoard', this.checked)"
            />
            <span>הצג בלוח</span>
          </label>
          <button
            class="btn secondary sm"
            type="button"
            ${idx === 0 ? "disabled" : ""}
            onclick="moveStageOrder(${idx}, -1)"
            title="הזז ימינה בלוח"
          >🔼</button>
          <button
            class="btn secondary sm"
            type="button"
            ${idx === state.stages.length - 1 ? "disabled" : ""}
            onclick="moveStageOrder(${idx}, 1)"
            title="הזז שמאלה בלוח"
          >🔽</button>
          <button
            class="btn danger sm"
            type="button"
            onclick="removeStage('${stage.id}')"
            title="הסר סטטוס"
          >🗑️</button>
        </div>
      `;
    })
    .join("");
}

function handleAddStatus(event) {
  event.preventDefault();
  const nameInput = document.getElementById("newStatusName");
  const colorInput = document.getElementById("newStatusColor");
  const showInput = document.getElementById("newStatusShowInBoard");

  const name = nameInput.value.trim();
  if (!name) return;

  const newStage = {
    id: "st_" + Date.now(),
    name,
    color: colorInput.value || "#10b981",
    showInBoard: showInput.checked,
    isTerminal: false,
  };

  state.stages.push(newStage);
  saveState();
  nameInput.value = "";
  renderStatusesManagerList();
  renderAll();
  showToast(`➕ הסטטוס החדש "${name}" נוסף ללוח בהצלחה!`);
}

function updateStageField(stageId, field, value) {
  const stage = getStageById(stageId);
  if (!stage) return;
  stage[field] = value;
  saveState();
  renderAll();
}

function moveStageOrder(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= state.stages.length) return;
  const temp = state.stages[index];
  state.stages[index] = state.stages[target];
  state.stages[target] = temp;
  saveState();
  renderStatusesManagerList();
  renderAll();
}

function removeStage(stageId) {
  if (state.stages.length <= 2) {
    showToast("⚠️ חייבים להישאר לפחות 2 סטטוסים במערכת");
    return;
  }
  const stage = getStageById(stageId);
  const count = state.leads.filter((l) => l.stageId === stageId).length;
  const fallbackStage = state.stages.find((s) => s.id !== stageId);

  openCustomConfirmDialog({
    title: "🗑️ הסרת סטטוס מהלוח",
    message: `האם להסיר את עמודת הסטטוס "${stage ? stage.name : ""}"?`,
    subnote:
      count > 0
        ? `ℹ️ שים לב: ${count} לידים שנמצאים כרגע בעמודה זו יועברו אוטומטית לעמודה "${fallbackStage ? fallbackStage.name : ""}".`
        : "אין כרגע לידים בעמודה זו.",
    confirmText: "🗑️ הסר סטטוס",
    danger: true,
    onConfirm: () => {
      if (count > 0 && fallbackStage) {
        state.leads.forEach((l) => {
          if (l.stageId === stageId) l.stageId = fallbackStage.id;
        });
        showToast(`ℹ️ ${count} לידים הועברו לעמודה "${fallbackStage.name}" והסטטוס "${stage?.name}" הוסר`);
      } else {
        showToast(`🗑️ הסטטוס "${stage?.name}" הוסר`);
      }
      state.stages = state.stages.filter((s) => s.id !== stageId);
      state.rules = state.rules.filter((r) => r.fromStageId !== stageId && r.toStageId !== stageId);
      saveState();
      renderStatusesManagerList();
      renderAll();
    },
  });
}

// ============================================================================
// Modal 2: Time-Based Column Transition Rules
// ============================================================================

function openAutomationsModal() {
  populateRuleStageSelects();
  renderRulesManagerList();
  document.getElementById("automationsModal").classList.add("open");
}

function closeAutomationsModal() {
  document.getElementById("automationsModal").classList.remove("open");
  renderAll();
}

function populateRuleStageSelects() {
  const fromSel = document.getElementById("ruleFromStage");
  const toSel = document.getElementById("ruleToStage");

  const options = state.stages
    .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
    .join("");

  fromSel.innerHTML = options;
  toSel.innerHTML = options;

  if (getStageById("254")) fromSel.value = "254";
  if (getStageById("256")) toSel.value = "256";
  else if (state.stages.length > 1) toSel.value = state.stages[state.stages.length - 1].id;
}

function renderRulesManagerList() {
  const container = document.getElementById("rulesManagerList");
  if (state.rules.length === 0) {
    container.innerHTML = `<div class="kanban-empty">אין עדיין חוקי אוטומציה. הוסף חוק למעלה.</div>`;
    return;
  }

  container.innerHTML = state.rules
    .map((rule) => {
      const fromName = getStageById(rule.fromStageId)?.name || "סטטוס שנמחק";
      const toName = getStageById(rule.toStageId)?.name || "סטטוס שנמחק";
      return `
        <div class="manager-row" style="justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <label class="checkbox-label">
              <input
                type="checkbox"
                ${rule.enabled ? "checked" : ""}
                onchange="toggleRuleEnabled('${rule.id}', this.checked)"
              />
              <span>פעיל</span>
            </label>
            <span>כאשר ליד בעמודה <strong>"${escapeHtml(fromName)}"</strong></span>
            <span>⬅️</span>
            <span>אחרי <strong>${rule.durationValue} ${UNIT_LABELS[rule.durationUnit]}</strong></span>
            <span>⬅️</span>
            <span>העבר אוטומטית לעמודה <strong>"${escapeHtml(toName)}"</strong></span>
          </div>
          <button class="btn danger sm" type="button" onclick="deleteRule('${rule.id}')">🗑️ הסר</button>
        </div>
      `;
    })
    .join("");
}

function handleAddRule(event) {
  event.preventDefault();
  const fromStageId = document.getElementById("ruleFromStage").value;
  const toStageId = document.getElementById("ruleToStage").value;
  const durationValue = Math.max(1, Number(document.getElementById("ruleDurationVal").value) || 1);
  const durationUnit = document.getElementById("ruleDurationUnit").value;

  if (fromStageId === toStageId) {
    showToast("⚠️ עמודת המקור ועמודת היעד חייבות להיות שונות");
    return;
  }

  state.rules = state.rules.filter((r) => r.fromStageId !== fromStageId);
  state.rules.push({
    id: "rule_" + Date.now(),
    fromStageId,
    toStageId,
    durationValue,
    durationUnit,
    enabled: true,
  });

  saveState();
  renderRulesManagerList();
  renderAll();

  const fromName = getStageById(fromStageId)?.name;
  const toName = getStageById(toStageId)?.name;
  showToast(`⚡ חוק נשמר: מ"${fromName}" ⬅️ אחרי ${durationValue} ${UNIT_LABELS[durationUnit]} ⬅️ ל"${toName}"`);
}

function toggleRuleEnabled(ruleId, enabled) {
  const rule = state.rules.find((r) => r.id === ruleId);
  if (!rule) return;
  rule.enabled = enabled;
  saveState();
  renderAll();
}

function deleteRule(ruleId) {
  const rule = state.rules.find((r) => r.id === ruleId);
  const fromName = rule ? getStageById(rule.fromStageId)?.name || "" : "";
  const toName = rule ? getStageById(rule.toStageId)?.name || "" : "";

  openCustomConfirmDialog({
    title: "🗑️ הסרת חוק אוטומציה",
    message: `האם להסיר את חוק המעבר האוטומטי מ-"${fromName}" אל "${toName}"?`,
    confirmText: "🗑️ הסר חוק",
    danger: true,
    onConfirm: () => {
      state.rules = state.rules.filter((r) => r.id !== ruleId);
      saveState();
      renderRulesManagerList();
      renderAll();
      showToast("🗑️ חוק האוטומציה הוסר");
    },
  });
}

// ============================================================================
// Modal 3: Create New Lead
// ============================================================================

function openNewLeadModal() {
  const sel = document.getElementById("nlStage");
  sel.innerHTML = state.stages
    .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
    .join("");
  const warnBox = document.getElementById("newLeadDupWarning");
  if (warnBox) {
    warnBox.style.display = "none";
    warnBox.innerHTML = "";
  }
  document.getElementById("newLeadModal").classList.add("open");
}

function closeNewLeadModal() {
  document.getElementById("newLeadModal").classList.remove("open");
}

function createLeadRecordNow({ name, phone, email, stageId, platform, meta, formEl }) {
  const now = Date.now();
  const newLead = {
    id: "L" + now,
    name,
    phone,
    email,
    stageId,
    platform,
    meta: meta || "ליד ידני מקומי",
    formName: "הוספה ידנית",
    leadType: "ידני",
    createdAt: now,
    stageEnteredAt: now,
    notes: [
      { text: "ליד נוצר במערכת המקומית", date: "כעת", author: "בית היוגה" }
    ],
  };

  state.leads.unshift(newLead);
  saveState();
  closeNewLeadModal();
  renderAll();
  if (formEl && typeof formEl.reset === "function") formEl.reset();
  const warnBox = document.getElementById("newLeadDupWarning");
  if (warnBox) {
    warnBox.style.display = "none";
    warnBox.innerHTML = "";
  }
  showToast(`➕ הליד "${name}" נוסף בהצלחה!`);
}

function handleCreateLead(event) {
  event.preventDefault();
  const formEl = event.target;
  const name = document.getElementById("nlName").value.trim();
  const phone = document.getElementById("nlPhone").value.trim();
  const email = document.getElementById("nlEmail").value.trim();
  const stageId = document.getElementById("nlStage").value;
  const platform = document.getElementById("nlPlatform").value;
  const meta = document.getElementById("nlMeta").value.trim();

  if (!name || !phone) return;

  // Phone-only duplicate check with clear alert + "צור בכל זאת" option
  const dupMatches = findDuplicateLeadsByPhone(phone);
  if (dupMatches.length > 0) {
    const first = dupMatches[0];
    const st = getStageById(first.stageId);
    const extraCount = dupMatches.length > 1 ? ` (+${dupMatches.length - 1} נוספים)` : "";
    openCustomConfirmDialog({
      title: "⚠️ נמצא ליד קיים עם אותו מספר טלפון",
      message: `המספר ${phone} כבר קיים אצל "${first.name}"${extraCount} (שלב: ${st ? st.name : "—"}).`,
      subnote: "אפשר לבטל ולפתוח את הליד הקיים מתוך ההתראה בטופס, או לאשר יצירה של ליד נפרד בכל זאת.",
      confirmText: "➕ צור בכל זאת",
      danger: false,
      onConfirm: () => {
        createLeadRecordNow({ name, phone, email, stageId, platform, meta, formEl });
      },
    });
    return;
  }

  createLeadRecordNow({ name, phone, email, stageId, platform, meta, formEl });
}

// ============================================================================
// Lead Details Drawer (with "+ פעילות" Activity Scheduler bound to My Tasks)
// ============================================================================

function openLeadDrawer(leadId, event) {
  if (event) event.stopPropagation();
  activeDrawerLeadId = leadId;
  renderDrawerContent(leadId);
  document.getElementById("leadDrawerBackdrop").classList.add("open");
}

function closeLeadDrawer() {
  activeDrawerLeadId = null;
  document.getElementById("leadDrawerBackdrop").classList.remove("open");
}

function toggleDrawerActivityForm() {
  const formEl = document.getElementById("drawerActivityForm");
  if (!formEl) return;
  formEl.style.display = formEl.style.display === "none" ? "flex" : "none";
}

function toggleDrawerEditLeadForm() {
  const formEl = document.getElementById("drawerEditLeadForm");
  if (!formEl) return;
  formEl.style.display = formEl.style.display === "none" ? "flex" : "none";
}

function commitDrawerLeadDetails(leadId) {
  const lead = getLeadById(leadId);
  if (!lead) return;
  lead.name = document.getElementById("editLeadName").value.trim() || lead.name;
  lead.phone = document.getElementById("editLeadPhone").value.trim() || lead.phone;
  lead.email = document.getElementById("editLeadEmail").value.trim();
  lead.meta = document.getElementById("editLeadMeta").value.trim();
  const lostReasonInput = document.getElementById("editLeadLostReason");
  if (lostReasonInput) {
    lead.lostReason = lostReasonInput.value.trim();
  }
  saveState();
  renderAll();
  renderDrawerContent(leadId);
  showToast("✅ פרטי הליד עודכנו ונשמרו");
}

function handleDrawerSaveLeadDetails(event, leadId) {
  event.preventDefault();
  const lead = getLeadById(leadId);
  if (!lead) return;

  const newPhone = document.getElementById("editLeadPhone").value.trim();
  const dupMatches = findDuplicateLeadsByPhone(newPhone, leadId);
  if (dupMatches.length > 0) {
    const first = dupMatches[0];
    const st = getStageById(first.stageId);
    openCustomConfirmDialog({
      title: "⚠️ מספר הטלפון כבר קיים אצל ליד אחר",
      message: `המספר ${newPhone} כבר משויך לליד "${first.name}" (שלב: ${st ? st.name : "—"}).`,
      subnote: "תוכל לשמור בכל זאת, ולאחר מכן גם למזג ביניהם דרך '🔍 בדיקת כפילויות'.",
      confirmText: "שמור בכל זאת",
      danger: false,
      onConfirm: () => commitDrawerLeadDetails(leadId),
    });
    return;
  }

  commitDrawerLeadDetails(leadId);
}

function deleteLead(leadId) {
  const lead = getLeadById(leadId);
  if (!lead) return;
  const relatedTasks = (state.tasks || []).filter((t) => t.leadId === leadId);

  openCustomConfirmDialog({
    title: "🗑️ העברת ליד לסל המיחזור",
    message: `האם להעביר את הליד "${lead.name}" לסל המיחזור?`,
    subnote: `♻️ הליד (${relatedTasks.length} משימות ו-${(lead.notes || []).length} הערות) יישמר בסל המיחזור ותוכל לשחזר אותו בכל עת בלחיצה אחת.`,
    confirmText: "🗑️ העבר לסל המיחזור",
    danger: true,
    onConfirm: () => {
      const stage = getStageById(lead.stageId);
      const archiveId = "ARC_L_" + Date.now();
      const currentUser = document.getElementById("currentUserBadge")?.textContent || "בית היוגה";

      state.deletedArchive = state.deletedArchive || [];
      state.deletedArchive.unshift({
        archiveId,
        itemType: "lead",
        title: `${lead.name} (${lead.phone || ""})`,
        subtitle: `שלב: ${stage ? stage.name : "—"} · ${lead.platform || "אתר"} · ${relatedTasks.length} משימות ו-${(lead.notes || []).length} הערות`,
        deletedAt: new Date().toLocaleString("he-IL"),
        deletedBy: currentUser,
        itemJson: JSON.stringify(lead),
        relatedTasksJson: JSON.stringify(relatedTasks),
      });

      state.leads = (state.leads || []).filter((l) => l.id !== leadId);
      state.tasks = (state.tasks || []).filter((t) => t.leadId !== leadId);
      saveState();
      closeLeadDrawer();
      renderAll();
      showUndoToast(`🗑️ הליד "${lead.name}" הועבר לסל המיחזור`, archiveId);
    },
  });
}

function handleDrawerCreateActivity(event, leadId) {
  event.preventDefault();
  const type = document.getElementById("drawerActType").value;
  const due = document.getElementById("drawerActDue").value;
  const note = document.getElementById("drawerActNote").value.trim();
  createTaskForLead(leadId, type, due, note);
}

function renderDrawerContent(leadId) {
  const lead = state.leads.find((l) => l.id === leadId);
  if (!lead) return;

  document.getElementById("drawerLeadName").textContent = lead.name;
  const stageOptions = state.stages
    .map((s) => `<option value="${s.id}" ${s.id === lead.stageId ? "selected" : ""}>${escapeHtml(s.name)}</option>`)
    .join("");

  const rule = getRuleForStage(lead.stageId);
  const ruleTarget = rule ? getStageById(rule.toStageId) : null;
  const enteredAt = lead.stageEnteredAt || lead.createdAt || Date.now();

  let ruleBoxHtml = "";
  if (rule && ruleTarget) {
    const rem = Math.max(0, getRuleDurationMs(rule) - (Date.now() - enteredAt));
    ruleBoxHtml = `
      <div class="auto-move-banner" style="padding: 10px 12px; font-size: 13px;">
        <span>⚡ <strong>אוטומציה פעילה על עמודה זו:</strong> יעבור אוטומטית לעמודה <strong>"${escapeHtml(ruleTarget.name)}"</strong> בעוד <strong>${formatDurationShort(rem)}</strong></span>
      </div>
    `;
  }

  // Lead tasks section ("⏭️ הפעולה הבאה")
  const leadTasks = (state.tasks || []).filter((t) => t.leadId === lead.id);
  const defaultToday = `${getOffsetDateKey(0)}T10:00`;

  const leadTasksHtml =
    leadTasks.length === 0
      ? `<div style="font-size: 12.5px; color: var(--muted);">⚠️ אין פעולה הבאה מוגדרת לליד זה</div>`
      : leadTasks
          .map((t) => {
            const typeInfo = TASK_TYPE_META[t.type] || TASK_TYPE_META.task;
            return `
              <div class="task-mini-item" style="${t.done ? "opacity: 0.6;" : ""}">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <button
                    type="button"
                    class="act-check ${t.done ? "task-check-done" : ""}"
                    onclick="toggleTaskDone('${t.id}')"
                    title="${t.done ? "סמן כפתוח" : "סמן כבוצע"}"
                  >✓</button>
                  <div>
                    <div style="font-weight: 700; ${t.done ? "text-decoration: line-through;" : ""}">${typeInfo.label} · ${formatDateDisplay(t.dueDate)} ${escapeHtml(t.dueTime)}</div>
                    ${t.note ? `<div style="font-size: 11.5px; color: var(--muted);">${escapeHtml(t.note)}</div>` : ""}
                  </div>
                </div>
                <button class="btn danger sm" type="button" onclick="deleteTask('${t.id}')">🗑️</button>
              </div>
            `;
          })
          .join("");

  const notesHtml =
    (lead.notes || []).length === 0
      ? `<div style="color: var(--faint); font-size: 13px;">אין הערות עדיין</div>`
      : (lead.notes || [])
          .map(
            (n) => `
          <div style="padding: 10px 12px; background: var(--panel-2); border-radius: 9px; border: 1px solid var(--border); font-size: 13px;">
            <div style="font-weight: 600;">${escapeHtml(n.text)}</div>
            <div style="font-size: 11.5px; color: var(--muted); margin-top: 4px;">${escapeHtml(n.date)} · ${escapeHtml(n.author)}</div>
          </div>
        `
          )
          .join("");

  document.getElementById("drawerBodyContent").innerHTML = `
    <div class="drawer-actions">
      <a class="btn secondary sm" href="${getWhatsAppUrl(lead.phone)}" target="_blank" rel="noreferrer">💬 וואטסאפ</a>
      <a class="btn secondary sm" href="tel:${escapeHtml(lead.phone)}">📞 חייג</a>
      ${lead.email ? `<a class="btn secondary sm" href="mailto:${escapeHtml(lead.email)}">✉️ מייל</a>` : ""}
      <button class="btn secondary sm" type="button" onclick="toggleDrawerEditLeadForm()">✏️ עריכת פרטים</button>
      <button class="btn secondary sm" type="button" onclick="openSaleOptionModal('${lead.id}', '${lead.stageId}', 'עדכון מנוי', true)">🎉 סוג מנוי</button>
      <button class="btn danger sm" type="button" onclick="deleteLead('${lead.id}')">🗑️ מחק ליד</button>
    </div>

    <form id="drawerEditLeadForm" class="activity-form" style="display: none; background: var(--panel-2);" onsubmit="handleDrawerSaveLeadDetails(event, '${lead.id}')">
      <div style="font-weight: 700; font-size: 13px;">✏️ עריכת פרטי ליד</div>
      <div class="form-field">
        <label>שם מלא</label>
        <input id="editLeadName" type="text" class="input-control" style="height: 34px;" value="${escapeHtml(lead.name)}" required />
      </div>
      <div class="form-grid">
        <div class="form-field">
          <label>טלפון</label>
          <input id="editLeadPhone" type="text" class="input-control" style="height: 34px;" dir="ltr" value="${escapeHtml(lead.phone)}" oninput="checkEditLeadPhoneDuplicate('${lead.id}')" required />
        </div>
        <div class="form-field">
          <label>אימייל</label>
          <input id="editLeadEmail" type="email" class="input-control" style="height: 34px;" dir="ltr" value="${escapeHtml(lead.email || "")}" />
        </div>
      </div>
      <div id="editLeadDupWarning" class="dup-warning-box" style="display: none;"></div>
      <div class="form-field">
        <label>קמפיין / מקור</label>
        <input id="editLeadMeta" type="text" class="input-control" style="height: 34px;" value="${escapeHtml(lead.meta || "")}" />
      </div>
      ${
        lead.lostReason || isNotClosedStage(getStageById(lead.stageId))
          ? `<div class="form-field">
              <label>סיבת אי-סגירה</label>
              <input id="editLeadLostReason" type="text" class="input-control" style="height: 34px;" value="${escapeHtml(lead.lostReason || "")}" placeholder="למה הליד לא נסגר?" />
            </div>`
          : ""
      }
      <div style="display: flex; gap: 8px; justify-content: flex-end;">
        <button class="btn secondary sm" type="button" onclick="toggleDrawerEditLeadForm()">ביטול</button>
        <button class="btn sm" type="submit">שמור שינויים</button>
      </div>
    </form>

    ${
      (() => {
        const saleInfo = getLeadSalePackageInfo(lead);
        if (!saleInfo) return "";
        return `<div class="sale-package-banner" style="padding: 10px 12px; font-size: 13px; margin-top: 0; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: flex-start; gap: 6px;">
            <span>🎉</span>
            <span><strong>סוג מנוי:</strong> ${escapeHtml(saleInfo.label)}${saleInfo.extraNote ? ` — <span style="font-weight: 500;">${escapeHtml(saleInfo.extraNote)}</span>` : ""}</span>
          </div>
          <button class="btn secondary sm" style="height: 26px; padding: 0 9px; font-size: 11.5px; flex-shrink: 0;" type="button" onclick="openSaleOptionModal('${lead.id}', '${lead.stageId}', 'עדכון מנוי', true)">✏️ שנה</button>
        </div>`;
      })()
    }

    ${
      lead.lostReason
        ? `<div class="lost-reason-banner" style="padding: 10px 12px; font-size: 13px; margin-top: 0;">
            <span>❌</span>
            <span><strong>סיבת אי-סגירה:</strong> ${escapeHtml(lead.lostReason)}</span>
          </div>`
        : ""
    }

    ${ruleBoxHtml}

    <div class="form-field">
      <label>שלב בפייפליין</label>
      <select class="input-control" onchange="this.blur(); moveLeadToStage('${lead.id}', this.value, 'חלונית פרטי ליד')">
        ${stageOptions}
      </select>
    </div>

    <!-- Next Activity Box (Synced with My Tasks screen) -->
    <div class="activity-box">
      <div class="activity-box-head">
        <span>⏭️ הפעולה הבאה (${leadTasks.filter((t) => !t.done).length} פתוחות)</span>
        <button class="btn sm" type="button" onclick="toggleDrawerActivityForm()">+ פעילות</button>
      </div>

      <form id="drawerActivityForm" class="activity-form" style="display: none;" onsubmit="handleDrawerCreateActivity(event, '${lead.id}')">
        <div class="form-grid">
          <div class="form-field">
            <label>סוג</label>
            <select id="drawerActType" class="input-control" style="height: 34px;">
              <option value="call">📞 שיחת טלפון</option>
              <option value="whatsapp">💬 וואטסאפ</option>
              <option value="meeting">🤝 פגישה</option>
              <option value="intro_session">🏋️ אימון היכרות</option>
              <option value="follow_up">🔔 מעקב</option>
              <option value="task">✅ משימה</option>
            </select>
          </div>
          <div class="form-field">
            <label>מתי</label>
            <input id="drawerActDue" type="datetime-local" class="input-control" style="height: 34px;" dir="ltr" value="${defaultToday}" required />
          </div>
        </div>
        <div class="form-field">
          <label>הערה (אופציונלי)</label>
          <input id="drawerActNote" type="text" class="input-control" style="height: 34px;" placeholder="למשל: לחזור אחרי 18:00" />
        </div>
        <button class="btn sm" type="submit">קבע פעילות</button>
      </form>

      <div style="display: flex; flex-direction: column; gap: 6px;">
        ${leadTasksHtml}
      </div>
    </div>

    <dl class="drawer-details">
      <dt>טלפון</dt>
      <dd>
        <div class="lead-contact-row">
          <a class="lead-phone" href="tel:${escapeHtml(lead.phone)}" dir="ltr">📞 ${escapeHtml(lead.phone)}</a>
          <a class="wa-inline-btn" href="${getWhatsAppUrl(lead.phone)}" target="_blank" rel="noreferrer">💬 וואטסאפ</a>
        </div>
      </dd>
      <dt>אימייל</dt>
      <dd dir="ltr">${escapeHtml(lead.email || "—")}</dd>
      <dt>פלטפורמה</dt>
      <dd>${escapeHtml(lead.platform || "—")}</dd>
      <dt>קמפיין / מקור</dt>
      <dd>${escapeHtml(lead.meta || "—")}</dd>
      <dt>זמן בעמודה</dt>
      <dd>${formatRelativeAge(enteredAt)}</dd>
      ${
        (() => {
          const saleInfo = getLeadSalePackageInfo(lead);
          return saleInfo
            ? `<dt style="color: var(--green-ink);">סוג מנוי</dt><dd style="color: var(--green-ink); font-weight: 700;">🎉 ${escapeHtml(saleInfo.label)}</dd>`
            : "";
        })()
      }
      ${
        lead.lostReason
          ? `<dt style="color: var(--red-ink);">סיבת אי-סגירה</dt><dd style="color: var(--red-ink);">${escapeHtml(lead.lostReason)}</dd>`
          : ""
      }
    </dl>

    <div class="form-field">
      <label>הערות ויומן פעילות</label>
      <form onsubmit="handleAddNote(event, '${lead.id}')" style="display: flex; gap: 6px;">
        <input id="drawerNewNoteInput" type="text" class="input-control" style="flex: 1; height: 36px;" placeholder="הוסף תיעוד שיחה או הערה…" required />
        <button class="btn sm" type="submit">הוסף</button>
      </form>
    </div>

    <div style="display: flex; flex-direction: column; gap: 8px;">
      ${notesHtml}
    </div>
  `;
}

function handleAddNote(event, leadId) {
  event.preventDefault();
  const input = document.getElementById("drawerNewNoteInput");
  const text = input.value.trim();
  if (!text) return;

  const lead = state.leads.find((l) => l.id === leadId);
  if (!lead) return;
  lead.notes = lead.notes || [];
  lead.notes.unshift({
    text,
    date: new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }),
    author: "בית היוגה",
  });
  saveState();
  renderDrawerContent(leadId);
  showToast("📝 ההערה נוספה לתיק הליד");
}

// ============================================================================
// Toast & Security Helpers
// ============================================================================

function showToast(message) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 150ms ease-out";
    setTimeout(() => toast.remove(), 160);
  }, 3800);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ============================================================================
// Boot & Background Tick
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  switchPage(state.activePage || "crm");
  setInterval(evaluateAutomationRules, 1000);
});


// ============================================================================
// Google Sheets Cloud Sync & Authorized Users / Daily Email Trigger Integration
// ============================================================================

let hasLoadedFromCloud = false;
let hasPendingLocalMutations = false;
let queuedPushAfterBoot = false;
let isSyncSaveInFlight = false;
let needsAnotherPush = false;
let isSyncPullInFlight = false;
let lastMutationTimestamp = 0;
let lastKnownServerRevision = null;
let syncRetryTimer = null;
let syncRetryAttempts = 0;
const isRunningInGoogleAppsScript = typeof google !== "undefined" && google.script && google.script.run;
const GAS_CLOUD_API_URL = "https://script.google.com/macros/s/AKfycbz0N5z3Kmf6-CPJFwZsKtULi-uw5wHEeZVMiQC3OGF9WaqXKXTxVTEF-h2qnby-VxeC/exec";

function formatSyncTimeNow() {
  try {
    return new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });
  } catch (e) {
    return "";
  }
}

function setSyncIndicator(status, text, mobileShortText) {
  const badge = document.getElementById("syncStatusBadge");
  const icon = document.getElementById("syncStatusIcon");
  const label = document.getElementById("syncStatusText");

  const mobileBadge = document.getElementById("mobileSyncBadge");
  const mobileIcon = document.getElementById("mobileSyncIcon");
  const mobileLabel = document.getElementById("mobileSyncText");

  const shortFallback =
    mobileShortText ||
    (status === "saving" ? "שומר…" : status === "error" ? "שגיאה" : formatSyncTimeNow() || "מסונכרן");

  if (badge && icon && label) {
    label.textContent = text;
    if (status === "saving") {
      icon.textContent = "⏳";
      badge.style.background = "rgba(245, 179, 1, 0.16)";
      badge.style.borderColor = "rgba(245, 179, 1, 0.4)";
      badge.style.color = "#fde68a";
    } else if (status === "saved") {
      icon.textContent = "☁️";
      badge.style.background = "rgba(22, 179, 100, 0.16)";
      badge.style.borderColor = "rgba(22, 179, 100, 0.4)";
      badge.style.color = "#a6f4c5";
    } else if (status === "error") {
      icon.textContent = "⚠️";
      badge.style.background = "rgba(239, 68, 68, 0.18)";
      badge.style.borderColor = "rgba(239, 68, 68, 0.45)";
      badge.style.color = "#fca5a5";
    }
  }

  if (mobileBadge && mobileIcon && mobileLabel) {
    mobileLabel.textContent = shortFallback;
    mobileBadge.classList.remove("sync-saving", "sync-saved", "sync-error");
    if (status === "saving") {
      mobileIcon.textContent = "⏳";
      mobileBadge.classList.add("sync-saving");
    } else if (status === "saved") {
      mobileIcon.textContent = "☁️";
      mobileBadge.classList.add("sync-saved");
    } else if (status === "error") {
      mobileIcon.textContent = "⚠️";
      mobileBadge.classList.add("sync-error");
    }
  }
}

function clearSyncRetryTimer() {
  if (syncRetryTimer) {
    clearTimeout(syncRetryTimer);
    syncRetryTimer = null;
  }
}

function scheduleSyncRetry() {
  clearSyncRetryTimer();
  const delays = [3000, 6000, 12000, 20000];
  const delay = delays[Math.min(syncRetryAttempts, delays.length - 1)];
  syncRetryAttempts++;
  syncRetryTimer = setTimeout(() => {
    syncRetryTimer = null;
    if (hasPendingLocalMutations && !isSyncSaveInFlight) {
      pushStateToCloudNow();
    }
  }, delay);
}

let pendingAllowBulkDelete = false;

// Override saveState to sync directly with Google Sheets (works both in Apps Script AND on GitHub Pages!)
// CRITICAL SAFETY GUARD: Never allow pushing to Google Sheets before a verified cloud pull succeeds!
const originalLocalSaveState = saveState;
saveState = function (isBootOrReadOnly = false, syncOptions = null) {
  if (isBootOrReadOnly) {
    originalLocalSaveState();
    return;
  }

  if (!hasLoadedFromCloud || lastKnownServerRevision === null) {
    setSyncIndicator("error", "🔒 ממתין לחיבור לשיטס — השמירה נחסמה להגנה על הנתונים", "מנותק");
    showToast("🔒 המערכת עדיין לא התחברה ל-Google Sheets — השמירה נחסמה כדי שלא יידרסו לידים. מנסה להתחבר…");
    pullFromCloudNow(false);
    return;
  }

  if (syncOptions && syncOptions.allowBulkDelete) {
    pendingAllowBulkDelete = true;
  }

  originalLocalSaveState();
  hasPendingLocalMutations = true;
  lastMutationTimestamp = Date.now();
  pushStateToCloudNow();
};

function buildSyncPayloadSnapshot() {
  const allowBulk = pendingAllowBulkDelete;
  pendingAllowBulkDelete = false;
  return {
    baseRevision: lastKnownServerRevision,
    allowBulkDelete: allowBulk,
    stages: state.stages,
    rules: state.rules,
    leads: state.leads,
    tasks: state.tasks,
    allowedUsers: state.allowedUsers || [
      { email: "dgescheidt3@gmail.com", name: "דורון (מנהל מערכת)", receiveDailyEmail: true },
      { email: "lightsofyoga@gmail.com", name: "בית היוגה", receiveDailyEmail: true },
    ],
    deletedArchive: state.deletedArchive || [],
    lostReasons: getLostReasonsList(),
    saleOptions: getSaleOptionsList(),
  };
}

function pushStateToCloudNow() {
  // Double-lock: NEVER push without a verified cloud revision
  if (!hasLoadedFromCloud || lastKnownServerRevision === null) {
    hasPendingLocalMutations = false;
    needsAnotherPush = false;
    clearSyncRetryTimer();
    setSyncIndicator("error", "🔒 אין חיבור מאומת לשיטס · לחץ לרענון", "מנותק");
    return;
  }

  // Strict serialized queue: never send 2 concurrent POSTs that can overwrite each other out of order
  if (isSyncSaveInFlight) {
    needsAnotherPush = true;
    setSyncIndicator("saving", "שומר שינויים נוספים…", "שומר…");
    return;
  }

  clearSyncRetryTimer();
  isSyncSaveInFlight = true;
  needsAnotherPush = false;
  const saveStartedAt = Date.now();
  const syncPayload = buildSyncPayloadSnapshot();

  setSyncIndicator("saving", "שומר ל-Google Sheets…", "שומר…");

  const handleSaveSuccess = (res) => {
    isSyncSaveInFlight = false;
    syncRetryAttempts = 0;
    lastMutationTimestamp = Date.now();
    if (res && typeof res.syncRevision === "number") {
      lastKnownServerRevision = res.syncRevision;
    }

    if (needsAnotherPush) {
      needsAnotherPush = false;
      pushStateToCloudNow();
      return;
    }

    hasPendingLocalMutations = false;
    queuedPushAfterBoot = false;
    const t = formatSyncTimeNow();
    setSyncIndicator("saved", `סונכרן עם שיטס · ${t} ✓`, t || "מסונכרן");
  };

  const handleServerSafetyReject = (res) => {
    isSyncSaveInFlight = false;
    hasPendingLocalMutations = false;
    needsAnotherPush = false;
    queuedPushAfterBoot = false;
    syncRetryAttempts = 0;
    clearSyncRetryTimer();

    if (res && res.serverState) {
      applyServerState(res.serverState, true);
    } else {
      pullFromCloudNow(true);
    }

    const t = formatSyncTimeNow();
    setSyncIndicator("saved", `רוענן מהענן · ${t} ✓`, t || "רוענן");
    if (res && res.blockedBulkDrop) {
      showToast("🛡️ הגנה פעלה: " + (res.error || "נחסמה דריסה חריגה והלידים נשמרו! הנתונים רועננו מהענן."));
    } else {
      showToast("🛡️ זוהה עדכון חדש ממכשיר אחר — הנתונים רועננו אוטומטית מהענן כדי למנוע דריסה. בצע את הפעולה שוב.");
    }
  };

  const handleSaveFailure = (err) => {
    isSyncSaveInFlight = false;
    hasPendingLocalMutations = true;
    console.error("Google Sheets sync error:", err);
    setSyncIndicator("error", "שגיאת שמירה — מנסה שוב… (לחץ לניסיון מיידי)", "שגיאה · לחץ");
    if (syncRetryAttempts === 0) {
      showToast("⚠️ שגיאה בשמירה ל-Google Sheets — המערכת תנסה שוב אוטומטית");
    }
    scheduleSyncRetry();
  };

  if (isRunningInGoogleAppsScript) {
    google.script.run
      .withSuccessHandler((res) => {
        if (res && (res.conflict || res.blockedBulkDrop)) {
          handleServerSafetyReject(res);
          return;
        }
        if (res && res.ok === false) {
          handleSaveFailure(res.error || "Server returned ok:false");
          return;
        }
        handleSaveSuccess(res);
      })
      .withFailureHandler(handleSaveFailure)
      .apiSyncState(syncPayload);
  } else if (GAS_CLOUD_API_URL) {
    const bodyStr = JSON.stringify({ action: "syncState", payload: syncPayload });
    const fetchOpts = {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: bodyStr,
    };
    // keepalive lets mobile Safari finish small saves even if user switches apps right after tapping
    if (bodyStr.length < 60000) {
      fetchOpts.keepalive = true;
    }

    fetch(GAS_CLOUD_API_URL + "?_t=" + saveStartedAt, fetchOpts)
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then((data) => {
        if (data && (data.conflict || data.blockedBulkDrop)) {
          handleServerSafetyReject(data);
          return;
        }
        if (!data || data.ok !== true) {
          throw new Error((data && data.error) || "Sync rejected by server");
        }
        handleSaveSuccess(data);
      })
      .catch(handleSaveFailure);
  } else {
    isSyncSaveInFlight = false;
    hasPendingLocalMutations = false;
  }
}

// Override resetDemoData to also reset Google Sheets when in Apps Script
const originalLocalResetDemoData = resetDemoData;
resetDemoData = function () {
  if (typeof google !== "undefined" && google.script && google.script.run) {
    setSyncIndicator("saving", "מאפס נתונים בשיטס…", "מאפס…");
    google.script.run
      .withSuccessHandler((serverState) => {
        applyServerState(serverState, true);
        const t = formatSyncTimeNow();
        setSyncIndicator("saved", `סונכרן עם שיטס · ${t} ✓`, t);
        showToast("🔄 הנתונים ב-Google Sheets אופסו לברירת המחדל");
      })
      .withFailureHandler((err) => {
        showToast("⚠️ שגיאה באיפוס: " + (err.message || err));
      })
      .apiResetDemoData();
  } else {
    originalLocalResetDemoData();
  }
};

function applyServerState(serverState, forceApply = false) {
  if (!serverState) return;

  const isFirstBoot = !hasLoadedFromCloud;
  const serverRev = typeof serverState.syncRevision === "number" ? serverState.syncRevision : 0;
  hasLoadedFromCloud = true;
  queuedPushAfterBoot = false;

  // Skip unnecessary DOM teardown on background polls if server revision has not changed
  if (!isFirstBoot && !forceApply && lastKnownServerRevision !== null && serverRev === lastKnownServerRevision) {
    return;
  }

  lastKnownServerRevision = serverRev;

  if (Array.isArray(serverState.stages) && serverState.stages.length > 0) state.stages = serverState.stages;
  if (Array.isArray(serverState.rules)) state.rules = serverState.rules;
  if (Array.isArray(serverState.leads)) state.leads = serverState.leads;
  if (Array.isArray(serverState.tasks)) {
    state.tasks = serverState.tasks.map((t) => ({
      ...t,
      dueDate: normalizeDateString(t.dueDate),
      dueTime: normalizeTimeString(t.dueTime),
    }));
  }
  if (Array.isArray(serverState.allowedUsers)) state.allowedUsers = serverState.allowedUsers;
  if (Array.isArray(serverState.users) && !serverState.allowedUsers) state.allowedUsers = serverState.users;
  if (Array.isArray(serverState.deletedArchive)) state.deletedArchive = serverState.deletedArchive;
  if (Array.isArray(serverState.lostReasons) && serverState.lostReasons.length > 0) {
    state.lostReasons = serverState.lostReasons;
  }
  if (Array.isArray(serverState.saleOptions) && serverState.saleOptions.length > 0) {
    state.saleOptions = serverState.saleOptions;
  }

  // Auto-unlock login screen if Google Sheets DocumentProperties saved the logged-in user!
  if (serverState.savedSessionUser && serverState.savedSessionUser.email) {
    try {
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(serverState.savedSessionUser));
    } catch (e) {}
    unlockAppForUser(serverState.savedSessionUser);
  }

  if (serverState.currentUser && serverState.currentUser.email) {
    const badge = document.getElementById("currentUserBadge");
    if (badge) badge.textContent = serverState.currentUser.name || serverState.currentUser.email;
  }

  if (serverState.spreadsheetUrl) {
    const link = document.getElementById("openGoogleSheetLink");
    if (link) {
      link.href = serverState.spreadsheetUrl;
      link.style.display = "flex";
    }
  }

  const trigLabel = document.getElementById("triggersStatusLabel");
  if (trigLabel && serverState.triggersInstalled) {
    trigLabel.innerHTML = "✅ <strong>התזמון היומי פעיל בשרתי גוגל!</strong> מייל המשימות נשלח אוטומטית בכל בוקר ב-08:00.";
  }

  originalLocalSaveState();
  renderAll();

  // Keep open Lead Drawer in sync with incoming cloud changes
  if (activeDrawerLeadId) {
    const stillExists = getLeadById(activeDrawerLeadId);
    if (!stillExists) {
      closeLeadDrawer();
      showToast("ℹ️ הליד שהיה פתוח נמחק ממכשיר אחר");
    } else {
      const drawerEl = document.getElementById("drawerBodyContent");
      const activeEl = document.activeElement;
      const isTypingInsideDrawer =
        drawerEl &&
        activeEl &&
        drawerEl.contains(activeEl) &&
        (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA");
      if (!isTypingInsideDrawer) {
        renderDrawerContent(activeDrawerLeadId);
      }
    }
  }

  // Keep open Recycle Bin & Statuses/Options editors in sync
  const recycleModal = document.getElementById("recycleBinModal");
  if (recycleModal && recycleModal.classList.contains("open")) {
    renderRecycleBinList();
  }
  const statusesModal = document.getElementById("statusesModal");
  if (statusesModal && statusesModal.classList.contains("open")) {
    if (typeof renderLostReasonsEditors === "function") renderLostReasonsEditors();
    if (typeof renderSaleOptionsEditors === "function") renderSaleOptionsEditors();
  }
}

// ============================================================================
// Modal 5: Authorized Users & Daily Morning Email Controls
// ============================================================================

function openUsersAndEmailModal() {
  if (!Array.isArray(state.allowedUsers) || state.allowedUsers.length === 0) {
    state.allowedUsers = [
      { email: "dgescheidt3@gmail.com", name: "דורון (מנהל מערכת)", receiveDailyEmail: true, addedAt: getOffsetDateKey(0) },
      { email: "lightsofyoga@gmail.com", name: "בית היוגה", receiveDailyEmail: true, addedAt: getOffsetDateKey(0) },
    ];
  }
  renderAllowedUsersList();
  document.getElementById("usersModal").classList.add("open");
}

function closeUsersAndEmailModal() {
  document.getElementById("usersModal").classList.remove("open");
}

function renderAllowedUsersList() {
  const container = document.getElementById("allowedUsersList");
  if (!container) return;

  const users = state.allowedUsers || [];
  container.innerHTML = users
    .map((u, idx) => {
      const isPrimary = (u.email || "").toLowerCase() === "dgescheidt3@gmail.com";
      return `
        <div class="manager-row" style="justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <strong dir="ltr" style="color: var(--accent-ink);">${escapeHtml(u.email)}</strong>
            <span style="color: var(--muted);">(${escapeHtml(u.name || "")})</span>
            ${isPrimary ? `<span class="pf-badge pf-past">בעלים ראשי</span>` : ""}
          </div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <label class="checkbox-label">
              <input
                type="checkbox"
                ${u.receiveDailyEmail !== false ? "checked" : ""}
                onchange="toggleUserDailyEmail(${idx}, this.checked)"
              />
              <span>קבלת מייל משימות יומי</span>
            </label>
            ${
              isPrimary
                ? ""
                : `<button class="btn danger sm" type="button" onclick="removeAllowedUser(${idx})">🗑️ הסר</button>`
            }
          </div>
        </div>
      `;
    })
    .join("");
}

function handleAddAllowedUser(event) {
  event.preventDefault();
  const emailInput = document.getElementById("newAllowedEmail");
  const nameInput = document.getElementById("newAllowedName");
  const mailCheck = document.getElementById("newAllowedDailyMail");

  const email = emailInput.value.trim().toLowerCase();
  const name = nameInput.value.trim();
  if (!email) return;

  state.allowedUsers = state.allowedUsers || [];
  if (state.allowedUsers.some((u) => (u.email || "").toLowerCase() === email)) {
    showToast("⚠️ כתובת ג'ימייל זו כבר מופיעה ברשימת המורשים");
    return;
  }

  state.allowedUsers.push({
    email,
    name: name || email,
    receiveDailyEmail: mailCheck.checked,
    addedAt: getOffsetDateKey(0),
  });

  emailInput.value = "";
  nameInput.value = "";
  saveState();
  renderAllowedUsersList();
  showToast(`🔐 החשבון ${email} נוסף לרשימת המורשים ב-Google Sheets!`);
}

function toggleUserDailyEmail(index, checked) {
  if (!state.allowedUsers || !state.allowedUsers[index]) return;
  state.allowedUsers[index].receiveDailyEmail = checked;
  saveState();
  showToast(checked ? "📩 המשתמש יקבל מייל משימות יומי בבוקר" : "🔕 בוטלה שליחת מייל יומי למשתמש זה");
}

function removeAllowedUser(index) {
  if (!state.allowedUsers || !state.allowedUsers[index]) return;
  const targetUser = state.allowedUsers[index];

  openCustomConfirmDialog({
    title: "🔐 הסרת משתמש מרשימת המורשים",
    message: `האם להסיר את הרשאת הכניסה של "${targetUser.email}"?`,
    confirmText: "🗑️ הסר הרשאה",
    danger: true,
    onConfirm: () => {
      const removed = state.allowedUsers.splice(index, 1)[0];
      saveState();
      renderAllowedUsersList();
      showToast(`🗑️ ההרשאה של ${removed.email} הוסרה`);
    },
  });
}

function sendDailyEmailTestNow() {
  if (typeof google !== "undefined" && google.script && google.script.run) {
    showToast("📩 שולח כעת מייל סיכום משימות פתוחות לתיבת הג'ימייל שלך…");
    google.script.run
      .withSuccessHandler((res) => {
        showToast(`✅ המייל נשלח בהצלחה ל: ${(res.recipients || []).join(", ")} (${res.todayCount} להיום, ${res.overdueCount} באיחור)`);
      })
      .withFailureHandler((err) => {
        showToast("⚠️ שגיאה בשליחת המייל: " + (err.message || err));
      })
      .apiSendDailyEmailNow();
  } else {
    showToast("ℹ️ שליחת מייל אמיתית פועלת מתוך הקישור של Google Apps Script");
  }
}

function installDailyTriggersNow() {
  if (typeof google !== "undefined" && google.script && google.script.run) {
    showToast("⏰ מגדיר שעון מעורר יומי בשרתי גוגל…");
    google.script.run
      .withSuccessHandler((res) => {
        const trigLabel = document.getElementById("triggersStatusLabel");
        if (trigLabel) {
          trigLabel.innerHTML = "✅ <strong>התזמון היומי פעיל בשרתי גוגל!</strong> מייל המשימות נשלח אוטומטית בכל בוקר ב-08:00.";
        }
        showToast("✅ " + res.message);
      })
      .withFailureHandler((err) => {
        showToast("⚠️ שגיאה בהגדרת טריגר: " + (err.message || err));
      })
      .apiInstallAutomationTriggers();
  } else {
    showToast("ℹ️ הפעלת הטריגר היומי מתבצעת מתוך הקישור של Google Apps Script");
  }
}

// ============================================================================
// Live Multi-Device Auto-Refresh Engine (Every 15s + Instant on Focus/Visibility/Online)
// ============================================================================

function isUserBusyEditingOrDragging() {
  if (draggedLeadId) return true;
  if (hasPendingLocalMutations || isSyncSaveInFlight) return true;
  // Don't overwrite state within 3 seconds after a local save completed
  if (Date.now() - lastMutationTimestamp < 3000) return true;
  // Pause background re-render while an interactive entry modal is open
  const blockingModals = ["lostReasonModal", "saleOptionModal", "newLeadModal", "newTaskModal", "importExcelModal"];
  for (const mId of blockingModals) {
    const m = document.getElementById(mId);
    if (m && m.classList.contains("open")) return true;
  }
  // Only pause when actively typing inside a text input/textarea (never block because of a lingering <select>!)
  const activeEl = document.activeElement;
  if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA")) {
    if (activeEl.id !== "searchInput" && activeEl.id !== "tasksSearchInput") {
      return true;
    }
  }
  return false;
}

function pullFromCloudNow(isManualClick = false) {
  // If user clicks sync badge while local changes are pending/failed (AND cloud was already loaded), push them immediately
  if (isManualClick && hasPendingLocalMutations && hasLoadedFromCloud && lastKnownServerRevision !== null) {
    if (!isSyncSaveInFlight) {
      showToast("⏳ משדר שינויים מקומיים ל-Google Sheets…");
      pushStateToCloudNow();
    }
    return;
  }

  if (isSyncPullInFlight || isSyncSaveInFlight || hasPendingLocalMutations) return;
  if (!isManualClick && hasLoadedFromCloud && isUserBusyEditingOrDragging()) return;

  isSyncPullInFlight = true;
  const pullStartedAt = Date.now();
  if (isManualClick || !hasLoadedFromCloud) {
    setSyncIndicator("saving", isManualClick ? "מרענן מ-Google Sheets…" : "טוען מ-Google Sheets…", "מרענן…");
  }

  const handlePullSuccess = (serverState) => {
    isSyncPullInFlight = false;

    // Abort applying background pull if user started a local edit while pull was in flight (only after boot)
    if (hasLoadedFromCloud && !isManualClick && (hasPendingLocalMutations || isSyncSaveInFlight || lastMutationTimestamp > pullStartedAt)) {
      return;
    }

    if (serverState && serverState.ok !== false && Array.isArray(serverState.leads)) {
      applyServerState(serverState, isManualClick);
      const t = formatSyncTimeNow();
      setSyncIndicator("saved", `סונכרן עם שיטס · ${t} ✓`, t || "מסונכרן");
      if (isManualClick) showToast("🔄 הנתונים רועננו מ-Google Sheets");
    } else {
      setSyncIndicator("error", "שגיאה בקריאה משיטס · לחץ לרענון", "שגיאה");
    }
  };

  const handlePullFailure = (err) => {
    isSyncPullInFlight = false;
    console.warn("Could not pull from Google Sheets:", err);
    // CRITICAL SAFETY: NEVER set hasLoadedFromCloud = true on error/403/network failure!
    // Keep saves locked until a real cloud state is loaded so stale localStorage can NEVER overwrite Google Sheets.
    setSyncIndicator("error", "🔒 אין חיבור לשיטס (קריאה בלבד) · לחץ לרענון", "מנותק");
    if (isManualClick) {
      showToast("⚠️ לא ניתן להתחבר ל-Google Sheets (השמירה נעולה להגנה על הנתונים): " + (err && err.message ? err.message : err));
    }
  };

  if (isRunningInGoogleAppsScript) {
    google.script.run
      .withSuccessHandler(handlePullSuccess)
      .withFailureHandler(handlePullFailure)
      .apiGetInitialState();
  } else if (GAS_CLOUD_API_URL) {
    fetch(GAS_CLOUD_API_URL + "?feed=daily_digest&_t=" + pullStartedAt, {
      method: "GET",
      cache: "no-store",
    })
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(handlePullSuccess)
      .catch(handlePullFailure);
  } else {
    isSyncPullInFlight = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. Initial pull on boot
  pullFromCloudNow(false);

  // 2. Auto-refresh every 15 seconds when tab/app is visible (and retry any unsynced push if cloud-connected)
  setInterval(() => {
    if (document.visibilityState === "visible") {
      if (hasLoadedFromCloud && lastKnownServerRevision !== null && hasPendingLocalMutations && !isSyncSaveInFlight) {
        pushStateToCloudNow();
      } else {
        pullFromCloudNow(false);
      }
    }
  }, 15000);

  // 3. Flush unsynced changes when leaving app on iPhone, and pull fresh data when returning
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (hasPendingLocalMutations && !isSyncSaveInFlight) {
        pushStateToCloudNow();
      }
    } else if (document.visibilityState === "visible") {
      if (hasPendingLocalMutations && !isSyncSaveInFlight) {
        pushStateToCloudNow();
      } else {
        pullFromCloudNow(false);
      }
    }
  });

  window.addEventListener("pagehide", () => {
    if (hasPendingLocalMutations && !isSyncSaveInFlight) {
      pushStateToCloudNow();
    }
  });

  window.addEventListener("focus", () => {
    if (hasPendingLocalMutations && !isSyncSaveInFlight) {
      pushStateToCloudNow();
    } else {
      pullFromCloudNow(false);
    }
  });

  window.addEventListener("online", () => {
    if (hasPendingLocalMutations && !isSyncSaveInFlight) {
      pushStateToCloudNow();
    } else {
      pullFromCloudNow(false);
    }
  });
});


// ============================================================================
// Login Gate for Authorized Gmail Accounts (dgescheidt3@gmail.com & lightsofyoga@gmail.com)
// ============================================================================

const AUTH_SESSION_KEY = "by_crm_logged_in_user_v1";

function checkExistingLoginSession() {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (raw) {
      const user = JSON.parse(raw);
      if (user && user.email) {
        unlockAppForUser(user);
        return;
      }
    }
  } catch (e) {}

  try {
    const match = document.cookie.match(new RegExp("(?:^|; )" + AUTH_SESSION_KEY + "=([^;]*)"));
    if (match && match[1]) {
      const user = JSON.parse(decodeURIComponent(match[1]));
      if (user && user.email) {
        unlockAppForUser(user);
        return;
      }
    }
  } catch (e) {}

  const gate = document.getElementById("loginGateOverlay");
  if (gate) gate.classList.remove("hidden");
}

function unlockAppForUser(user) {
  const gate = document.getElementById("loginGateOverlay");
  if (gate) gate.classList.add("hidden");
  const badge = document.getElementById("currentUserBadge");
  if (badge) badge.textContent = user.name || user.email;
}

function handleLoginSubmit(event) {
  event.preventDefault();
  const emailInput = document.getElementById("loginEmailInput");
  const passInput = document.getElementById("loginPassInput");
  const errBox = document.getElementById("loginErrorBox");
  const submitBtn = document.getElementById("loginSubmitBtn");

  const email = (emailInput.value || "").trim().toLowerCase();
  const pass = (passInput.value || "").trim();

  errBox.style.display = "none";

  const defaultAllowed = [
    { email: "dgescheidt3@gmail.com", name: "דורון (מנהל מערכת)", accessCode: "nati1234", receiveDailyEmail: true },
    { email: "lightsofyoga@gmail.com", name: "בית היוגה", accessCode: "nati1234", receiveDailyEmail: true },
  ];

  // Merge sheet users with the two core owners so both always work
  const mergedAllowed = [...defaultAllowed];
  if (Array.isArray(state.allowedUsers)) {
    state.allowedUsers.forEach((u) => {
      const em = String(u.email || "").trim().toLowerCase();
      if (em && !mergedAllowed.some((m) => m.email.toLowerCase() === em)) {
        mergedAllowed.push(u);
      }
    });
  }

  const found = mergedAllowed.find((u) => String(u.email || "").trim().toLowerCase() === email);
  if (!found) {
    errBox.textContent = `⛔ החשבון ${email} אינו מופיע ברשימת המורשים של בית היוגה.`;
    errBox.style.display = "block";
    return;
  }

  const expected = String(found.accessCode || "nati1234").trim();
  if (expected && pass !== expected) {
    errBox.textContent = "סיסמה / קוד גישה שגויים";
    errBox.style.display = "block";
    return;
  }

  const user = { email: found.email, name: found.name || found.email };
  try {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
  } catch (e) {}
  try {
    document.cookie = `${AUTH_SESSION_KEY}=${encodeURIComponent(JSON.stringify(user))}; max-age=31536000; path=/; SameSite=None; Secure`;
  } catch (e) {}

  unlockAppForUser(user);
  showToast(`👋 שלום ${user.name}! התחברת בהצלחה`);

  // Also persist in Google Apps Script DocumentProperties in background if available
  if (isRunningInGoogleAppsScript) {
    try {
      google.script.run.apiVerifyLogin(email, pass);
    } catch (e) {}
  }
}

function handleLogout() {
  try {
    localStorage.removeItem(AUTH_SESSION_KEY);
  } catch (e) {}
  if (isRunningInGoogleAppsScript) {
    google.script.run.apiLogoutSession();
  }
  const gate = document.getElementById("loginGateOverlay");
  if (gate) gate.classList.remove("hidden");
  showToast("🔒 התנתקת מהמערכת");
}

// Override sendDailyEmailTestNow to open the rich Daily Digest Email Preview & Gmail Compose
sendDailyEmailTestNow = function () {
  const todayKey = getOffsetDateKey(0);
  const openToday = (state.tasks || []).filter((t) => !t.done && t.dueDate === todayKey);
  const overdue = (state.tasks || []).filter((t) => !t.done && t.dueDate < todayKey);
  const recipients = (
    state.allowedUsers && state.allowedUsers.length > 0
      ? state.allowedUsers.filter((u) => u.receiveDailyEmail !== false).map((u) => u.email)
      : ["dgescheidt3@gmail.com", "lightsofyoga@gmail.com"]
  ).join(",");

  const subject = `📋 בית היוגה · המשימות הפתוחות להיום (${formatDateDisplay(todayKey)}) — ${openToday.length} להיום, ${overdue.length} באיחור`;

  const lines = [];
  lines.push(`שלום,`);
  lines.push(`להלן סיכום המשימות והשיחות הפתוחות במערכת בית היוגה להיום (${formatDateDisplay(todayKey)}):`);
  lines.push(``);
  lines.push(`🟢 משימות להיום (${openToday.length}):`);
  if (openToday.length === 0) {
    lines.push(`• אין משימות פתוחות להיום`);
  } else {
    openToday.forEach((t) => {
      const lead = getLeadById(t.leadId);
      const typeInfo = TASK_TYPE_META[t.type] || TASK_TYPE_META.task;
      lines.push(`• [${t.dueTime || "10:00"}] ${typeInfo.label} — ${lead ? lead.name : "ליד"} (${lead ? lead.phone : ""})${t.note ? " | " + t.note : ""}`);
    });
  }
  lines.push(``);
  lines.push(`🔴 משימות שלא בוצעו / באיחור (${overdue.length}):`);
  if (overdue.length === 0) {
    lines.push(`• אין משימות באיחור 🎉`);
  } else {
    overdue.forEach((t) => {
      const lead = getLeadById(t.leadId);
      const typeInfo = TASK_TYPE_META[t.type] || TASK_TYPE_META.task;
      lines.push(`• [${formatDateDisplay(t.dueDate)} ${t.dueTime || ""}] ${typeInfo.label} — ${lead ? lead.name : "ליד"} (${lead ? lead.phone : ""})${t.note ? " | " + t.note : ""}`);
    });
  }

  const bodyText = lines.join("\n");
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipients)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
  window.open(gmailUrl, "_blank");
  showToast(`📩 נפתח חלון שליחת דו"ח המשימות היומי בג'ימייל ל: ${recipients}`);
};

document.addEventListener("DOMContentLoaded", () => {
  checkExistingLoginSession();
});


// ============================================================================
// Excel / CSV Import Wizard with Smart Field Mapping & Excel Export
// ============================================================================

let importedExcelHeaders = [];
let importedExcelRows = [];
let activeImportPreviewTab = "ready";
let lastImportPreviewResult = null;
let lastImportSkippedItems = [];

function openImportExcelModal() {
  importedExcelHeaders = [];
  importedExcelRows = [];
  activeImportPreviewTab = "ready";
  lastImportPreviewResult = null;
  lastImportSkippedItems = [];

  const fileInput = document.getElementById("excelFileInput");
  if (fileInput) fileInput.value = "";

  const dropzone = document.getElementById("importDropzoneBox");
  if (dropzone) dropzone.style.display = "";

  const resultSec = document.getElementById("importResultSummarySection");
  if (resultSec) resultSec.style.display = "none";

  const cancelBtn = document.getElementById("cancelImportBtn");
  if (cancelBtn) {
    cancelBtn.textContent = "ביטול";
    cancelBtn.className = "btn secondary";
  }

  document.getElementById("importFileTitle").innerHTML =
    `לחץ כאן לבחירת קובץ אקסל (<code>.xlsx</code>, <code>.xls</code>) או <code>.csv</code>`;
  document.getElementById("importFileStats").textContent =
    "המערכת תזהה אוטומטית את עמודות הקובץ ותאפשר לך למפות אותן לשדות הלידים של בית היוגה";
  document.getElementById("importMappingSection").style.display = "none";
  const confirmBtn = document.getElementById("confirmImportBtn");
  confirmBtn.style.display = "";
  confirmBtn.disabled = true;
  confirmBtn.textContent = "✅ ייבא לידים למערכת";

  const defStageSel = document.getElementById("mapDefaultStage");
  if (defStageSel) {
    defStageSel.innerHTML = state.stages
      .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
      .join("");
  }

  document.getElementById("importExcelModal").classList.add("open");
}

function closeImportExcelModal() {
  document.getElementById("importExcelModal").classList.remove("open");
}

function handleExcelFileSelected(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (typeof XLSX === "undefined") {
    showToast("⚠️ ספריית קריאת האקסל עדיין נטענת, נסה שוב בעוד שנייה");
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array", cellDates: true });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      const jsonRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });
      const nonEmptyRows = jsonRows.filter((row) => Array.isArray(row) && row.some((c) => String(c ?? "").trim() !== ""));

      if (nonEmptyRows.length < 2) {
        showToast("⚠️ הקובץ שנבחר ריק או שאינו מכיל שורות נתונים מתחת לשורת הכותרות");
        return;
      }

      importedExcelHeaders = nonEmptyRows[0].map((h, i) => {
        const clean = String(h ?? "").trim();
        return clean || `עמודה ${i + 1}`;
      });

      importedExcelRows = nonEmptyRows.slice(1).map((row) => {
        const obj = {};
        importedExcelHeaders.forEach((h, colIdx) => {
          let val = row[colIdx];
          if (val instanceof Date) {
            val = toDateKey(val);
          }
          obj[h] = val !== undefined && val !== null ? String(val).trim() : "";
        });
        return obj;
      });

      document.getElementById("importFileTitle").textContent = `✅ הקובץ "${file.name}" נטען בהצלחה!`;
      document.getElementById("importFileStats").textContent = `זוהו ${importedExcelRows.length} שורות לידים ו-${importedExcelHeaders.length} עמודות בגיליון "${firstSheetName}"`;

      populateImportMappingDropdowns();
      document.getElementById("importMappingSection").style.display = "flex";
      updateImportPreview();
    } catch (err) {
      console.error("Excel parse error:", err);
      showToast("⚠️ שגיאה בקריאת הקובץ: ודא שזהו קובץ Excel או CSV תקין");
    }
  };
  reader.readAsArrayBuffer(file);
}

function autoGuessHeader(keywords) {
  for (const kw of keywords) {
    const exact = importedExcelHeaders.find((h) => h.toLowerCase() === kw.toLowerCase());
    if (exact) return exact;
  }
  for (const kw of keywords) {
    const partial = importedExcelHeaders.find((h) => h.toLowerCase().includes(kw.toLowerCase()));
    if (partial) return partial;
  }
  return "";
}

function populateImportMappingDropdowns() {
  const buildOptions = (selectedHeader, allowNoneLabel = "— ללא מיפוי —") => {
    const noneOpt = `<option value="">${allowNoneLabel}</option>`;
    const opts = importedExcelHeaders
      .map(
        (h) =>
          `<option value="${escapeHtml(h)}" ${h === selectedHeader ? "selected" : ""}>${escapeHtml(h)}</option>`
      )
      .join("");
    return noneOpt + opts;
  };

  const guessName = autoGuessHeader(["שם מלא", "שם הליד", "שם פרטי", "שם", "full name", "name", "לקוח"]);
  const guessPhone = autoGuessHeader(["טלפון נייד", "טלפון", "נייד", "סלולרי", "מספר טלפון", "phone", "mobile", "tel"]);
  const guessEmail = autoGuessHeader(["אימייל", "מייל", "דוא\"ל", "דואל", "email", "e-mail", "mail"]);
  const guessStage = autoGuessHeader(["שלב בפייפליין", "שלב", "סטטוס", "עמודה", "stage", "status"]);
  const guessPlatform = autoGuessHeader(["פלטפורמה", "מקור הגעה", "מקור", "ערוץ", "platform", "source"]);
  const guessMeta = autoGuessHeader(["קמפיין", "מודעה", "פרטים", "campaign", "ad"]);
  const guessMeta2 = autoGuessHeader(["סדרת מודעות", "שם טופס הלידים", "שם טופס", "טופס", "ממליץ", "ad set", "form"]);
  const guessNotes = autoGuessHeader(["הערות", "הערה", "תיעוד", "פירוט", "notes", "note", "comment"]);
  const guessCreated = autoGuessHeader(["תאריך יצירה", "התקבל", "תאריך כניסה", "תאריך", "created", "date"]);

  document.getElementById("mapColName").innerHTML = buildOptions(guessName, "— בחר עמודת שם —");
  document.getElementById("mapColPhone").innerHTML = buildOptions(guessPhone, "— בחר עמודת טלפון —");
  document.getElementById("mapColEmail").innerHTML = buildOptions(guessEmail);
  document.getElementById("mapColStage").innerHTML = buildOptions(guessStage, "— השתמש בשלב ברירת המחדל —");
  document.getElementById("mapColPlatform").innerHTML = buildOptions(guessPlatform, "— השתמש בפלטפורמת ברירת המחדל —");
  document.getElementById("mapColMeta").innerHTML = buildOptions(guessMeta);
  document.getElementById("mapColMeta2").innerHTML = buildOptions(guessMeta2);
  document.getElementById("mapColNotes").innerHTML = buildOptions(guessNotes);
  document.getElementById("mapColCreatedAt").innerHTML = buildOptions(guessCreated, "— תאריך היום —");
}

function cleanImportedPhone(rawPhone) {
  let s = String(rawPhone || "").trim();
  if (!s) return "";
  // Keep digits and leading +
  let digits = s.replace(/[^0-9+]/g, "");
  // If Israeli mobile number lost its leading 0 in Excel (e.g. "546735285" or "501234567")
  if (/^5\d{8}$/.test(digits)) {
    digits = "0" + digits;
  } else if (/^9725\d{8}$/.test(digits)) {
    digits = "+" + digits;
  }
  return digits || s;
}

function normalizePhoneForComparison(phone) {
  const digits = String(phone || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("972") && digits.length >= 11) {
    return "0" + digits.slice(3);
  }
  if (/^5\d{8}$/.test(digits)) {
    return "0" + digits;
  }
  return digits;
}

function normalizePlatformLabel(rawVal, defaultPlatform) {
  const s = String(rawVal || "").trim().toLowerCase();
  if (!s) return defaultPlatform;
  if (s.includes("אינסטגרם") || s.includes("instagram") || s === "ig") return "אינסטגרם";
  if (s.includes("פייסבוק") || s.includes("facebook") || s === "fb") return "פייסבוק";
  if (s.includes("חבר") || s.includes("המלצ") || s.includes("referral")) return "חבר מביא חבר";
  if (s.includes("עבר") || s.includes("past")) return "לקוח עבר";
  if (s.includes("אתר") || s.includes("web") || s.includes("טופס") || s.includes("ידני")) return "אתר";
  return String(rawVal).trim();
}

function buildMappedLeadsPreviewData() {
  const colName = document.getElementById("mapColName").value;
  const colPhone = document.getElementById("mapColPhone").value;
  const colEmail = document.getElementById("mapColEmail").value;
  const colStage = document.getElementById("mapColStage").value;
  const defStageId = document.getElementById("mapDefaultStage").value || (state.stages[0] && state.stages[0].id);
  const colPlatform = document.getElementById("mapColPlatform").value;
  const defPlatform = document.getElementById("mapDefaultPlatform").value || "אתר";
  const colMeta = document.getElementById("mapColMeta").value;
  const colMeta2 = document.getElementById("mapColMeta2").value;
  const colNotes = document.getElementById("mapColNotes").value;
  const colCreated = document.getElementById("mapColCreatedAt").value;
  const dupMode = document.getElementById("mapDuplicateMode").value;
  const autoCreateStages = document.getElementById("mapAutoCreateStages").checked;

  if (!colName || !colPhone) {
    return {
      valid: false,
      reason: "יש לבחור עמודת 'שם מלא' ועמודת 'טלפון'",
      items: [],
      skippedDups: 0,
      skippedItems: [],
      updatedDups: 0,
      updatedItems: [],
      newStagesToCreate: [],
      dupMode,
    };
  }

  const existingPhonesMap = new Map();
  (state.leads || []).forEach((l) => {
    const norm = normalizePhoneForComparison(l.phone);
    if (norm) existingPhonesMap.set(norm, l);
  });

  const seenInFile = new Map(); // normPhone -> { rowIndex, name }
  const items = [];
  const skippedItems = [];
  const updatedItems = [];
  const newStagesSet = new Set();
  let skippedDups = 0;
  let updatedDups = 0;

  importedExcelRows.forEach((row, idx) => {
    const rowIndex = idx + 2;
    const name = String(row[colName] || "").trim();
    const phone = cleanImportedPhone(row[colPhone]);
    if (!name && !phone) return;
    if (!name || !phone) return;

    const normPhone = normalizePhoneForComparison(phone);
    const existingLead = normPhone ? existingPhonesMap.get(normPhone) : null;
    const prevInFile = normPhone ? seenInFile.get(normPhone) : null;
    const isDupInFile = Boolean(prevInFile);

    if ((existingLead || isDupInFile) && dupMode === "skip") {
      skippedDups++;
      const existingStage = existingLead ? getStageById(existingLead.stageId) : null;
      skippedItems.push({
        rowIndex,
        name,
        phone,
        normPhone,
        reasonType: existingLead ? "existing_crm" : "dup_in_file",
        existingLeadId: existingLead ? existingLead.id : null,
        existingLeadName: existingLead ? existingLead.name : prevInFile ? prevInFile.name : "",
        existingStageName: existingStage ? existingStage.name : "",
        firstFileRow: prevInFile ? prevInFile.rowIndex : null,
      });
      return;
    }

    if (normPhone && !seenInFile.has(normPhone)) {
      seenInFile.set(normPhone, { rowIndex, name });
    }
    if (existingLead && dupMode === "update") {
      updatedDups++;
      const existingStage = getStageById(existingLead.stageId);
      updatedItems.push({
        rowIndex,
        name,
        phone,
        normPhone,
        reasonType: "will_update",
        existingLeadId: existingLead.id,
        existingLeadName: existingLead.name,
        existingStageName: existingStage ? existingStage.name : "",
      });
    }

    const email = colEmail ? String(row[colEmail] || "").trim() : "";
    const rawStageName = colStage ? String(row[colStage] || "").trim() : "";
    let matchedStage = rawStageName
      ? state.stages.find((s) => s.name.trim().toLowerCase() === rawStageName.toLowerCase())
      : null;

    let stageDisplayName = "";
    let targetStageId = defStageId;

    if (matchedStage) {
      targetStageId = matchedStage.id;
      stageDisplayName = matchedStage.name;
    } else if (rawStageName && autoCreateStages) {
      newStagesSet.add(rawStageName);
      targetStageId = "NEW_STAGE::" + rawStageName;
      stageDisplayName = `➕ ${rawStageName} (עמודה חדשה)`;
    } else {
      const defStageObj = getStageById(defStageId) || state.stages[0];
      targetStageId = defStageObj.id;
      stageDisplayName = defStageObj.name;
    }

    const platform = normalizePlatformLabel(colPlatform ? row[colPlatform] : "", defPlatform);

    const metaParts = [];
    if (colMeta && row[colMeta]) metaParts.push(String(row[colMeta]).trim());
    if (colMeta2 && row[colMeta2] && colMeta2 !== colMeta) metaParts.push(String(row[colMeta2]).trim());
    const meta = metaParts.join(" · ") || "יובא מקובץ אקסל";

    const noteText = colNotes ? String(row[colNotes] || "").trim() : "";
    const rawDate = colCreated ? String(row[colCreated] || "").trim() : "";

    items.push({
      rowIndex,
      name,
      phone,
      normPhone,
      email,
      targetStageId,
      stageDisplayName,
      rawStageName,
      platform,
      meta,
      noteText,
      rawDate,
      existingLeadId: existingLead ? existingLead.id : null,
    });
  });

  return {
    valid: true,
    items,
    skippedDups,
    skippedItems,
    updatedDups,
    updatedItems,
    newStagesToCreate: Array.from(newStagesSet),
    dupMode,
  };
}

function buildImportDuplicatesTableHtml(dupList) {
  if (!Array.isArray(dupList) || dupList.length === 0) {
    return `<div style="padding: 16px; text-align: center; color: var(--muted);">אין רשומות כפולות 🎉</div>`;
  }

  const rowsHtml = dupList
    .map((d) => {
      let matchCell = "";
      if (d.reasonType === "existing_crm") {
        matchCell = `קיים במערכת אצל <strong>${escapeHtml(d.existingLeadName)}</strong>${
          d.existingStageName ? ` <span class="pf-badge pf-past" style="font-size: 11px;">${escapeHtml(d.existingStageName)}</span>` : ""
        }`;
      } else if (d.reasonType === "will_update") {
        matchCell = `יעדכן את <strong>${escapeHtml(d.existingLeadName)}</strong>${
          d.existingStageName ? ` <span class="pf-badge pf-past" style="font-size: 11px;">${escapeHtml(d.existingStageName)}</span>` : ""
        }`;
      } else {
        matchCell = `כפילות בתוך קובץ האקסל (הופיע כבר בשורה ${d.firstFileRow} · "${escapeHtml(d.existingLeadName)}")`;
      }

      const openBtn = d.existingLeadId
        ? `<button class="btn secondary sm" style="height: 26px; padding: 0 8px; font-size: 11.5px;" type="button" onclick="openExistingLeadFromImport('${d.existingLeadId}')">👁️ פתח</button>`
        : `<span style="color: var(--faint); font-size: 11.5px;">בקובץ</span>`;

      return `
        <tr>
          <td style="color: var(--muted); font-weight: 600; white-space: nowrap;">שורה ${d.rowIndex}</td>
          <td><strong>${escapeHtml(d.name)}</strong></td>
          <td dir="ltr" style="color: var(--amber-ink); font-weight: 700; white-space: nowrap;">${escapeHtml(d.phone)}</td>
          <td style="font-size: 12px;">${matchCell}</td>
          <td style="white-space: nowrap;">${openBtn}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <table class="data-table" style="font-size: 12.5px;">
      <thead>
        <tr>
          <th>שורה</th>
          <th>שם באקסל</th>
          <th>טלפון</th>
          <th>כפול מול</th>
          <th>צפייה</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}

function openExistingLeadFromImport(leadId) {
  closeImportExcelModal();
  openLeadDrawer(leadId);
}

function setImportPreviewTab(tabName) {
  activeImportPreviewTab = tabName;
  renderImportPreviewActiveTab();
}

function renderImportPreviewActiveTab() {
  const previewContainer = document.getElementById("importPreviewContainer");
  const tabReady = document.getElementById("importTabReady");
  const tabSkipped = document.getElementById("importTabSkipped");
  const res = lastImportPreviewResult;
  if (!previewContainer || !res || !res.valid) return;

  const secondaryList = res.dupMode === "update" ? res.updatedItems : res.skippedItems;
  if (activeImportPreviewTab === "skipped" && secondaryList.length === 0) {
    activeImportPreviewTab = "ready";
  }

  if (tabReady) tabReady.classList.toggle("active", activeImportPreviewTab === "ready");
  if (tabSkipped) tabSkipped.classList.toggle("active", activeImportPreviewTab === "skipped");

  if (activeImportPreviewTab === "skipped") {
    previewContainer.innerHTML = buildImportDuplicatesTableHtml(secondaryList);
    return;
  }

  const totalReady = res.items.length;
  if (totalReady === 0) {
    const dupNote = res.skippedDups > 0 ? ` (${res.skippedDups} כפילויות ידולגו — לחץ על לשונית הכפילויות לצפייה)` : "";
    previewContainer.innerHTML = `<div style="padding: 16px; text-align: center; color: var(--muted);">לא נמצאו שורות חדשות לייבוא${dupNote}.</div>`;
    return;
  }

  const sample = res.items.slice(0, 8);
  const rowsHtml = sample
    .map(
      (item) => `
      <tr>
        <td style="color: var(--muted); font-size: 11.5px; white-space: nowrap;">שורה ${item.rowIndex}</td>
        <td><strong>${escapeHtml(item.name)}</strong></td>
        <td dir="ltr" style="color: var(--accent); font-weight: 700; white-space: nowrap;">${escapeHtml(item.phone)}</td>
        <td dir="ltr">${escapeHtml(item.email || "—")}</td>
        <td><span class="pf-badge pf-past">${escapeHtml(item.stageDisplayName)}</span></td>
        <td><span class="pf-badge ${getPlatformBadgeClass(item.platform)}">${escapeHtml(item.platform)}</span></td>
        <td style="font-size: 12px; color: var(--muted);">${escapeHtml(item.meta)}</td>
      </tr>
    `
    )
    .join("");

  const moreNote =
    totalReady > sample.length
      ? `<div style="padding: 8px 12px; font-size: 12px; color: var(--muted); background: var(--panel-2); border-top: 1px solid var(--border); text-align: center;">מוצגות ${sample.length} שורות ראשונות מתוך ${totalReady} לידים שייובאו</div>`
      : "";

  previewContainer.innerHTML = `
    <table class="data-table" style="font-size: 12.5px;">
      <thead>
        <tr>
          <th>שורה</th>
          <th>שם מלא</th>
          <th>טלפון</th>
          <th>אימייל</th>
          <th>יעד בלוח</th>
          <th>פלטפורמה</th>
          <th>קמפיין / פרטים</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    ${moreNote}
  `;
}

function updateImportPreview() {
  const previewContainer = document.getElementById("importPreviewContainer");
  const summaryBadge = document.getElementById("importSummaryBadge");
  const confirmBtn = document.getElementById("confirmImportBtn");
  const tabReadyCount = document.getElementById("importTabReadyCount");
  const tabSkipped = document.getElementById("importTabSkipped");
  const exportBtn = document.getElementById("exportImportSkippedBtn");

  const res = buildMappedLeadsPreviewData();
  lastImportPreviewResult = res;
  lastImportSkippedItems = res.valid ? res.skippedItems : [];

  if (!res.valid) {
    summaryBadge.textContent = res.reason;
    previewContainer.innerHTML = `<div style="padding: 16px; text-align: center; color: var(--red-ink); font-weight: 600;">${escapeHtml(res.reason)}</div>`;
    confirmBtn.disabled = true;
    if (tabSkipped) tabSkipped.style.display = "none";
    if (exportBtn) exportBtn.style.display = "none";
    return;
  }

  const totalReady = res.items.length;
  const secondaryList = res.dupMode === "update" ? res.updatedItems : res.skippedItems;

  if (tabReadyCount) tabReadyCount.textContent = `(${totalReady})`;
  if (tabSkipped) {
    if (secondaryList.length > 0) {
      tabSkipped.style.display = "inline-flex";
      tabSkipped.classList.add("has-dups");
      tabSkipped.innerHTML =
        res.dupMode === "update"
          ? `🔄 קיימים שיעודכנו <span id="importTabSkippedCount">(${secondaryList.length})</span>`
          : `⚠️ כפילויות שידולגו <span id="importTabSkippedCount">(${secondaryList.length})</span>`;
    } else {
      tabSkipped.style.display = "none";
      tabSkipped.classList.remove("has-dups");
    }
  }

  if (exportBtn) {
    exportBtn.style.display = res.skippedItems.length > 0 ? "inline-flex" : "none";
  }

  const dupNote =
    res.skippedDups > 0
      ? ` (${res.skippedDups} כפילויות ידולגו)`
      : res.updatedDups > 0
      ? ` (${res.updatedDups} קיימים יעודכנו)`
      : "";

  summaryBadge.textContent = `${totalReady} לידים מוכנים לייבוא${dupNote}`;
  confirmBtn.disabled = totalReady === 0;
  confirmBtn.textContent = `✅ ייבא ${totalReady} לידים למערכת`;

  // Auto-open Skipped Duplicates tab if 0 new rows are ready and duplicates exist
  if (totalReady === 0 && secondaryList.length > 0) {
    activeImportPreviewTab = "skipped";
  } else if (secondaryList.length === 0) {
    activeImportPreviewTab = "ready";
  }

  renderImportPreviewActiveTab();
}

function exportSkippedDuplicatesToExcel() {
  if (typeof XLSX === "undefined") {
    showToast("⚠️ ספריית האקסל עדיין נטענת, נסה שוב בעוד שנייה");
    return;
  }
  const list = lastImportSkippedItems || [];
  if (list.length === 0) {
    showToast("ℹ️ אין כפילויות לייצוא");
    return;
  }

  const rows = list.map((d) => ({
    "שורה בקובץ המקור": d.rowIndex,
    "שם באקסל": d.name || "",
    "טלפון": d.phone || "",
    "סיבת דילוג": d.reasonType === "existing_crm" ? "כבר קיים במערכת" : `כפילות בתוך קובץ האקסל (שורה ${d.firstFileRow})`,
    "ליד קיים תואם": d.existingLeadName || "",
    "שלב נוכחי במערכת": d.existingStageName || "",
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "כפילויות שדולגו");
  const fileName = `beit-hayoga-skipped-duplicates-${getOffsetDateKey(0)}.xlsx`;
  XLSX.writeFile(wb, fileName);
  showToast(`⬇️ רשימת ${rows.length} הכפילויות הורדה לקובץ "${fileName}"`);
}

function executeExcelImport() {
  const res = buildMappedLeadsPreviewData();
  if (!res.valid || res.items.length === 0) return;

  const palette = ["#10b981", "#06b6d4", "#8b5cf6", "#f59e0b", "#ec4899", "#3b82f6"];
  const createdStageMap = new Map();

  // 1. Create any new stages requested from the Excel file
  res.newStagesToCreate.forEach((stageName, i) => {
    const newStageId = "st_imp_" + Date.now() + "_" + i;
    state.stages.push({
      id: newStageId,
      name: stageName,
      color: palette[i % palette.length],
      showInBoard: true,
      isTerminal: false,
      isSystem: false,
    });
    createdStageMap.set(stageName, newStageId);
  });

  const now = Date.now();
  let addedCount = 0;
  let updatedCount = 0;

  res.items.forEach((item, idx) => {
    let finalStageId = item.targetStageId;
    if (String(finalStageId).startsWith("NEW_STAGE::")) {
      const sName = String(finalStageId).replace("NEW_STAGE::", "");
      finalStageId = createdStageMap.get(sName) || state.stages[0].id;
    }

    let createdTimestamp = now - idx * 1000;
    if (item.rawDate) {
      const parsed = new Date(item.rawDate);
      if (!isNaN(parsed.getTime())) {
        createdTimestamp = parsed.getTime();
      }
    }

    if (item.existingLeadId && document.getElementById("mapDuplicateMode").value === "update") {
      const existing = getLeadById(item.existingLeadId);
      if (existing) {
        existing.name = item.name || existing.name;
        existing.phone = item.phone || existing.phone;
        if (item.email) existing.email = item.email;
        existing.stageId = finalStageId;
        existing.platform = item.platform || existing.platform;
        if (item.meta) existing.meta = item.meta;
        if (item.noteText) {
          existing.notes = existing.notes || [];
          existing.notes.unshift({
            text: `⬆️ הערה מייבוא אקסל: ${item.noteText}`,
            date: "ייבוא אקסל",
            author: "בית היוגה",
          });
        }
        updatedCount++;
        return;
      }
    }

    const notesArr = [];
    if (item.noteText) {
      notesArr.push({
        text: item.noteText,
        date: "ייבוא מאקסל",
        author: "בית היוגה",
      });
    } else {
      notesArr.push({
        text: "ליד יובא מקובץ אקסל",
        date: "ייבוא מאקסל",
        author: "מערכת",
      });
    }

    state.leads.unshift({
      id: "L_IMP_" + now + "_" + idx,
      name: item.name,
      phone: item.phone,
      email: item.email,
      stageId: finalStageId,
      platform: item.platform,
      meta: item.meta,
      formName: "ייבוא אקסל",
      leadType: "ייבוא",
      createdAt: createdTimestamp,
      stageEnteredAt: now,
      notes: notesArr,
    });
    addedCount++;
  });

  saveState();
  renderAll();

  const msgParts = [];
  if (addedCount > 0) msgParts.push(`${addedCount} לידים חדשים יובאו`);
  if (updatedCount > 0) msgParts.push(`${updatedCount} לידים קיימים עודכנו`);
  if (res.skippedDups > 0) msgParts.push(`${res.skippedDups} כפילויות דולגו`);
  const summaryText = msgParts.join(" · ");
  showToast(`✅ הייבוא הושלם ונשמר ב-Google Sheets: ${summaryText}!`);

  // Keep short post-import summary open with the full list of skipped duplicate records
  lastImportSkippedItems = res.skippedItems || [];
  const dropzone = document.getElementById("importDropzoneBox");
  const mappingSec = document.getElementById("importMappingSection");
  const resultSec = document.getElementById("importResultSummarySection");
  const banner = document.getElementById("importResultBanner");
  const skippedWrap = document.getElementById("importResultSkippedWrap");
  const skippedTitle = document.getElementById("importResultSkippedTitle");
  const skippedTable = document.getElementById("importResultSkippedTable");
  const confirmBtn = document.getElementById("confirmImportBtn");
  const cancelBtn = document.getElementById("cancelImportBtn");

  if (dropzone) dropzone.style.display = "none";
  if (mappingSec) mappingSec.style.display = "none";
  if (confirmBtn) confirmBtn.style.display = "none";
  if (cancelBtn) {
    cancelBtn.textContent = "סגור";
    cancelBtn.className = "btn";
  }

  if (banner) {
    banner.textContent = `✅ הייבוא הושלם בהצלחה! ${summaryText}.`;
  }

  if (skippedWrap && skippedTable) {
    if (lastImportSkippedItems.length > 0) {
      if (skippedTitle) {
        skippedTitle.textContent = `⚠️ ${lastImportSkippedItems.length} רשומות כפולות שדולגו בייבוא:`;
      }
      skippedTable.innerHTML = buildImportDuplicatesTableHtml(lastImportSkippedItems);
      skippedWrap.style.display = "flex";
    } else {
      skippedWrap.style.display = "none";
    }
  }

  if (resultSec) {
    resultSec.style.display = "flex";
  } else {
    closeImportExcelModal();
  }
}

function exportLeadsToExcel() {
  if (typeof XLSX === "undefined") {
    showToast("⚠️ ספריית האקסל עדיין נטענת, נסה שוב בעוד שנייה");
    return;
  }

  const rows = (state.leads || []).map((lead) => {
    const stage = getStageById(lead.stageId);
    const saleInfo = getLeadSalePackageInfo(lead);
    const notesSummary = (lead.notes || []).map((n) => n.text).join(" | ");
    return {
      "שם מלא": lead.name || "",
      "טלפון": lead.phone || "",
      "אימייל": lead.email || "",
      "שלב בפייפליין": stage ? stage.name : "",
      "סוג מנוי": saleInfo ? saleInfo.label : "",
      "סיבת אי-סגירה": lead.lostReason || "",
      "פלטפורמה": lead.platform || "",
      "קמפיין / פרטים": lead.meta || "",
      "הערות": notesSummary,
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "לידים - בית היוגה");
  const fileName = `beit-hayoga-leads-${getOffsetDateKey(0)}.xlsx`;
  XLSX.writeFile(wb, fileName);
  showToast(`⬇️ הקובץ "${fileName}" הורד למחשב שלך (${rows.length} לידים)`);
}


// ============================================================================
// Recycle Bin (Deleted Leads & Tasks Archive) & One-Click Undo Restoration
// ============================================================================

let activeRecycleBinTab = "lead";

function updateSidebarTrashBadge() {
  const badge = document.getElementById("sidebarTrashCountBadge");
  if (!badge) return;
  const count = (state.deletedArchive || []).length;
  badge.textContent = count;
  badge.style.display = count > 0 ? "inline-block" : "none";
}

// Hook updateSidebarTrashBadge into renderAll
const origRenderAllForTrash = renderAll;
renderAll = function () {
  origRenderAllForTrash();
  updateSidebarTrashBadge();
};

function showUndoToast(message, archiveId) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.style.justifyContent = "space-between";
  toast.innerHTML = `
    <span>${escapeHtml(message)}</span>
    <button
      type="button"
      class="btn sm"
      style="height: 26px; padding: 0 10px; font-size: 12px; background: var(--brand); color: #201700; font-weight: 800;"
      onclick="restoreFromRecycleBin('${archiveId}'); this.closest('.toast').remove();"
    >↩️ בטל מחיקה</button>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    if (!toast.parentNode) return;
    toast.style.opacity = "0";
    toast.style.transition = "opacity 150ms ease-out";
    setTimeout(() => toast.remove(), 160);
  }, 6000);
}

function openRecycleBinModal() {
  renderRecycleBinList();
  document.getElementById("recycleBinModal").classList.add("open");
}

function closeRecycleBinModal() {
  document.getElementById("recycleBinModal").classList.remove("open");
}

function setRecycleBinTab(tabType) {
  activeRecycleBinTab = tabType;
  document.getElementById("trashTab_leads").classList.toggle("active", tabType === "lead");
  document.getElementById("trashTab_tasks").classList.toggle("active", tabType === "task");
  renderRecycleBinList();
}

function renderRecycleBinList() {
  const archive = state.deletedArchive || [];
  const deletedLeads = archive.filter((a) => a.itemType === "lead");
  const deletedTasks = archive.filter((a) => a.itemType === "task");

  const leadsCountEl = document.getElementById("trashCount_leads");
  const tasksCountEl = document.getElementById("trashCount_tasks");
  if (leadsCountEl) leadsCountEl.textContent = `(${deletedLeads.length})`;
  if (tasksCountEl) tasksCountEl.textContent = `(${deletedTasks.length})`;

  const list = activeRecycleBinTab === "lead" ? deletedLeads : deletedTasks;
  const container = document.getElementById("recycleBinListContainer");
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = `
      <div class="kanban-empty" style="padding: 32px 16px;">
        אין ${activeRecycleBinTab === "lead" ? "לידים שנמחקו" : "משימות שנמחקו"} בסל המיחזור 🎉
      </div>
    `;
    return;
  }

  container.innerHTML = list
    .map(
      (entry) => `
      <div class="manager-row" style="justify-content: space-between; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1;">
          <div style="font-weight: 700; font-size: 14px; color: var(--text);">
            ${entry.itemType === "lead" ? "👤" : "📋"} ${escapeHtml(entry.title)}
          </div>
          <div style="font-size: 12.5px; color: var(--muted);">
            ${escapeHtml(entry.subtitle || "")}
          </div>
          <div style="font-size: 11.5px; color: var(--faint);">
            נמחק ב-${escapeHtml(entry.deletedAt || "")} ע"י ${escapeHtml(entry.deletedBy || "בית היוגה")}
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
          <button
            class="btn sm"
            style="background: var(--green);"
            type="button"
            onclick="restoreFromRecycleBin('${entry.archiveId}')"
          >♻️ שחזר למערכת</button>
          <button
            class="btn danger sm"
            type="button"
            onclick="permanentlyDeleteFromRecycleBin('${entry.archiveId}')"
            title="מחיקה לצמיתות מסל המיחזור"
          >✕ לצמיתות</button>
        </div>
      </div>
    `
    )
    .join("");
}

function restoreFromRecycleBin(archiveId) {
  const archive = state.deletedArchive || [];
  const idx = archive.findIndex((a) => a.archiveId === archiveId);
  if (idx === -1) return;

  const entry = archive[idx];

  try {
    if (entry.itemType === "lead") {
      const leadObj = JSON.parse(entry.itemJson);
      const relatedTasks = entry.relatedTasksJson ? JSON.parse(entry.relatedTasksJson) : [];

      // Ensure target stage still exists, otherwise place in first stage
      if (!getStageById(leadObj.stageId) && state.stages.length > 0) {
        leadObj.stageId = state.stages[0].id;
      }

      state.leads = state.leads || [];
      if (!state.leads.some((l) => l.id === leadObj.id)) {
        state.leads.unshift(leadObj);
      }

      state.tasks = state.tasks || [];
      relatedTasks.forEach((t) => {
        if (!state.tasks.some((existingT) => existingT.id === t.id)) {
          state.tasks.push(t);
        }
      });

      showToast(`♻️ הליד "${leadObj.name}" שוחזר בהצלחה ללוח!`);
    } else if (entry.itemType === "task") {
      const taskObj = JSON.parse(entry.itemJson);
      state.tasks = state.tasks || [];
      if (!state.tasks.some((t) => t.id === taskObj.id)) {
        state.tasks.push(taskObj);
      }
      showToast(`♻️ המשימה שוחזרה בהצלחה!`);
    }

    state.deletedArchive.splice(idx, 1);
    saveState();
    renderAll();
    renderRecycleBinList();
    if (activeDrawerLeadId) renderDrawerContent(activeDrawerLeadId);
  } catch (err) {
    console.error("Restore error:", err);
    showToast("⚠️ שגיאה בשחזור הפריט מסל המיחזור");
  }
}

function permanentlyDeleteFromRecycleBin(archiveId) {
  const archive = state.deletedArchive || [];
  const entry = archive.find((a) => a.archiveId === archiveId);
  if (!entry) return;

  openCustomConfirmDialog({
    title: "⚠️ מחיקה לצמיתות (אימות 1 מתוך 2)",
    message: `האם למחוק לצמיתות את "${entry.title}" מסל המיחזור?`,
    subnote: "שימו לב: מחיקה מסל המיחזור היא סופית ואינה ניתנת לשחזור.",
    confirmText: "המשך לאימות סופי (1/2)",
    danger: true,
    keepOpenOnConfirm: true,
    onConfirm: () => {
      openCustomConfirmDialog({
        title: "🚨 אישור סופי למחיקה לצמיתות (2 מתוך 2)",
        message: `אישור שני ואחרון: למחוק לצמיתות את "${entry.title}"?`,
        subnote: "פעולה זו תמחק את הרשומה גם מלשונית DeletedArchive ב-Google Sheets.",
        confirmText: "✕ מחק לצמיתות",
        danger: true,
        onConfirm: () => {
          state.deletedArchive = (state.deletedArchive || []).filter((a) => a.archiveId !== archiveId);
          saveState();
          renderAll();
          renderRecycleBinList();
          showToast(`🗑️ הפריט "${entry.title}" נמחק לצמיתות מסל המיחזור`);
        },
      });
    },
  });
}

// ============================================================================
// Custom Branded Confirmation Modal Engine (Replaces native window.confirm)
// ============================================================================

let pendingCustomConfirmCallback = null;
let customConfirmKeepOpen = false;

function openCustomConfirmDialog(opts) {
  const modal = document.getElementById("customConfirmModal");
  const titleEl = document.getElementById("customConfirmTitle");
  const msgEl = document.getElementById("customConfirmMessage");
  const subEl = document.getElementById("customConfirmSubnote");
  const btnEl = document.getElementById("customConfirmActionBtn");
  if (!modal || !titleEl || !msgEl || !btnEl) return;

  titleEl.textContent = opts.title || "אישור פעולה";
  msgEl.textContent = opts.message || "";

  if (opts.subnote) {
    subEl.textContent = opts.subnote;
    subEl.style.display = "block";
  } else {
    subEl.style.display = "none";
  }

  btnEl.textContent = opts.confirmText || "אישור";
  btnEl.className = opts.danger === false ? "btn" : "btn danger";

  pendingCustomConfirmCallback = typeof opts.onConfirm === "function" ? opts.onConfirm : null;
  customConfirmKeepOpen = Boolean(opts.keepOpenOnConfirm);

  btnEl.onclick = function () {
    const cb = pendingCustomConfirmCallback;
    const keepOpen = customConfirmKeepOpen;
    pendingCustomConfirmCallback = null;
    customConfirmKeepOpen = false;
    if (!keepOpen) {
      closeCustomConfirmModal();
    }
    if (cb) cb();
  };

  modal.classList.add("open");
}

function closeCustomConfirmModal() {
  const modal = document.getElementById("customConfirmModal");
  if (modal) modal.classList.remove("open");
  pendingCustomConfirmCallback = null;
  customConfirmKeepOpen = false;
}


// ============================================================================
// Mandatory Lost Reason Modal & Editable Quick Reasons Manager ("לא נסגר")
// ============================================================================

const DEFAULT_LOST_REASONS = [
  "מחיר / תקציב",
  "שעות לא מתאימות",
  "מיקום רחוק",
  "לא ענה / נעלם",
  "לא רלוונטי כרגע",
  "בחר סטודיו אחר",
];

let pendingLostMove = null;

function isNotClosedStage(stage) {
  if (!stage) return false;
  const id = String(stage.id || "").trim();
  const name = String(stage.name || "").trim();
  return id === "255" || name === "לא נסגר";
}

function getLostReasonsList() {
  if (Array.isArray(state.lostReasons) && state.lostReasons.length > 0) {
    return state.lostReasons;
  }
  return [...DEFAULT_LOST_REASONS];
}

function openLostReasonModal(leadId, targetStageId, sourceLabel) {
  const lead = getLeadById(leadId);
  if (!lead) return;

  pendingLostMove = { leadId, targetStageId, sourceLabel };

  const subtitle = document.getElementById("lostReasonLeadSubtitle");
  if (subtitle) {
    subtitle.innerHTML = `העברת הליד <strong>"${escapeHtml(lead.name)}"</strong> לשלב <strong>"לא נסגר"</strong> מחייבת תיעוד של הסיבה.`;
  }

  const input = document.getElementById("lostReasonTextInput");
  if (input) input.value = lead.lostReason || "";

  const errEl = document.getElementById("lostReasonErrorMsg");
  if (errEl) errEl.style.display = "none";

  const editor = document.getElementById("inlineLostReasonsEditor");
  if (editor) editor.style.display = "none";

  renderLostReasonQuickChips();
  renderLostReasonsEditors();
  validateLostReasonInput();

  document.getElementById("lostReasonModal").classList.add("open");
  setTimeout(() => {
    if (input) input.focus();
  }, 120);
}

function cancelLostReasonModal() {
  pendingLostMove = null;
  const modal = document.getElementById("lostReasonModal");
  if (modal) modal.classList.remove("open");
  // Re-render so any <select> dropdown immediately reverts to the lead's original stage
  renderAll();
  if (activeDrawerLeadId) {
    renderDrawerContent(activeDrawerLeadId);
  }
}

function validateLostReasonInput() {
  const input = document.getElementById("lostReasonTextInput");
  const btn = document.getElementById("confirmLostReasonBtn");
  const errEl = document.getElementById("lostReasonErrorMsg");
  if (!input || !btn) return false;

  const val = input.value.trim();
  const isValid = val.length >= 2;
  btn.disabled = !isValid;
  if (errEl && isValid) {
    errEl.style.display = "none";
  }

  // Highlight matching quick chip
  document.querySelectorAll("#lostReasonQuickChips .reason-chip").forEach((chip) => {
    const r = chip.getAttribute("data-reason") || "";
    chip.classList.toggle("selected", val === r || val.startsWith(r + " —") || val.startsWith(r + " -"));
  });

  return isValid;
}

function selectQuickLostReason(reasonText) {
  const input = document.getElementById("lostReasonTextInput");
  if (!input) return;
  input.value = reasonText;
  validateLostReasonInput();
  input.focus();
}

function confirmLostReasonModal(event) {
  event.preventDefault();
  const input = document.getElementById("lostReasonTextInput");
  const errEl = document.getElementById("lostReasonErrorMsg");
  const reason = (input ? input.value : "").trim();

  if (reason.length < 2) {
    if (errEl) errEl.style.display = "block";
    if (input) input.focus();
    return;
  }

  const move = pendingLostMove;
  pendingLostMove = null;
  const modal = document.getElementById("lostReasonModal");
  if (modal) modal.classList.remove("open");

  if (move) {
    moveLeadToStage(move.leadId, move.targetStageId, move.sourceLabel, reason);
  }
}

function renderLostReasonQuickChips() {
  const wrap = document.getElementById("lostReasonQuickChips");
  if (!wrap) return;
  const reasons = getLostReasonsList();
  wrap.innerHTML = reasons
    .map(
      (r) => `
      <button
        type="button"
        class="reason-chip"
        data-reason="${escapeHtml(r)}"
        onclick="selectQuickLostReason(this.getAttribute('data-reason'))"
      >${escapeHtml(r)}</button>
    `
    )
    .join("");
  validateLostReasonInput();
}

function toggleInlineLostReasonsEditor() {
  const editor = document.getElementById("inlineLostReasonsEditor");
  if (!editor) return;
  const willOpen = editor.style.display === "none";
  editor.style.display = willOpen ? "flex" : "none";
  if (willOpen) {
    renderLostReasonsEditors();
  }
}

function renderLostReasonsEditors() {
  const reasons = getLostReasonsList();
  const html = reasons
    .map(
      (r, idx) => `
      <div class="manager-row" style="padding: 6px 9px;">
        <input
          type="text"
          class="input-control"
          style="flex: 1; height: 32px; font-weight: 600;"
          value="${escapeHtml(r)}"
          onchange="updateLostReasonItem(${idx}, this.value)"
        />
        <button
          class="btn danger sm"
          style="height: 30px; padding: 0 9px;"
          type="button"
          onclick="removeLostReasonItem(${idx})"
          title="הסר סיבה מהירה"
        >✕</button>
      </div>
    `
    )
    .join("");

  const inlineList = document.getElementById("inlineLostReasonsList");
  const statusModalList = document.getElementById("lostReasonsManagerList");
  if (inlineList) inlineList.innerHTML = html;
  if (statusModalList) statusModalList.innerHTML = html;
}

function addLostReasonFromInput(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const list = [...getLostReasonsList()];
  if (list.some((r) => r.trim().toLowerCase() === text.toLowerCase())) {
    showToast("⚠️ סיבה זו כבר קיימת ברשימה");
    return;
  }

  list.push(text);
  state.lostReasons = list;
  input.value = "";
  saveState();
  renderLostReasonQuickChips();
  renderLostReasonsEditors();
  showToast(`➕ הסיבה "${text}" נוספה לרשימת הסיבות המהירות`);
}

function handleAddLostReasonFromManager(event, inputId) {
  event.preventDefault();
  addLostReasonFromInput(inputId);
}

function updateLostReasonItem(index, newVal) {
  const clean = String(newVal || "").trim();
  const list = [...getLostReasonsList()];
  if (!clean) {
    renderLostReasonsEditors();
    return;
  }
  list[index] = clean;
  state.lostReasons = list;
  saveState();
  renderLostReasonQuickChips();
  renderLostReasonsEditors();
  showToast("✅ הסיבה המהירה עודכנה");
}

function removeLostReasonItem(index) {
  const list = [...getLostReasonsList()];
  if (list.length <= 1) {
    showToast("⚠️ חייבת להישאר לפחות סיבה מהירה אחת ברשימה");
    return;
  }
  const removed = list.splice(index, 1)[0];
  state.lostReasons = list;
  saveState();
  renderLostReasonQuickChips();
  renderLostReasonsEditors();
  showToast(`🗑️ הסיבה "${removed}" הוסרה`);
}


// ============================================================================
// Mandatory Sale Package Modal & Editable Sale Options Manager ("מכירה")
// ============================================================================

const DEFAULT_SALE_OPTIONS = [
  "מנוי 330",
  "מנוי 280",
  "כרטיסייה 7",
  "כרטיסיה מוזלת",
];

let pendingSaleMove = null;
let selectedSaleOptionText = "";

function isSaleStage(stage) {
  if (!stage) return false;
  const id = String(stage.id || "").trim();
  const name = String(stage.name || "").trim();
  return id === "254" || name === "מכירה";
}

function getSaleOptionsList() {
  if (Array.isArray(state.saleOptions) && state.saleOptions.length > 0) {
    return state.saleOptions;
  }
  return [...DEFAULT_SALE_OPTIONS];
}

function formatFullNoteDateNow(dateObj = new Date()) {
  const dd = String(dateObj.getDate()).padStart(2, "0");
  const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
  const yyyy = dateObj.getFullYear();
  const hh = String(dateObj.getHours()).padStart(2, "0");
  const min = String(dateObj.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

function resolveNoteTimestampMs(note, lead) {
  if (note && typeof note.timestamp === "number" && Number.isFinite(note.timestamp) && note.timestamp > 0) {
    return note.timestamp;
  }
  const rawDate = String((note && note.date) || "").trim();
  // Match DD/MM/YYYY [HH:mm]
  const dmy = rawDate.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:[,\s]+(\d{1,2}):(\d{2}))?/);
  if (dmy) {
    const dt = new Date(
      Number(dmy[3]),
      Number(dmy[2]) - 1,
      Number(dmy[1]),
      dmy[4] ? Number(dmy[4]) : 12,
      dmy[5] ? Number(dmy[5]) : 0
    );
    if (!isNaN(dt.getTime())) return dt.getTime();
  }
  // Match YYYY-MM-DD [HH:mm]
  const ymd = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s]+(\d{1,2}):(\d{2}))?/);
  if (ymd) {
    const dt = new Date(
      Number(ymd[1]),
      Number(ymd[2]) - 1,
      Number(ymd[3]),
      ymd[4] ? Number(ymd[4]) : 12,
      ymd[5] ? Number(ymd[5]) : 0
    );
    if (!isNaN(dt.getTime())) return dt.getTime();
  }
  // Fallback for legacy notes that stored only HH:mm without date -> use lead's stageEnteredAt / createdAt
  return Number(lead && lead.stageEnteredAt) || Number(lead && lead.createdAt) || Date.now();
}

function getLeadSalePackageInfo(lead) {
  if (!lead || !Array.isArray(lead.notes) || lead.notes.length === 0) return null;

  // Pass 1: Explicit sale / subscription note (newest first)
  for (const n of lead.notes) {
    const text = String((n && n.text) || "").trim();
    if (!text) continue;
    const m = text.match(/^(?:🎉\s*)?(?:נסגרה מכירה|עודכן סוג מנוי|סוג מנוי)\s*:\s*(.+)$/);
    if (m && m[1]) {
      let body = m[1].trim();
      // Strip trailing source tag like "(גרירה בלוח)" / "(בחירה מהכרטיס)" / "(חלונית פרטי ליד)"
      body = body.replace(/\s*\((?:גרירה בלוח|בחירה מהכרטיס|חלונית פרטי ליד|תצוגת רשימה|ידני|עדכון מנוי)\)\s*$/, "").trim();
      if (!body) continue;
      const parts = body.split(/\s+—\s+/);
      return {
        label: parts[0].trim(),
        extraNote: parts.slice(1).join(" — ").trim(),
        updatedAtMs: resolveNoteTimestampMs(n, lead),
        rawNoteDate: String((n && n.date) || "").trim(),
      };
    }
  }

  // Pass 2: Fallback match against configured sale options inside manual/imported notes
  const optionsSorted = [...getSaleOptionsList()]
    .map((o) => String(o || "").trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  for (const n of lead.notes) {
    const text = String((n && n.text) || "").trim();
    if (!text) continue;
    // Skip system stage-move logs to avoid false positives (e.g. stage named "מנוי קיים")
    if (text.startsWith('שלב שונה מ"') || text.startsWith("⚡ אוטומציה")) continue;
    const lower = text.toLowerCase();
    for (const opt of optionsSorted) {
      if (lower.includes(opt.toLowerCase())) {
        return {
          label: opt,
          extraNote: "",
          updatedAtMs: resolveNoteTimestampMs(n, lead),
          rawNoteDate: String((n && n.date) || "").trim(),
        };
      }
    }
  }

  return null;
}

function openSaleOptionModal(leadId, targetStageId, sourceLabel, updateOnly = false) {
  const lead = getLeadById(leadId);
  if (!lead) return;

  pendingSaleMove = { leadId, targetStageId, sourceLabel, updateOnly: Boolean(updateOnly) };
  const existingSale = getLeadSalePackageInfo(lead);
  const currentOptions = getSaleOptionsList();
  selectedSaleOptionText =
    updateOnly && existingSale && currentOptions.includes(existingSale.label)
      ? existingSale.label
      : "";

  const subtitle = document.getElementById("saleOptionLeadSubtitle");
  if (subtitle) {
    subtitle.innerHTML = updateOnly
      ? `בחר סוג מנוי / חבילה עבור <strong>"${escapeHtml(lead.name)}"</strong>. הבחירה תתווסף להערות הליד מבלי לדרוס הערות קודמות ותוצג על כרטיס הליד.`
      : `העברת הליד <strong>"${escapeHtml(lead.name)}"</strong> לשלב <strong>"מכירה"</strong> מחייבת בחירת חבילה. הבחירה תתווסף להערות הליד מבלי לדרוס הערות קודמות.`;
  }

  const extraInput = document.getElementById("saleExtraNoteInput");
  if (extraInput) extraInput.value = "";

  const errEl = document.getElementById("saleOptionErrorMsg");
  if (errEl) errEl.style.display = "none";

  const editor = document.getElementById("inlineSaleOptionsEditor");
  if (editor) editor.style.display = "none";

  const confirmBtn = document.getElementById("confirmSaleOptionBtn");
  if (confirmBtn) confirmBtn.disabled = !selectedSaleOptionText;

  renderSaleOptionQuickChips();
  renderSaleOptionsEditors();

  document.getElementById("saleOptionModal").classList.add("open");
}

function cancelSaleOptionModal() {
  pendingSaleMove = null;
  selectedSaleOptionText = "";
  const modal = document.getElementById("saleOptionModal");
  if (modal) modal.classList.remove("open");
  renderAll();
  if (activeDrawerLeadId) {
    renderDrawerContent(activeDrawerLeadId);
  }
}

function selectSaleOption(optionText) {
  selectedSaleOptionText = String(optionText || "").trim();
  const confirmBtn = document.getElementById("confirmSaleOptionBtn");
  const errEl = document.getElementById("saleOptionErrorMsg");
  if (confirmBtn) confirmBtn.disabled = !selectedSaleOptionText;
  if (errEl && selectedSaleOptionText) errEl.style.display = "none";

  document.querySelectorAll("#saleOptionQuickChips .sale-chip").forEach((chip) => {
    const val = chip.getAttribute("data-sale-option") || "";
    chip.classList.toggle("selected", val === selectedSaleOptionText);
  });
}

function confirmSaleOptionModal(event) {
  event.preventDefault();
  const errEl = document.getElementById("saleOptionErrorMsg");
  if (!selectedSaleOptionText) {
    if (errEl) errEl.style.display = "block";
    return;
  }

  const extraInput = document.getElementById("saleExtraNoteInput");
  const extraNote = extraInput ? extraInput.value.trim() : "";

  const move = pendingSaleMove;
  const chosenOption = selectedSaleOptionText;
  pendingSaleMove = null;
  selectedSaleOptionText = "";

  const modal = document.getElementById("saleOptionModal");
  if (modal) modal.classList.remove("open");

  if (move) {
    if (move.updateOnly) {
      const lead = getLeadById(move.leadId);
      if (lead) {
        lead.notes = Array.isArray(lead.notes) ? lead.notes : [];
        const extraPart = extraNote ? ` — ${extraNote}` : "";
        lead.notes.unshift({
          text: `🎉 עודכן סוג מנוי: ${chosenOption}${extraPart}`,
          date: formatFullNoteDateNow(),
          timestamp: Date.now(),
          author: "בית היוגה",
        });
        saveState();
        renderAll();
        if (activeDrawerLeadId === lead.id) {
          renderDrawerContent(lead.id);
        }
        showToast(`🎉 סוג המנוי של "${lead.name}" עודכן ל"${chosenOption}" (נשמר בהערות)`);
      }
    } else {
      moveLeadToStage(move.leadId, move.targetStageId, move.sourceLabel, {
        saleOption: chosenOption,
        saleExtraNote: extraNote,
      });
    }
  }
}

function renderSaleOptionQuickChips() {
  const wrap = document.getElementById("saleOptionQuickChips");
  if (!wrap) return;
  const options = getSaleOptionsList();
  wrap.innerHTML = options
    .map(
      (opt) => `
      <button
        type="button"
        class="sale-chip ${opt === selectedSaleOptionText ? "selected" : ""}"
        data-sale-option="${escapeHtml(opt)}"
        onclick="selectSaleOption(this.getAttribute('data-sale-option'))"
      >🎉 ${escapeHtml(opt)}</button>
    `
    )
    .join("");
}

function toggleInlineSaleOptionsEditor() {
  const editor = document.getElementById("inlineSaleOptionsEditor");
  if (!editor) return;
  const willOpen = editor.style.display === "none";
  editor.style.display = willOpen ? "flex" : "none";
  if (willOpen) {
    renderSaleOptionsEditors();
  }
}

function renderSaleOptionsEditors() {
  const options = getSaleOptionsList();
  const html = options
    .map(
      (opt, idx) => `
      <div class="manager-row" style="padding: 6px 9px;">
        <input
          type="text"
          class="input-control"
          style="flex: 1; height: 32px; font-weight: 600;"
          value="${escapeHtml(opt)}"
          onchange="updateSaleOptionItem(${idx}, this.value)"
        />
        <button
          class="btn danger sm"
          style="height: 30px; padding: 0 9px;"
          type="button"
          onclick="removeSaleOptionItem(${idx})"
          title="הסר אופציית מכירה"
        >✕</button>
      </div>
    `
    )
    .join("");

  const inlineList = document.getElementById("inlineSaleOptionsList");
  const statusModalList = document.getElementById("saleOptionsManagerList");
  if (inlineList) inlineList.innerHTML = html;
  if (statusModalList) statusModalList.innerHTML = html;
}

function addSaleOptionFromInput(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const list = [...getSaleOptionsList()];
  if (list.some((o) => o.trim().toLowerCase() === text.toLowerCase())) {
    showToast("⚠️ אופציית מכירה זו כבר קיימת ברשימה");
    return;
  }

  list.push(text);
  state.saleOptions = list;
  input.value = "";
  saveState();
  renderSaleOptionQuickChips();
  renderSaleOptionsEditors();
  showToast(`➕ האופציה "${text}" נוספה לרשימת המכירות`);
}

function handleAddSaleOptionFromManager(event, inputId) {
  event.preventDefault();
  addSaleOptionFromInput(inputId);
}

function updateSaleOptionItem(index, newVal) {
  const clean = String(newVal || "").trim();
  const list = [...getSaleOptionsList()];
  if (!clean) {
    renderSaleOptionsEditors();
    return;
  }
  const oldVal = list[index];
  list[index] = clean;
  state.saleOptions = list;
  if (selectedSaleOptionText === oldVal) {
    selectedSaleOptionText = clean;
  }
  saveState();
  renderSaleOptionQuickChips();
  renderSaleOptionsEditors();
  showToast("✅ אופציית המכירה עודכנה");
}

function removeSaleOptionItem(index) {
  const list = [...getSaleOptionsList()];
  if (list.length <= 1) {
    showToast("⚠️ חייבת להישאר לפחות אופציית מכירה אחת ברשימה");
    return;
  }
  const removed = list.splice(index, 1)[0];
  state.saleOptions = list;
  if (selectedSaleOptionText === removed) {
    selectedSaleOptionText = "";
    const confirmBtn = document.getElementById("confirmSaleOptionBtn");
    if (confirmBtn) confirmBtn.disabled = true;
  }
  saveState();
  renderSaleOptionQuickChips();
  renderSaleOptionsEditors();
  showToast(`🗑️ האופציה "${removed}" הוסרה`);
}

// ============================================================================
// Desktop Kanban Horizontal Scroll Helper (RTL Buttons + Shift + Wheel)
// ============================================================================

function scrollKanbanBy(deltaPx) {
  const board = document.getElementById("kanbanView");
  if (!board) return;
  board.scrollBy({ left: deltaPx, behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", () => {
  const board = document.getElementById("kanbanView");
  if (board) {
    board.addEventListener(
      "wheel",
      (e) => {
        if (e.shiftKey && Math.abs(e.deltaY) > 0) {
          e.preventDefault();
          board.scrollLeft -= e.deltaY;
        }
      },
      { passive: false }
    );
  }
});

// ============================================================================
// Phone-Only Duplicate Detection (Live Alerts + Existing Leads Scanner & Merger)
// ============================================================================

const selectedPrimaryByDupPhone = {};

function findDuplicateLeadsByPhone(rawPhone, excludeLeadId = null) {
  const norm = normalizePhoneForComparison(rawPhone);
  if (!norm || norm.length < 7) return [];
  return (state.leads || []).filter((l) => {
    if (excludeLeadId && l.id === excludeLeadId) return false;
    return normalizePhoneForComparison(l.phone) === norm;
  });
}

function getPhoneDuplicateGroups() {
  const groupsMap = new Map();
  (state.leads || []).forEach((lead) => {
    const norm = normalizePhoneForComparison(lead.phone);
    if (!norm || norm.length < 7) return;
    if (!groupsMap.has(norm)) {
      groupsMap.set(norm, []);
    }
    groupsMap.get(norm).push(lead);
  });

  const groups = [];
  groupsMap.forEach((leadsArr, normPhone) => {
    if (leadsArr.length > 1) {
      groups.push({ normPhone, leads: leadsArr });
    }
  });
  return groups;
}

function updateSidebarDuplicatesBadge() {
  const badge = document.getElementById("sidebarDupCountBadge");
  if (!badge) return;
  const count = getPhoneDuplicateGroups().length;
  badge.textContent = count;
  badge.style.display = count > 0 ? "inline-block" : "none";
}

// Hook updateSidebarDuplicatesBadge into renderAll
const origRenderAllForDups = renderAll;
renderAll = function () {
  origRenderAllForDups();
  updateSidebarDuplicatesBadge();
  const dupModal = document.getElementById("duplicatesModal");
  if (dupModal && dupModal.classList.contains("open")) {
    renderDuplicatesModal();
  }
};

function checkNewLeadPhoneDuplicate() {
  const phoneInput = document.getElementById("nlPhone");
  const warnBox = document.getElementById("newLeadDupWarning");
  if (!phoneInput || !warnBox) return;

  const matches = findDuplicateLeadsByPhone(phoneInput.value);
  if (matches.length === 0) {
    warnBox.style.display = "none";
    warnBox.innerHTML = "";
    return;
  }

  const itemsHtml = matches
    .slice(0, 3)
    .map((m) => {
      const stage = getStageById(m.stageId);
      const notesCount = (m.notes || []).length;
      const tasksCount = (state.tasks || []).filter((t) => t.leadId === m.id && !t.done).length;
      return `
        <div class="dup-match-item">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
            <strong>👤 ${escapeHtml(m.name)}</strong>
            <span class="pf-badge pf-past">${escapeHtml(stage ? stage.name : "—")}</span>
          </div>
          <div style="font-size: 12px; color: var(--muted);">
            <span dir="ltr">${escapeHtml(m.phone)}</span> · ${notesCount} הערות · ${tasksCount} משימות פתוחות
          </div>
          <div class="dup-match-actions">
            <button class="btn secondary sm" type="button" onclick="openExistingDuplicateFromModal('${m.id}')">👁️ פתח ליד קיים</button>
            <button class="btn sm" style="background: var(--green);" type="button" onclick="appendNewLeadDetailsToExisting('${m.id}')">📝 הוסף פרטים כהערה לליד הקיים</button>
          </div>
        </div>
      `;
    })
    .join("");

  warnBox.innerHTML = `
    <div class="dup-warning-head">
      <span>⚠️</span>
      <span>נמצא מספר טלפון זהה במערכת (${matches.length}) — ניתן לפתוח/לעדכן את הקיים או ללחוץ "צור ליד" ליצירה בכל זאת:</span>
    </div>
    ${itemsHtml}
  `;
  warnBox.style.display = "flex";
}

function openExistingDuplicateFromModal(existingLeadId) {
  closeNewLeadModal();
  openLeadDrawer(existingLeadId);
}

function appendNewLeadDetailsToExisting(existingLeadId) {
  const existing = getLeadById(existingLeadId);
  if (!existing) return;

  const name = (document.getElementById("nlName")?.value || "").trim();
  const email = (document.getElementById("nlEmail")?.value || "").trim();
  const platform = (document.getElementById("nlPlatform")?.value || "").trim();
  const meta = (document.getElementById("nlMeta")?.value || "").trim();

  if (email && !existing.email) existing.email = email;
  existing.notes = Array.isArray(existing.notes) ? existing.notes : [];
  const parts = [];
  if (name && name !== existing.name) parts.push(`שם נוסף: ${name}`);
  if (platform) parts.push(`מקור: ${platform}`);
  if (meta) parts.push(`פרטים: ${meta}`);
  if (email && email !== existing.email) parts.push(`אימייל: ${email}`);

  existing.notes.unshift({
    text: `📝 פנייה נוספת מאותו טלפון${parts.length ? " — " + parts.join(" · ") : ""}`,
    date: new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }),
    author: "בית היוגה",
  });

  saveState();
  closeNewLeadModal();
  const nlForm = document.querySelector("#newLeadModal form");
  if (nlForm) nlForm.reset();
  renderAll();
  openLeadDrawer(existingLeadId);
  showToast(`✅ הפרטים נוספו כהערה לליד הקיים "${existing.name}" (ללא כפילות)`);
}

function checkEditLeadPhoneDuplicate(currentLeadId) {
  const phoneInput = document.getElementById("editLeadPhone");
  const warnBox = document.getElementById("editLeadDupWarning");
  if (!phoneInput || !warnBox) return;

  const matches = findDuplicateLeadsByPhone(phoneInput.value, currentLeadId);
  if (matches.length === 0) {
    warnBox.style.display = "none";
    warnBox.innerHTML = "";
    return;
  }

  const first = matches[0];
  const st = getStageById(first.stageId);
  warnBox.innerHTML = `
    <div class="dup-warning-head">
      <span>⚠️</span>
      <span>המספר הזה כבר משויך לליד "${escapeHtml(first.name)}" (שלב: ${escapeHtml(st ? st.name : "—")})</span>
    </div>
    <div class="dup-match-actions">
      <button class="btn secondary sm" type="button" onclick="openLeadDrawer('${first.id}')">👁️ עבור לליד "${escapeHtml(first.name)}"</button>
    </div>
  `;
  warnBox.style.display = "flex";
}

function openDuplicatesModal() {
  renderDuplicatesModal();
  document.getElementById("duplicatesModal").classList.add("open");
}

function closeDuplicatesModal() {
  document.getElementById("duplicatesModal").classList.remove("open");
}

function pickDefaultPrimaryLeadId(leadsArr) {
  // Prefer the lead with the most notes + open tasks (or oldest record as tie-breaker)
  let best = leadsArr[0];
  let bestScore = -1;
  leadsArr.forEach((l) => {
    const notesScore = (l.notes || []).length * 3;
    const tasksScore = (state.tasks || []).filter((t) => t.leadId === l.id).length * 4;
    const emailScore = l.email ? 1 : 0;
    const score = notesScore + tasksScore + emailScore;
    if (score > bestScore) {
      bestScore = score;
      best = l;
    }
  });
  return best ? best.id : leadsArr[0].id;
}

function selectPrimaryDuplicateLead(normPhone, leadId) {
  selectedPrimaryByDupPhone[normPhone] = leadId;
  renderDuplicatesModal();
}

function renderDuplicatesModal() {
  const summaryEl = document.getElementById("duplicatesSummaryBanner");
  const container = document.getElementById("duplicatesListContainer");
  if (!summaryEl || !container) return;

  const groups = getPhoneDuplicateGroups();
  const totalLeads = (state.leads || []).length;

  if (groups.length === 0) {
    summaryEl.style.background = "var(--green-soft)";
    summaryEl.style.border = "1px solid var(--green-border)";
    summaryEl.style.color = "var(--green-ink)";
    summaryEl.textContent = `🎉 המאגר נקי לגמרי! נסרקו ${totalLeads} לידים ולא נמצאה אף כפילות של מספר טלפון.`;
    container.innerHTML = `
      <div class="kanban-empty" style="padding: 28px 14px;">
        כל מספרי הטלפון במערכת ייחודיים. אם ייווצרו בעתיד כפילויות — תופיע כאן התראה ואפשרות מיזוג בלחיצה אחת.
      </div>
    `;
    return;
  }

  const totalExtraDups = groups.reduce((acc, g) => acc + (g.leads.length - 1), 0);
  summaryEl.style.background = "var(--amber-soft)";
  summaryEl.style.border = "1px solid var(--amber-border)";
  summaryEl.style.color = "var(--amber-ink)";
  summaryEl.textContent = `⚠️ נמצאו ${groups.length} קבוצות כפילות לפי מספר טלפון (${totalExtraDups} כרטיסים כפולים). בחר את הליד הראשי בכל קבוצה ולחץ "מזג" — כל ההערות והמשימות יישמרו.`;

  container.innerHTML = groups
    .map((group) => {
      const chosenPrimaryId =
        selectedPrimaryByDupPhone[group.normPhone] &&
        group.leads.some((l) => l.id === selectedPrimaryByDupPhone[group.normPhone])
          ? selectedPrimaryByDupPhone[group.normPhone]
          : pickDefaultPrimaryLeadId(group.leads);
      selectedPrimaryByDupPhone[group.normPhone] = chosenPrimaryId;

      const optionsHtml = group.leads
        .map((lead) => {
          const isPrimary = lead.id === chosenPrimaryId;
          const stage = getStageById(lead.stageId);
          const notesCount = (lead.notes || []).length;
          const tasksCount = (state.tasks || []).filter((t) => t.leadId === lead.id).length;
          return `
            <div class="dup-lead-option ${isPrimary ? "primary-selected" : ""}" onclick="selectPrimaryDuplicateLead('${escapeHtml(group.normPhone)}', '${lead.id}')">
              <div style="display: flex; align-items: flex-start; gap: 10px; min-width: 0; flex: 1;">
                <input type="radio" name="dupPrimary_${escapeHtml(group.normPhone)}" ${isPrimary ? "checked" : ""} style="margin-top: 3px; accent-color: var(--green);" />
                <div style="display: flex; flex-direction: column; gap: 3px; min-width: 0;">
                  <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                    <strong>${escapeHtml(lead.name)}</strong>
                    <span class="pf-badge pf-past">${escapeHtml(stage ? stage.name : "—")}</span>
                    ${isPrimary ? `<span class="pf-badge" style="background: var(--green); color: #fff;">✓ ראשי (יישאר)</span>` : `<span style="font-size: 11.5px; color: var(--muted);">ימוזג לראשי</span>`}
                  </div>
                  <div style="font-size: 12px; color: var(--muted);">
                    📞 <span dir="ltr">${escapeHtml(lead.phone)}</span>
                    ${lead.email ? ` · ✉️ <span dir="ltr">${escapeHtml(lead.email)}</span>` : ""}
                    · 📝 ${notesCount} הערות · 📋 ${tasksCount} משימות
                  </div>
                  ${lead.meta ? `<div style="font-size: 11.5px; color: var(--faint);">${escapeHtml(lead.meta)}</div>` : ""}
                </div>
              </div>
              <button
                class="btn secondary sm"
                type="button"
                onclick="event.stopPropagation(); closeDuplicatesModal(); openLeadDrawer('${lead.id}');"
                title="צפה בכרטיס הליד"
              >👁️ פתח</button>
            </div>
          `;
        })
        .join("");

      return `
        <div class="dup-group-card">
          <div class="dup-group-head">
            <div style="font-weight: 700; font-size: 14px;">
              📞 טלפון כפול: <span dir="ltr" style="color: var(--accent-ink);">${escapeHtml(group.normPhone)}</span>
              <span style="font-size: 12px; color: var(--muted); font-weight: 600;">(${group.leads.length} כרטיסים)</span>
            </div>
            <button
              class="btn sm"
              style="background: var(--green);"
              type="button"
              onclick="mergeDuplicateGroup('${escapeHtml(group.normPhone)}')"
            >🔀 מזג קבוצה לליד הראשי</button>
          </div>
          <div style="display: flex; flex-direction: column; gap: 7px;">
            ${optionsHtml}
          </div>
        </div>
      `;
    })
    .join("");
}

function mergeDuplicateGroup(normPhone) {
  const group = getPhoneDuplicateGroups().find((g) => g.normPhone === normPhone);
  if (!group || group.leads.length < 2) return;

  const primaryId = selectedPrimaryByDupPhone[normPhone] || pickDefaultPrimaryLeadId(group.leads);
  const primaryLead = group.leads.find((l) => l.id === primaryId) || group.leads[0];
  const duplicatesToMerge = group.leads.filter((l) => l.id !== primaryLead.id);

  openCustomConfirmDialog({
    title: "🔀 אישור מיזוג כפילויות",
    message: `למזג ${duplicatesToMerge.length} כרטיסים כפולים אל תוך "${primaryLead.name}" (${primaryLead.phone})?`,
    subnote: "כל ההערות והמשימות יאוחדו לליד הראשי ללא איבוד מידע, והכרטיסים הכפולים יועברו לגיבוי בסל המיחזור.",
    confirmText: "🔀 מזג ושמור",
    danger: false,
    onConfirm: () => {
      primaryLead.notes = Array.isArray(primaryLead.notes) ? primaryLead.notes : [];
      const existingNoteKeys = new Set(primaryLead.notes.map((n) => `${n.text}||${n.date}`));
      const currentUser = document.getElementById("currentUserBadge")?.textContent || "בית היוגה";
      const dupIds = new Set();

      duplicatesToMerge.forEach((dup) => {
        dupIds.add(dup.id);

        // 1. Fill missing fields on primary without overwriting existing values
        if (!primaryLead.email && dup.email) primaryLead.email = dup.email;
        if ((!primaryLead.meta || primaryLead.meta === "ליד ידני מקומי") && dup.meta) primaryLead.meta = dup.meta;
        if (!primaryLead.lostReason && dup.lostReason) primaryLead.lostReason = dup.lostReason;

        // 2. Append non-duplicate notes without overwriting primary's existing notes
        (dup.notes || []).forEach((n) => {
          const key = `${n.text}||${n.date}`;
          if (!existingNoteKeys.has(key)) {
            existingNoteKeys.add(key);
            primaryLead.notes.push(n);
          }
        });

        // 3. Reassign all tasks from duplicate lead to primary lead
        (state.tasks || []).forEach((t) => {
          if (t.leadId === dup.id) {
            t.leadId = primaryLead.id;
          }
        });

        // 4. Archive the merged duplicate in Recycle Bin for full safety
        const dupStage = getStageById(dup.stageId);
        state.deletedArchive = state.deletedArchive || [];
        state.deletedArchive.unshift({
          archiveId: "ARC_MERGE_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
          itemType: "lead",
          title: `${dup.name} (${dup.phone || ""})`,
          subtitle: `מוזג אל "${primaryLead.name}" · שלב קודם: ${dupStage ? dupStage.name : "—"}`,
          deletedAt: new Date().toLocaleString("he-IL"),
          deletedBy: currentUser,
          itemJson: JSON.stringify(dup),
          relatedTasksJson: "[]",
        });
      });

      primaryLead.notes.unshift({
        text: `🔀 מוזגו ${duplicatesToMerge.length} כרטיסים כפולים (${duplicatesToMerge.map((d) => d.name).join(", ")}) — כל ההערות והמשימות אוחדו.`,
        date: new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }),
        author: "בית היוגה",
      });

      state.leads = (state.leads || []).filter((l) => !dupIds.has(l.id));
      delete selectedPrimaryByDupPhone[normPhone];

      saveState(false, { allowBulkDelete: duplicatesToMerge.length > 2 });
      renderAll();
      renderDuplicatesModal();
      showToast(`✅ מוזגו ${duplicatesToMerge.length} כפילויות אל "${primaryLead.name}" בהצלחה!`);
    },
  });
}

// ============================================================================
// Subscriptions Report Screen ("📊 דוח מנויים")
// Columns: שם, טלפון, סוג מנוי, תאריך עדכון (+ KPIs, filters & Excel export)
// ============================================================================

function isSubscriptionStage(stage) {
  if (!stage) return false;
  const id = String(stage.id || "").trim();
  const name = String(stage.name || "").trim();
  return (
    id === "254" ||
    id === "256" ||
    name.includes("מכירה") ||
    name.includes("מנוי") ||
    name.includes("לאחר שבוע") ||
    name.includes("3 חודשים")
  );
}

function formatMsDateOnly(ms) {
  if (!ms || !Number.isFinite(Number(ms))) return "—";
  const d = new Date(Number(ms));
  if (isNaN(d.getTime())) return "—";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatMsDateTime(ms) {
  if (!ms || !Number.isFinite(Number(ms))) return "—";
  const d = new Date(Number(ms));
  if (isNaN(d.getTime())) return "—";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} · ${hh}:${min}`;
}

function msToDateKey(ms) {
  if (!ms || !Number.isFinite(Number(ms))) return "";
  const d = new Date(Number(ms));
  if (isNaN(d.getTime())) return "";
  return toDateKey(d);
}

function getAllSubscriptionReportEntries() {
  const entries = [];
  (state.leads || []).forEach((lead) => {
    const stage = getStageById(lead.stageId);
    const saleInfo = getLeadSalePackageInfo(lead);
    const inSubStage = isSubscriptionStage(stage);

    if (!saleInfo && !inSubStage) return;

    const updatedAtMs = saleInfo
      ? saleInfo.updatedAtMs
      : Number(lead.stageEnteredAt) || Number(lead.createdAt) || Date.now();

    entries.push({
      lead,
      stage,
      saleLabel: saleInfo ? saleInfo.label : "",
      extraNote: saleInfo ? saleInfo.extraNote : "",
      hasExplicitPlan: Boolean(saleInfo),
      updatedAtMs,
      updatedDateKey: msToDateKey(updatedAtMs),
      updatedDateOnly: formatMsDateOnly(updatedAtMs),
      updatedDateTime: formatMsDateTime(updatedAtMs),
    });
  });
  return entries;
}

function getFilteredSubscriptionReportEntries() {
  const allEntries = getAllSubscriptionReportEntries();
  const searchVal = (document.getElementById("subsSearchInput")?.value || "").trim().toLowerCase();
  const typeFilter = document.getElementById("subsTypeFilter")?.value || "ALL";
  const dateFrom = document.getElementById("subsDateFrom")?.value || "";
  const dateTo = document.getElementById("subsDateTo")?.value || "";
  const sortMode = document.getElementById("subsSortSelect")?.value || "newest";

  const filtered = allEntries.filter((e) => {
    if (typeFilter === "UNSPECIFIED") {
      if (e.hasExplicitPlan) return false;
    } else if (typeFilter !== "ALL") {
      if (e.saleLabel !== typeFilter) return false;
    }

    if (dateFrom && e.updatedDateKey && e.updatedDateKey < dateFrom) return false;
    if (dateTo && e.updatedDateKey && e.updatedDateKey > dateTo) return false;

    if (searchVal) {
      const hay = `${e.lead.name || ""} ${e.lead.phone || ""} ${e.saleLabel || ""} ${e.extraNote || ""}`.toLowerCase();
      if (!hay.includes(searchVal)) return false;
    }
    return true;
  });

  if (sortMode === "oldest") {
    filtered.sort((a, b) => a.updatedAtMs - b.updatedAtMs);
  } else if (sortMode === "name") {
    filtered.sort((a, b) => String(a.lead.name || "").localeCompare(String(b.lead.name || ""), "he"));
  } else {
    filtered.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  }

  return { allEntries, filtered };
}

function setSubsKpiFilter(filterVal) {
  const sel = document.getElementById("subsTypeFilter");
  if (sel) {
    sel.value = filterVal;
  }
  renderSubscriptionsPage();
}

function clearSubsDateRange() {
  const fromEl = document.getElementById("subsDateFrom");
  const toEl = document.getElementById("subsDateTo");
  if (fromEl) fromEl.value = "";
  if (toEl) toEl.value = "";
  renderSubscriptionsPage();
}

function renderSubscriptionsPage() {
  const allEntries = getAllSubscriptionReportEntries();

  // Always update sidebar badge count
  const sideBadge = document.getElementById("sidebarSubsCountBadge");
  if (sideBadge) sideBadge.textContent = allEntries.length;

  const pageEl = document.getElementById("pageSubscriptions");
  if (!pageEl || pageEl.style.display === "none") return;

  // Build ordered list of subscription types (configured options + any historical custom labels)
  const configuredOpts = getSaleOptionsList();
  const discoveredTypes = [];
  configuredOpts.forEach((opt) => {
    if (opt && !discoveredTypes.includes(opt)) discoveredTypes.push(opt);
  });
  allEntries.forEach((e) => {
    if (e.saleLabel && !discoveredTypes.includes(e.saleLabel)) {
      discoveredTypes.push(e.saleLabel);
    }
  });

  // Sync dropdown options while keeping current selection
  const typeSelect = document.getElementById("subsTypeFilter");
  const currentTypeVal = typeSelect ? typeSelect.value || "ALL" : "ALL";
  if (typeSelect) {
    const unspecifiedCount = allEntries.filter((e) => !e.hasExplicitPlan).length;
    typeSelect.innerHTML =
      `<option value="ALL">כל המנויים (${allEntries.length})</option>` +
      discoveredTypes
        .map((t) => {
          const cnt = allEntries.filter((e) => e.saleLabel === t).length;
          return `<option value="${escapeHtml(t)}" ${currentTypeVal === t ? "selected" : ""}>🎉 ${escapeHtml(t)} (${cnt})</option>`;
        })
        .join("") +
      (unspecifiedCount > 0
        ? `<option value="UNSPECIFIED" ${currentTypeVal === "UNSPECIFIED" ? "selected" : ""}>⚠️ לא צוין — להשלמה (${unspecifiedCount})</option>`
        : "");
    if (
      currentTypeVal !== "ALL" &&
      currentTypeVal !== "UNSPECIFIED" &&
      !discoveredTypes.includes(currentTypeVal)
    ) {
      typeSelect.value = "ALL";
    }
  }

  const activeType = typeSelect ? typeSelect.value : "ALL";

  // Clear dates button visibility
  const fromVal = document.getElementById("subsDateFrom")?.value || "";
  const toVal = document.getElementById("subsDateTo")?.value || "";
  const clearBtn = document.getElementById("subsClearDatesBtn");
  if (clearBtn) clearBtn.style.display = fromVal || toVal ? "inline-flex" : "none";

  // Render clickable KPI breakdown cards
  const kpiWrap = document.getElementById("subsKpiStrip");
  if (kpiWrap) {
    const unspecifiedCount = allEntries.filter((e) => !e.hasExplicitPlan).length;
    const kpiCards = [
      {
        key: "ALL",
        label: "📊 סה״כ מנויים בדוח",
        count: allEntries.length,
        extraClass: "",
      },
      ...discoveredTypes.map((t) => ({
        key: t,
        label: `🎉 ${t}`,
        count: allEntries.filter((e) => e.saleLabel === t).length,
        extraClass: "",
      })),
    ];

    if (unspecifiedCount > 0) {
      kpiCards.push({
        key: "UNSPECIFIED",
        label: "⚠️ לא צוין סוג מנוי",
        count: unspecifiedCount,
        extraClass: "kpi-unspecified",
      });
    }

    kpiWrap.innerHTML = kpiCards
      .map(
        (c) => `
        <button
          type="button"
          class="subs-kpi-card ${c.extraClass} ${activeType === c.key ? "active" : ""}"
          onclick="setSubsKpiFilter('${escapeHtml(c.key).replace(/'/g, "\\'")}')"
        >
          <span class="subs-kpi-label">${escapeHtml(c.label)}</span>
          <span class="subs-kpi-value">${c.count}</span>
        </button>
      `
      )
      .join("");
  }

  const { filtered } = getFilteredSubscriptionReportEntries();

  const summaryEl = document.getElementById("subsSummaryCount");
  if (summaryEl) {
    summaryEl.textContent = `${filtered.length} מתוך ${allEntries.length} מנויים`;
  }

  const contentEl = document.getElementById("subsReportContent");
  if (!contentEl) return;

  if (filtered.length === 0) {
    contentEl.innerHTML = `
      <div class="panel-empty">
        <p style="margin: 0;">לא נמצאו מנויים התואמים לסינון הנוכחי.</p>
      </div>
    `;
    return;
  }

  // Desktop 4-column table (שם, טלפון, סוג מנוי, תאריך עדכון)
  const tableRowsHtml = filtered
    .map((e) => {
      const subBadgeHtml = e.hasExplicitPlan
        ? `<span class="sale-inline-pill">🎉 ${escapeHtml(e.saleLabel)}</span>${
            e.extraNote ? `<div style="font-size: 11.5px; color: var(--muted); margin-top: 3px;">${escapeHtml(e.extraNote)}</div>` : ""
          }`
        : `<span class="subs-unspecified-pill">⚠️ לא צוין</span>`;

      const editBtnLabel = e.hasExplicitPlan ? "✏️" : "✏️ הגדר מנוי";
      const stageTag = e.stage
        ? `<span style="font-size: 11.5px; color: var(--muted); font-weight: 500;"> · ${escapeHtml(e.stage.name)}</span>`
        : "";

      return `
        <tr onclick="openLeadDrawer('${e.lead.id}', event)">
          <td>
            <strong>${escapeHtml(e.lead.name)}</strong>${stageTag}
          </td>
          <td onclick="event.stopPropagation()">
            <div class="lead-contact-row">
              <a class="lead-phone" href="tel:${escapeHtml(e.lead.phone)}" dir="ltr">📞 ${escapeHtml(e.lead.phone)}</a>
              <a class="wa-inline-btn" href="${getWhatsAppUrl(e.lead.phone)}" target="_blank" rel="noreferrer" title="שלח הודעת וואטסאפ">💬 וואטסאפ</a>
            </div>
          </td>
          <td onclick="event.stopPropagation()">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <div>${subBadgeHtml}</div>
              <button
                class="btn secondary sm"
                style="height: 26px; padding: 0 8px; font-size: 11.5px;"
                type="button"
                onclick="openSaleOptionModal('${e.lead.id}', '${e.lead.stageId}', 'עדכון מנוי', true)"
                title="עדכן סוג מנוי"
              >${editBtnLabel}</button>
            </div>
          </td>
          <td dir="ltr" style="text-align: right; font-weight: 600; color: var(--muted); white-space: nowrap;">
            📅 ${escapeHtml(e.updatedDateTime)}
          </td>
        </tr>
      `;
    })
    .join("");

  // Mobile Zero-Horizontal-Scroll Cards
  const mobileCardsHtml = filtered
    .map((e) => {
      const subBadgeHtml = e.hasExplicitPlan
        ? `<span class="sale-inline-pill">🎉 ${escapeHtml(e.saleLabel)}</span>`
        : `<span class="subs-unspecified-pill">⚠️ לא צוין</span>`;

      return `
        <article class="subs-mobile-card" onclick="openLeadDrawer('${e.lead.id}', event)">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
            <strong style="font-size: 15px;">${escapeHtml(e.lead.name)}</strong>
            <span style="font-size: 11.5px; color: var(--muted);" dir="ltr">📅 ${escapeHtml(e.updatedDateOnly)}</span>
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;" onclick="event.stopPropagation()">
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
              ${subBadgeHtml}
              ${e.stage ? `<span class="pf-badge pf-past" style="font-size: 11px;">${escapeHtml(e.stage.name)}</span>` : ""}
            </div>
            <button
              class="btn secondary sm"
              style="height: 28px; padding: 0 9px; font-size: 12px;"
              type="button"
              onclick="openSaleOptionModal('${e.lead.id}', '${e.lead.stageId}', 'עדכון מנוי', true)"
            >${e.hasExplicitPlan ? "✏️ שנה מנוי" : "✏️ הגדר מנוי"}</button>
          </div>
          ${e.extraNote ? `<div style="font-size: 12px; color: var(--muted);">${escapeHtml(e.extraNote)}</div>` : ""}
          <div class="lead-contact-row" onclick="event.stopPropagation()">
            <a class="lead-phone" href="tel:${escapeHtml(e.lead.phone)}" dir="ltr">📞 ${escapeHtml(e.lead.phone)}</a>
            <a class="wa-inline-btn" href="${getWhatsAppUrl(e.lead.phone)}" target="_blank" rel="noreferrer">💬 וואטסאפ</a>
          </div>
        </article>
      `;
    })
    .join("");

  contentEl.innerHTML = `
    <div class="subs-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>שם</th>
            <th>טלפון</th>
            <th>סוג מנוי</th>
            <th>תאריך עדכון</th>
          </tr>
        </thead>
        <tbody>${tableRowsHtml}</tbody>
      </table>
    </div>
    <div class="subs-mobile-cards">${mobileCardsHtml}</div>
  `;
}

function exportSubscriptionsReportToExcel() {
  if (typeof XLSX === "undefined") {
    showToast("⚠️ ספריית האקסל עדיין נטענת, נסה שוב בעוד שנייה");
    return;
  }

  const { filtered } = getFilteredSubscriptionReportEntries();
  if (filtered.length === 0) {
    showToast("ℹ️ אין מנויים לייצוא בסינון הנוכחי");
    return;
  }

  const rows = filtered.map((e) => ({
    "שם": e.lead.name || "",
    "טלפון": e.lead.phone || "",
    "סוג מנוי": e.hasExplicitPlan ? e.saleLabel : "לא צוין",
    "תאריך עדכון": e.updatedDateTime,
    "שלב נוכחי": e.stage ? e.stage.name : "",
    "הערת מכירה": e.extraNote || "",
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "דוח מנויים - בית היוגה");
  const fileName = `beit-hayoga-subscriptions-${getOffsetDateKey(0)}.xlsx`;
  XLSX.writeFile(wb, fileName);
  showToast(`⬇️ דוח המנויים (${rows.length} רשומות) הורד לקובץ "${fileName}"`);
}

// Hook renderSubscriptionsPage into renderAll so badge & table stay live automatically
const origRenderAllForSubs = renderAll;
renderAll = function () {
  origRenderAllForSubs();
  renderSubscriptionsPage();
};
