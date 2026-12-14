/**
 * ============================================================================
 * בית היוגה CRM — סקריפט גיבוי יומי אוטומטי ל-Google Drive (עצמאי ונפרד מה-CRM)
 * ============================================================================
 * מה הסקריפט עושה:
 * 1. יוצר תיקייה ב-Google Drive בשם "גיבויים - בית היוגה CRM" (ושומר את ה-ID שלה).
 * 2. מעתיק פעם ביום (בין 03:00 ל-04:00 שעון ישראל) את כל קובץ ה-Google Sheets המלא
 *    (כל הלשוניות: Leads, Tasks, Stages, Rules, AllowedUsers, DeletedArchive וכו').
 * 3. שומר את 30 הימים האחרונים ומעביר אוטומטית גיבויים ישנים יותר לאשפה של Drive
 *    (תמיד שומר לפחות 5 גיבויים אחרונים כרשת ביטחון).
 * 4. שולח מייל התראה ל-dgescheidt3@gmail.com רק במקרה שגיבוי נכשל.
 *
 * הוראות הפעלה חד-פעמית:
 * 1. בחר למעלה את הפונקציה: setupAndRunFirstBackup
 * 2. לחץ ▶ Run (הפעל) ואשר הרשאות פעם אחת.
 * 3. זהו! נוצר גיבוי ראשון מיד + טריגר יומי קבוע ל-03:00–04:00 בלילה.
 */

const SOURCE_SPREADSHEET_ID = "14KqVULOX9lsUgXLSaIS0Gv5jvtnMwvsipSNq_01WvZk";
const BACKUP_FOLDER_NAME = "גיבויים - בית היוגה CRM";
const BACKUP_FILE_PREFIX = "בית היוגה CRM — גיבוי ";
const RETENTION_DAYS = 30;
const MIN_BACKUPS_TO_KEEP = 5;
const BACKUP_HOUR_ISRAEL = 3; // 03:00–04:00 לפנות בוקר
const ALERT_EMAIL = "dgescheidt3@gmail.com";
const TIMEZONE = "Asia/Jerusalem";
const FOLDER_ID_PROP_KEY = "BY_CRM_BACKUP_FOLDER_ID";

/**
 * הפעלה חד-פעמית: מתקין את הטריגר היומי (03:00–04:00) ומריץ מיד גיבוי ראשון לבדיקה!
 */
function setupAndRunFirstBackup() {
  installDailyBackupTrigger();
  runDailyDriveBackup();
}

/**
 * מתקין (או מרענן ללא כפילויות) טריגר יומי לשעה 03:00–04:00 בלילה.
 */
function installDailyBackupTrigger() {
  const existing = ScriptApp.getProjectTriggers();
  existing.forEach((t) => {
    if (t.getHandlerFunction() === "runDailyDriveBackup") {
      ScriptApp.deleteTrigger(t);
    }
  });

  ScriptApp.newTrigger("runDailyDriveBackup")
    .timeBased()
    .everyDays(1)
    .atHour(BACKUP_HOUR_ISRAEL)
    .inTimezone(TIMEZONE)
    .create();

  Logger.log("✅ הותקן טריגר גיבוי יומי ל-03:00–04:00 (שעון ישראל).");
}

/**
 * פונקציית הגיבוי היומית הראשית (רצה אוטומטית מהטריגר או ידנית בכל רגע).
 */
function runDailyDriveBackup() {
  try {
    const folder = getOrCreateBackupFolder_();
    const sourceFile = DriveApp.getFileById(SOURCE_SPREADSHEET_ID);

    const now = new Date();
    const datePart = Utilities.formatDate(now, TIMEZONE, "yyyy-MM-dd");
    const timePart = Utilities.formatDate(now, TIMEZONE, "HH-mm");

    let backupName = BACKUP_FILE_PREFIX + datePart;
    // אם כבר קיים גיבוי להיום (למשל הרצה ידנית נוספת), הוסף שעה כדי לא ליצור שם כפול
    if (folder.getFilesByName(backupName).hasNext()) {
      backupName = BACKUP_FILE_PREFIX + datePart + " (" + timePart + ")";
    }

    const copiedFile = sourceFile.makeCopy(backupName, folder);
    const trashedCount = cleanupOldBackups_(folder);

    Logger.log(
      "✅ גיבוי יומי הושלם בהצלחה! קובץ: " +
        copiedFile.getName() +
        " | תיקייה: " +
        folder.getName() +
        " | קישור: " +
        copiedFile.getUrl() +
        " | גיבויים ישנים שהועברו לאשפה: " +
        trashedCount
    );
  } catch (err) {
    Logger.log("❌ שגיאה בגיבוי היומי: " + err);
    sendBackupFailureEmail_(err);
    throw err;
  }
}

