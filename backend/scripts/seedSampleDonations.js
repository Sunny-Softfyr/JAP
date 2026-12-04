import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB, disconnectDB } from "../config/database.js";
import SampleDonation from "../models/SampleDonation.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const TOTAL_RECORDS = 2500;
const BATCH_SIZE = 500;

const SAMPLE_AMOUNTS = [
  10, 20, 30, 50, 51, 100, 101, 150, 200, 251, 300,
  500, 501, 700, 1000, 1100, 1500, 2000, 2100, 2500, 5000, 5100,
];

const HEALTHCARE_PURPOSES = [
  {
    titleHi: "जरूरतमंद रोगियों के उपचार हेतु",
    title: "For Treatment of Needy Patients",
  },
  {
    titleHi: "कैंसर रोगियों की सहायता हेतु",
    title: "For Support of Cancer Patients",
  },
  {
    titleHi: "हृदय रोगियों के उपचार हेतु",
    title: "For Treatment of Heart Patients",
  },
  {
    titleHi: "गरीब रोगियों के ऑपरेशन हेतु",
    title: "For Surgery of Underprivileged Patients",
  },
  {
    titleHi: "असहाय वृद्ध रोगियों की सहायता हेतु",
    title: "For Support of Helpless Elderly Patients",
  },
  {
    titleHi: "दिव्यांग रोगियों की सहायता हेतु",
    title: "For Support of Differently-Abled Patients",
  },
  {
    titleHi: "जरूरतमंद रोगियों को दवा उपलब्ध कराने हेतु",
    title: "For Providing Medicines to Needy Patients",
  },
  {
    titleHi: "गंभीर रोगियों की चिकित्सा सहायता हेतु",
    title: "For Medical Aid to Critical Patients",
  },
  {
    titleHi: "दुर्घटनाग्रस्त रोगियों के उपचार हेतु",
    title: "For Treatment of Accident Victims",
  },
  {
    titleHi: "निःशुल्क स्वास्थ्य जांच हेतु",
    title: "For Free Health Checkup",
  },
  {
    titleHi: "ग्रामीण चिकित्सा शिविर हेतु",
    title: "For Rural Medical Camp",
  },
  {
    titleHi: "आपातकालीन चिकित्सा सहायता हेतु",
    title: "For Emergency Medical Assistance",
  },
  {
    titleHi: "मातृ एवं शिशु स्वास्थ्य सहायता हेतु",
    title: "For Maternal & Child Health Support",
  },
  {
    titleHi: "मानसिक स्वास्थ्य सहायता हेतु",
    title: "For Mental Health Support",
  },
];

