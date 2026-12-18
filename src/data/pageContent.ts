// Text for the About, What we do and QET course pages.
// Edit wording here only. Page layout lives in src/pages.

export interface TextSection {
  heading: string;
  paragraphs: string[];
}

export interface Founder {
  name: string;
  qualification: string;
  paragraphs: string[];
}

export const ABOUT = {
  title: "Who are we?",
  who: {
    heading: "Who are we?",
    paragraphs: [
      "Manntattva is the Sipani Group’s philanthropic initiative dedicated to making mental well-being easier to understand and access. We bring together timeless insights into the mind and proven practices from modern psychology to help people find clarity, build resilience, and feel supported through life’s challenges.",
      "Through thoughtful programmes and compassionate care, we’re working to make a healthier mind part of everyday life.",
    ],
  } satisfies TextSection,
  mission: {
    heading: "Our mission",
    paragraphs: [
      "Our mission is to help create a world where emotional well-being is within everyone’s reach. We believe every person has the potential to grow, heal, and thrive—and that compassionate support can help bring that strength to the surface.",
      "Through accessible counselling, thoughtful programmes, and evidence-based care, we aim to make it easier for people to understand themselves, navigate life’s challenges, and live with greater confidence and purpose.",
    ],
  } satisfies TextSection,
  // CONFIRM: the client has not written the Vision yet. The page hides this section while it is null.
  vision: null as TextSection | null,
  foundersHeading: "Our founders",
  teamHeading: "Our team of psychologists",
  // Puja Jain and Chinmai Hemanth are shown from their counsellor profiles (API), not from this file.
  founder: {
    name: "Punit Sipani",
    qualification: "MBA, Hult International Business School",
    paragraphs: [
      // CONFIRM: Mr. Sipani must approve this text and the quotation.
      "Mr. Punit Sipani is a well-known and esteemed Bangalore-based businessman. Part of the Board of Directors of the Sipani Group, he has a passion and drive for spirituality and Mental Health. His interest in contributing towards mental health peaked during the COVID period, where he wanted to do something effective to help those around him suffering from deteriorating mental health. He states “I was able to be calm and peaceful because of my spiritual practices”. Supporting Manntattva is his way of providing integrated psychological and mental well-being service to the community and making it accessible to the masses.",
    ],
  } satisfies Founder,
};

