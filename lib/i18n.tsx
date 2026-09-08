"use client";

import { createContext, useContext, useEffect, useState, useMemo } from "react";

export type Lang = "en" | "ar";

const LANG_KEY = "meezan_lang";

// -----------------------------------------------------------------------
// Dictionary. Every UI string (not test names, not factor labels -- those
// come from the backend's own en/ar fields) lives here, keyed once and
// referenced everywhere via t(key). This is the single source of truth
// that makes "no mixing" actually enforceable: a string not in here for
// the active language falls back to the key itself, which is immediately
// obvious and easy to catch, rather than silently rendering in the wrong
// language.
// -----------------------------------------------------------------------
const dict: Record<Lang, Record<string, string>> = {
  en: {
    brand: "MEEZAN",
    login_subtitle: "Wrestling Performance Evaluation",
    login_language_label: "Language",
    login_username: "Username",
    login_password: "Password",
    login_submit: "Sign In",
    login_submitting: "Signing in…",
    login_error_generic: "Could not reach the server. Check your connection and try again.",

    nav_dashboard: "Dashboard",
    nav_roster: "Roster",
    nav_team_report: "Team Report",
    nav_logout: "Log out",

    dashboard_title: "Dashboard",
    dashboard_subtitle: "Choose where to go next.",
    tile_add_title: "Add Wrestler",
    tile_add_desc: "Enter a session's test results — one wrestler at a time, or bulk-upload a CSV.",
    tile_roster_title: "Roster & Reports",
    tile_roster_desc: "Browse wrestlers, view factor profiles, elite-distance analysis, and AI reports.",
    tile_team_title: "Team Report",
    tile_team_desc: "Compare the full roster, see rankings, and generate a team-level AI report.",
    tile_open: "Open →",

    roster_title: "Roster",
    roster_count_suffix: "wrestler(s) on file",
    roster_add_button: "+ Add Wrestler",
    roster_empty: "No wrestlers on file yet.",
    roster_add_first: "Add the first one",

    add_title: "Add Wrestler",
    add_subtitle: "Record a new testing session.",
    add_mode_individual: "Individual",
    add_mode_bulk: "Bulk CSV",
    field_player_id: "Player ID",
    field_name: "Name",
    field_age: "Age",
    field_height: "Height (cm)",
    field_weight: "Weight (kg)",
    field_position: "Position",
    save_session: "Save Session",
    saving: "Saving…",
    session_saved: "Session saved",
    add_another: "Add Another",
    bulk_instructions: "Upload a CSV with columns: player_id, name, age, height_cm, weight_kg, position, plus one column per test.",
    bulk_show_header: "Show expected header row",
    bulk_browse: "Browse…",
    bulk_no_file: "No file selected.",
    bulk_upload_button: "Upload",

    cat_flexibility: "Flexibility",
    cat_strength_endurance: "Strength & Endurance",
    cat_power_grip: "Power & Grip",
    cat_agility_coordination: "Agility & Coordination",
    cat_balance: "Balance",
    cat_technical_skill: "Technical Skill",

    strongest_factor: "Strongest Factor",
    needs_attention: "Needs Attention",
    elite_proximity: "Elite Proximity",
    fitness_factors: "Fitness Factors",
    avg_label: "avg",
    technical_skill_heading: "Technical Skill",
    skill_independence_note: "Shown separately — skill and fitness were found to be statistically independent in the reference sample.",
    ai_report_heading: "AI-Generated Report",
    generate_report: "Generate Report",
    regenerate: "Regenerate",
    generating: "Generating…",
    report_from_cache: "Retrieved from cache — no new AI call made.",
    report_fresh: "Freshly generated.",
    ai_report_placeholder: "Generate an AI-written assessment covering strengths, areas needing attention, and training recommendations.",

    gauge_caption: "Atypicality relative to the elite reference group — how unusual this wrestler's overall profile is, not a quality score.",
    gauge_driven_by: "Primarily driven by",

    team_title: "Team Report",
    team_subtitle: "Fitness and skill are ranked separately — they measure statistically independent dimensions of performance in this system.",
    sort_by_fitness: "Sort by fitness",
    sort_by_skill: "Sort by skill",
    th_wrestler: "Wrestler",
    th_fitness_avg: "Fitness Avg",
    th_skill_avg: "Skill Avg",
    th_elite_proximity: "Elite Proximity",
    ai_team_report_heading: "AI Team Report",
    selected_of: "of",
    selected_wrestlers: "wrestlers selected",

    loading: "Loading…",
  },

  ar: {
    brand: "MEEZAN",
    login_subtitle: "نظام تقييم أداء المصارعين",
    login_language_label: "اللغة",
    login_username: "اسم المستخدم",
    login_password: "كلمة المرور",
    login_submit: "تسجيل الدخول",
    login_submitting: "جارٍ تسجيل الدخول…",
    login_error_generic: "تعذّر الوصول إلى الخادم. تحقق من الاتصال وحاول مرة أخرى.",

    nav_dashboard: "لوحة التحكم",
    nav_roster: "السجل",
    nav_team_report: "تقرير الفريق",
    nav_logout: "تسجيل الخروج",

    dashboard_title: "لوحة التحكم",
    dashboard_subtitle: "اختر الوجهة التالية.",
    tile_add_title: "إضافة مصارع",
    tile_add_desc: "أدخل نتائج جلسة اختبار — لمصارع واحد أو عبر رفع ملف CSV دفعة واحدة.",
    tile_roster_title: "السجل والتقارير",
    tile_roster_desc: "تصفح المصارعين، واطّلع على ملفات العوامل، وتحليل المسافة عن النخبة، والتقارير الذكية.",
    tile_team_title: "تقرير الفريق",
    tile_team_desc: "قارن بين كامل المصارعين، واطّلع على الترتيب، وأصدر تقريرًا ذكيًا للفريق.",
    tile_open: "فتح ←",

    roster_title: "السجل",
    roster_count_suffix: "مصارع مسجَّل",
    roster_add_button: "+ إضافة مصارع",
    roster_empty: "لا يوجد مصارعون مسجَّلون بعد.",
    roster_add_first: "أضف أول مصارع",

    add_title: "إضافة مصارع",
    add_subtitle: "تسجيل جلسة اختبار جديدة.",
    add_mode_individual: "فردي",
    add_mode_bulk: "ملف CSV",
    field_player_id: "الرقم التعريفي للمصارع",
    field_name: "الاسم",
    field_age: "العمر",
    field_height: "الطول (سم)",
    field_weight: "الوزن (كجم)",
    field_position: "المركز",
    save_session: "حفظ الجلسة",
    saving: "جارٍ الحفظ…",
    session_saved: "تم حفظ الجلسة",
    add_another: "إضافة آخر",
    bulk_instructions: "ارفع ملف CSV يتضمن الأعمدة: player_id، name، age، height_cm، weight_kg، position، إضافة إلى عمود لكل اختبار.",
    bulk_show_header: "عرض صف الترويسة المتوقع",
    bulk_browse: "استعراض…",
    bulk_no_file: "لم يُحدَّد ملف.",
    bulk_upload_button: "رفع",

    cat_flexibility: "المرونة",
    cat_strength_endurance: "القوة والتحمل",
    cat_power_grip: "القدرة والقبضة",
    cat_agility_coordination: "الرشاقة والتوافق",
    cat_balance: "التوازن",
    cat_technical_skill: "المهارة الفنية",

    strongest_factor: "أقوى عامل",
    needs_attention: "يحتاج إلى اهتمام",
    elite_proximity: "القرب من النخبة",
    fitness_factors: "عوامل اللياقة البدنية",
    avg_label: "المتوسط",
    technical_skill_heading: "المهارة الفنية",
    skill_independence_note: "تُعرض بشكل منفصل — تبيّن أن المهارة واللياقة البدنية مستقلتان إحصائيًا في العينة المرجعية.",
    ai_report_heading: "التقرير الذكي",
    generate_report: "إصدار التقرير",
    regenerate: "إعادة الإصدار",
    generating: "جارٍ الإصدار…",
    report_from_cache: "تم الاسترجاع من الأرشيف — لم يُجرَ استدعاء جديد للذكاء الاصطناعي.",
    report_fresh: "أُصدر حديثًا.",
    ai_report_placeholder: "أصدر تقييمًا بالذكاء الاصطناعي يغطي نقاط القوة، والمجالات التي تحتاج إلى اهتمام، والتوصيات التدريبية.",

    gauge_caption: "مدى شذوذ الملف مقارنةً بمجموعة النخبة المرجعية — وليس مؤشر جودة. (المصطلحان الإنجليزيان داخل المؤشر، ELITE وATYPICAL، يعنيان: النخبة، والشاذّ عن النمط، على التوالي.)",
    gauge_driven_by: "مدفوع أساسًا بـ",

    team_title: "تقرير الفريق",
    team_subtitle: "تُرتَّب اللياقة البدنية والمهارة كلٌّ على حدة — فهما تقيسان بُعدين مستقلَّين إحصائيًا للأداء في هذا النظام.",
    sort_by_fitness: "الترتيب حسب اللياقة",
    sort_by_skill: "الترتيب حسب المهارة",
    th_wrestler: "المصارع",
    th_fitness_avg: "متوسط اللياقة",
    th_skill_avg: "متوسط المهارة",
    th_elite_proximity: "القرب من النخبة",
    ai_team_report_heading: "التقرير الذكي للفريق",
    selected_of: "من أصل",
    selected_wrestlers: "مصارعًا محدَّدًا",

    loading: "جارٍ التحميل…",
  },
};

interface LanguageContextValue {
  lang: Lang;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  t: (key) => dict.en[key] ?? key,
});

export function getStoredLang(): Lang {
  if (typeof window === "undefined") return "en";
  const stored = sessionStorage.getItem(LANG_KEY);
  return stored === "ar" ? "ar" : "en";
}

export function setStoredLang(lang: Lang) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(LANG_KEY, lang);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const stored = getStoredLang();
    setLang(stored);
    document.documentElement.dir = stored === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = stored === "ar" ? "ar" : "en";
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      t: (key: string) => dict[lang][key] ?? dict.en[key] ?? key,
    }),
    [lang]
  );

  return (
    <LanguageContext.Provider value={value}>
      <div dir={lang === "ar" ? "rtl" : "ltr"} className={lang === "ar" ? "font-arabic" : "font-body"}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