// Culturally diverse fictional Indian-style name pools across all 6 regions
const REGIONAL_NAME_POOLS = [
  {
    region: "North India",
    maleFirst: [
      "Aarav", "Abhinav", "Aditya", "Akash", "Alok", "Aman", "Ankur", "Anurag",
      "Arjun", "Ashish", "Ayush", "Deepak", "Devendra", "Gaurav", "Harsh", "Himanshu",
      "Karan", "Kartik", "Manish", "Mayank", "Mohit", "Nikhil", "Pankaj", "Prashant",
      "Rahul", "Rajeev", "Rishabh", "Rohit", "Saurabh", "Shubham", "Siddharth", "Vivek",
      "Harpreet", "Gurpreet", "Manpreet", "Jaspreet", "Navjot", "Rajinder", "Sukhwinder", "Yuvraj",
    ],
    femaleFirst: [
      "Aakanksha", "Ananya", "Anjali", "Anushka", "Archana", "Bhavna", "Deepika", "Divya",
      "Garima", "Jyoti", "Kajal", "Kavita", "Komal", "kritika", "Madhu", "Meenakshi",
      "Neha", "Nidhi", "Pallavi", "Pooja", "Pragya", "Priya", "Rashmi", "Ritu",
      "Sakshi", "Shalini", "Shikha", "Shruti", "Simran", "Sneha", "Swati", "Vandana",
      "Amrit", "Gurleen", "Harleen", "Jasleen", "Navneet", "Prabhjot", "Ravneet", "Sukhleen",
    ],
    last: [
      "Sharma", "Verma", "Mishra", "Tiwari", "Pandey", "Shukla", "Dubey", "Tripathi",
      "Srivastava", "Sinha", "Jha", "Thakur", "Chauhan", "Rathore", "Rajput", "Yadav",
      "Chaudhary", "Malik", "ahlawat", "Gill", "Sandhu", "Dhillon", "Grewal", "Bhatia",
      "Kapoor", "Khanna", "Malhotra", "Arora", "Rawat", "Bisht", "Negi", "Joshi",
    ],
  },
  {
    region: "South India",
    maleFirst: [
      "Aravind", "Ashwin", "Balaji", "Bharath", "Chaitanya", "Dinesh", "Ganesh", "Gautam",
      "Harish", "Karthik", "Kiran", "Krishna", "Madhav", "Mahesh", "Manoj", "Naveen",
      "Nithin", "Pradeep", "Prakash", "Pranav", "Praveen", "Raghu", "Rakesh", "Ramesh",
      "Rohith", "Sandeep", "Sanjay", "Santosh", "Sathish", "Shankar", "Srinivas", "Sudheer",
      "Suresh", "Tarun", "Varun", "Venkat", "Vignesh", "Vijay", "Vikram", "Vinay",
    ],
    femaleFirst: [
      "Aishwarya", "Anitha", "Ananya", "Aparna", "Archana", "Bhavani", "Deepa", "Devi",
      "Divya", "Gayathri", "Harika", "Janani", "Kalyani", "Kavya", "Keerthi", "Lakshmi",
      "Lavanya", "Madhavi", "Meena", "Nandini", "Nithya", "Padma", "Pavithra", "Poojitha",
      "Pranathi", "Priyanka", "Radha", "Ramya", "Revathi", "Sandhya", "Sangeetha", "Shalini",
      "Shravya", "Sindhu", "Sowmya", "Sridevi", "Swathi", "Vaishnavi", "Vidya", "Yamini",
    ],
    last: [
      "Nair", "Menon", "Pillai", "Kurian", "Varghese", "Iyer", "Iyengar", "Subramanian",
      "Natarajan", "Krishnan", "Sundaram", "Rajan", "Reddy", "Rao", "Naidu", "Sastry",
      "Murthy", "Gowda", "Hegde", "Bhat", "Kulkarni", "Shetty", "Kamath", "Pai",
      "Venkatesh", "Narayanan", "Balasubramanian", "Chandran", "Prasad", "Varma",
    ],
  },
  {
    region: "East India",
    maleFirst: [
      "Abhijit", "Ajoy", "Anirban", "Anupam", "Arindam", "Aritra", "Arnab", "Ashutosh",
      "Bikash", "Biswajit", "Chandan", "Debashis", "Debjit", "Dipankar", "Gourav", "Indrajit",
      "Joydeep", "Kaushik", "Koushik", "Mainak", "Niladri", "Partha", "Prabir", "Pranab",
      "Prasanta", "Prosenjit", "Rajarshi", "Rajib", "Sagnik", "Sandip", "Sanket", "Sayan",
      "Shantanu", "Sourav", "Subhajit", "Subham", "Sudipta", "Suman", "Sumit", "Tapas",
    ],
    femaleFirst: [
      "Ananya", "Anindita", "Ankita", "Arpita", "Barnali", "Bishakha", "Chandreyi", "Debjani",
      "Debolina", "Dipanwita", "Gargi", "Indrani", "Ipsita", "Ishita", "Jayita", "Jhumur",
      "Kakoli", "Koyel", "Lopamudra", "Madhumita", "Maitreyee", "Manisha", "Moumita", "Nandita",
      "Niharika", "Papiya", "Paramita", "Poulomi", "Priyadarshini", "Raima", "Rituparna", "Rupa",
      "Sanchita", "Sangita", "Sarmistha", "Sayantani", "Sharmila", "Sohini", "Sraboni", "Sutapa",
    ],
    last: [
      "Banerjee", "Chatterjee", "Mukherjee", "Bhattacharya", "Ganguly", "Sen", "Das", "Bose",
      "Ghosh", "Dutta", "Roy", "Sarkar", "Mondal", "Biswas", "Chakraborty", "Mazumdar",
      "Mohanty", "Patnaik", "Mishra", "Sahoo", "Behera", "Panda", "Tripathy", "Nayak",
      "Swain", "Dash", "Mahato", "Oraon", "Munda", "Soren",
    ],
  },
  {
    region: "West India",
    maleFirst: [
      "Abhijeet", "Ajinkya", "Akshay", "Amey", "Amol", "Aniket", "Ashutosh", "Atharva",
      "Bhavesh", "Chetan", "Chinmay", "Darshan", "Devang", "Dharmesh", "Gaurang", "Hardik",
      "Harshad", "Hitesh", "Jignesh", "Kedar", "Krunal", "Mandar", "Mayur", "Mihir",
      "Milind", "Nilesh", "Ninad", "Omkar", "Parag", "Parth", "Pranav", "Prasad",
      "Prathamesh", "Rohan", "Ruturaj", "Sagar", "Sanket", "Siddhesh", "Swapnil", "Tejas",
    ],
    femaleFirst: [
      "Aditi", "Aishwarya", "Amruta", "Anagha", "Anjali", "Apoorva", "Ashwini", "Bhakti",
      "Chaitali", "Devika", "Disha", "Foram", "Gauri", "Hemangi", "Jagruti", "Janki",
      "Kalyani", "Ketaki", "Kinnari", "Krutika", "Madhura", "Manasi", "Mayuri", "Mitali",
      "Mugdha", "Namrata", "Neha", "Nidhi", "Pallavi", "Pooja", "Prajakta", "Pranjal",
      "Priyanka", "Riddhi", "Rutuja", "Sayali", "Shraddha", "Snehal", "Sonali", "Vaishali",
    ],
    last: [
      "Patel", "Shah", "Desai", "Mehta", "Parekh", "Modi", "Trivedi", "Dave",
      "Vyas", "Bhatt", "Kulkarni", "Joshi", "Deshpande", "Patil", "Pawar", "Shinde",
      "Jadhav", "More", "Kadam", "Chavan", "Gokhale", "Apte", "Phadke", "Sawant",
      "Naik", "Kamat", "Nadkarni", "Rane", "Bhosale", "Gaikwad",
    ],
  },
  {
    region: "Central India",
    maleFirst: [
      "Abhay", "Adarsh", "Akhilesh", "Anand", "Anil", "Ankit", "Ashok", "Atul",
      "Brajesh", "Chandra", "Deepesh", "Devansh", "Dheeraj", "Dinesh", "Gopal", "Harishankar",
      "Hemant", "Kamlesh", "Kapil", "Kuldeep", "Lalit", "Lokesh", "Mahendra", "Mukesh",
      "Narendra", "Neeraj", "Nitin", "Pawan", "Pradeep", "Pramod", "Pushpendra", "Rajendra",
      "Rakesh", "Ritesh", "Sanjeev", "Satish", "Shailendra", "Shivam", "Sunil", "Yogesh",
    ],
    femaleFirst: [
      "Aarti", "Alka", "Asha", "Babita", "Chanchal", "Deepmala", "Ekta", "Geeta",
      "Hemlata", "Indu", "Kiran", "Kusum", "Lata", "Mamta", "Manju", "Meera",
      "Monika", "Nandini", "Neelam", "Nirmala", "Nisha", "Poonam", "Pratibha", "Preeti",
      "Pushpa", "Radhika", "Rajni", "Ranjana", "Rekha", "Renu", "Sadhna", "Sangita",
      "Sarita", "Seema", "Shashi", "Sheela", "Shobha", "Suman", "Sunita", "Usha",
    ],
    last: [
      "Tiwari", "Dubey", "Shrivastava", "Chaturvedi", "Saxena", "Agrawal", "Jain", "Gupta",
      "Patel", "Sahu", "Verma", "Yadav", "Thakur", "Chouhan", "Baghel", "Bundela",
      "Dwivedi", "Pathak", "Upadhyay", "Purohit", "Khandelwal", "Maheshwari", "Bhardwaj", "Tomar",
      "Parmar", "Solanki", "Markam", "Netam", "Kashyap", "Kurmi",
    ],
  },
  {
    region: "Northeast India",
    maleFirst: [
      "Abhijit", "Ankur", "Arnab", "Arup", "Bhabesh", "Bhaskar", "Bibek", "Bikram",
      "Biraj", "Bishal", "Chandan", "Chiranjib", "Debajit", "Dipak", "Gautam", "Hiren",
      "Jatin", "Jitumoni", "Kamal", "Kishore", "Kunal", "Manab", "Manash", "Mridul",
      "Naba", "Nayan", "Nilutpal", "Pankaj", "Partha", "Pranjal", "Prasanta", "Raktim",
      "Ranjit", "Ripun", "Rituraj", "Rupam", "Samar", "Sanjib", "Subhankar", "Utpal",
    ],
    femaleFirst: [
      "Ananya", "Ankita", "Anupama", "Archana", "Barnali", "Binita", "Bonani", "Chayanika",
      "Debjani", "Deepika", "Dipti", "Gitika", "Himadri", "Juri", "Kabita", "Kakoli",
      "Kalpana", "Karabi", "Kaveri", "Lakshmi", "Madhumita", "Mallika", "Mamoni", "Mitali",
      "Monali", "Monisha", "Nandita", "Niharika", "Nirmali", "Pallabi", "Papori", "Parishmita",
      "Pranita", "Purnima", "Ranjita", "Rashmi", "Ritu", "Rumi", "Sangita", "Swapna",
    ],
    last: [
      "Das", "Deka", "Kalita", "Sarma", "Bora", "Baruah", "Gogoi", "Hazarika",
      "Saikia", "Phukan", "Medhi", "Tamuli", "Bhuyan", "Choudhury", "Mahanta", "Talukdar",
      "Devi", "Singh", "Sharma", "Ningthoujam", "Laishram", "Sangma", "Marak", "Lyngdoh",
      "Khongwir", "Debbarma", "Reang", "Jamatiya", "Chakma", "Lalthangliana",
    ],
  },
];

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Deterministic pseudo-random generator (Mulberry32) so seed output is reproducible & idempotent
function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSampleRecords() {
  const rng = createRng(20261204);
  const usedNames = new Set();
  const records = [];

  for (let i = 1; i <= TOTAL_RECORDS; i += 1) {
    const pool = REGIONAL_NAME_POOLS[(i - 1) % REGIONAL_NAME_POOLS.length];
    const isFemale = i % 2 === 0;
    const firstList = isFemale ? pool.femaleFirst : pool.maleFirst;

    let donorName = "";
    for (let attempt = 0; attempt < 25; attempt += 1) {
      const first = capitalize(firstList[Math.floor(rng() * firstList.length)]);
      const last = capitalize(pool.last[Math.floor(rng() * pool.last.length)]);
      const candidate = `${first} ${last}`;
      if (!usedNames.has(candidate)) {
        donorName = candidate;
        usedNames.add(candidate);
        break;
      }
    }

    // If all 2-word combinations in this regional pool are exhausted, add an authentic middle initial
    if (!donorName) {
      const letters = "ABCDEFGHJKLMNPRSTV";
      for (let attempt = 0; attempt < 50; attempt += 1) {
        const first = capitalize(firstList[Math.floor(rng() * firstList.length)]);
        const mid = letters[Math.floor(rng() * letters.length)];
        const last = capitalize(pool.last[Math.floor(rng() * pool.last.length)]);
        const candidate = `${first} ${mid}. ${last}`;
        if (!usedNames.has(candidate)) {
          donorName = candidate;
          usedNames.add(candidate);
          break;
        }
      }
    }

    const amount = SAMPLE_AMOUNTS[Math.floor(rng() * SAMPLE_AMOUNTS.length)];
    const purpose = HEALTHCARE_PURPOSES[(i - 1 + Math.floor(rng() * HEALTHCARE_PURPOSES.length)) % HEALTHCARE_PURPOSES.length];

    records.push({
      sampleIndex: i,
      donorName,
      region: pool.region,
      amount,
      purposeTitle: purpose.title,
      purposeTitleHi: purpose.titleHi,
      isAnonymous: false,
      isSample: true,
      isActive: true,
    });
  }

  return records;
}

async function seedSampleDonations() {
  const connected = await connectDB();
  if (!connected) {
    console.error("❌ Aborting seed: database connection unavailable.");
    process.exit(1);
  }

  try {
    const records = buildSampleRecords();
    let upsertedCount = 0;

    for (let start = 0; start < records.length; start += BATCH_SIZE) {
      const chunk = records.slice(start, start + BATCH_SIZE);
      const ops = chunk.map((doc) => ({
        updateOne: {
          filter: { sampleIndex: doc.sampleIndex },
          update: { $setOnInsert: doc },
          upsert: true,
        },
      }));

      const result = await SampleDonation.bulkWrite(ops, { ordered: false });
      upsertedCount += result.upsertedCount || 0;
    }

    const totalInDb = await SampleDonation.countDocuments();
    console.log(
      `✅ Sample donations seed complete. Newly inserted: ${upsertedCount}, Total in sampledonations: ${totalInDb}`
    );
  } catch (error) {
    console.error("❌ Failed to seed sample donations:", error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

seedSampleDonations();
