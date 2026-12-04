import { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import {
  HeartHandshake,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  Lock,
  IndianRupee,
  Calendar,
  MapPin,
  Mail,
  Phone,
  User,
  Sparkles,
  FileCheck2,
  X,
  ArrowRight,
  Download,
} from "lucide-react";
import { donationsAPI } from "../utils/api";
import healthcareImg from "../assets/h.png";
import heroImg from "../assets/donation.png";

const TRANSLATIONS = {
  hi: {
    langName: "हिंदी",
    heroBadge: "जन आरोग्य सहयोग अभियान • आधिकारिक दान पोर्टल",
    heroTitle: "आपका सहयोग, स्वस्थ भारत की ओर एक कदम",
    heroSubtitle:
      "जन आरोग्य परियोजना के अंतर्गत स्वास्थ्य जागरूकता शिविर, ग्रामीण चिकित्सा मार्गदर्शन एवं जनकल्याणकारी सेवाओं को सशक्त बनाने में अपना योगदान दें।",
    trustLine1: "100% सुरक्षित भुगतान (Razorpay)",
    trustLine2: "पारदर्शी सामाजिक पहल",
    trustLine3: "लॉगिन की आवश्यकता नहीं",
    storyBadge: "हमारा संकल्प • हमारी प्रेरणा",
    storyTitle: "हर छोटा योगदान किसी के जीवन में स्वस्थ कल की उम्मीद जगाता है",
    storyDesc:
      "जन आरोग्य परियोजना देशभर में स्वास्थ्य जागरूकता, प्राथमिक स्वास्थ्य जांच शिविर, मातृ-शिशु स्वास्थ्य मार्गदर्शन और जरूरतमंद परिवारों तक स्वास्थ्य सेवाओं की पहुंच बढ़ाने के लिए समर्पित है। आपका स्वैच्छिक सहयोग इन प्रयासों को जमीनी स्तर पर मजबूत बनाता है।",
    storyPoints: [
      "ग्रामीण एवं शहरी क्षेत्रों में निःशुल्क स्वास्थ्य जागरूकता व जांच शिविर",
      "जरूरतमंद नागरिकों को सही चिकित्सा मार्गदर्शन व स्वास्थ्य सहायता",
      "स्वास्थ्य शिक्षा, स्वच्छता एवं निवारक देखभाल अभियानों का संचालन",
    ],
    purposesSectionTitle: "सक्रिय सहयोग उद्देश्य (Active Donation Purposes)",
    purposesSectionSub:
      "कृपया नीचे दिए गए सक्रिय स्वास्थ्य अभियानों में से किसी एक का चयन करें जिसके लिए आप योगदान करना चाहते हैं।",
    noActivePurposes:
      "वर्तमान में कोई सक्रिय दान उद्देश्य उपलब्ध नहीं है। कृपया बाद में पुनः प्रयास करें।",
    selectThisPurpose: "इस उद्देश्य को चुनें",
    selectedLabel: "चयनित",
    validTill: "अंतिम तिथि:",
    formTitle: "ऑनलाइन सहयोग / दान फॉर्म",
    formSubtitle: "सुरक्षित एवं सत्यापित भुगतान प्रक्रिया",
    purposeLabel: "सहयोग का उद्देश्य चुनें (Select Purpose)",
    purposePlaceholder: "-- कृपया एक सक्रिय उद्देश्य चुनें --",
    fullNameLabel: "दाता पूरा नाम (Full Name)",
    fullNamePlaceholder: "अपना पूरा नाम दर्ज करें",
    emailLabel: "दाता ईमेल पता (Email Address)",
    emailPlaceholder: "example@email.com",
    phoneLabel: "दाता मोबाइल नंबर (Phone Number)",
    phonePlaceholder: "10 अंकों का मोबाइल नंबर",
    panLabel: "दाता पैन नंबर (Donor PAN Number)",
    panPlaceholder: "10-अक्षरों का पैन नंबर दर्ज करें (जैसे ABCDE1234F)",
    addressLabel: "दाता स्थायी पता (Permanent Address)",
    addressPlaceholder: "मकान नंबर, मोहल्ला/ग्राम, शहर, जिला, राज्य एवं पिनकोड",
    amountLabel: "दान राशि चुनें या दर्ज करें (Donation Amount)",
    recommendedLabel: "सुझाई गई राशियाँ (Recommended Amounts)",
    customAmountLabel: "अथवा अपनी इच्छानुसार राशि दर्ज करें (Custom Amount ₹)",
    customAmountPlaceholder: "जैसे 500, 1000...",
    amountRangeHint: (min, max) => `न्यूनतम राशि ₹${min} एवं अधिकतम राशि ₹${max.toLocaleString("en-IN")} (पूर्णांक में)`,
    summaryTitle: "भुगतान सारांश (Checkout Summary)",
    summaryPurpose: "चयनित उद्देश्य",
    summaryAmount: "दान राशि",
    summaryDonor: "दानकर्ता",
    notSelected: "चयनित नहीं",
    policyTitle: "दान नीति एवं भुगतान सुरक्षा (Donation Policy & Security)",
    policyPoints: [
      "जन आरोग्य परियोजना को किए गए स्वैच्छिक दान का उपयोग स्वास्थ्य जागरूकता एवं जनकल्याणकारी कार्यों में किया जाता है, अतः सामान्य परिस्थितियों में दान राशि वापस (Non-Refundable) नहीं की जाती है।",
      "यह नीति किसी भी लागू भारतीय कानून या Razorpay पेमेंट गेटवे के नियमों से ऊपर नहीं है। दोहरे भुगतान (Duplicate Charge), तकनीकी त्रुटि या विधिक अपवादों के लिए सत्यापित समीक्षा प्रक्रिया उपलब्ध है।",
      "हम आपके कार्ड नंबर, CVV या UPI पिन कभी भी संग्रहीत नहीं करते। सभी लेन-देन आधिकारिक Razorpay 256-bit एन्क्रिप्टेड गेटवे के माध्यम से सत्यापित होते हैं।",
    ],
    policyCheckboxLabel:
      "मैंने दान नीति को पढ़ व समझ लिया है और मैं स्वीकार करता/करती हूँ कि यह दान सामान्यतः गैर-वापसी योग्य (Non-Refundable) है।",
    proceedBtn: "सुरक्षित भुगतान करें (Proceed to Pay)",
    processingBtn: "ऑर्डर तैयार किया जा रहा है...",
    verifyingBtn: "भुगतान सत्यापित हो रहा है...",
    testModeNotice: "टेस्ट मोड सक्रिय: यह लेन-देन Razorpay Test Mode में सत्यापित हो रहा है।",
    errors: {
      purposeRequired: "कृपया दान का उद्देश्य चुनें।",
      nameRequired: "कृपया अपना पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।",
      emailInvalid: "कृपया मान्य ईमेल पता दर्ज करें।",
      phoneInvalid: "कृपया मान्य 10 अंकों का मोबाइल नंबर दर्ज करें।",
      panInvalid: "कृपया मान्य 10-अक्षरों का पैन नंबर दर्ज करें (जैसे ABCDE1234F)।",
      addressRequired: "कृपया पूरा स्थायी पता दर्ज करें (कम से कम 5 अक्षर)।",
      amountInvalid: (min, max) => `कृपया ₹${min} से ₹${max.toLocaleString("en-IN")} के बीच पूर्णांक राशि चुनें या दर्ज करें।`,
      policyRequired: "भुगतान से पहले दान नीति की सहमति आवश्यक है।",
      gatewayMissing: "भुगतान गेटवे लोड नहीं हो सका। कृपया पृष्ठ रीफ्रेश करें।",
      orderError: "भुगतान ऑर्डर बनाने में समस्या आई। कृपया पुनः प्रयास करें।",
      verifyError: "भुगतान सत्यापन पूरा नहीं हो सका। यदि राशि कट गई है तो कृपया स्थिति जांचें।",
    },
    modals: {
      successHeading: "🙏 धन्यवाद!",
      successBody:
        "आपके सहयोग के लिए जन आरोग्य परियोजना की ओर से हार्दिक आभार। आपका योगदान हमारे स्वास्थ्य जागरूकता एवं जनकल्याणकारी प्रयासों को आगे बढ़ाने में सहयोग करेगा।",
      pendingHeading: "भुगतान पुष्टि लंबित है (Pending Confirmation)",
      pendingBody:
        "आपका भुगतान प्राप्त होने की प्रक्रिया में है। गेटवे से अंतिम सत्यापन पूर्ण होने तक कृपया प्रतीक्षा करें या नीचे दिए गए बटन से स्थिति ताज़ा करें।",
      failedHeading: "भुगतान पूर्ण नहीं हो सका",
      failedBody:
        "आपका भुगतान रद्द हो गया या तकनीकी कारण से असफल रहा। कोई डुप्लिकेट रिकॉर्ड नहीं बनाया गया है। आप सुरक्षित रूप से पुनः प्रयास कर सकते हैं।",
      receiptDonor: "दानकर्ता का नाम",
      receiptAmount: "दान राशि",
      receiptPurpose: "सहयोग उद्देश्य",
      receiptRef: "दान संदर्भ संख्या (Reference No.)",
      receiptPaymentId: "पेमेंट आईडी (Payment ID)",
      receiptStatus: "भुगतान स्थिति",
      statusPaid: "सत्यापित एवं पूर्ण (VERIFIED & PAID)",
      statusPending: "सत्यापन लंबित (PENDING)",
      statusFailed: "असफल / रद्द (FAILED)",
      refreshStatusBtn: "भुगतान स्थिति जांचें",
      retryPaymentBtn: "पुनः भुगतान प्रयास करें",
      downloadCertBtn: "दान प्रमाणपत्र डाउनलोड करें",
      downloadingCertBtn: "प्रमाणपत्र तैयार हो रहा है...",
      newDonationBtn: "नया दान करें",
      closeBtn: "बंद करें",
    },
  },
  en: {
    langName: "English",
    heroBadge: "JAN AROGYA SUPPORT CAMPAIGN • OFFICIAL DONATION PORTAL",
    heroTitle: "Your Support, A Step Towards a Healthier India",
    heroSubtitle:
      "Join Jan Arogya Pariyojana in strengthening community health awareness camps, medical guidance outreach, and public welfare initiatives across India.",
    trustLine1: "100% Secure Payments (Razorpay)",
    trustLine2: "Transparent Social Initiative",
    trustLine3: "No Login Required",
    storyBadge: "OUR MISSION • YOUR IMPACT",
    storyTitle: "Every Meaningful Contribution Brings Hope for a Healthier Tomorrow",
    storyDesc:
      "Jan Arogya Pariyojana works tirelessly to organize health awareness programs, preventive screening camps, maternal and community health education, and essential healthcare access. Your voluntary contribution directly powers these community welfare initiatives.",
    storyPoints: [
      "Community health check-up and awareness camps in rural & urban regions",
      "Accessible healthcare guidance and support for underserved families",
      "Preventive health education, hygiene, and wellness outreach drives",
    ],
    purposesSectionTitle: "Active Donation Purposes",
    purposesSectionSub:
      "Please choose one of our active healthcare welfare campaigns below to direct your contribution.",
    noActivePurposes:
      "No active donation campaigns are currently accepting contributions. Please check back soon.",
    selectThisPurpose: "Select This Purpose",
    selectedLabel: "Selected",
    validTill: "Valid till:",
    formTitle: "Online Donation Form",
    formSubtitle: "Verified & encrypted payment checkout",
    purposeLabel: "Select Purpose",
    purposePlaceholder: "-- Please select an active purpose --",
    fullNameLabel: "Donar Name",
    fullNamePlaceholder: "Enter your full name",
    emailLabel: "Donar Email Address",
    emailPlaceholder: "example@email.com",
    phoneLabel: "Donar Phone Number",
    phonePlaceholder: "10-digit mobile number",
    panLabel: "Donor PAN Number",
    panPlaceholder: "Enter your 10-character PAN number",
    addressLabel: "Doner Permanent Address",
    addressPlaceholder: "House No., Street/Village, City, District, State & PIN",
    amountLabel: "Donation Amount (INR)",
    recommendedLabel: "Recommended Amounts",
    customAmountLabel: "Or Enter Custom Amount (₹)",
    customAmountPlaceholder: "e.g. 500, 1000...",
    amountRangeHint: (min, max) => `Accepted range: ₹${min} to ₹${max.toLocaleString("en-IN")} (whole numbers only)`,
    summaryTitle: "Pre-Checkout Summary",
    summaryPurpose: "Selected Purpose",
    summaryAmount: "Donation Amount",
    summaryDonor: "Donor Name",
    notSelected: "Not selected",
    policyTitle: "Donation Policy & Payment Security",
    policyPoints: [
      "Contributions to Jan Arogya Pariyojana directly support ongoing health awareness and public welfare activities and are therefore normally non-refundable.",
      "This policy does not override applicable Indian law or Razorpay payment network rules. An auditable exception process exists for proven duplicate charges, technical gateway errors, or legally mandated cases.",
      "Jan Arogya Pariyojana never stores card numbers, CVV, or UPI PINs. All payments are securely verified via official Razorpay 256-bit encrypted checkout.",
    ],
    policyCheckboxLabel:
      "I have read the Donation Policy and understand that donations are normally non-refundable.",
    proceedBtn: "Donate Securely Now",
    processingBtn: "Creating Secure Order...",
    verifyingBtn: "Verifying Payment...",
    testModeNotice: "Test Mode Active: Transactions are running safely in Razorpay Test Mode.",
    errors: {
      purposeRequired: "Please select a donation purpose.",
      nameRequired: "Please enter your full name (minimum 2 characters).",
      emailInvalid: "Please enter a valid email address.",
      phoneInvalid: "Please enter a valid 10-digit mobile number.",
      panInvalid: "Please enter a valid 10-character PAN number (e.g. ABCDE1234F).",
      addressRequired: "Please enter your complete permanent address (minimum 5 characters).",
      amountInvalid: (min, max) => `Please select or enter a whole-rupee amount between ₹${min} and ₹${max.toLocaleString("en-IN")}.`,
      policyRequired: "Please acknowledge the non-refundable donation policy before continuing.",
      gatewayMissing: "Unable to load Razorpay Checkout. Please refresh and try again.",
      orderError: "Failed to initiate donation order. Please try again.",
      verifyError: "Payment verification could not be completed. If debited, please check status.",
    },
    modals: {
      successHeading: "Thank You!",
      successBody:
        "Jan Arogya Pariyojana sincerely appreciates your contribution. Your support helps strengthen our health awareness and community welfare initiatives.",
      pendingHeading: "Payment Confirmation Pending",
      pendingBody:
        "Your payment is currently awaiting final confirmation from the payment gateway. Please do not worry — check status below to verify.",
      failedHeading: "Payment Not Completed",
      failedBody:
        "The payment was cancelled or failed at the gateway. No duplicate donation record has been created. You can safely retry below.",
      receiptDonor: "Donor Name",
      receiptAmount: "Donation Amount",
      receiptPurpose: "Purpose",
      receiptRef: "Donation Reference No.",
      receiptPaymentId: "Payment Reference",
      receiptStatus: "Payment Status",
      statusPaid: "VERIFIED & PAID",
      statusPending: "PENDING VERIFICATION",
      statusFailed: "FAILED / CANCELLED",
      refreshStatusBtn: "Refresh Payment Status",
      retryPaymentBtn: "Retry Payment Safely",
      downloadCertBtn: "Download Donation Certificate",
      downloadingCertBtn: "Preparing Certificate...",
      newDonationBtn: "Make Another Donation",
      closeBtn: "Close",
    },
  },
};

const DEFAULT_RECOMMENDED = [10, 20, 50, 100, 150, 200];

export default function DonationPage({
  apiClient = donationsAPI,
  initialDonor = null,
  requireAuthSession = false,
  onAuthRequired = null,
  hideNoLoginBadge = false,
} = {}) {

  const [lang, setLang] = useState("en");
  const t = TRANSLATIONS[lang];
  const isHi = lang === "hi";

  const [purposes, setPurposes] = useState([]);
  const [loadingPurposes, setLoadingPurposes] = useState(true);
  const [config, setConfig] = useState({
    minAmount: 10,
    maxAmount: 500000,
    recommendedAmounts: DEFAULT_RECOMMENDED,
  });

  // Form states
  const [purposeId, setPurposeId] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [donorPan, setDonorPan] = useState("");
  const [permanentAddress, setPermanentAddress] = useState("");
  const [selectedPresetAmount, setSelectedPresetAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const [policyAccepted, setPolicyAccepted] = useState(false);

  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isRefreshingStatus, setIsRefreshingStatus] = useState(false);

  // Prefill donor fields when initialDonor is loaded (without overwriting manual edits)
  useEffect(() => {
    if (!initialDonor) return;
    if (initialDonor.name) {
      setDonorName((prev) => (prev ? prev : initialDonor.name));
    }
    if (initialDonor.email) {
      setDonorEmail((prev) => (prev ? prev : initialDonor.email));
    }
    if (initialDonor.phone) {
      setDonorPhone((prev) => (prev ? prev : initialDonor.phone));
    }
    if (initialDonor.pan) {
      setDonorPan((prev) => (prev ? prev : String(initialDonor.pan).toUpperCase()));
    }
    if (initialDonor.address) {
      setPermanentAddress((prev) => (prev ? prev : initialDonor.address));
    }
  }, [initialDonor]);

  // Track active order / retry ID to avoid duplicate donations
  const [pendingDonationId, setPendingDonationId] = useState(null);
  const [resultModal, setResultModal] = useState(null);
  const [downloadingCert, setDownloadingCert] = useState(false);
  const [certDownloadError, setCertDownloadError] = useState("");
  // resultModal shape: { type: "paid" | "pending" | "failed", data: {...}, message?: string }

  // Load Razorpay Checkout script
  useEffect(() => {
    if (window.Razorpay) return;
    const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existingScript) return;
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  // Fetch active donation purposes from public API
  useEffect(() => {
    let mounted = true;
    const fetchPurposes = async () => {
      setLoadingPurposes(true);
      const res = apiClient.getPublicPurposes
        ? await apiClient.getPublicPurposes()
        : await apiClient.getPurposes();
      if (!mounted) return;
      if (res?.success && res.data) {
        setPurposes(res.data.purposes || []);
        if (res.data.config) {
          setConfig({
            minAmount: res.data.config.minAmount || 10,
            maxAmount: res.data.config.maxAmount || 500000,
            recommendedAmounts: res.data.config.recommendedAmounts || DEFAULT_RECOMMENDED,
          });
        }
      }
      setLoadingPurposes(false);
    };
    fetchPurposes();
    return () => {
      mounted = false;
    };
  }, []);

  const selectedPurpose = useMemo(
    () => purposes.find((p) => p._id === purposeId) || null,
    [purposes, purposeId]
  );

  const effectiveMinAmount = Math.max(
    config.minAmount || 10,
    selectedPurpose?.minAmount || 10
  );
  const effectiveMaxAmount = Math.min(
    config.maxAmount || 500000,
    selectedPurpose?.maxAmount || 500000
  );

  // Only one amount can be active: preset OR custom
  const activeAmount = useMemo(() => {
    if (selectedPresetAmount !== null) return Number(selectedPresetAmount);
    if (customAmount.trim() !== "") return Number(customAmount.trim());
    return 0;
  }, [selectedPresetAmount, customAmount]);

  const handleSelectPreset = (amt) => {
    setSelectedPresetAmount(amt);
    setCustomAmount("");
    setFormErrors((prev) => ({ ...prev, amount: undefined }));
  };

  const handleCustomAmountChange = (e) => {
    const raw = e.target.value.replace(/[^\d]/g, "");
    setSelectedPresetAmount(null);
    setCustomAmount(raw);
    setFormErrors((prev) => ({ ...prev, amount: undefined }));
  };

  const getPurposeTitle = (p) => {
    if (!p) return t.notSelected;
    if (isHi && p.titleHi) return p.titleHi;
    return p.title;
  };

  const getPurposeDesc = (p) => {
    if (!p) return "";
    if (isHi && p.descriptionHi) return p.descriptionHi;
    return p.description;
  };

  const validateForm = () => {
    const errors = {};
    const cleanName = donorName.trim().replace(/\s+/g, " ");
    const cleanEmail = donorEmail.trim().toLowerCase();
    const cleanPhone = donorPhone.trim().replace(/[\s-]/g, "");
    const cleanPan = donorPan.trim().toUpperCase();
    const cleanAddr = permanentAddress.trim().replace(/\s+/g, " ");

    if (!purposeId) errors.purposeId = t.errors.purposeRequired;
    if (cleanName.length < 2 || cleanName.length > 120) errors.donorName = t.errors.nameRequired;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) errors.donorEmail = t.errors.emailInvalid;
    if (!/^\d{10}$/.test(cleanPhone)) errors.donorPhone = t.errors.phoneInvalid;
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan)) errors.donorPan = t.errors.panInvalid;
    if (cleanAddr.length < 5 || cleanAddr.length > 500) errors.permanentAddress = t.errors.addressRequired;

    if (
      !Number.isFinite(activeAmount) ||
      !Number.isInteger(activeAmount) ||
      activeAmount < effectiveMinAmount ||
      activeAmount > effectiveMaxAmount
    ) {
      errors.amount = t.errors.amountInvalid(effectiveMinAmount, effectiveMaxAmount);
    }

    if (!policyAccepted) errors.policyAccepted = t.errors.policyRequired;

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForNewDonation = () => {
    setResultModal(null);
    setPendingDonationId(null);
    setCertDownloadError("");
    setPurposeId("");
    setDonorName(initialDonor?.name || "");
    setDonorEmail(initialDonor?.email || "");
    setDonorPhone(initialDonor?.phone || "");
    setDonorPan(initialDonor?.pan ? String(initialDonor.pan).toUpperCase() : "");
    setPermanentAddress(initialDonor?.address || "");
    setSelectedPresetAmount(null);
    setCustomAmount("");
    setPolicyAccepted(false);
    setFormErrors({});
    setSubmitError("");
  };

  const handleDownloadGuestCertificate = async () => {
    const donId = resultModal?.data?.donationId;
    const dlToken = resultModal?.data?.certificateDownloadToken;
    if (!donId || !dlToken || downloadingCert) return;

    setDownloadingCert(true);
    setCertDownloadError("");
    try {
      const { blob, filename } = await apiClient.downloadPublicCertificate(donId, dlToken);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setCertDownloadError(err?.message || "Failed to download certificate. Please try again.");
    } finally {
      setDownloadingCert(false);
    }
  };

  const startRazorpayCheckout = async (retryId = null) => {
    setSubmitError("");
    if (!validateForm()) {
      const formEl = document.getElementById("donation-checkout-form");
      if (formEl) formEl.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (!window.Razorpay) {
      let retries = 0;
      while (!window.Razorpay && retries < 8) {
        await new Promise((r) => setTimeout(r, 350));
        retries += 1;
      }
      if (!window.Razorpay) {
        setSubmitError(t.errors.gatewayMissing);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload = {
        purposeId,
        donorName: donorName.trim().replace(/\s+/g, " "),
        donorEmail: donorEmail.trim().toLowerCase(),
        donorPhone: donorPhone.trim().replace(/[\s-]/g, ""),
        donorPan: donorPan.trim().toUpperCase(),
        permanentAddress: permanentAddress.trim().replace(/\s+/g, " "),
        amount: activeAmount,
        policyAccepted: true,
        preferredLanguage: lang,
        ...(requireAuthSession ? { requireAuth: true } : {}),
        ...(retryId ? { retryDonationId: retryId } : {}),
      };

      const orderRes = await apiClient.createOrder(payload);
      if (orderRes?.code === "AUTH_REQUIRED" || orderRes?.error === "Session expired") {
        setSubmitError(orderRes?.message || "Your session has expired. Please log in again.");
        setIsSubmitting(false);
        if (onAuthRequired) onAuthRequired();
        return;
      }
      if (!orderRes?.success || !orderRes?.data?.orderId) {
        setSubmitError(orderRes?.error || t.errors.orderError);
        setIsSubmitting(false);
        return;
      }

      const {
        donationId,
        donationReference,
        orderId,
        amount: amountPaise,
        amountInRupees,
        currency,
        keyId,
        purposeTitle,
        purposeTitleHi,
      } = orderRes.data;

      setPendingDonationId(donationId);

      const options = {
        key: keyId,
        amount: amountPaise,
        currency: currency || "INR",
        name: "Jan Arogya Pariyojana",
        description: (isHi && purposeTitleHi) || purposeTitle || "Healthcare Welfare Donation",
        order_id: orderId,
        prefill: {
          name: payload.donorName,
          email: payload.donorEmail,
          contact: payload.donorPhone,
        },
        notes: {
          donationId,
          donationReference,
        },
        theme: {
          color: "#15803D",
        },
        handler: async (response) => {
          setIsVerifying(true);
          try {
            const verifyRes = await apiClient.verifyPayment({
              donationId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes?.success && verifyRes.status === "paid") {
              setPendingDonationId(null);
              setResultModal({
                type: "paid",
                data: verifyRes.data,
              });
            } else if (verifyRes?.success && verifyRes.status === "pending") {
              setResultModal({
                type: "pending",
                data: {
                  donationId,
                  donationReference,
                  donorName: payload.donorName,
                  amount: amountInRupees,
                  purposeTitle,
                  purposeTitleHi,
                  razorpayOrderId: orderId,
                  paymentStatus: "pending",
                },
              });
            } else {
              setResultModal({
                type: "failed",
                message: verifyRes?.error || t.errors.verifyError,
                data: {
                  donationId,
                  donationReference,
                  donorName: payload.donorName,
                  amount: amountInRupees,
                  purposeTitle,
                  purposeTitleHi,
                  razorpayOrderId: orderId,
                },
              });
            }
          } catch (err) {
            setResultModal({
              type: "pending",
              message: err?.message || t.errors.verifyError,
              data: {
                donationId,
                donationReference,
                donorName: payload.donorName,
                amount: amountInRupees,
                purposeTitle,
                purposeTitleHi,
                razorpayOrderId: orderId,
                paymentStatus: "pending",
              },
            });
          } finally {
            setIsVerifying(false);
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: async () => {
            await apiClient.reportFailure({
              donationId,
              orderId,
              status: "cancelled",
              reason: "User closed checkout modal before completing payment",
            });
            setIsSubmitting(false);
            setResultModal({
              type: "failed",
              message: isHi
                ? "चेकआउट विंडो बंद कर दी गई। भुगतान पूरा नहीं हुआ।"
                : "Payment window was closed before completing payment.",
              data: {
                donationId,
                donationReference,
                donorName: payload.donorName,
                amount: amountInRupees,
                purposeTitle,
                purposeTitleHi,
                razorpayOrderId: orderId,
              },
            });
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", async (failResp) => {
        const failReason =
          failResp?.error?.description ||
          failResp?.error?.reason ||
          "Payment declined at gateway";
        await apiClient.reportFailure({
          donationId,
          orderId,
          status: "failed",
          reason: failReason,
        });
        setIsSubmitting(false);
        setResultModal({
          type: "failed",
          message: failReason,
          data: {
            donationId,
            donationReference,
            donorName: payload.donorName,
            amount: amountInRupees,
            purposeTitle,
            purposeTitleHi,
            razorpayOrderId: orderId,
          },
        });
      });

      rzp.open();
    } catch (err) {
      setSubmitError(err?.message || t.errors.orderError);
      setIsSubmitting(false);
    }
  };

  const handleRefreshPendingStatus = async () => {
    const id = resultModal?.data?.donationId || pendingDonationId;
    const oid = resultModal?.data?.razorpayOrderId || "";
    if (!id) return;
    setIsRefreshingStatus(true);
    try {
      const res = await apiClient.getStatus(id, oid);
      if (res?.success && res.data) {
        const st = res.data.paymentStatus;
        if (st === "paid") {
          setPendingDonationId(null);
          setResultModal({
            type: "paid",
            data: {
              ...resultModal?.data,
              ...res.data,
              razorpayPaymentId: res.data.paymentReference,
            },
          });
        } else if (st === "failed" || st === "cancelled") {
          setResultModal({
            type: "failed",
            data: { ...resultModal?.data, ...res.data },
          });
        } else {
          setResultModal({
            type: "pending",
            data: { ...resultModal?.data, ...res.data },
          });
        }
      }
    } finally {
      setIsRefreshingStatus(false);
    }
  };

  const fontStack = isHi
    ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif"
    : "'Inter', 'Segoe UI', system-ui, sans-serif";

  return (
    <div style={{ fontFamily: fontStack, background: "#F8FAF8", color: "#1E293B" }}>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .don-hero {
          position: relative;
          background: linear-gradient(125deg, #052e16 0%, #14532d 52%, #15803d 100%);
          color: #FFFFFF;
          overflow: hidden;
          padding: 46px 24px 54px;
        }
        .don-hero::after {
          content: "";
          position: absolute;
          inset: 0;
          background-image: linear-gradient(to right, rgba(5, 46, 22, 0.92) 0%, rgba(20, 83, 45, 0.80) 55%, rgba(21, 128, 61, 0.45) 100%), url(${heroImg});
          background-size: cover;
          background-position: center;
          opacity: 0.35;
          pointer-events: none;
        }
        .don-container {
          max-width: 1240px;
          margin: 0 auto;
          position: relative;
          z-index: 2;
        }
        .don-grid-2 {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          gap: 32px;
          align-items: center;
        }
        .don-form-layout {
          display: grid;
          grid-template-columns: 1.3fr 0.7fr;
          gap: 28px;
          align-items: start;
        }
        .don-purposes-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          align-items: stretch;
        }
        .don-purpose-card {
          position: relative;
          border-radius: 18px;
          overflow: hidden;
          cursor: pointer;
          background: #0D2D18;
          border: 1.5px solid #BBF7D0;
          box-shadow: 0 6px 18px rgba(15, 23, 42, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 260px;
          transition: transform 0.24s ease, box-shadow 0.24s ease, border-color 0.24s ease;
        }
        .don-purpose-card.is-selected {
          border: 2.5px solid #22C55E;
          box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.24), 0 12px 26px rgba(20, 83, 45, 0.2);
        }
        @media (hover: hover) {
          .don-purpose-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 14px 30px rgba(20, 83, 45, 0.18);
          }
          .don-purpose-card.is-selected:hover {
            box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.28), 0 14px 30px rgba(20, 83, 45, 0.24);
          }
        }
        .don-purpose-img {
          width: 100%;
          height: auto;
          max-height: 100%;
          object-fit: contain;
          display: block;
        }
        .don-purpose-overlay {
          position: absolute;
          inset: 0;
          z-index: 2;
          background: linear-gradient(
            180deg,
            rgba(10, 46, 22, 0) 0%,
            rgba(10, 46, 22, 0.08) 38%,
            rgba(12, 58, 28, 0.84) 70%,
            rgba(10, 46, 22, 0.96) 100%
          );
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 18px;
          box-sizing: border-box;
        }
        .don-purpose-title {
          margin: 0 0 6px 0;
          font-size: 17.5px;
          font-weight: 800;
          color: #FFFFFF;
          line-height: 1.3;
          text-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
          word-break: break-word;
        }
        .don-purpose-desc {
          margin: 0;
          font-size: 13px;
          line-height: 1.5;
          color: rgba(255, 255, 255, 0.92);
          display: -webkit-box;
          -webkit-line-clamp: 3;
          line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
          text-overflow: ellipsis;
          word-break: break-word;
        }
        .don-purpose-bottom {
          margin-top: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }
        .don-purpose-deadline {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.92);
          white-space: nowrap;
        }
        .don-purpose-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 7px 14px;
          border-radius: 10px;
          background: #FACC15;
          color: #14532D;
          font-size: 12.5px;
          font-weight: 800;
          line-height: 1.25;
          white-space: nowrap;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
          transition: background 0.18s ease;
        }
        .don-purpose-card:hover .don-purpose-cta {
          background: #FDE047;
        }
        .don-purpose-cta.is-selected {
          background: #FEF08A;
          color: #14532D;
        }
        .don-amount-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }
        @media (max-width: 992px) {
          .don-grid-2, .don-form-layout {
            grid-template-columns: 1fr;
          }
          .don-purposes-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 640px) {
          .don-hero {
            padding: 32px 16px 38px;
          }
          .don-purposes-grid {
            grid-template-columns: 1fr;
          }
          .don-amount-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>

      {/* 1. HERO SECTION WITH LANGUAGE SWITCHER */}
      <section className="don-hero">
        <div className="don-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14, marginBottom: 22 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(250, 204, 21, 0.55)",
                borderRadius: 999,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 700,
                color: "#FEF08A",
                letterSpacing: "0.03em",
              }}
            >
              <HeartHandshake size={15} />
              <span>{t.heroBadge}</span>
            </div>

            {/* Bilingual Toggle */}
            <div
              role="group"
              aria-label="Language Switch"
              style={{
                display: "inline-flex",
                background: "rgba(255,255,255,0.14)",
                border: "1px solid rgba(255,255,255,0.28)",
                borderRadius: 10,
                padding: 3,
              }}
            >
              <button
                type="button"
                onClick={() => setLang("hi")}
                style={{
                  background: isHi ? "#EAB308" : "transparent",
                  color: isHi ? "#14532D" : "#FFFFFF",
                  border: "none",
                  borderRadius: 7,
                  padding: "6px 15px",
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                style={{
                  background: !isHi ? "#EAB308" : "transparent",
                  color: !isHi ? "#14532D" : "#FFFFFF",
                  border: "none",
                  borderRadius: 7,
                  padding: "6px 15px",
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                English
              </button>
            </div>
          </div>

          <h1
            style={{
              margin: "0 0 14px 0",
              fontSize: "clamp(26px, 3.6vw, 42px)",
              fontWeight: 800,
              lineHeight: 1.24,
              maxWidth: 850,
            }}
          >
            {t.heroTitle}
          </h1>
          <p
            style={{
              margin: "0 0 24px 0",
              fontSize: "clamp(14.5px, 1.4vw, 17px)",
              lineHeight: 1.7,
              color: "#DCFCE7",
              maxWidth: 780,
            }}
          >
            {t.heroSubtitle}
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {(hideNoLoginBadge ? [t.trustLine1, t.trustLine2] : [t.trustLine1, t.trustLine2, t.trustLine3]).map((pill, idx) => (
              <div
                key={idx}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  background: "rgba(255,255,255,0.11)",
                  border: "1px solid rgba(187, 247, 208, 0.35)",
                  padding: "7px 14px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <ShieldCheck size={15} color="#FDE047" />
                <span>{pill}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. MOTIVATIONAL CONTENT & HEALTHCARE ILLUSTRATION */}
      <section style={{ padding: "44px 20px 28px", background: "#FFFFFF", borderBottom: "1px solid #E2E8F0" }}>
        <div className="don-container don-grid-2">
          <div>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#F0FDF4",
                color: "#15803D",
                border: "1px solid #BBF7D0",
                padding: "4px 12px",
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 800,
                marginBottom: 12,
              }}
            >
              <Sparkles size={14} />
              {t.storyBadge}
            </span>
            <h2 style={{ fontSize: "clamp(22px, 2.5vw, 30px)", fontWeight: 800, color: "#14532D", margin: "0 0 12px 0", lineHeight: 1.3 }}>
              {t.storyTitle}
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.75, color: "#334155", margin: "0 0 18px 0" }}>
              {t.storyDesc}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {t.storyPoints.map((pt, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <CheckCircle2 size={18} color="#15803D" style={{ marginTop: 2, flexShrink: 0 }} />
                  <span style={{ fontSize: 14.5, fontWeight: 600, color: "#1E293B" }}>{pt}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              width: "100%",
              maxWidth: 480,
              margin: "0 auto",
              aspectRatio: "1 / 1",
              borderRadius: 16,
              overflow: "hidden",
              border: "2px solid #BBF7D0",
              boxShadow: "0 14px 32px -6px rgba(20, 83, 45, 0.14)",
              background: "#F0FDF4",
            }}
          >
            <img
              src={healthcareImg}
              alt="Jan Arogya Pariyojana Healthcare Camp"
              style={{ width: "100%", height: "auto", display: "block", objectFit: "contain", aspectRatio: "1 / 1" }}
            />
          </div>
        </div>
      </section>

      {/* 3. ACTIVE DONATION PURPOSES INFO CARDS */}
      <section style={{ padding: "40px 20px 20px" }}>
        <div className="don-container">
          <div style={{ marginBottom: 22 }}>
            <h2 style={{ margin: "0 0 6px 0", fontSize: 24, fontWeight: 800, color: "#14532D" }}>
              {t.purposesSectionTitle}
            </h2>
            <p style={{ margin: 0, fontSize: 14.5, color: "#475569" }}>
              {t.purposesSectionSub}
            </p>
          </div>

          {loadingPurposes ? (
            <div style={{ padding: 32, textAlign: "center", background: "#FFFFFF", borderRadius: 12, border: "1px solid #E2E8F0" }}>
              <RefreshCw size={24} color="#15803D" style={{ animation: "spin 1s linear infinite", margin: "0 auto 8px" }} />
              <div style={{ fontSize: 14, color: "#475569" }}>Loading active campaigns...</div>
            </div>
          ) : purposes.length === 0 ? (
            <div style={{ padding: 28, textAlign: "center", background: "#FEFCE8", borderRadius: 12, border: "1px solid #FDE047", color: "#854D0E", fontWeight: 600 }}>
              {t.noActivePurposes}
            </div>
          ) : (
            <div className="don-purposes-grid">
              {purposes.map((p) => {
                const isSelected = p._id === purposeId;
                return (
                  <div
                    key={p._id}
                    className={`don-purpose-card ${isSelected ? "is-selected" : ""}`}
                    onClick={() => {
                      setPurposeId(p._id);
                      setFormErrors((prev) => ({ ...prev, purposeId: undefined }));
                      const el = document.getElementById("donation-checkout-form");
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    <img
                      src={p.image || healthcareImg}
                      alt={getPurposeTitle(p)}
                      className="don-purpose-img"
                      onError={(e) => {
                        e.currentTarget.src = healthcareImg;
                      }}
                    />

                    {isSelected && (
                      <span
                        style={{
                          position: "absolute",
                          top: 12,
                          right: 12,
                          zIndex: 3,
                          background: "#15803D",
                          color: "#FFFFFF",
                          fontSize: 11.5,
                          fontWeight: 800,
                          padding: "4px 10px",
                          borderRadius: 999,
                          border: "1px solid rgba(255, 255, 255, 0.3)",
                          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <CheckCircle2 size={13} />
                        {t.selectedLabel}
                      </span>
                    )}

                    <div className="don-purpose-overlay">
                      <h3 className="don-purpose-title">{getPurposeTitle(p)}</h3>
                      <p className="don-purpose-desc">{getPurposeDesc(p)}</p>
                      <div className="don-purpose-bottom">
                        <span className="don-purpose-deadline">
                          <Calendar size={13} color="#FFFFFF" />
                          <span>
                            {t.validTill} {new Date(p.endDate).toLocaleDateString(isHi ? "hi-IN" : "en-IN")}
                          </span>
                        </span>
                        <span className={`don-purpose-cta ${isSelected ? "is-selected" : ""}`}>
                          {isSelected ? t.selectedLabel : `${t.selectThisPurpose} →`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. DONATION FORM + SUMMARY & NON-REFUNDABLE POLICY */}
      <section id="donation-checkout-form" style={{ padding: "28px 20px 64px" }}>
        <div className="don-container don-form-layout">
          {/* LEFT: Main Form */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              border: "1px solid #DCFCE7",
              boxShadow: "0 10px 30px rgba(20, 83, 45, 0.08)",
              padding: "28px 24px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, paddingBottom: 16, borderBottom: "1px solid #E2E8F0", marginBottom: 22 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#14532D" }}>
                  {t.formTitle}
                </h2>
                <p style={{ margin: "4px 0 0 0", fontSize: 13.5, color: "#64748B" }}>
                  {t.formSubtitle}
                </p>
              </div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#15803D", fontSize: 12.5, fontWeight: 700, background: "#F0FDF4", padding: "6px 12px", borderRadius: 8, border: "1px solid #BBF7D0" }}>
                <Lock size={14} />
                <span>256-Bit SSL</span>
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                style={{
                  background: "#FEF2F2",
                  border: "1px solid #FECACA",
                  borderLeft: "4px solid #DC2626",
                  color: "#991B1B",
                  padding: "12px 14px",
                  borderRadius: 8,
                  marginBottom: 18,
                  fontSize: 13.5,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{submitError}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                startRazorpayCheckout(pendingDonationId);
              }}
              noValidate
            >
              {/* Field 1: Select Purpose (Mandatory dropdown - no general fallback) */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: "#1E293B", marginBottom: 6 }}>
                  {t.purposeLabel} <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <select
                  value={purposeId}
                  onChange={(e) => {
                    setPurposeId(e.target.value);
                    setFormErrors((prev) => ({ ...prev, purposeId: undefined }));
                  }}
                  disabled={purposes.length === 0 || isSubmitting}
                  style={{
                    width: "100%",
                    padding: "11px 12px",
                    borderRadius: 8,
                    border: formErrors.purposeId ? "1.5px solid #DC2626" : "1.5px solid #CBD5E1",
                    fontSize: 14.5,
                    background: "#FFFFFF",
                    color: "#0F172A",
                    outline: "none",
                  }}
                >
                  <option value="">{t.purposePlaceholder}</option>
                  {purposes.map((p) => (
                    <option key={p._id} value={p._id}>
                      {getPurposeTitle(p)}
                    </option>
                  ))}
                </select>
                {formErrors.purposeId && (
                  <p style={{ color: "#DC2626", fontSize: 12.5, margin: "5px 0 0 0", fontWeight: 600 }}>
                    {formErrors.purposeId}
                  </p>
                )}
              </div>

              {/* Field 2 & 3: Name & Email */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 18 }}>
                <div>
                  <label style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: "#1E293B", marginBottom: 6 }}>
                    {t.fullNameLabel} <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <div style={{ position: "relative" }}>
                    <User size={16} color="#64748B" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                    <input
                      type="text"
                      value={donorName}
                      onChange={(e) => {
                        setDonorName(e.target.value);
                        setFormErrors((prev) => ({ ...prev, donorName: undefined }));
                      }}
                      placeholder={t.fullNamePlaceholder}
                      disabled={isSubmitting}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "10px 12px 10px 36px",
                        borderRadius: 8,
                        border: formErrors.donorName ? "1.5px solid #DC2626" : "1.5px solid #CBD5E1",
                        fontSize: 14.5,
                      }}
                    />
                  </div>
                  {formErrors.donorName && (
                    <p style={{ color: "#DC2626", fontSize: 12.5, margin: "5px 0 0 0", fontWeight: 600 }}>
                      {formErrors.donorName}
                    </p>
                  )}
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: "#1E293B", marginBottom: 6 }}>
                    {t.emailLabel} <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <div style={{ position: "relative" }}>
                    <Mail size={16} color="#64748B" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                    <input
                      type="email"
                      value={donorEmail}
                      onChange={(e) => {
                        setDonorEmail(e.target.value);
                        setFormErrors((prev) => ({ ...prev, donorEmail: undefined }));
                      }}
                      placeholder={t.emailPlaceholder}
                      disabled={isSubmitting}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "10px 12px 10px 36px",
                        borderRadius: 8,
                        border: formErrors.donorEmail ? "1.5px solid #DC2626" : "1.5px solid #CBD5E1",
                        fontSize: 14.5,
                      }}
                    />
                  </div>
                  {formErrors.donorEmail && (
                    <p style={{ color: "#DC2626", fontSize: 12.5, margin: "5px 0 0 0", fontWeight: 600 }}>
                      {formErrors.donorEmail}
                    </p>
                  )}
                </div>
              </div>

              {/* Field 4: Phone */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: "#1E293B", marginBottom: 6 }}>
                  {t.phoneLabel} <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <div style={{ position: "relative" }}>
                  <Phone size={16} color="#64748B" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                  <input
                    type="tel"
                    maxLength={10}
                    value={donorPhone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setDonorPhone(digits);
                      setFormErrors((prev) => ({ ...prev, donorPhone: undefined }));
                    }}
                    placeholder={t.phonePlaceholder}
                    disabled={isSubmitting}
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "10px 12px 10px 36px",
                      borderRadius: 8,
                      border: formErrors.donorPhone ? "1.5px solid #DC2626" : "1.5px solid #CBD5E1",
                      fontSize: 14.5,
                    }}
                  />
                </div>
                {formErrors.donorPhone && (
                  <p style={{ color: "#DC2626", fontSize: 12.5, margin: "5px 0 0 0", fontWeight: 600 }}>
                    {formErrors.donorPhone}
                  </p>
                )}
              </div>

              {/* Field 4b: Donor PAN Number */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: "#1E293B", marginBottom: 6 }}>
                  {t.panLabel} <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <div style={{ position: "relative" }}>
                  <ShieldCheck size={16} color="#64748B" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                  <input
                    type="text"
                    maxLength={10}
                    value={donorPan}
                    onChange={(e) => {
                      const clean = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
                      setDonorPan(clean);
                      setFormErrors((prev) => ({ ...prev, donorPan: undefined }));
                    }}
                    placeholder={t.panPlaceholder}
                    disabled={isSubmitting}
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "10px 12px 10px 36px",
                      borderRadius: 8,
                      border: formErrors.donorPan ? "1.5px solid #DC2626" : "1.5px solid #CBD5E1",
                      fontSize: 14.5,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  />
                </div>
                {formErrors.donorPan && (
                  <p style={{ color: "#DC2626", fontSize: 12.5, margin: "5px 0 0 0", fontWeight: 600 }}>
                    {formErrors.donorPan}
                  </p>
                )}
              </div>

              {/* Field 5: Permanent Address */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: "#1E293B", marginBottom: 6 }}>
                  {t.addressLabel} <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <div style={{ position: "relative" }}>
                  <MapPin size={16} color="#64748B" style={{ position: "absolute", left: 12, top: 13 }} />
                  <textarea
                    rows={2}
                    value={permanentAddress}
                    onChange={(e) => {
                      setPermanentAddress(e.target.value);
                      setFormErrors((prev) => ({ ...prev, permanentAddress: undefined }));
                    }}
                    placeholder={t.addressPlaceholder}
                    disabled={isSubmitting}
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "10px 12px 10px 36px",
                      borderRadius: 8,
                      border: formErrors.permanentAddress ? "1.5px solid #DC2626" : "1.5px solid #CBD5E1",
                      fontSize: 14.5,
                      resize: "vertical",
                    }}
                  />
                </div>
                {formErrors.permanentAddress && (
                  <p style={{ color: "#DC2626", fontSize: 12.5, margin: "5px 0 0 0", fontWeight: 600 }}>
                    {formErrors.permanentAddress}
                  </p>
                )}
              </div>

              {/* Field 6: Donation Amount (Recommended + Custom mutually exclusive) */}
              <div style={{ background: "#F8FAF8", border: "1px solid #DCFCE7", borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 14, fontWeight: 800, color: "#14532D", marginBottom: 4 }}>
                  {t.amountLabel} <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <div style={{ fontSize: 12.5, color: "#64748B", marginBottom: 12 }}>
                  {t.recommendedLabel}
                </div>

                <div className="don-amount-grid" style={{ marginBottom: 14 }}>
                  {(config.recommendedAmounts || DEFAULT_RECOMMENDED).map((amt) => {
                    const isSelected = selectedPresetAmount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleSelectPreset(amt)}
                        style={{
                          padding: "10px 8px",
                          borderRadius: 8,
                          border: isSelected ? "2px solid #15803D" : "1.5px solid #CBD5E1",
                          background: isSelected ? "#15803D" : "#FFFFFF",
                          color: isSelected ? "#FFFFFF" : "#1E293B",
                          fontWeight: 800,
                          fontSize: 15.5,
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        ₹{amt}
                      </button>
                    );
                  })}
                </div>

                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "#334155", marginBottom: 6 }}>
                  {t.customAmountLabel}
                </label>
                <div style={{ position: "relative" }}>
                  <IndianRupee size={16} color="#15803D" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={customAmount}
                    onChange={handleCustomAmountChange}
                    placeholder={t.customAmountPlaceholder}
                    disabled={isSubmitting}
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "10px 12px 10px 34px",
                      borderRadius: 8,
                      border: customAmount ? "2px solid #15803D" : "1.5px solid #CBD5E1",
                      fontSize: 15,
                      fontWeight: 700,
                      background: "#FFFFFF",
                    }}
                  />
                </div>
                <div style={{ fontSize: 12, color: "#64748B", marginTop: 6 }}>
                  {t.amountRangeHint(effectiveMinAmount, effectiveMaxAmount)}
                </div>
                {formErrors.amount && (
                  <p style={{ color: "#DC2626", fontSize: 12.5, margin: "6px 0 0 0", fontWeight: 600 }}>
                    {formErrors.amount}
                  </p>
                )}
              </div>

              {/* Mandatory Non-Refundable Policy Checkbox */}
              <div
                style={{
                  background: formErrors.policyAccepted ? "#FEF2F2" : "#FEFCE8",
                  border: formErrors.policyAccepted ? "1.5px solid #DC2626" : "1px solid #FDE047",
                  borderRadius: 10,
                  padding: "12px 14px",
                  marginBottom: 20,
                }}
              >
                <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={policyAccepted}
                    onChange={(e) => {
                      setPolicyAccepted(e.target.checked);
                      setFormErrors((prev) => ({ ...prev, policyAccepted: undefined }));
                    }}
                    disabled={isSubmitting}
                    style={{ marginTop: 3, width: 17, height: 17, accentColor: "#15803D" }}
                  />
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: "#713F12", lineHeight: 1.5 }}>
                    {t.policyCheckboxLabel} <span style={{ color: "#DC2626" }}>*</span>
                  </span>
                </label>
                {formErrors.policyAccepted && (
                  <p style={{ color: "#DC2626", fontSize: 12.5, margin: "6px 0 0 27px", fontWeight: 600 }}>
                    {formErrors.policyAccepted}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isVerifying || purposes.length === 0}
                style={{
                  width: "100%",
                  padding: "14px 24px",
                  borderRadius: 10,
                  border: "none",
                  background: isSubmitting || isVerifying ? "#94A3B8" : "linear-gradient(135deg, #15803D 0%, #14532D 100%)",
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: 800,
                  cursor: isSubmitting || isVerifying || purposes.length === 0 ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  boxShadow: "0 6px 18px rgba(21, 128, 61, 0.28)",
                }}
              >
                <span>
                  {isVerifying
                    ? t.verifyingBtn
                    : isSubmitting
                      ? t.processingBtn
                      : activeAmount > 0
                        ? `${t.proceedBtn} (₹${activeAmount.toLocaleString("en-IN")})`
                        : t.proceedBtn}
                </span>
                {!isSubmitting && !isVerifying && <ArrowRight size={18} />}
              </button>
            </form>
          </div>

          {/* RIGHT: Pre-Checkout Summary & Donation Policy */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Checkout Summary Card */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: 16,
                border: "2px solid #15803D",
                padding: 22,
                boxShadow: "0 8px 24px rgba(20, 83, 45, 0.08)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, color: "#14532D" }}>
                <FileCheck2 size={20} />
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{t.summaryTitle}</h3>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 10, borderBottom: "1px dashed #E2E8F0" }}>
                  <span style={{ color: "#64748B", fontWeight: 600 }}>{t.summaryPurpose}</span>
                  <span style={{ color: "#0F172A", fontWeight: 800, textAlign: "right" }}>
                    {selectedPurpose ? getPurposeTitle(selectedPurpose) : t.notSelected}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 10, borderBottom: "1px dashed #E2E8F0" }}>
                  <span style={{ color: "#64748B", fontWeight: 600 }}>{t.summaryDonor}</span>
                  <span style={{ color: "#0F172A", fontWeight: 700, textAlign: "right" }}>
                    {donorName.trim() || "—"}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, paddingTop: 2 }}>
                  <span style={{ color: "#14532D", fontWeight: 800, fontSize: 15 }}>{t.summaryAmount}</span>
                  <span style={{ color: "#15803D", fontWeight: 900, fontSize: 24 }}>
                    {activeAmount > 0 ? `₹${activeAmount.toLocaleString("en-IN")}` : "₹0"}
                  </span>
                </div>
              </div>
            </div>

            {/* Policy & Security Card */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: 16,
                border: "1px solid #E2E8F0",
                padding: 22,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, color: "#14532D" }}>
                <ShieldCheck size={20} color="#CA8A04" />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{t.policyTitle}</h3>
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 10, fontSize: 13.5, lineHeight: 1.65, color: "#334155" }}>
                {t.policyPoints.map((pt, idx) => (
                  <li key={idx}>{pt}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* PAYMENT RESULT & THANK YOU MODAL (PHASE 7) */}
      {resultModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 20,
              maxWidth: 520,
              width: "100%",
              overflow: "hidden",
              boxShadow: "0 24px 50px rgba(0,0,0,0.28)",
              position: "relative",
            }}
          >
            {/* Header Strip */}
            <div
              style={{
                background:
                  resultModal.type === "paid"
                    ? "linear-gradient(135deg, #15803D 0%, #14532D 100%)"
                    : resultModal.type === "pending"
                      ? "linear-gradient(135deg, #CA8A04 0%, #A16207 100%)"
                      : "linear-gradient(135deg, #DC2626 0%, #991B1B 100%)",
                color: "#FFFFFF",
                padding: "24px 24px 20px",
                textAlign: "center",
                position: "relative",
              }}
            >
              <button
                type="button"
                onClick={() => setResultModal(null)}
                aria-label={t.modals.closeBtn}
                style={{
                  position: "absolute",
                  top: 14,
                  right: 14,
                  background: "rgba(255,255,255,0.2)",
                  border: "none",
                  borderRadius: "50%",
                  width: 32,
                  height: 32,
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <X size={18} />
              </button>

              <div style={{ marginBottom: 10, display: "flex", justifyContent: "center" }}>
                {resultModal.type === "paid" ? (
                  <CheckCircle2 size={46} color="#FEF08A" />
                ) : resultModal.type === "pending" ? (
                  <Clock size={46} color="#FEF08A" />
                ) : (
                  <AlertCircle size={46} color="#FECACA" />
                )}
              </div>

              <h3 style={{ margin: "0 0 8px 0", fontSize: 24, fontWeight: 800 }}>
                {resultModal.type === "paid"
                  ? t.modals.successHeading
                  : resultModal.type === "pending"
                    ? t.modals.pendingHeading
                    : t.modals.failedHeading}
              </h3>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, opacity: 0.95 }}>
                {resultModal.type === "paid"
                  ? t.modals.successBody
                  : resultModal.type === "pending"
                    ? t.modals.pendingBody
                    : t.modals.failedBody}
              </p>
            </div>

            {/* Receipt Details */}
            <div style={{ padding: "22px 24px" }}>
              {resultModal.message && resultModal.type !== "paid" && (
                <div
                  style={{
                    background: "#FEF2F2",
                    border: "1px solid #FECACA",
                    color: "#991B1B",
                    borderRadius: 8,
                    padding: "8px 12px",
                    fontSize: 13,
                    fontWeight: 600,
                    marginBottom: 14,
                  }}
                >
                  {resultModal.message}
                </div>
              )}

              <div style={{ background: "#F8FAF8", borderRadius: 12, border: "1px solid #E2E8F0", padding: 16, display: "flex", flexDirection: "column", gap: 10, fontSize: 13.5, marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ color: "#64748B", fontWeight: 600 }}>{t.modals.receiptDonor}</span>
                  <span style={{ fontWeight: 800, color: "#0F172A" }}>{resultModal.data?.donorName || donorName}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ color: "#64748B", fontWeight: 600 }}>{t.modals.receiptAmount}</span>
                  <span style={{ fontWeight: 800, color: "#15803D", fontSize: 16 }}>
                    ₹{Number(resultModal.data?.amount || activeAmount).toLocaleString("en-IN")}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ color: "#64748B", fontWeight: 600 }}>{t.modals.receiptPurpose}</span>
                  <span style={{ fontWeight: 700, color: "#0F172A", textAlign: "right" }}>
                    {(isHi && resultModal.data?.purposeTitleHi) || resultModal.data?.purposeTitle || getPurposeTitle(selectedPurpose)}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ color: "#64748B", fontWeight: 600 }}>{t.modals.receiptRef}</span>
                  <span style={{ fontWeight: 800, color: "#1E293B", fontFamily: "monospace" }}>
                    {resultModal.data?.donationReference || "—"}
                  </span>
                </div>
                {resultModal.data?.razorpayPaymentId && (
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <span style={{ color: "#64748B", fontWeight: 600 }}>{t.modals.receiptPaymentId}</span>
                    <span style={{ fontWeight: 700, color: "#334155", fontFamily: "monospace" }}>
                      {resultModal.data.razorpayPaymentId}
                    </span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, paddingTop: 6, borderTop: "1px dashed #CBD5E1" }}>
                  <span style={{ color: "#64748B", fontWeight: 600 }}>{t.modals.receiptStatus}</span>
                  <span
                    style={{
                      padding: "3px 10px",
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 800,
                      background:
                        resultModal.type === "paid"
                          ? "#DCFCE7"
                          : resultModal.type === "pending"
                            ? "#FEF9C3"
                            : "#FEE2E2",
                      color:
                        resultModal.type === "paid"
                          ? "#166534"
                          : resultModal.type === "pending"
                            ? "#854D0E"
                            : "#991B1B",
                    }}
                  >
                    {resultModal.type === "paid"
                      ? t.modals.statusPaid
                      : resultModal.type === "pending"
                        ? t.modals.statusPending
                        : t.modals.statusFailed}
                  </span>
                </div>
              </div>

              {certDownloadError && resultModal.type === "paid" && (
                <div
                  style={{
                    background: "#FEF2F2",
                    border: "1px solid #FECACA",
                    color: "#991B1B",
                    borderRadius: 8,
                    padding: "8px 12px",
                    fontSize: 13,
                    fontWeight: 600,
                    marginBottom: 12,
                  }}
                >
                  {certDownloadError}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {resultModal.type === "paid" &&
                  resultModal.data?.donationId &&
                  resultModal.data?.certificateDownloadToken && (
                    <button
                      type="button"
                      disabled={downloadingCert}
                      onClick={handleDownloadGuestCertificate}
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: 8,
                        border: "none",
                        background: "#15803D",
                        color: "#FFFFFF",
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: downloadingCert ? "not-allowed" : "pointer",
                        opacity: downloadingCert ? 0.7 : 1,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                      }}
                    >
                      <Download size={16} />
                      {downloadingCert ? t.modals.downloadingCertBtn : t.modals.downloadCertBtn}
                    </button>
                  )}

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {resultModal.type === "pending" && (
                  <button
                    type="button"
                    disabled={isRefreshingStatus}
                    onClick={handleRefreshPendingStatus}
                    style={{
                      flex: 1,
                      padding: "11px 16px",
                      borderRadius: 8,
                      border: "none",
                      background: "#CA8A04",
                      color: "#FFFFFF",
                      fontWeight: 800,
                      fontSize: 14,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 7,
                    }}
                  >
                    <RefreshCw size={15} />
                    {t.modals.refreshStatusBtn}
                  </button>
                )}

                {resultModal.type === "failed" && (
                  <button
                    type="button"
                    onClick={() => {
                      const retryId = resultModal?.data?.donationId || pendingDonationId;
                      setResultModal(null);
                      startRazorpayCheckout(retryId);
                    }}
                    style={{
                      flex: 1,
                      padding: "11px 16px",
                      borderRadius: 8,
                      border: "none",
                      background: "#15803D",
                      color: "#FFFFFF",
                      fontWeight: 800,
                      fontSize: 14,
                      cursor: "pointer",
                    }}
                  >
                    {t.modals.retryPaymentBtn}
                  </button>
                )}

                <button
                  type="button"
                  onClick={resultModal.type === "paid" ? resetForNewDonation : () => setResultModal(null)}
                  style={{
                    flex: 1,
                    padding: "11px 16px",
                    borderRadius: 8,
                    border: "1.5px solid #CBD5E1",
                    background: "#FFFFFF",
                    color: "#1E293B",
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  {resultModal.type === "paid" ? t.modals.newDonationBtn : t.modals.closeBtn}
                </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

