export const MOCK_TEST_DURATION_SECONDS = 20 * 60;

export const mockTestQuestions = [
  // CATEGORY 1: GENERAL KNOWLEDGE
  {
    id: 1,
    category: "General Knowledge",
    question: {
      en: "What is the capital of India?",
      hi: "भारत की राजधानी क्या है?",
    },
    options: [
      { id: "A", en: "Mumbai", hi: "मुंबई" },
      { id: "B", en: "New Delhi", hi: "नई दिल्ली" },
      { id: "C", en: "Kolkata", hi: "कोलकाता" },
      { id: "D", en: "Chennai", hi: "चेन्नई" },
    ],
    correctAnswer: "B",
    marks: 1,
  },
  {
    id: 2,
    category: "General Knowledge",
    question: {
      en: "When did the Constitution of India come into effect?",
      hi: "भारत का संविधान कब लागू हुआ था?",
    },
    options: [
      { id: "A", en: "15 August 1947", hi: "15 August 1947" },
      { id: "B", en: "26 January 1950", hi: "26 January 1950" },
      { id: "C", en: "2 October 1950", hi: "2 October 1950" },
      { id: "D", en: "26 November 1949", hi: "26 November 1949" },
    ],
    correctAnswer: "B",
    marks: 1,
  },
  {
    id: 3,
    category: "General Knowledge",
    question: {
      en: "How many states are there in India?",
      hi: "भारत में कुल कितने राज्य हैं?",
    },
    options: [
      { id: "A", en: "27", hi: "27" },
      { id: "B", en: "28", hi: "28" },
      { id: "C", en: "29", hi: "29" },
      { id: "D", en: "30", hi: "30" },
    ],
    correctAnswer: "B",
    marks: 1,
  },
  {
    id: 4,
    category: "General Knowledge",
    question: {
      en: "What is the national animal of India?",
      hi: "भारत का राष्ट्रीय पशु कौन है?",
    },
    options: [
      { id: "A", en: "Lion", hi: "शेर" },
      { id: "B", en: "Elephant", hi: "हाथी" },
      { id: "C", en: "Tiger", hi: "बाघ" },
      { id: "D", en: "Leopard", hi: "तेंदुआ" },
    ],
    correctAnswer: "C",
    marks: 1,
  },

  // CATEGORY 2: REASONING & APTITUDE
  {
    id: 5,
    category: "Reasoning & Aptitude",
    question: {
      en: "What is the next number? 2, 4, 8, 16, ?",
      hi: "अगली संख्या क्या होगी? 2, 4, 8, 16, ?",
    },
    options: [
      { id: "A", en: "24", hi: "24" },
      { id: "B", en: "30", hi: "30" },
      { id: "C", en: "32", hi: "32" },
      { id: "D", en: "36", hi: "36" },
    ],
    correctAnswer: "C",
    marks: 1,
  },
  {
    id: 6,
    category: "Reasoning & Aptitude",
    question: {
      en: "If CAT is coded as DBU, how will DOG be coded?",
      hi: "यदि CAT को DBU लिखा जाता है, तो DOG को कैसे लिखेंगे?",
    },
    options: [
      { id: "A", en: "EPH", hi: "EPH" },
      { id: "B", en: "EOG", hi: "EOG" },
      { id: "C", en: "FPH", hi: "FPH" },
      { id: "D", en: "DPH", hi: "DPH" },
    ],
    correctAnswer: "A",
    marks: 1,
  },
  {
    id: 7,
    category: "Reasoning & Aptitude",
    question: {
      en: "Which one is different?",
      hi: "इनमें से अलग कौन है?",
    },
    options: [
      { id: "A", en: "Apple", hi: "सेब" },
      { id: "B", en: "Mango", hi: "आम" },
      { id: "C", en: "Banana", hi: "केला" },
      { id: "D", en: "Potato", hi: "आलू" },
    ],
    correctAnswer: "D",
    marks: 1,
  },
  {
    id: 8,
    category: "Reasoning & Aptitude",
    question: {
      en: "A person walks 5 km north and then turns right. Which direction is he facing?",
      hi: "एक व्यक्ति उत्तर दिशा में 5 km चलता है और फिर दाईं ओर मुड़ता है। अब वह किस दिशा में जा रहा है?",
    },
    options: [
      { id: "A", en: "West", hi: "पश्चिम" },
      { id: "B", en: "East", hi: "पूर्व" },
      { id: "C", en: "South", hi: "दक्षिण" },
      { id: "D", en: "North", hi: "उत्तर" },
    ],
    correctAnswer: "B",
    marks: 1,
  },

  // CATEGORY 3: BASIC MATHEMATICS
  {
    id: 9,
    category: "Basic Mathematics",
    question: {
      en: "What is 20% of 500?",
      hi: "500 का 20% कितना होगा?",
    },
    options: [
      { id: "A", en: "50", hi: "50" },
      { id: "B", en: "75", hi: "75" },
      { id: "C", en: "100", hi: "100" },
      { id: "D", en: "150", hi: "150" },
    ],
    correctAnswer: "C",
    marks: 1,
  },
  {
    id: 10,
    category: "Basic Mathematics",
    question: {
      en: "What is the average of 10, 20, 30 and 40?",
      hi: "10, 20, 30, 40 का औसत कितना है?",
    },
    options: [
      { id: "A", en: "20", hi: "20" },
      { id: "B", en: "25", hi: "25" },
      { id: "C", en: "30", hi: "30" },
      { id: "D", en: "35", hi: "35" },
    ],
    correctAnswer: "B",
    marks: 1,
  },
  {
    id: 11,
    category: "Basic Mathematics",
    question: {
      en: "An item is purchased for ₹800 and sold for ₹1,000. What is the profit?",
      hi: "एक वस्तु ₹800 में खरीदी और ₹1,000 में बेची गई। लाभ कितना है?",
    },
    options: [
      { id: "A", en: "₹100", hi: "₹100" },
      { id: "B", en: "₹150", hi: "₹150" },
      { id: "C", en: "₹200", hi: "₹200" },
      { id: "D", en: "₹250", hi: "₹250" },
    ],
    correctAnswer: "C",
    marks: 1,
  },
  {
    id: 12,
    category: "Basic Mathematics",
    question: {
      en: "Which ratio is equivalent to 2:4?",
      hi: "2:4 का अनुपात किसके बराबर है?",
    },
    options: [
      { id: "A", en: "1:2", hi: "1:2" },
      { id: "B", en: "2:3", hi: "2:3" },
      { id: "C", en: "3:4", hi: "3:4" },
      { id: "D", en: "4:5", hi: "4:5" },
    ],
    correctAnswer: "A",
    marks: 1,
  },

  // CATEGORY 4: COMPUTER KNOWLEDGE
  {
    id: 13,
    category: "Computer Knowledge",
    question: {
      en: "Which component is known as the brain of a computer?",
      hi: "कंप्यूटर का मस्तिष्क किसे कहा जाता है?",
    },
    options: [
      { id: "A", en: "Monitor", hi: "Monitor" },
      { id: "B", en: "Keyboard", hi: "Keyboard" },
      { id: "C", en: "CPU", hi: "CPU" },
      { id: "D", en: "Mouse", hi: "Mouse" },
    ],
    correctAnswer: "C",
    marks: 1,
  },
  {
    id: 14,
    category: "Computer Knowledge",
    question: {
      en: "Which function is used to add numbers in MS Excel?",
      hi: "MS Excel में किसी संख्या का योग करने के लिए कौन-सा Function इस्तेमाल होता है?",
    },
    options: [
      { id: "A", en: "COUNT", hi: "COUNT" },
      { id: "B", en: "SUM", hi: "SUM" },
      { id: "C", en: "MAX", hi: "MAX" },
      { id: "D", en: "MIN", hi: "MIN" },
    ],
    correctAnswer: "B",
    marks: 1,
  },
  {
    id: 15,
    category: "Computer Knowledge",
    question: {
      en: "Which keyboard shortcut is used to copy?",
      hi: "Copy करने के लिए कौन-सा Keyboard Shortcut इस्तेमाल होता है?",
    },
    options: [
      { id: "A", en: "Ctrl + X", hi: "Ctrl + X" },
      { id: "B", en: "Ctrl + V", hi: "Ctrl + V" },
      { id: "C", en: "Ctrl + C", hi: "Ctrl + C" },
      { id: "D", en: "Ctrl + Z", hi: "Ctrl + Z" },
    ],
    correctAnswer: "C",
    marks: 1,
  },
  {
    id: 16,
    category: "Computer Knowledge",
    question: {
      en: "What is the main purpose of phishing?",
      hi: "Phishing का मुख्य उद्देश्य क्या होता है?",
    },
    options: [
      { id: "A", en: "Increase computer speed", hi: "कंप्यूटर की गति बढ़ाना" },
      { id: "B", en: "Steal personal information", hi: "व्यक्तिगत जानकारी चुराना" },
      { id: "C", en: "Organize files", hi: "फाइलें व्यवस्थित करना" },
      { id: "D", en: "Update software", hi: "सॉफ्टवेयर अपडेट करना" },
    ],
    correctAnswer: "B",
    marks: 1,
  },

  // CATEGORY 5: MANAGEMENT & HEALTH SCHEME AWARENESS
  {
    id: 17,
    category: "Management & Health Scheme Awareness",
    question: {
      en: "What is a primary responsibility of a District Manager?",
      hi: "एक District Manager की मुख्य जिम्मेदारी क्या होती है?",
    },
    options: [
      { id: "A", en: "Work only on personal tasks", hi: "केवल व्यक्तिगत काम करना" },
      {
        id: "B",
        en: "Monitor and coordinate district-level activities",
        hi: "जिला स्तर पर कार्यों की निगरानी और समन्वय करना",
      },
      { id: "C", en: "Only perform data entry", hi: "केवल डेटा एंट्री करना" },
      { id: "D", en: "Only manage holidays", hi: "केवल छुट्टियों का प्रबंधन करना" },
    ],
    correctAnswer: "B",
    marks: 1,
  },
  {
    id: 18,
    category: "Management & Health Scheme Awareness",
    question: {
      en: "What is the primary objective of Ayushman Bharat PM-JAY?",
      hi: "आयुष्मान भारत PM-JAY योजना का मुख्य उद्देश्य क्या है?",
    },
    options: [
      { id: "A", en: "Provide agricultural loans", hi: "कृषि ऋण देना" },
      {
        id: "B",
        en: "Provide hospitalization health coverage to eligible families",
        hi: "पात्र परिवारों को अस्पताल में भर्ती संबंधी स्वास्थ्य कवर प्रदान करना",
      },
      { id: "C", en: "Provide education", hi: "शिक्षा प्रदान करना" },
      { id: "D", en: "Provide employment training", hi: "रोजगार प्रशिक्षण देना" },
    ],
    correctAnswer: "B",
    marks: 1,
  },
  {
    id: 19,
    category: "Management & Health Scheme Awareness",
    question: {
      en: "What is an effective way to increase health awareness in an area?",
      hi: "किसी क्षेत्र में स्वास्थ्य जागरूकता बढ़ाने का सबसे अच्छा तरीका क्या है?",
    },
    options: [
      {
        id: "A",
        en: "Community awareness campaigns",
        hi: "सामुदायिक जागरूकता अभियान",
      },
      { id: "B", en: "Hide information", hi: "जानकारी छिपाना" },
      { id: "C", en: "Avoid contacting people", hi: "लोगों से संपर्क न करना" },
      { id: "D", en: "Only sit in the office", hi: "केवल कार्यालय में बैठना" },
    ],
    correctAnswer: "A",
    marks: 1,
  },
  {
    id: 20,
    category: "Management & Health Scheme Awareness",
    question: {
      en: "What should a District Manager do to track the progress of a government project?",
      hi: "किसी सरकारी परियोजना की प्रगति जानने के लिए District Manager को क्या करना चाहिए?",
    },
    options: [
      {
        id: "A",
        en: "Prepare reports without verification",
        hi: "बिना जाँच रिपोर्ट बनाना",
      },
      {
        id: "B",
        en: "Conduct regular monitoring and data review",
        hi: "नियमित Monitoring और Data Review करना",
      },
      { id: "C", en: "Stop all activities", hi: "सभी गतिविधियाँ रोक देना" },
      {
        id: "D",
        en: "Depend only on verbal information",
        hi: "केवल मौखिक जानकारी पर निर्भर रहना",
      },
    ],
    correctAnswer: "B",
    marks: 1,
  },
];
