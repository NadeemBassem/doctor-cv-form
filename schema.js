/* =========================================================
   تعريف الاستمارة — الأقسام والحقول
   ========================================================= */

const YES_NO = [
  { v: "yes", l: "أيوه" },
  { v: "no", l: "لا" },
  { v: "soon", l: "قريب / شغال عليه" }
];

const MARKETS = [
  { v: "egypt", l: "مصر" },
  { v: "saudi", l: "السعودية" },
  { v: "uae", l: "الإمارات" },
  { v: "qatar", l: "قطر" },
  { v: "kuwait", l: "الكويت" },
  { v: "oman", l: "عمان" },
  { v: "bahrain", l: "البحرين" },
  { v: "uk", l: "بريطانيا" },
  { v: "ie", l: "أيرلندا" },
  { v: "us", l: "أمريكا" },
  { v: "ca", l: "كندا" },
  { v: "de", l: "ألمانيا" },
  { v: "au", l: "أستراليا" },
  { v: "other", l: "بلد تاني" }
];

const EXAMS = [
  { v: "usmle1", l: "USMLE Step 1" },
  { v: "usmle2", l: "USMLE Step 2 CK" },
  { v: "usmle3", l: "USMLE Step 3" },
  { v: "plab1", l: "PLAB 1" },
  { v: "plab2", l: "PLAB 2" },
  { v: "mrcp", l: "MRCP" },
  { v: "mrcs", l: "MRCS" },
  { v: "mrcgp", l: "MRCGP" },
  { v: "amc", l: "AMC (أستراليا)" },
  { v: "mccqe", l: "MCCQE (كندا)" },
  { v: "dataflow", l: "Dataflow" },
  { v: "prometric", l: "Prometric" },
  { v: "scfhs", l: "SCFHS / الهيئة السعودية" },
  { v: "dha", l: "DHA (دبي)" },
  { v: "doh", l: "DOH (أبوظبي)" },
  { v: "haad", l: "HAAD" },
  { v: "smle", l: "SMLE" },
  { v: "german_b2", l: "ألماني B2" },
  { v: "german_c1", l: "ألماني C1" },
  { v: "ielts", l: "IELTS" },
  { v: "oet", l: "OET" },
  { v: "other", l: "امتحان تاني" }
];

const CERT_TYPES = [
  { v: "course", l: "كورس" },
  { v: "training", l: "تدريب" },
  { v: "workshop", l: "ورشة" },
  { v: "certificate", l: "شهادة" },
  { v: "diploma", l: "دبلومة" },
  { v: "board", l: "بورد / زمالة" },
  { v: "exam", l: "امتحان معتمد" },
  { v: "accreditation", l: "اعتماد مهني" },
  { v: "other", l: "حاجة تانية" }
];

const LANG_LEVELS = [
  { v: "native", l: "اللغة الأم" },
  { v: "fluent", l: "Fluent / بطلاقة" },
  { v: "advanced", l: "Advanced" },
  { v: "upper", l: "Upper-Intermediate" },
  { v: "intermediate", l: "Intermediate" },
  { v: "basic", l: "Basic / مبتدئ" }
];