/**
 * מאתר את תיקיית הגיבויים בדרייב (או יוצר אותה בפעם הראשונה ושומר את ה-ID שלה).
 */
function getOrCreateBackupFolder_() {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty(FOLDER_ID_PROP_KEY);

  if (savedId) {
    try {
      const savedFolder = DriveApp.getFolderById(savedId);
      if (savedFolder && !savedFolder.isTrashed()) {
        return savedFolder;
      }
    } catch (e) {
      // התיקייה נמחקה או שאין גישה ל-ID השמור — נחפש לפי שם או ניצור חדשה
    }
  }

  const byName = DriveApp.getFoldersByName(BACKUP_FOLDER_NAME);
  while (byName.hasNext()) {
    const candidate = byName.next();
    if (!candidate.isTrashed()) {
      props.setProperty(FOLDER_ID_PROP_KEY, candidate.getId());
      return candidate;
    }
  }

  const created = DriveApp.createFolder(BACKUP_FOLDER_NAME);
  props.setProperty(FOLDER_ID_PROP_KEY, created.getId());
  return created;
}

/**
 * מעביר לאשפה של Drive גיבויים ישנים מעל RETENTION_DAYS ימים,
 * תוך שמירה קשיחה על לפחות MIN_BACKUPS_TO_KEEP גיבויים אחרונים.
 */
function cleanupOldBackups_(folder) {
  const cutoffMs = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const backups = [];

  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    if (file.isTrashed()) continue;
    const name = file.getName() || "";
    if (!name.startsWith(BACKUP_FILE_PREFIX)) continue;

    backups.push({
      file: file,
      createdMs: file.getDateCreated().getTime(),
    });
  }

  // מיון מהחדש לישן
  backups.sort((a, b) => b.createdMs - a.createdMs);

  let trashedCount = 0;
  for (let i = 0; i < backups.length; i++) {
    // תמיד משאירים לפחות MIN_BACKUPS_TO_KEEP גיבויים חדשים ביותר
    if (i < MIN_BACKUPS_TO_KEEP) continue;

    if (backups[i].createdMs < cutoffMs) {
      backups[i].file.setTrashed(true);
      trashedCount++;
    }
  }

  return trashedCount;
}

/**
 * שולח מייל התראה רק אם הגיבוי נכשל.
 */
function sendBackupFailureEmail_(err) {
  try {
    const nowStr = Utilities.formatDate(new Date(), TIMEZONE, "dd/MM/yyyy HH:mm");
    const subject = "⚠️ התראה: הגיבוי היומי של בית היוגה CRM נכשל (" + nowStr + ")";
    const body = [
      "שלום דורון,",
      "",
      "הגיבוי היומי האוטומטי של קובץ ה-Google Sheets (בית היוגה CRM) ל-Google Drive נכשל.",
      "",
      "זמן הכישלון: " + nowStr,
      "פרטי השגיאה: " + String(err && err.stack ? err.stack : err),
      "",
      "קובץ המקור:",
      "https://docs.google.com/spreadsheets/d/" + SOURCE_SPREADSHEET_ID + "/edit",
      "",
      "מומלץ להיכנס לפרויקט סקריפט הגיבוי ב-Google Apps Script ולבדוק את יומן ההרצות (Executions).",
    ].join("\n");

    MailApp.sendEmail({
      to: ALERT_EMAIL,
      subject: subject,
      body: body,
    });
  } catch (mailErr) {
    Logger.log("⚠️ לא ניתן היה לשלוח מייל התראה על כישלון הגיבוי: " + mailErr);
  }
}