export const WHAT_WE_DO = {
  title: "What we do",
  philosophy: {
    heading: "Manntattva",
    paragraphs: [
      "Rooted in the Sanskrit words Mann (mind, heart, and emotional consciousness) and Tattva (essence, truth, and fundamental elements). True emotional well-being is rarely achieved by treating symptoms in isolation; it requires understanding the deeper architecture of the human mind, consciousness, and habitual patterns. Manntattva is an emotional wellness initiative rooted in this philosophy, blending contemporary psychological science with timeless Indian introspective traditions to foster lasting inner clarity, resilience, and self-alignment.",
      "While modern clinical models provide structured tools for emotional regulation and trauma processing, Indian philosophical traditions offer profound insights into self-awareness, attachment, and inner equilibrium. Through this dual lens, emotional challenges are viewed not as permanent personal flaws, but as signals pointing toward unexamined conditioning. Clients are guided to move beyond surface-level symptom management toward sustainable self-mastery, cultivating virtues such as contentment, non-reactiveness, forgiveness, and grounded self-compassion.",
    ],
  } satisfies TextSection,
  offer: {
    heading: "What we offer",
    paragraphs: [
      "We offer Counselling services and Life Enhancement Programme, both aimed at emotional and mental well-being of the clients.",
    ],
  } satisfies TextSection,
  qet: {
    heading: "Quality Enhancement Therapy (QET)",
    paragraphs: [
      "Quality Enhancement Therapy (QET) is an approach that brings together handpicked tools and modules of psychology, along with specific aspects of Indian Psychology.",
      "This approach gives you space to be heard, along with practical ways to understand patterns and try new responses which may help you better. With the help of different tools for different concerns, we let your own goals, culture, beliefs and preferences guide the work. Reflection helps in connecting with our day to day stress and makes room for uncertainty and difficult emotions.",
    ],
  } satisfies TextSection,
  whatIsQet: {
    heading: "What is QET?",
    paragraphs: [
      "Quality Enhancement Therapy (QET) is a values based counselling framework that brings together collaborative problem formulation, exploration of beliefs and the intentional practice of personally meaningful qualities. The aim is to help clients identify one or more qualities that may help in achieving a personal goal, understand the beliefs, emotions, habits and situational barriers that influence their ability to practise these qualities and translate them into small, observable actions. The qualities explored in QET include kindness, patience, awareness, courage, fairness, flexibility, equanimity, and others. The framework follows a six-step process: understanding the concern, developing a shared formulation, identifying a potentially helpful quality, exploring barriers and existing strengths, practising the selected quality through a concrete action, and reviewing the experience to guide further work.",
    ],
  } satisfies TextSection,
  programme: {
    // CONFIRM: the client's text calls this "Mental Health Safety Programme (MHSP)" and
    // also "Life Enhancement Programme (LEP)". Confirm the real name before launch.
    heading: "Mental Health Safety Programme (MHSP)",
    paragraphs: [
      "MHSP- Mental Health Safety Programme (MHSP) is a programme offered by Manntattva, where clients are guided through their life patterns to understand which qualities are to be learned and adopted to help in improving the client’s quality of life. This is, in simple words, a broader version of QET- where QET is concern and emotion specific, LEP is more broader and lifespan based.",
    ],
  } satisfies TextSection,
  whyChooseUs: {
    heading: "What sets us apart? Why choose us?",
    paragraphs: [
      "Rather than offering temporary coping mechanisms, we function as a sanctuary for deep self-inquiry and emotional transformation. Manntattva addresses the root causes of emotional distress—such as chronic overthinking, unresolved relational patterns, emotional reactivity, and burnout—by helping individuals recognize how their internal belief systems shape their lived experiences.",
    ],
  } satisfies TextSection,
};

export const QET_COURSE = {
  title: "Certificate Course in QET",
  introduction: {
    heading: "Introduction to the course",
    paragraphs: [
      "Quality Enhancement Therapy (QET) is a counselling framework that combines collaborative problem formulation, exploration of beliefs and emotions, and the intentional practice of personally meaningful qualities. It focuses not only on behavioural transition necessary for the concern at hand, but also dives deep into the root cause of the concern, especially targeting the irrational beliefs, emotional dysregulation, hindering habits, and suppressed qualities. Hence, QET uses a combination of various reflective tools that combine behavioural, humanistic, and a value-based perspective to psychology. The approach includes techniques selected from CBT, REBT, Karmic Counselling, ACT, amongst various others, depending on client suitability and needs.",
    ],
  } satisfies TextSection,
  needAndScope: {
    heading: "Need and scope",
    paragraphs: [
      "As psychological distress becomes increasingly common among the Indian population, demand is growing for counsellors equipped to address these challenges not only from a behavioural standpoint but also through a value-based approach. By offering in-depth theoretical grounding in behavioural, humanistic, and value-based perspectives, alongside practical training in counselling processes, interventions, and techniques, this certificate course prepares prospective counsellors to meet individuals’ diverse needs across a range of settings.",
      // CONFIRM: the career claims below need client and legal sign-off before launch.
      "Graduates who complete a Certificate Course in QET have access to a wide range of career opportunities and pathways. They may work as QET counsellors in counselling centres or private practices, as school counsellors, as mental health counsellors in hospitals or clinics, or as spiritual counsellors supporting personal growth and transformation. They can also lead MHSP (Mental Health Safety Programme) workshops, seminars, or training sessions, or carry out research in academic settings. Ultimately, the goal is to empower individuals to attain personal, social, psychological, and emotional well-being through an integrated approach that recognizes the interconnectedness of mind, body, and soul. Recognising this substantial need, Manntattva has created a concise course grounded in theoretical psychology and strongly focused on the practical application of psychological skills.",
    ],
  } satisfies TextSection,
};