const SCHEMA = {
  version: 1,
  sections: [
    /* ---------------- 1. الهدف ---------------- */
    {
      id: "goal",
      title: "هدف السيرة الذاتية",
      sub: "السؤال اللي بيحدد شكل الشغل كله. اختار واحد، وأنا هظبط باقي الأسئلة عليه.",
      fields: [
        {
          id: "goal_type",
          type: "radio",
          req: true,
          label: "هتقدم بالسيرة الذاتية دي على حاجة معينة، ولا في العموم؟",
          opts: [
            { v: "job", l: "وظيفة أو فرصة محددة", sub: "إعلان معيّن، مستشفى أو جهة بعينها" },
            { v: "market", l: "سوق أو بلد معيّن", sub: "زي: السعودية، بريطانيا، ألمانيا — من غير إعلان محدد" },
            { v: "general", l: "لسه مش محدد", sub: "سيرة ذاتية عامة تصلح للاتنين" }
          ]
        },

        { id: "job_title_en", type: "text", label: "اسم الوظيفة (بالإنجليزي)", ph: "Resident – Internal Medicine", req: true, dir: "ltr", when: (s) => s.goal.goal_type === "job" },
        { id: "job_employer", type: "text", label: "الجهة أو المستشفى", ph: "King Fahad Medical City", when: (s) => s.goal.goal_type === "job" },
        { id: "job_country", type: "text", label: "البلد والمدينة", ph: "Riyadh, Saudi Arabia", when: (s) => s.goal.goal_type === "job" },
        { id: "job_link", type: "text", label: "لينك الإعلان", ph: "https://...", dir: "ltr", hint: "لو معاك اللينك ابعتهولي — بيساعدني أظبط السيرة على الكلمات اللي بيدوروا عليها.", when: (s) => s.goal.goal_type === "job" },
        { id: "job_deadline", type: "month", label: "آخر ميعاد للتقديم", hint: "لو معروف. لو مش محدد سيبه فاضي.", when: (s) => s.goal.goal_type === "job" },
        {
          id: "job_keywords",
          type: "tags",
          label: "أهم الكلمات اللي في إعلان الوظيفة",
          hint: "زي: ICU، mechanical ventilation، ACLS. هستخدم دي عشان أبني السيرة حوالين اللي هما عايزينه.",
          when: (s) => s.goal.goal_type === "job"
        },
        {
          id: "job_fit",
          type: "textarea",
          label: "ليه انت مناسب للوظيفة دي؟",
          hint: "اكتب اللي عندك بصراحة وبكلامك — أنا اللي هصيغه، ومش لازم يكون مرتب.",
          when: (s) => s.goal.goal_type === "job"
        },

        {
          id: "markets",
          type: "chips",
          label: "البلد أو السوق اللي بتحضّر له",
          hint: "ممكن تختار أكتر من واحد. اختيارك هنا بيغيّر أسئلة الترخيص والامتحانات اللي تحت.",
          opts: MARKETS,
          req: true,
          when: (s) => s.goal.goal_type === "market" || s.goal.goal_type === "job"
        },
        { id: "market_other", type: "text", label: "اسم البلد", when: (s) => (s.goal.markets || []).includes("other") },
        { id: "market_city", type: "text", label: "مدينة أو منطقة مفضّلة", ph: "London / Dubai", when: (s) => s.goal.goal_type === "market" },

        {
          id: "gen_roles",
          type: "chips",
          label: "نوع الوظايف اللي بتدوّر عليها",
          opts: [
            { v: "intern", l: "امتياز / Intern" },
            { v: "resident", l: "طبيب مقيم / Resident" },
            { v: "registrar", l: "Registrar" },
            { v: "specialist", l: "أخصائي / Specialist" },
            { v: "consultant", l: "استشاري / Consultant" },
            { v: "gp", l: "طبيب عام / GP" },
            { v: "rmo", l: "RMO" },
            { v: "research", l: "بحث / زمالة أكاديمية" }
          ],
          when: (s) => s.goal.goal_type === "general"
        },
        {
          id: "gen_settings",
          type: "chips",
          label: "نوع جهة العمل",
          opts: [
            { v: "gov", l: "حكومي" },
            { v: "private", l: "خاص" },
            { v: "university", l: "جامعي / تعليمي" },
            { v: "ngo", l: "منظمات / NGOs" },
            { v: "tele", l: "عن بُعد / Telemedicine" }
          ],
          when: (s) => s.goal.goal_type === "general"
        },
        {
          id: "gen_focus",
          type: "textarea",
          label: "إيه أهم حاجة عايز السيرة الذاتية تبرزها؟",
          hint: "مثال: خبرة العناية المركزة، أو إجراءات معيّنة، أو إشراف وتعليم. ده اللي هبني عليه أول السيرة.",
          when: (s) => s.goal.goal_type === "general"
        },

        {
          id: "cv_lang",
          type: "radio",
          label: "لغة السيرة الذاتية",
          opts: [
            { v: "en", l: "إنجليزي", sub: "الأنسب لمعظم التقديمات" },
            { v: "ar", l: "عربي" },
            { v: "both", l: "النسختين" }
          ]
        },
        {
          id: "cv_format",
          type: "radio",
          label: "شكل السيرة الذاتية",
          hint: "لو مش متأكد اختار «زمني» — ده اللي بيمشي في أغلب الحالات وأنا هظبطه على اللي يناسبك.",
          opts: [
            { v: "chrono", l: "زمني (Chronological)", sub: "الأحدث الأول — الأكثر قبولًا" },
            { v: "competency", l: "مبني على الكفاءات", sub: "مناسب لبريطانيا و NHS" },
            { v: "academic", l: "أكاديمي / بحثي", sub: "للزمالات والأبحاث" }
          ]
        },
        {
          id: "cv_pages",
          type: "radio",
          label: "الطول المتوقع",
          opts: [
            { v: "1", l: "صفحة واحدة" },
            { v: "2", l: "صفحتين" },
            { v: "3", l: "٣ صفحات أو أكتر" },
            { v: "unsure", l: "مش متأكد — اختار انت الأنسب" }
          ]
        },
        { id: "cv_deadline", type: "date", label: "محتاج السيرة الذاتية امتى؟", hint: "لو في ميعاد محدد. لو مش مستعجل، سيبها فاضية." }
      ]
    },

    /* ---------------- 2. البيانات الشخصية ---------------- */
    {
      id: "personal",
      title: "البيانات الشخصية",
      sub: "اكتب اسمك زي ما هو في الباسبور بالظبط — ده أول حاجة هتظهر في السيرة اللي هعملهالك.",
      fields: [
        { id: "full_name_en", type: "text", label: "الاسم الكامل (بالإنجليزي)", ph: "Ahmed Mohamed Ali Hassan", req: true, dir: "ltr" },
        { id: "full_name_ar", type: "text", label: "الاسم بالعربي", ph: "أحمد محمد علي حسن" },
        {
          id: "title_prefix",
          type: "select",
          label: "اللقب",
          opts: [
            { v: "dr", l: "Dr." },
            { v: "prof", l: "Prof." },
            { v: "none", l: "من غير لقب" }
          ]
        },
        {
          id: "gender",
          type: "select",
          label: "النوع",
          opts: [
            { v: "male", l: "ذكر" },
            { v: "female", l: "أنثى" }
          ]
        },
        { id: "dob", type: "date", label: "تاريخ الميلاد", hint: "مش كل الدول بتحب تاريخ الميلاد في السيرة — لو مش عايزه يظهر قولي في الملاحظات وأنا هشيله." },
        { id: "nationality", type: "text", label: "الجنسية", ph: "Egyptian" },
        {
          id: "marital_status",
          type: "select",
          label: "الحالة الاجتماعية",
          opts: [
            { v: "single", l: "أعزب / Single" },
            { v: "married", l: "متزوج / Married" },
            { v: "other", l: "غير ذلك" },
            { v: "skip", l: "مش عايز أذكرها" }
          ]
        },
        { id: "city", type: "text", label: "المدينة / المحافظة", ph: "Shebin El-Kom, Menoufia" },
        { id: "country", type: "text", label: "البلد", ph: "Egypt" },
        { id: "address", type: "text", label: "العنوان (اختياري)", ph: "الشارع، الحي" },
        { id: "phone", type: "text", label: "رقم الموبايل / واتساب", ph: "+20 1X XXX XXXX", req: true, dir: "ltr" },
        { id: "email", type: "text", label: "الإيميل", ph: "name@example.com", req: true, dir: "ltr" },
        { id: "linkedin", type: "text", label: "لينك LinkedIn", ph: "linkedin.com/in/...", dir: "ltr" },
        { id: "scholar", type: "text", label: "Google Scholar أو ORCID", ph: "orcid.org/0000-...", dir: "ltr", hint: "لو عندك أبحاث، ده بيرفع شكل السيرة أكاديميًا." },
        {
          id: "photo",
          type: "photo",
          label: "صورة شخصية",
          hint: "اختيارية. مطلوبة في الخليج ومصر أحيانًا، ومش محبوبة في بريطانيا وأمريكا. لو مش عارف، سيبها فاضية وهقولك رأيي."
        }
      ]
    },

    /* ---------------- 3. الوضع المهني ---------------- */
    {
      id: "status",
      title: "الوضع المهني الحالي",
      sub: "عشان أعرف أبدأ سيرتك من فين، وأخاطب الجهة اللي هتقدّم لها صح.",
      fields: [
        {
          id: "career_stage",
          type: "select",
          label: "انت دلوقتي في أنهي مرحلة؟",
          req: true,
          opts: [
            { v: "student", l: "طالب طب (لسه متخرجتش)" },
            { v: "intern", l: "طبيب امتياز / Intern" },
            { v: "resident", l: "طبيب مقيم / Resident" },
            { v: "registrar", l: "Registrar / نائب" },
            { v: "specialist", l: "أخصائي / Specialist" },
            { v: "consultant", l: "استشاري / Consultant" },
            { v: "gp", l: "طبيب عام / GP" },
            { v: "nonpracticing", l: "متخرج ومش بممارس حاليًا" }
          ]
        },
        { id: "specialty", type: "text", label: "التخصص (بالإنجليزي)", ph: "Internal Medicine", req: true, dir: "ltr" },
        { id: "subspecialty", type: "text", label: "التخصص الدقيق", ph: "Gastroenterology / ICU", dir: "ltr" },
        {
          id: "years_experience",
          type: "select",
          label: "سنين الخبرة بعد التخرج",
          opts: [
            { v: "0", l: "أقل من سنة" },
            { v: "1-2", l: "سنة – سنتين" },
            { v: "3-5", l: "٣ – ٥ سنين" },
            { v: "6-10", l: "٦ – ١٠ سنين" },
            { v: "10+", l: "أكتر من ١٠ سنين" }
          ]
        },
        { id: "current_employer", type: "text", label: "جهة العمل الحالية", ph: "Menoufia University Hospital", dir: "ltr" },
        { id: "current_role", type: "text", label: "مسمى وظيفتك الحالي (بالإنجليزي)", ph: "Internal Medicine Resident", dir: "ltr" },
        { id: "current_since", type: "month", label: "بقالك فيها من امتى؟" },
        {
          id: "notice_period",
          type: "text",
          label: "مدة الإشعار عندك (Notice period)",
          ph: "1 month / immediate",
          hint: "مهم جدًا في الخليج وأوروبا — بيسألوا عليه بدري، فمحتاجه منك."
        },
        {
          id: "relocate",
          type: "radio",
          label: "مستعد تنتقل للعمل في بلد تاني؟",
          opts: [
            { v: "yes", l: "أيوه" },
            { v: "maybe", l: "حسب الفرصة" },
            { v: "no", l: "لا" }
          ]
        },
        {
          id: "visa_status",
          type: "text",
          label: "وضع الإقامة / التأشيرة",
          ph: "Need sponsorship / EU citizen / Has UAE residency",
          hint: "لو بتقدّم بره بلدك. لو مش متأكد اكتب «مش متأكد» وأنا أظبطها."
        }
      ]
    },

    /* ---------------- 4. التعليم ---------------- */
    {
      id: "education",
      title: "التعليم",
      sub: "ابدأ بدرجة الطب، وبعدها أي درجة أعلى. لو عندك ماجستير أو دبلومة ضيفها — بتفرق.",
      fields: [
        {
          id: "education",
          type: "repeater",
          item: "درجة",
          titleField: "degree",
          titleFallback: "درجة دراسية",
          addLabel: "أضف درجة تانية",
          defaultItems: 1,
          fields: [
            {
              id: "degree",
              type: "select",
              label: "الدرجة",
              req: true,
              opts: [
                { v: "mbbs", l: "MBBS" },
                { v: "mbbch", l: "MBBCh (بكالوريوس الطب والجراحة)" },
                { v: "md", l: "MD" },
                { v: "msc", l: "MSc" },
                { v: "diploma", l: "Diploma / دبلومة" },
                { v: "phd", l: "PhD" },
                { v: "other", l: "درجة تانية" }
              ]
            },
            { id: "degree_other", type: "text", label: "اسم الدرجة", when: (s, it) => it.degree === "other" },
            { id: "university", type: "text", label: "الجامعة (بالإنجليزي)", ph: "Menoufia University", req: true, dir: "ltr" },
            { id: "faculty", type: "text", label: "الكلية", ph: "Faculty of Medicine", dir: "ltr" },
            { id: "edu_country", type: "text", label: "البلد", ph: "Egypt" },
            { id: "year_from", type: "year", label: "من سنة" },
            { id: "year_to", type: "year", label: "إلى سنة (التخرج)", req: true },
            { id: "grade", type: "text", label: "التقدير أو المعدل", ph: "Very Good / GPA 3.4" },
            { id: "edu_notes", type: "textarea", label: "ملاحظات", hint: "رسالة الماجستير، مشروع التخرج، ترتيبك على الدفعة… أي حاجة بتقوّي الدرجة.", rows: 2 }
          ]
        }
      ]
    },

    /* ---------------- 5. الامتياز ---------------- */
    {
      id: "internship",
      title: "سنة الامتياز",
      sub: "لو عدّيت مرحلة الامتياز. لو لسه، سيبها فاضية وخليها عليّا.",
      fields: [
        { id: "intern_hospital", type: "text", label: "المستشفى", ph: "Menoufia University Hospitals", dir: "ltr" },
        { id: "intern_university", type: "text", label: "الجامعة / الجهة", dir: "ltr" },
        { id: "intern_from", type: "month", label: "من" },
        { id: "intern_to", type: "month", label: "إلى" },
        {
          id: "rotations",
          type: "repeater",
          item: "قسم",
          titleField: "dept",
          titleFallback: "قسم",
          addLabel: "أضف قسم",
          fields: [
            { id: "dept", type: "text", label: "القسم (بالإنجليزي)", ph: "General Surgery", dir: "ltr" },
            { id: "weeks", type: "text", label: "المدة", ph: "8 weeks" },
            { id: "rot_hospital", type: "text", label: "المستشفى", dir: "ltr" }
          ]
        }
      ]
    },

    /* ---------------- 6. الخبرة ---------------- */
    {
      id: "experience",
      title: "الخبرة العملية",
      sub: "من الأحدث للأقدم. مش لازم تكتبها مرتبة — اكتب اللي فاكره وأنا هصيغه.",
      fields: [
        {
          id: "experience",
          type: "repeater",
          item: "خبرة",
          titleField: "role_en",
          titleFallback: "خبرة جديدة",
          addLabel: "أضف خبرة",
          defaultItems: 1,
          fields: [
            { id: "role_en", type: "text", label: "المسمى الوظيفي (بالإنجليزي)", ph: "Internal Medicine Resident", req: true, dir: "ltr" },
            { id: "org_en", type: "text", label: "الجهة / المستشفى", ph: "Menoufia University Hospital", req: true, dir: "ltr" },
            { id: "department", type: "text", label: "القسم", ph: "Internal Medicine / ICU", dir: "ltr" },
            { id: "exp_location", type: "text", label: "البلد والمدينة", ph: "Shebin El-Kom, Egypt" },
            {
              id: "exp_type",
              type: "select",
              label: "نوع العمل",
              opts: [
                { v: "full", l: "Full-time" },
                { v: "part", l: "Part-time" },
                { v: "locum", l: "Locum / Shifts" },
                { v: "volunteer", l: "تطوعي" },
                { v: "training", l: "تدريب" }
              ]
            },
            { id: "exp_from", type: "month", label: "من" },
            { id: "exp_to", type: "month", label: "إلى", when: (s, it) => !it.exp_current },
            { id: "exp_current", type: "toggle", label: "لسه شغال هنا", when: (s, it) => true },
            {
              id: "duties",
              type: "textarea",
              label: "أهم اللي كنت بتعمله",
              hint: "سطر لكل حاجة، وابدأ بفعل + رقم لو ينفع: «Managed 12-bed ward»، «Performed 40+ lumbar punctures». متكتبش جمل عامة — وأنا هعيد الصياغة.",
              rows: 4
            },
            { id: "patients", type: "text", label: "عدد المرضى أو الأسرّة تحت إشرافك", ph: "~25 patients/day", hint: "الرقم بيفرق كتير. لو تقريبي اكتب «~»." },
            { id: "procedures", type: "tags", label: "إجراءات عملتها في المكان ده", hint: "اكتب اسم الإجراء وبعده العدد بين قوسين: Central line (12)." },
            { id: "emr", type: "text", label: "أنظمة السجلات اللي استخدمتها", ph: "Epic, Cerner, Paper-based", dir: "ltr" },
            { id: "reason", type: "text", label: "سبب ترك المكان (اختياري)", hint: "لو اتسألت. ممكن تسيبه فاضي." }
          ]
        }
      ]
    },

    /* ---------------- 7. الشهادات ---------------- */
    {
      id: "certificates",
      title: "الشهادات العلمية والتدريبات",
      sub: "كل شهادة أو تدريب في كارت لوحده. رتّبهم من الأهم للأقل — الترتيب ده هو اللي هيظهر في السيرة.",
      fields: [
        {
          id: "certificates",
          type: "repeater",
          item: "شهادة",
          titleField: "cert_name",
          titleFallback: "شهادة جديدة",
          addLabel: "أضف شهادة أو تدريب",
          reorderNote: "استخدم الأسهم عشان ترتبهم من الأهم للأقل أهمية.",
          fields: [
            { id: "cert_name", type: "text", label: "اسم الشهادة أو التدريب (بالإنجليزي)", ph: "Advanced Cardiac Life Support (ACLS)", req: true, dir: "ltr" },
            { id: "cert_issuer", type: "text", label: "الجهة المانحة", ph: "American Heart Association", req: true, dir: "ltr" },
            {
              id: "cert_type",
              type: "select",
              label: "النوع",
              opts: CERT_TYPES
            },
            { id: "cert_date", type: "month", label: "تاريخ الحصول عليها", req: true, hint: "الشهر والسنة كفاية." },
            { id: "cert_duration", type: "text", label: "المدة", ph: "3 days / 40 hours" },
            { id: "cert_hours", type: "text", label: "عدد الساعات أو نقاط CME", ph: "24 CME" },
            { id: "cert_id", type: "text", label: "رقم الشهادة", dir: "ltr" },
            { id: "cert_link", type: "text", label: "لينك الشهادة (لو موجود)", ph: "https://...", dir: "ltr" },
            { id: "cert_details", type: "textarea", label: "تفاصيل تفتكرها مهمة", hint: "المحتوى، المشرف، المشروع العملي، النتيجة… أي حاجة بتقوّي الشهادة.", rows: 2 },
            { id: "cert_show", type: "toggle", label: "تظهر في السيرة الذاتية", hint: "اقفلها لو الشهادة قديمة أو مش مرتبطة بتخصصك — أنا مش هحطها في السيرة." }
          ]
        }
      ]
    },

    /* ---------------- 8. الترخيص والامتحانات ---------------- */
    {
      id: "licensing",
      title: "الترخيص والامتحانات",
      sub: "دي اللي بتوقف أو بتفتح التقديم، فمحتاجها منك واضحة.",
      fields: [
        {
          id: "syndicate",
          type: "radio",
          label: "نقابة الأطباء (مصر)",
          opts: [
            { v: "member", l: "مسجل" },
            { v: "pending", l: "التسجيل جاري" },
            { v: "no", l: "مش مسجل" },
            { v: "na", l: "مش مصري / مش مطلوب" }
          ]
        },
        { id: "syndicate_no", type: "text", label: "رقم العضوية", dir: "ltr", when: (s) => s.licensing.syndicate === "member" },
        { id: "syndicate_year", type: "year", label: "سنة التسجيل", when: (s) => s.licensing.syndicate === "member" },
        {
          id: "moh_license",
          type: "radio",
          label: "ترخيص وزارة الصحة / مزاولة المهنة",
          opts: [
            { v: "active", l: "ساري" },
            { v: "pending", l: "قيد الإصدار" },
            { v: "no", l: "لا" }
          ]
        },
        { id: "moh_no", type: "text", label: "رقم الترخيص", dir: "ltr", when: (s) => s.licensing.moh_license === "active" },
        { id: "moh_expiry", type: "month", label: "تاريخ الانتهاء", when: (s) => s.licensing.moh_license === "active" },

        {
          id: "exams",
          type: "repeater",
          item: "امتحان",
          titleField: "exam",
          titleFallback: "امتحان",
          addLabel: "أضف امتحان أو ترخيص",
          when: (s) => (s.goal.markets || []).some((m) => m !== "egypt"),
          fields: [
            { id: "exam", type: "select", label: "الامتحان / الترخيص", opts: EXAMS, req: true },
            { id: "exam_other", type: "text", label: "اسم الامتحان", when: (s, it) => it.exam === "other" },
            {
              id: "exam_status",
              type: "select",
              label: "الحالة",
              opts: [
                { v: "passed", l: "مجتاز" },
                { v: "scheduled", l: "متحدد ليه ميعاد" },
                { v: "preparing", l: "بحضّر له" },
                { v: "notyet", l: "لسه مبدأتش" },
                { v: "failed", l: "جربت ومانجحتش" }
              ]
            },
            { id: "exam_score", type: "text", label: "الدرجة أو النتيجة", dir: "ltr" },
            { id: "exam_date", type: "month", label: "تاريخ الامتحان" },
            { id: "exam_notes", type: "text", label: "ملاحظات", hint: "محاولات، صلاحية النتيجة، أي حاجة محتاج أذكرها." }
          ]
        },

        {
          id: "other_licenses",
          type: "repeater",
          item: "ترخيص",
          titleField: "lic_body",
          titleFallback: "ترخيص آخر",
          addLabel: "أضف ترخيص من جهة تانية",
          fields: [
            { id: "lic_body", type: "text", label: "الجهة (GMC / DHA / SCFHS …)", dir: "ltr" },
            { id: "lic_no", type: "text", label: "الرقم", dir: "ltr" },
            {
              id: "lic_status",
              type: "select",
              label: "الحالة",
              opts: [
                { v: "active", l: "ساري" },
                { v: "applied", l: "مقدّم عليه" },
                { v: "eligible", l: "مؤهل ليه" }
              ]
            },
            { id: "lic_expiry", type: "month", label: "تاريخ الانتهاء" }
          ]
        },

        {
          id: "memberships",
          type: "repeater",
          item: "عضوية",
          titleField: "society",
          titleFallback: "عضوية",
          addLabel: "أضف عضوية",
          fields: [
            { id: "society", type: "text", label: "اسم الجمعية أو الهيئة", ph: "Egyptian Society of Cardiology", dir: "ltr" },
            { id: "member_since", type: "year", label: "عضو من سنة" },
            {
              id: "member_type",
              type: "select",
              label: "نوع العضوية",
              opts: [
                { v: "full", l: "عضوية كاملة" },
                { v: "associate", l: "عضوية مساعدة" },
                { v: "student", l: "طالب" }
              ]
            }
          ]
        }
      ]
    },

    /* ---------------- 9. المهارات ---------------- */
    {
      id: "skills",
      title: "المهارات",
      sub: "كل مهارة كلمة أو كلمتين وبعدها Enter. الأرقام بتفرق كتير، فمتبخلش بيها.",
      fields: [
        { id: "clinical", type: "tags", label: "مهارات إكلينيكية", ph: "History taking, ward rounds, ICU management…" },
        { id: "procedures_skill", type: "tags", label: "إجراءات بتعملها بثقة", ph: "Suturing (50+), CVC insertion (15), LP (20)…" },
        { id: "diagnostics", type: "tags", label: "تشخيص وتفسير", ph: "ECG interpretation, ABG, chest X-ray, ultrasound…" },
        { id: "technical", type: "tags", label: "مهارات تقنية", ph: "Excel, SPSS, Python, EMR/Epic…" },
        { id: "soft", type: "tags", label: "مهارات شخصية وإدارية", ph: "Team leadership, teaching, audit, communication…" }
      ]
    },

    /* ---------------- 10. اللغات ---------------- */
    {
      id: "languages",
      title: "اللغات",
      sub: "اكتب المستوى الحقيقي مش المتفائل — أنا مش هكتب عنك حاجة مش صح.",
      fields: [
        {
          id: "languages",
          type: "repeater",
          item: "لغة",
          titleField: "lang",
          titleFallback: "لغة",
          addLabel: "أضف لغة",
          defaultItems: 2,
          fields: [
            { id: "lang", type: "text", label: "اللغة", ph: "Arabic / English", req: true, dir: "ltr" },
            { id: "level", type: "select", label: "المستوى", opts: LANG_LEVELS },
            { id: "cert", type: "text", label: "امتحان معتمد", ph: "IELTS / OET / TOEFL", dir: "ltr" },
            { id: "score", type: "text", label: "الدرجة", ph: "7.5 overall", dir: "ltr" },
            { id: "lang_date", type: "month", label: "تاريخ الامتحان" }
          ]
        }
      ]
    },

    /* ---------------- 11. الأبحاث ---------------- */
    {
      id: "research",
      title: "الأبحاث والمنشورات",
      sub: "لو عندك أي بحث، حتى لو لسه تحت المراجعة، قولهولي — ده بيرفع تقييم السيرة عند أي جهة.",
      fields: [
        {
          id: "research",
          type: "repeater",
          item: "بحث",
          titleField: "res_title",
          titleFallback: "بحث",
          addLabel: "أضف بحث أو منشور",
          fields: [
            { id: "res_title", type: "text", label: "عنوان البحث (بالإنجليزي)", dir: "ltr", req: true },
            {
              id: "res_type",
              type: "select",
              label: "النوع",
              opts: [
                { v: "published", l: "منشور" },
                { v: "inpress", l: "In press" },
                { v: "review", l: "تحت المراجعة" },
                { v: "conference", l: "مؤتمر" },
                { v: "poster", l: "Poster" },
                { v: "thesis", l: "رسالة علمية" },
                { v: "preprint", l: "Preprint" }
              ]
            },
            { id: "res_venue", type: "text", label: "المجلة أو المؤتمر", dir: "ltr" },
            { id: "res_year", type: "year", label: "السنة" },
            { id: "res_authors", type: "text", label: "المؤلفون", ph: "Ali A, Hassan M, …", dir: "ltr" },
            {
              id: "res_role",
              type: "select",
              label: "دورك",
              opts: [
                { v: "first", l: "المؤلف الأول" },
                { v: "co", l: "مؤلف مشارك" },
                { v: "corr", l: "Corresponding" },
                { v: "super", l: "مشرف" }
              ]
            },
            { id: "res_doi", type: "text", label: "DOI أو PMID", dir: "ltr" },
            { id: "res_link", type: "text", label: "لينك", dir: "ltr" },
            { id: "res_details", type: "textarea", label: "ملخص في سطرين", rows: 2 }
          ]
        }
      ]
    },

    /* ---------------- 12. أنشطة وإنجازات ---------------- */
    {
      id: "activities",
      title: "أنشطة وإنجازات",
      sub: "تدريس، تدقيق، تطوع، جوائز، أو دور قيادي. أي حاجة بتضيف وزن — اكتبها.",
      fields: [
        {
          id: "activities",
          type: "repeater",
          item: "نشاط",
          titleField: "act_title",
          titleFallback: "نشاط",
          addLabel: "أضف نشاط أو إنجاز",
          fields: [
            {
              id: "act_kind",
              type: "select",
              label: "النوع",
              opts: [
                { v: "teaching", l: "تدريس أو إشراف" },
                { v: "audit", l: "تدقيق جودة (Audit / QI)" },
                { v: "volunteer", l: "تطوع أو قوافل طبية" },
                { v: "award", l: "جائزة أو تكريم" },
                { v: "leadership", l: "دور قيادي أو تنظيمي" },
                { v: "other", l: "حاجة تانية" }
              ]
            },
            { id: "act_title", type: "text", label: "العنوان", req: true },
            { id: "act_org", type: "text", label: "الجهة", dir: "ltr" },
            { id: "act_from", type: "year", label: "من سنة" },
            { id: "act_to", type: "year", label: "إلى سنة" },
            { id: "act_details", type: "textarea", label: "تفاصيل والنتيجة", hint: "لو Audit اكتب: المشكلة، اللي عملته، والتحسن بالأرقام.", rows: 2 }
          ]
        }
      ]
    },

    /* ---------------- 13. الملخص ---------------- */
    {
      id: "summary",
      title: "الملخص المهني",
      sub: "أول ٣ سطور بيقرأها أي حد. اكتبها بكلامك وأنا هعيد صياغتها.",
      fields: [
        {
          id: "summary_text",
          type: "textarea",
          label: "عرّفني بنفسك في فقرة",
          rows: 5,
          hint: "مين انت، تخصصك، أقوى حاجة عندك، وانت رايح فين. لو مش عارف تبدأ، اضغط الزرار تحت وأنا أقترح مسودة من بياناتك وهتعدّلها."
        },
        { id: "gen_summary_btn", type: "action", action: "summary", label: "اقترح لي مسودة من البيانات اللي فوق" }
      ]
    },

    /* ---------------- 14. المراجع ---------------- */
    {
      id: "referees",
      title: "المراجع (References)",
      sub: "محتاج ٢ لـ ٣ أشخاص يعرفوا شغلك. اسألهم الأول قبل ما تحط أسماءهم.",
      fields: [
        {
          id: "referees",
          type: "repeater",
          item: "مرجع",
          titleField: "ref_name",
          titleFallback: "مرجع",
          addLabel: "أضف مرجع",
          fields: [
            { id: "ref_name", type: "text", label: "الاسم", dir: "ltr" },
            { id: "ref_title", type: "text", label: "المسمى والدرجة", ph: "Professor of Internal Medicine", dir: "ltr" },
            { id: "ref_org", type: "text", label: "الجهة", dir: "ltr" },
            { id: "ref_rel", type: "text", label: "علاقته بيك", ph: "Consultant / supervisor" },
            { id: "ref_email", type: "text", label: "الإيميل", dir: "ltr" },
            { id: "ref_phone", type: "text", label: "التليفون", dir: "ltr" },
            { id: "ref_ok", type: "toggle", label: "خدت موافقته إنه يبقى مرجع" }
          ]
        }
      ]
    },

    /* ---------------- 15. ملاحظات ---------------- */
    {
      id: "notes",
      title: "ملاحظات ليّا",
      sub: "أي حاجة تحب تظهر، أو تتخفي، أو نتكلم فيها — مكانها هنا.",
      fields: [
        {
          id: "contact_pref",
          type: "radio",
          label: "تحب نتواصل إزاي؟",
          opts: [
            { v: "whatsapp", l: "واتساب" },
            { v: "call", l: "مكالمة" },
            { v: "email", l: "إيميل" }
          ]
        },
        { id: "hide_list", type: "textarea", label: "حاجات مش عايزها تظهر في السيرة الذاتية", rows: 2, hint: "زي: تاريخ الميلاد، صورة، وظيفة قديمة. قوللي وأنا هشيلها." },
        { id: "extra_notes", type: "textarea", label: "أي حاجة تانية", rows: 3 }
      ]
    }
  ]
};

if (typeof window !== "undefined") window.SCHEMA = SCHEMA;
