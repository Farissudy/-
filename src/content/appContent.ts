/*
Noir Romance / Glassmorphism
- Single source of truth for Faris & Gharam content
*/

export const APP = {
  names: {
    primary: "فارس \u0026 غرام",
    him: "فارس",
    her: "غرام",
    himNick: "فارقوسة",
    herNick: "غراميتو",
  },
  school: "مدرسة WE for Applied Technology (القليوبية)",
  startLoveDate: "24/10/2024", // عدّاد الحب
  keyDates: {
    firstMessage: "10/10/2024",
    firstCall: "14/10/2024",
    firstConfession: "24/10/2024",
    secondConfession: "07/11/2024",
    sheConfessed: "09/11/2024",
  },
  birthdays: {
    her: "15/03/2009",
    him: "09/04/2009",
    note: "غرام أكبر من فارس بـ 24 يوم",
  },
  favoriteLine: "اموت فيكي وانت في لعبايا 😘",
  loverTagline: "من عاشق إلى حبيبته ❤",
  musicPlaylistNote:
    "كل الأغاني تشتغل في الخلفية بالترتيب: نور عيني ← إنت أجمل ← بحبك وحشتيني ← حضن عينيكي ← يا غصن بان — وبعدين من الأول تاني.",
  musicConnectNote: "الأغاني اللي بترابطنا ببعض ❤",
  videoSetTagline: "Capture the happiest moments of your life.",
  videoSetTaglineAr: "التقط أسعد لحظات حياتك.",

  shortMessages: [
    "انت اجمل نعمه في حياتي❤",
    "وجودك بيخلي الدنيا منوره⭐",
    "ملكه قلبي للابد💍",
    "ان محظوظ بوجودك معايا 🥰",
    "وانت عمري كله 💕",
    "وانت نور عيني 😍",
  ],

  bigLetter: {
    pill: "ملكة قلبي",
    title: "رسالة لملكة قلبي… ❤",
    to: 'حبيبتي "غرام".',
    bodyLines: [
      "كل كلمه هنا وكل صوره حطيتها جزء صغير من اللي حاسه بيكي.",
      "انتي مش بس حبيبتي… وانتي بنتي وصحبتي واماني.",
      "هفضل ديما جنبك… وهيفضل حبنا كبير كل يوم عن اللي قبله.",
      "ربنا يخليكي ليا يا أغلى من عمري.",
    ],
    closing: "بحبك يا غرام.. للأبد ❤",
    signature: "— فارس",
  },

  promises: [
    {
      title: "عمري ما هسيبك",
      body: "وعد… مهما حصل." ,
      icon: "🤍",
    },
    {
      title: "هفضل سندِك",
      body: "وهكون جنبك وقت الفرح والزعل." ,
      icon: "🫶",
    },
    {
      title: "أخوكي وأبوكي وابنك وحبيبك",
      body: "يعني ضهرك وأمانك وونسِك." ,
      icon: "🛡️",
    },
    {
      title: "مش هتخلى عنك بسهولة",
      body: "ولا هبص لغيرك نهائي." ,
      icon: "💍",
    },
    {
      title: "هتبطل أي حاجة وحشة",
      body: "عشانك… ومن أجلك." ,
      icon: "🌿",
    },
    {
      title: "وعود غرام",
      body: "مش هتسيبني، مش هتخوني، وهتفضل أختي وأمي وحبيبتي." ,
      icon: "👑",
    },
  ],

  storyTimeline: [
    {
      date: "بداية التعارف",
      subtitle: "في " + "مدرسة WE for Applied Technology (القليوبية)",
      body:
        "اتجمعنا في Team عشان مشروع… ومن هنا بدأت الحكاية.",
    },
    {
      date: "10/10/2024",
      subtitle: "أول رسالة بينا",
      body: "كانت بداية كلام صداقة… بس كان فيها إحساس مختلف.",
    },
    {
      date: "14/10/2024",
      subtitle: "أول مكالمة",
      body: "صوتك وقتها كان بيطمنّي." ,
    },
    {
      date: "24/10/2024",
      subtitle: "أول اعتراف بحبي",
      body: "كان في ظروف… واستنيت، بس قلبي قال لازم أقول.",
    },
    {
      date: "07/11/2024",
      subtitle: "اعترفت تاني",
      body: "لأنك تستاهلي حد يختارك كل يوم." ,
    },
    {
      date: "09/11/2024",
      subtitle: "غرام اعترفت بحبها",
      body: "ومن هنا… بقى فينا وعد ما يتكسرش." ,
    },
  ],

  // Music: files live in public/music/ and map to these titles (see bundledMusic.ts).
  playlist: [
    {
      id: "noor-einy",
      title: "نور عيني",
      artistHint: "(الأغنية اللي بتربطنا)",
      defaultUrl: "",
      moments: ["اللازمة", "الكوبليه اللي بيدخل على طول"],
      isBackground: true,
    },
    {
      id: "enta-agmal",
      title: "إنت أجمل",
      artistHint: "",
      defaultUrl: "",
      moments: ["أجمل لحظة لما تفتكرك"],
    },
    {
      id: "bahbak-wehshtiny",
      title: "بحبك وحشتيني",
      artistHint: "",
      defaultUrl: "",
      moments: ["أول مرة حسّيت إني عايز أسمعها معاكي"],
    },
    {
      id: "hodn-einik",
      title: "حضن عنيكي",
      artistHint: "",
      defaultUrl: "",
      moments: ["المقطع اللي بيقول حضن عينيكي"],
    },
    {
      id: "ya-ghosn-ban",
      title: "يا غصن بان",
      artistHint: "",
      defaultUrl: "",
      moments: ["اللحن اللي بيهدّي الدنيا"],
    },
  ],
} as const;

export type PlaylistItem = (typeof APP.playlist)[number] & {
  isBackground?: boolean;
};
