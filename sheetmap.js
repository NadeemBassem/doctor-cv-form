/* ترتيب أعمدة شيت الطلبات — متولّد من schema.js */
window.SHEET_COLS = [
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "goal_type",
  "rep": false,
  "type": "radio",
  "label": "هتقدم بالسيرة الذاتية دي على حاجة معينة، ولا في العموم؟",
  "opts": [
   [
    "job",
    "وظيفة أو فرصة محددة"
   ],
   [
    "market",
    "سوق أو بلد معيّن"
   ],
   [
    "general",
    "لسه مش محدد"
   ]
  ]
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "job_title_en",
  "rep": false,
  "type": "text",
  "label": "اسم الوظيفة (بالإنجليزي)",
  "opts": []
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "job_employer",
  "rep": false,
  "type": "text",
  "label": "الجهة أو المستشفى",
  "opts": []
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "job_country",
  "rep": false,
  "type": "text",
  "label": "البلد والمدينة",
  "opts": []
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "job_link",
  "rep": false,
  "type": "text",
  "label": "لينك الإعلان",
  "opts": []
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "job_deadline",
  "rep": false,
  "type": "month",
  "label": "آخر ميعاد للتقديم",
  "opts": []
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "job_keywords",
  "rep": false,
  "type": "tags",
  "label": "أهم الكلمات اللي في إعلان الوظيفة",
  "opts": []
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "job_fit",
  "rep": false,
  "type": "textarea",
  "label": "ليه انت مناسب للوظيفة دي؟",
  "opts": []
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "markets",
  "rep": false,
  "type": "chips",
  "label": "البلد أو السوق اللي بتحضّر له",
  "opts": [
   [
    "egypt",
    "مصر"
   ],
   [
    "saudi",
    "السعودية"
   ],
   [
    "uae",
    "الإمارات"
   ],
   [
    "qatar",
    "قطر"
   ],
   [
    "kuwait",
    "الكويت"
   ],
   [
    "oman",
    "عمان"
   ],
   [
    "bahrain",
    "البحرين"
   ],
   [
    "uk",
    "بريطانيا"
   ],
   [
    "ie",
    "أيرلندا"
   ],
   [
    "us",
    "أمريكا"
   ],
   [
    "ca",
    "كندا"
   ],
   [
    "de",
    "ألمانيا"
   ],
   [
    "au",
    "أستراليا"
   ],
   [
    "other",
    "بلد تاني"
   ]
  ]
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "market_other",
  "rep": false,
  "type": "text",
  "label": "اسم البلد",
  "opts": []
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "market_city",
  "rep": false,
  "type": "text",
  "label": "مدينة أو منطقة مفضّلة",
  "opts": []
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "gen_roles",
  "rep": false,
  "type": "chips",
  "label": "نوع الوظايف اللي بتدوّر عليها",
  "opts": [
   [
    "intern",
    "امتياز / Intern"
   ],
   [
    "resident",
    "طبيب مقيم / Resident"
   ],
   [
    "registrar",
    "Registrar"
   ],
   [
    "specialist",
    "أخصائي / Specialist"
   ],
   [
    "consultant",
    "استشاري / Consultant"
   ],
   [
    "gp",
    "طبيب عام / GP"
   ],
   [
    "rmo",
    "RMO"
   ],
   [
    "research",
    "بحث / زمالة أكاديمية"
   ]
  ]
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "gen_settings",
  "rep": false,
  "type": "chips",
  "label": "نوع جهة العمل",
  "opts": [
   [
    "gov",
    "حكومي"
   ],
   [
    "private",
    "خاص"
   ],
   [
    "university",
    "جامعي / تعليمي"
   ],
   [
    "ngo",
    "منظمات / NGOs"
   ],
   [
    "tele",
    "عن بُعد / Telemedicine"
   ]
  ]
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "gen_focus",
  "rep": false,
  "type": "textarea",
  "label": "إيه أهم حاجة عايز السيرة الذاتية تبرزها؟",
  "opts": []
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "cv_lang",
  "rep": false,
  "type": "radio",
  "label": "لغة السيرة الذاتية",
  "opts": [
   [
    "en",
    "إنجليزي"
   ],
   [
    "ar",
    "عربي"
   ],
   [
    "both",
    "النسختين"
   ]
  ]
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "cv_format",
  "rep": false,
  "type": "radio",
  "label": "شكل السيرة الذاتية",
  "opts": [
   [
    "chrono",
    "زمني (Chronological)"
   ],
   [
    "competency",
    "مبني على الكفاءات"
   ],
   [
    "academic",
    "أكاديمي / بحثي"
   ]
  ]
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "cv_pages",
  "rep": false,
  "type": "radio",
  "label": "الطول المتوقع",
  "opts": [
   [
    "1",
    "صفحة واحدة"
   ],
   [
    "2",
    "صفحتين"
   ],
   [
    "3",
    "٣ صفحات أو أكتر"
   ],
   [
    "unsure",
    "مش متأكد — اختار انت الأنسب"
   ]
  ]
 },
 {
  "sec": "goal",
  "secTitle": "هدف السيرة الذاتية",
  "id": "cv_deadline",
  "rep": false,
  "type": "date",
  "label": "محتاج السيرة الذاتية امتى؟",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "full_name_en",
  "rep": false,
  "type": "text",
  "label": "الاسم الكامل (بالإنجليزي)",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "full_name_ar",
  "rep": false,
  "type": "text",
  "label": "الاسم بالعربي",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "title_prefix",
  "rep": false,
  "type": "select",
  "label": "اللقب",
  "opts": [
   [
    "dr",
    "Dr."
   ],
   [
    "prof",
    "Prof."
   ],
   [
    "none",
    "من غير لقب"
   ]
  ]
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "gender",
  "rep": false,
  "type": "select",
  "label": "النوع",
  "opts": [
   [
    "male",
    "ذكر"
   ],
   [
    "female",
    "أنثى"
   ]
  ]
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "dob",
  "rep": false,
  "type": "date",
  "label": "تاريخ الميلاد",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "nationality",
  "rep": false,
  "type": "text",
  "label": "الجنسية",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "marital_status",
  "rep": false,
  "type": "select",
  "label": "الحالة الاجتماعية",
  "opts": [
   [
    "single",
    "أعزب / Single"
   ],
   [
    "married",
    "متزوج / Married"
   ],
   [
    "other",
    "غير ذلك"
   ],
   [
    "skip",
    "مش عايز أذكرها"
   ]
  ]
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "city",
  "rep": false,
  "type": "text",
  "label": "المدينة / المحافظة",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "country",
  "rep": false,
  "type": "text",
  "label": "البلد",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "address",
  "rep": false,
  "type": "text",
  "label": "العنوان (اختياري)",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "phone",
  "rep": false,
  "type": "text",
  "label": "رقم الموبايل / واتساب",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "email",
  "rep": false,
  "type": "text",
  "label": "الإيميل",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "linkedin",
  "rep": false,
  "type": "text",
  "label": "لينك LinkedIn",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "scholar",
  "rep": false,
  "type": "text",
  "label": "Google Scholar أو ORCID",
  "opts": []
 },
 {
  "sec": "personal",
  "secTitle": "البيانات الشخصية",
  "id": "photo",
  "rep": false,
  "type": "photo",
  "label": "صورة شخصية",
  "opts": []
 },
 {
  "sec": "status",
  "secTitle": "الوضع المهني الحالي",
  "id": "career_stage",
  "rep": false,
  "type": "select",
  "label": "انت دلوقتي في أنهي مرحلة؟",
  "opts": [
   [
    "student",
    "طالب طب (لسه متخرجتش)"
   ],
   [
    "intern",
    "طبيب امتياز / Intern"
   ],
   [
    "resident",
    "طبيب مقيم / Resident"
   ],
   [
    "registrar",
    "Registrar / نائب"
   ],
   [
    "specialist",
    "أخصائي / Specialist"
   ],
   [
    "consultant",
    "استشاري / Consultant"
   ],
   [
    "gp",
    "طبيب عام / GP"
   ],
   [
    "nonpracticing",
    "متخرج ومش بممارس حاليًا"
   ]
  ]
 },
 {
  "sec": "status",
  "secTitle": "الوضع المهني الحالي",
  "id": "specialty",
  "rep": false,
  "type": "text",
  "label": "التخصص (بالإنجليزي)",
  "opts": []
 },
 {
  "sec": "status",
  "secTitle": "الوضع المهني الحالي",
  "id": "subspecialty",
  "rep": false,
  "type": "text",
  "label": "التخصص الدقيق",
  "opts": []
 },
 {
  "sec": "status",
  "secTitle": "الوضع المهني الحالي",
  "id": "years_experience",
  "rep": false,
  "type": "select",
  "label": "سنين الخبرة بعد التخرج",
  "opts": [
   [
    "0",
    "أقل من سنة"
   ],
   [
    "1-2",
    "سنة – سنتين"
   ],
   [
    "3-5",
    "٣ – ٥ سنين"
   ],
   [
    "6-10",
    "٦ – ١٠ سنين"
   ],
   [
    "10+",
    "أكتر من ١٠ سنين"
   ]
  ]
 },
 {
  "sec": "status",
  "secTitle": "الوضع المهني الحالي",
  "id": "current_employer",
  "rep": false,
  "type": "text",
  "label": "جهة العمل الحالية",
  "opts": []
 },
 {
  "sec": "status",
  "secTitle": "الوضع المهني الحالي",
  "id": "current_role",
  "rep": false,
  "type": "text",
  "label": "مسمى وظيفتك الحالي (بالإنجليزي)",
  "opts": []
 },
 {
  "sec": "status",
  "secTitle": "الوضع المهني الحالي",
  "id": "current_since",
  "rep": false,
  "type": "month",
  "label": "بقالك فيها من امتى؟",
  "opts": []
 },
 {
  "sec": "status",
  "secTitle": "الوضع المهني الحالي",
  "id": "notice_period",
  "rep": false,
  "type": "text",
  "label": "مدة الإشعار عندك (Notice period)",
  "opts": []
 },
 {
  "sec": "status",
  "secTitle": "الوضع المهني الحالي",
  "id": "relocate",
  "rep": false,
  "type": "radio",
  "label": "مستعد تنتقل للعمل في بلد تاني؟",
  "opts": [
   [
    "yes",
    "أيوه"
   ],
   [
    "maybe",
    "حسب الفرصة"
   ],
   [
    "no",
    "لا"
   ]
  ]
 },
 {
  "sec": "status",
  "secTitle": "الوضع المهني الحالي",
  "id": "visa_status",
  "rep": false,
  "type": "text",
  "label": "وضع الإقامة / التأشيرة",
  "opts": []
 },
 {
  "sec": "education",
  "secTitle": "التعليم",
  "id": "education",
  "rep": true,
  "item": "درجة",
  "subs": [
   {
    "k": "degree",
    "label": "الدرجة",
    "type": "select"
   },
   {
    "k": "degree_other",
    "label": "اسم الدرجة",
    "type": "text"
   },
   {
    "k": "university",
    "label": "الجامعة (بالإنجليزي)",
    "type": "text"
   },
   {
    "k": "faculty",
    "label": "الكلية",
    "type": "text"
   },
   {
    "k": "edu_country",
    "label": "البلد",
    "type": "text"
   },
   {
    "k": "year_from",
    "label": "من سنة",
    "type": "year"
   },
   {
    "k": "year_to",
    "label": "إلى سنة (التخرج)",
    "type": "year"
   },
   {
    "k": "grade",
    "label": "التقدير أو المعدل",
    "type": "text"
   },
   {
    "k": "edu_notes",
    "label": "ملاحظات",
    "type": "textarea"
   }
  ]
 },
 {
  "sec": "internship",
  "secTitle": "سنة الامتياز",
  "id": "intern_hospital",
  "rep": false,
  "type": "text",
  "label": "المستشفى",
  "opts": []
 },
 {
  "sec": "internship",
  "secTitle": "سنة الامتياز",
  "id": "intern_university",
  "rep": false,
  "type": "text",
  "label": "الجامعة / الجهة",
  "opts": []
 },
 {
  "sec": "internship",
  "secTitle": "سنة الامتياز",
  "id": "intern_from",
  "rep": false,
  "type": "month",
  "label": "من",
  "opts": []
 },
 {
  "sec": "internship",
  "secTitle": "سنة الامتياز",
  "id": "intern_to",
  "rep": false,
  "type": "month",
  "label": "إلى",
  "opts": []
 },
 {
  "sec": "internship",
  "secTitle": "سنة الامتياز",
  "id": "rotations",
  "rep": true,
  "item": "قسم",
  "subs": [
   {
    "k": "dept",
    "label": "القسم (بالإنجليزي)",
    "type": "text"
   },
   {
    "k": "weeks",
    "label": "المدة",
    "type": "text"
   },
   {
    "k": "rot_hospital",
    "label": "المستشفى",
    "type": "text"
   }
  ]
 },
 {
  "sec": "experience",
  "secTitle": "الخبرة العملية",
  "id": "experience",
  "rep": true,
  "item": "خبرة",
  "subs": [
   {
    "k": "role_en",
    "label": "المسمى الوظيفي (بالإنجليزي)",
    "type": "text"
   },
   {
    "k": "org_en",
    "label": "الجهة / المستشفى",
    "type": "text"
   },
   {
    "k": "department",
    "label": "القسم",
    "type": "text"
   },
   {
    "k": "exp_location",
    "label": "البلد والمدينة",
    "type": "text"
   },
   {
    "k": "exp_type",
    "label": "نوع العمل",
    "type": "select"
   },
   {
    "k": "exp_from",
    "label": "من",
    "type": "month"
   },
   {
    "k": "exp_to",
    "label": "إلى",
    "type": "month"
   },
   {
    "k": "exp_current",
    "label": "لسه شغال هنا",
    "type": "toggle"
   },
   {
    "k": "duties",
    "label": "أهم اللي كنت بتعمله",
    "type": "textarea"
   },
   {
    "k": "patients",
    "label": "عدد المرضى أو الأسرّة تحت إشرافك",
    "type": "text"
   },
   {
    "k": "procedures",
    "label": "إجراءات عملتها في المكان ده",
    "type": "tags"
   },
   {
    "k": "emr",
    "label": "أنظمة السجلات اللي استخدمتها",
    "type": "text"
   },
   {
    "k": "reason",
    "label": "سبب ترك المكان (اختياري)",
    "type": "text"
   }
  ]
 },
 {
  "sec": "certificates",
  "secTitle": "الشهادات العلمية والتدريبات",
  "id": "certificates",
  "rep": true,
  "item": "شهادة",
  "subs": [
   {
    "k": "cert_name",
    "label": "اسم الشهادة أو التدريب (بالإنجليزي)",
    "type": "text"
   },
   {
    "k": "cert_issuer",
    "label": "الجهة المانحة",
    "type": "text"
   },
   {
    "k": "cert_type",
    "label": "النوع",
    "type": "select"
   },
   {
    "k": "cert_date",
    "label": "تاريخ الحصول عليها",
    "type": "month"
   },
   {
    "k": "cert_duration",
    "label": "المدة",
    "type": "text"
   },
   {
    "k": "cert_hours",
    "label": "عدد الساعات أو نقاط CME",
    "type": "text"
   },
   {
    "k": "cert_id",
    "label": "رقم الشهادة",
    "type": "text"
   },
   {
    "k": "cert_link",
    "label": "لينك الشهادة (لو موجود)",
    "type": "text"
   },
   {
    "k": "cert_details",
    "label": "تفاصيل تفتكرها مهمة",
    "type": "textarea"
   },
   {
    "k": "cert_show",
    "label": "تظهر في السيرة الذاتية",
    "type": "toggle"
   }
  ]
 },
 {
  "sec": "licensing",
  "secTitle": "الترخيص والامتحانات",
  "id": "syndicate",
  "rep": false,
  "type": "radio",
  "label": "نقابة الأطباء (مصر)",
  "opts": [
   [
    "member",
    "مسجل"
   ],
   [
    "pending",
    "التسجيل جاري"
   ],
   [
    "no",
    "مش مسجل"
   ],
   [
    "na",
    "مش مصري / مش مطلوب"
   ]
  ]
 },
 {
  "sec": "licensing",
  "secTitle": "الترخيص والامتحانات",
  "id": "syndicate_no",
  "rep": false,
  "type": "text",
  "label": "رقم العضوية",
  "opts": []
 },
 {
  "sec": "licensing",
  "secTitle": "الترخيص والامتحانات",
  "id": "syndicate_year",
  "rep": false,
  "type": "year",
  "label": "سنة التسجيل",
  "opts": []
 },
 {
  "sec": "licensing",
  "secTitle": "الترخيص والامتحانات",
  "id": "moh_license",
  "rep": false,
  "type": "radio",
  "label": "ترخيص وزارة الصحة / مزاولة المهنة",
  "opts": [
   [
    "active",
    "ساري"
   ],
   [
    "pending",
    "قيد الإصدار"
   ],
   [
    "no",
    "لا"
   ]
  ]
 },
 {
  "sec": "licensing",
  "secTitle": "الترخيص والامتحانات",
  "id": "moh_no",
  "rep": false,
  "type": "text",
  "label": "رقم الترخيص",
  "opts": []
 },
 {
  "sec": "licensing",
  "secTitle": "الترخيص والامتحانات",
  "id": "moh_expiry",
  "rep": false,
  "type": "month",
  "label": "تاريخ الانتهاء",
  "opts": []
 },
 {
  "sec": "licensing",
  "secTitle": "الترخيص والامتحانات",
  "id": "exams",
  "rep": true,
  "item": "امتحان",
  "subs": [
   {
    "k": "exam",
    "label": "الامتحان / الترخيص",
    "type": "select"
   },
   {
    "k": "exam_other",
    "label": "اسم الامتحان",
    "type": "text"
   },
   {
    "k": "exam_status",
    "label": "الحالة",
    "type": "select"
   },
   {
    "k": "exam_score",
    "label": "الدرجة أو النتيجة",
    "type": "text"
   },
   {
    "k": "exam_date",
    "label": "تاريخ الامتحان",
    "type": "month"
   },
   {
    "k": "exam_notes",
    "label": "ملاحظات",
    "type": "text"
   }
  ]
 },
 {
  "sec": "licensing",
  "secTitle": "الترخيص والامتحانات",
  "id": "other_licenses",
  "rep": true,
  "item": "ترخيص",
  "subs": [
   {
    "k": "lic_body",
    "label": "الجهة (GMC / DHA / SCFHS …)",
    "type": "text"
   },
   {
    "k": "lic_no",
    "label": "الرقم",
    "type": "text"
   },
   {
    "k": "lic_status",
    "label": "الحالة",
    "type": "select"
   },
   {
    "k": "lic_expiry",
    "label": "تاريخ الانتهاء",
    "type": "month"
   }
  ]
 },
 {
  "sec": "licensing",
  "secTitle": "الترخيص والامتحانات",
  "id": "memberships",
  "rep": true,
  "item": "عضوية",
  "subs": [
   {
    "k": "society",
    "label": "اسم الجمعية أو الهيئة",
    "type": "text"
   },
   {
    "k": "member_since",
    "label": "عضو من سنة",
    "type": "year"
   },
   {
    "k": "member_type",
    "label": "نوع العضوية",
    "type": "select"
   }
  ]
 },
 {
  "sec": "skills",
  "secTitle": "المهارات",
  "id": "clinical",
  "rep": false,
  "type": "tags",
  "label": "مهارات إكلينيكية",
  "opts": []
 },
 {
  "sec": "skills",
  "secTitle": "المهارات",
  "id": "procedures_skill",
  "rep": false,
  "type": "tags",
  "label": "إجراءات بتعملها بثقة",
  "opts": []
 },
 {
  "sec": "skills",
  "secTitle": "المهارات",
  "id": "diagnostics",
  "rep": false,
  "type": "tags",
  "label": "تشخيص وتفسير",
  "opts": []
 },
 {
  "sec": "skills",
  "secTitle": "المهارات",
  "id": "technical",
  "rep": false,
  "type": "tags",
  "label": "مهارات تقنية",
  "opts": []
 },
 {
  "sec": "skills",
  "secTitle": "المهارات",
  "id": "soft",
  "rep": false,
  "type": "tags",
  "label": "مهارات شخصية وإدارية",
  "opts": []
 },
 {
  "sec": "languages",
  "secTitle": "اللغات",
  "id": "languages",
  "rep": true,
  "item": "لغة",
  "subs": [
   {
    "k": "lang",
    "label": "اللغة",
    "type": "text"
   },
   {
    "k": "level",
    "label": "المستوى",
    "type": "select"
   },
   {
    "k": "cert",
    "label": "امتحان معتمد",
    "type": "text"
   },
   {
    "k": "score",
    "label": "الدرجة",
    "type": "text"
   },
   {
    "k": "lang_date",
    "label": "تاريخ الامتحان",
    "type": "month"
   }
  ]
 },
 {
  "sec": "research",
  "secTitle": "الأبحاث والمنشورات",
  "id": "research",
  "rep": true,
  "item": "بحث",
  "subs": [
   {
    "k": "res_title",
    "label": "عنوان البحث (بالإنجليزي)",
    "type": "text"
   },
   {
    "k": "res_type",
    "label": "النوع",
    "type": "select"
   },
   {
    "k": "res_venue",
    "label": "المجلة أو المؤتمر",
    "type": "text"
   },
   {
    "k": "res_year",
    "label": "السنة",
    "type": "year"
   },
   {
    "k": "res_authors",
    "label": "المؤلفون",
    "type": "text"
   },
   {
    "k": "res_role",
    "label": "دورك",
    "type": "select"
   },
   {
    "k": "res_doi",
    "label": "DOI أو PMID",
    "type": "text"
   },
   {
    "k": "res_link",
    "label": "لينك",
    "type": "text"
   },
   {
    "k": "res_details",
    "label": "ملخص في سطرين",
    "type": "textarea"
   }
  ]
 },
 {
  "sec": "activities",
  "secTitle": "أنشطة وإنجازات",
  "id": "activities",
  "rep": true,
  "item": "نشاط",
  "subs": [
   {
    "k": "act_kind",
    "label": "النوع",
    "type": "select"
   },
   {
    "k": "act_title",
    "label": "العنوان",
    "type": "text"
   },
   {
    "k": "act_org",
    "label": "الجهة",
    "type": "text"
   },
   {
    "k": "act_from",
    "label": "من سنة",
    "type": "year"
   },
   {
    "k": "act_to",
    "label": "إلى سنة",
    "type": "year"
   },
   {
    "k": "act_details",
    "label": "تفاصيل والنتيجة",
    "type": "textarea"
   }
  ]
 },
 {
  "sec": "summary",
  "secTitle": "الملخص المهني",
  "id": "summary_text",
  "rep": false,
  "type": "textarea",
  "label": "عرّفني بنفسك في فقرة",
  "opts": []
 },
 {
  "sec": "summary",
  "secTitle": "الملخص المهني",
  "id": "gen_summary_btn",
  "rep": false,
  "type": "action",
  "label": "اقترح لي مسودة من البيانات اللي فوق",
  "opts": []
 },
 {
  "sec": "referees",
  "secTitle": "المراجع (References)",
  "id": "referees",
  "rep": true,
  "item": "مرجع",
  "subs": [
   {
    "k": "ref_name",
    "label": "الاسم",
    "type": "text"
   },
   {
    "k": "ref_title",
    "label": "المسمى والدرجة",
    "type": "text"
   },
   {
    "k": "ref_org",
    "label": "الجهة",
    "type": "text"
   },
   {
    "k": "ref_rel",
    "label": "علاقته بيك",
    "type": "text"
   },
   {
    "k": "ref_email",
    "label": "الإيميل",
    "type": "text"
   },
   {
    "k": "ref_phone",
    "label": "التليفون",
    "type": "text"
   },
   {
    "k": "ref_ok",
    "label": "خدت موافقته إنه يبقى مرجع",
    "type": "toggle"
   }
  ]
 },
 {
  "sec": "notes",
  "secTitle": "ملاحظات ليّا",
  "id": "contact_pref",
  "rep": false,
  "type": "radio",
  "label": "تحب نتواصل إزاي؟",
  "opts": [
   [
    "whatsapp",
    "واتساب"
   ],
   [
    "call",
    "مكالمة"
   ],
   [
    "email",
    "إيميل"
   ]
  ]
 },
 {
  "sec": "notes",
  "secTitle": "ملاحظات ليّا",
  "id": "hide_list",
  "rep": false,
  "type": "textarea",
  "label": "حاجات مش عايزها تظهر في السيرة الذاتية",
  "opts": []
 },
 {
  "sec": "notes",
  "secTitle": "ملاحظات ليّا",
  "id": "extra_notes",
  "rep": false,
  "type": "textarea",
  "label": "أي حاجة تانية",
  "opts": []
 }
];
