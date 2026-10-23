import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SuccessPage from './SuccessPage';
import jsonfile from '../../functions/1.json';

const Form = ({ onSubmitSuccess }) => {
  const navigate = useNavigate();

  const onBack = () => navigate('/');
  // --- STATE: STEP TRACKING ---
  const [currentStep, setCurrentStep] = useState(1);

  // --- ALL ORIGINAL DATA PRESERVED ---
  const [onboarding, setOnboarding] = useState({
    fullName: '', phone: '', title: '', specialization: '', gender: '', city: '',
    registrationNumber: '', registrationCouncil: '', registrationYear: '',
    degree: '', college: '', completionYear: '', experience: '',
    clinicNumber: '', state: '', timings: '', fees: '', terms: false, status: 'Pending',
    associatedHospital: '',
    clinicAddress: { pincode: '', address: '', city: '', state: '', Block: ' ' },
    panNumber: '',
    aadharNumber: '',
    degreeDocNumber: '',
    businessDocNumber: '',
    otherDocNumber: ''
  });

  const [essentials, setEssentials] = useState({
    name: "", email: "", phone: "", secondaryId: "", speciality: "", experience: "",
    address: "", district: "", state: "", password: "", confirmPassword: "",
    phonenumberID: "", whatsAppBusinessAccountID: "", doctorfee: "",
    appointmentfee: "", otcfee: "", platformfee: "", appointmentdatelimit: "", role: "doctor",
    seconddoctorfee: "", secondappointmentfee: "", secondplatformfee: "", reappointmentdayslimit: "",
    current_booking: false
  });

  const [bankDetails, setBankDetails] = useState({
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    upiId: ''
  });

  const [cityList, setCityList] = useState([]);
  const [collegeList, setCollegeList] = useState([]);
  const [degreeList, setDegreeList] = useState([]);
  const specializationList = [
    "Allergy and Immunology",
    "Andrology",
    "Anesthesiology",
    "Audiology",
    "Ayurveda",
    "Bariatric Surgery",
    "Breast Surgery",
    "Cardiac Electrophysiology",
    "Cardiac Surgery",
    "Cardiology",
    "Cardiothoracic Surgery",
    "Child and Adolescent Psychiatry",
    "Clinical Nutrition",
    "Clinical Pathology",
    "Clinical Pharmacology",
    "Clinical Psychology",
    "Colorectal Surgery",
    "Community Medicine",
    "Cosmetic Surgery",
    "Cosmetology",
    "Critical Care Medicine",
    "Dentistry",
    "Dermatology",
    "Diabetology",
    "Electrophysiology",
    "Emergency Medicine",
    "Endocrinology",
    "Endodontics",
    "ENT (Otorhinolaryngology)",
    "Family Medicine",
    "Fetal Medicine",
    "Forensic Medicine",
    "Gastroenterology",
    "General Medicine",
    "General Physician",
    "Genetics and Genomic Medicine",
    "Geriatric Medicine",
    "Geriatric Psychiatry",
    "Geriatrics",
    "Gynecology",
    "Hand Surgery",
    "Hematology",
    "Hepatology",
    "Homeopathy",
    "Immunology",
    "Infectious Disease",
    "Infertility Specialist",
    "Internal Medicine",
    "Interventional Radiology",
    "Joint Replacement Surgery",
    "Lactation Consultant",
    "Laparoscopic Surgery",
    "Laser Surgery",
    "Maternal-Fetal Medicine",
    "Medical Genetics",
    "Medical Oncology",
    "Microbiology",
    "Naturopathy and Yoga",
    "Neonatology",
    "Nephrology",
    "Neurology",
    "Neurosurgery",
    "Nuclear Medicine",
    "Nutrition and Dietetics",
    "Obstetrics",
    "Obstetrics and Gynecology",
    "Occupational Medicine",
    "Occupational Therapy",
    "Oncology",
    "Ophthalmology",
    "Oral and Maxillofacial Surgery",
    "Orthodontics",
    "Orthopedics",
    "Other",
    "Pain Management",
    "Palliative Medicine",
    "Pathology",
    "Pediatric Cardiology",
    "Pediatric Dentistry",
    "Pediatric Endocrinology",
    "Pediatric Gastroenterology",
    "Pediatric Hematology and Oncology",
    "Pediatric Nephrology",
    "Pediatric Neurology",
    "Pediatric Pulmonology",
    "Pediatric Surgery",
    "Pediatrics",
    "Periodontics",
    "Physical Medicine and Rehabilitation",
    "Physiotherapy",
    "Plastic Surgery",
    "Preventive Medicine",
    "Proctology",
    "Prosthodontics",
    "Psychiatry",
    "Psychology",
    "Pulmonology",
    "Radiation Oncology",
    "Radiology",
    "Reproductive Medicine",
    "Respiratory Medicine",
    "Rheumatology",
    "Robotic Surgery",
    "Sexual Medicine",
    "Sexually Transmitted Diseases",
    "Siddha Medicine",
    "Sleep Medicine",
    "Speech and Language Therapy",
    "Spine Surgery",
    "Sports Medicine",
    "Surgical Gastroenterology",
    "Surgical Oncology",
    "Surgical Oncology",
    "Thoracic Surgery",
    "Transplant Surgery",
    "Trauma Surgery",
    "Tropical Medicine",
    "Unani Medicine",
    "Urology",
    "Vascular Surgery",
    "Venereology"
  ];

  const [approvedHospitals, setApprovedHospitals] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState({
    panCard: null, aadharCard: null, degreeDoc: null, photo: null, businessDoc: null, otherDoc: null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');


  const handlePincodeChange = async (val) => {
    setOnboarding(prev => ({ ...prev, clinicAddress: { ...prev.clinicAddress, pincode: val } }));

    if (val.length === 6) {
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${val}`);
        const data = await res.json();
        if (data && data[0] && data[0].Status === "Success") {
          const postOffice = data[0].PostOffice[0];
          setOnboarding(prev => ({
            ...prev,
            clinicAddress: {
              ...prev.clinicAddress,
              pincode: val,
              city: postOffice.District,
              state: postOffice.State,
              Block: postOffice.Block || " "
            }
          }));
          setEssentials(prev => ({
            ...prev,
            district: postOffice.District,
            state: postOffice.State
          }));
        } else {
          setOnboarding(prev => ({ ...prev, clinicAddress: { ...prev.clinicAddress, pincode: val, city: "", state: "", Block: " " } }));
          setEssentials(prev => ({ ...prev, district: "", state: "" }));
        }
      } catch (err) {
        console.error("Failed to fetch pincode details:", err);
        setOnboarding(prev => ({ ...prev, clinicAddress: { ...prev.clinicAddress, pincode: val, city: "", state: "", Block: " " } }));
        setEssentials(prev => ({ ...prev, district: "", state: "" }));
      }
    } else {
      setOnboarding(prev => ({ ...prev, clinicAddress: { ...prev.clinicAddress, pincode: val, city: "", state: "", Block: " " } }));
      setEssentials(prev => ({ ...prev, district: "", state: "" }));
    }
  };

  // --- ALL ORIGINAL LOGIC PRESERVED ---
  useEffect(() => {
    if (jsonfile && jsonfile.length > 0) {
      const states = [...new Set(jsonfile.map(item => item.state))].filter(Boolean);
      setCityList(states);
    }
  }, []);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || 'https://api.care2connect.in';
    console.log(`🚀 [Doctor Onboarding] Fetching all hospital requests to build Approved Hospitals list from ${apiBase}/c2c_app/hospital/requests...`);
    fetch(`${apiBase}/c2c_app/hospital/requests`, {
      headers: {
        'ngrok-skip-browser-warning': 'true'
      }
    })
      .then(res => {
        console.log("📥 [Doctor Onboarding] Response received from hospital requests endpoint. Status:", res.status);
        return res.json();
      })
      .then(data => {
        console.log("📦 [Doctor Onboarding] Raw API response data:", data);
        let list = [];
        if (Array.isArray(data)) list = data;
        else if (data && Array.isArray(data.requests)) list = data.requests;
        else if (data && Array.isArray(data.data)) list = data.data;
        else if (data && Array.isArray(data.hospitals)) list = data.hospitals;

        // Ensure we filter ONLY APPROVED hospitals
        const approved = list
          .filter(item => {
            const st = (item.status || 'Pending').toLowerCase();
            const isApproved = st === 'approved' || st === 'approve';
            console.log(`🔍 [Doctor Onboarding] Evaluation - Hospital: "${item.hospitalName || item.name}", Status: "${item.status}", IsApproved:`, isApproved);
            return isApproved;
          })
          .map(item => item.hospitalName || item.name || item.basicDetails?.hospitalName)
          .filter(Boolean);

        console.log("✅ [Doctor Onboarding] Filtered list of ONLY APPROVED hospitals:", approved);

        if (approved.length === 0) {
          console.warn("⚠️ [Doctor Onboarding] No approved hospitals found on backend. Loading premium visual fallbacks.");
          setApprovedHospitals(["Apollo Grace Hospital", "Fortis Healthcare", "Max Super Speciality", "Medanta Medicity"]);
        } else {
          const uniqueApproved = [...new Set(approved)];
          console.log("✨ [Doctor Onboarding] Populated unique approved hospitals in searchable dropdown:", uniqueApproved);
          setApprovedHospitals(uniqueApproved);
        }
      })
      .catch(err => {
        console.error("❌ [Doctor Onboarding] Error loading approved hospitals:", err);
        console.warn("⚠️ [Doctor Onboarding] Reverting to premium visual fallbacks.");
        setApprovedHospitals(["Apollo Grace Hospital", "Fortis Healthcare", "Max Super Speciality", "Medanta Medicity"]);
      });
  }, []);

  useEffect(() => {
    const currentState = onboarding.state || essentials.state;
    if (currentState) {
      const filteredData = jsonfile.filter(item => item.state === currentState);
      setDegreeList([...new Set(filteredData.map(item => item.course))].filter(Boolean));
      setCollegeList([...new Set(filteredData.map(item => item.college))].filter(Boolean));
    }
  }, [onboarding.state, essentials.state]);



  const uploadToS3 = async (imageUri) => {
    const fileName = `${Date.now()}_${Math.floor(Math.random() * 10000)}.jpg`;
    const formData = new FormData();

    // Check if running in a Web browser environment and handle Blob/base64 conversions correctly
    if (imageUri instanceof File || imageUri instanceof Blob) {
      formData.append('image', imageUri, fileName);
    } else if (typeof imageUri === 'string' && imageUri.startsWith('data:')) {
      try {
        const arr = imageUri.split(',');
        const mime = arr[0].match(/:(.*?);/)[1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        formData.append('image', blob, fileName);
      } catch (e) {
        console.error("Failed to parse base64 URI", e);
        formData.append('image', {
          uri: imageUri,
          name: fileName,
          type: 'image/jpeg',
        });
      }
    } else {
      formData.append('image', {
        uri: imageUri,
        name: fileName,
        type: 'image/jpeg',
      });
    }

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'https://api.care2connect.in';
      const res = await fetch(
        `${apiBase}/duniyape/aws/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      return data?.url;
    } catch (err) {
      console.error("S3 Error:", err);
      return null;
    }
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedFiles(prev => ({ ...prev, [field]: { file, preview: reader.result } }));
    };
    reader.readAsDataURL(file);
  };


  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    if (essentials.password && essentials.password !== essentials.confirmPassword) {
      return alert("Passwords do not match!");
    }
    if (!essentials.password) {
      return alert("Please enter password!");
    }
    if (!onboarding.terms) return alert("Please accept the Terms & Conditions");

    try {
      setIsSubmitting(true);
      setSubmitStatus("Uploading documents to S3...");

      // Upload all 4 files to S3 in parallel
      const filesToUpload = Object.values(uploadedFiles).filter(f => f && f.file).length;
      setUploadProgress({ current: 0, total: filesToUpload });
      let completedCount = 0;

      const uploadPromises = Object.entries(uploadedFiles).map(async ([key, fileObj]) => {
        if (!fileObj || !fileObj.file) return [key, null];
        console.log(`Uploading ${key} to S3 on form submission...`);
        const url = await uploadToS3(fileObj.file);
        completedCount++;
        setUploadProgress(prev => ({ ...prev, current: completedCount }));
        console.log(`Uploaded ${key} S3 URL:`, url);
        return [key, url];
      });

      const uploadedResults = await Promise.all(uploadPromises);
      const s3Urls = Object.fromEntries(uploadedResults);

      setSubmitStatus("Synchronizing profile with backend...");

      const documentsUrls = {
        panCard: s3Urls.panCard || uploadedFiles.panCard?.preview || null,
        aadharCard: s3Urls.aadharCard || uploadedFiles.aadharCard?.preview || null,
        degreeDoc: s3Urls.degreeDoc || uploadedFiles.degreeDoc?.preview || null,
        businessDoc: s3Urls.businessDoc || uploadedFiles.businessDoc?.preview || null,
        otherDoc: s3Urls.otherDoc || uploadedFiles.otherDoc?.preview || null,
        photo: s3Urls.photo || uploadedFiles.photo?.preview || null,
      };

      const finalData = {
        id: `APP-${Date.now().toString().slice(-4)}`,
        status: onboarding.status || 'Pending',
        date: new Date().toISOString().split('T')[0],
        onboarding,
        essentials,
        bankDetails,
        documents: documentsUrls
      };

      // Create a flat payload exactly matching the data and fields for the API request
      const apiPayload = {
        ...onboarding,
        ...essentials,
        ...bankDetails,
        ...documentsUrls
      };

      const apiBase = import.meta.env.VITE_API_URL || 'https://api.care2connect.in';
      const requestUrl = `${apiBase}/c2c_app/doctor/request`;

      const headers = {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true"
      };

      console.log(`📤 [Doctor Onboarding] POSTing flat payload to ${requestUrl}:`, apiPayload);

      const response = await fetch(requestUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(apiPayload)
      });

      console.log("📥 [Doctor Onboarding] Server responded with status:", response.status);

      if (!response.ok) {
        throw new Error(`API error! status: ${response.status}`);
      }

      const responseData = await response.json().catch(() => ({ message: "No JSON response" }));
      console.log("🎉 [Doctor Onboarding] Server response data:", responseData);


      setIsSubmitted(true);
      if (onSubmitSuccess) {
        onSubmitSuccess({ ...finalData, documents: uploadedFiles });
      }

      // Reset Form
      setCurrentStep(1);
      setOnboarding({
        fullName: '', phone: '', title: '', specialization: '', gender: '', city: '',
        registrationNumber: '', registrationCouncil: '', registrationYear: '',
        degree: '', college: '', completionYear: '', experience: '',
        clinicNumber: '', state: '', timings: '', fees: '', terms: false, status: 'Pending',
        associatedHospital: '',
        clinicAddress: { pincode: '', address: '', city: '', state: '', Block: ' ' },
        panNumber: '',
        aadharNumber: '',
        degreeDocNumber: '',
        businessDocNumber: '',
        otherDocNumber: ''
      });
      setEssentials({
        name: "", email: "", phone: "", secondaryId: "", speciality: "", experience: "",
        address: "", district: "", state: "", password: "", confirmPassword: "",
        phonenumberID: "", whatsAppBusinessAccountID: "", doctorfee: "",
        appointmentfee: "", otcfee: "", platformfee: "", appointmentdatelimit: "", role: "doctor",
        seconddoctorfee: "", secondappointmentfee: "", secondplatformfee: "", reappointmentdayslimit: "",
        current_booking: false
      });
      setBankDetails({
        accountHolderName: '',
        bankName: '',
        accountNumber: '',
        ifscCode: '',
        upiId: ''
      });
      setUploadedFiles({ panCard: null, aadharCard: null, degreeDoc: null, photo: null, businessDoc: null, otherDoc: null });

    } catch (error) {
      console.error("Submission failed:", error);
      alert("Failed to submit data to the server. Please check the console for details.");
    } finally {
      setIsSubmitting(false);
      setSubmitStatus('');
    }
  };

  const nextStep = () => {
    if (currentStep === 3 && (!onboarding.clinicAddress?.city || !onboarding.clinicAddress?.state)) {
      showErrorAlert("Required", "City and State are required. Please enter a valid Pincode.");
      return;
    }
    setCurrentStep(prev => Math.min(prev + 1, 7));
  };
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const currentYear = new Date().getFullYear();
  const yearList = Array.from({ length: currentYear - 1949 }, (_, i) => (currentYear - i).toString());

  const isStepValid = (step) => {
    switch (step) {
      case 1: return !!(onboarding.fullName && essentials.email && essentials.email.includes('@') && onboarding.phone && onboarding.gender);
      case 2: return !!(onboarding.state && onboarding.college && onboarding.degree && onboarding.completionYear && onboarding.registrationNumber && onboarding.registrationYear && essentials.experience && onboarding.specialization);
      case 3: return !!(onboarding.clinicAddress?.address && onboarding.clinicNumber && onboarding.fees && essentials.platformfee && onboarding.clinicAddress?.city && onboarding.clinicAddress?.state);
      case 4: return !!(
        uploadedFiles.panCard &&
        uploadedFiles.aadharCard &&
        uploadedFiles.degreeDoc &&
        uploadedFiles.photo &&
        onboarding.panNumber?.trim() &&
        onboarding.aadharNumber?.trim()
      );
      case 5: return !!(bankDetails.accountHolderName && bankDetails.bankName && bankDetails.accountNumber && bankDetails.ifscCode && bankDetails.upiId);
      case 6: return !!(essentials.password && essentials.password === essentials.confirmPassword && onboarding.terms);
      default: return true;
    }
  };

  const renderDocPreview = (label, docObj, docNo = null) => (
    <div className="flex flex-col items-center gap-1 bg-white p-2.5 rounded-xl border border-slate-100 shadow-sm">
      {docObj?.preview ? (
        <div className="w-full h-16 rounded border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center">
          {(docObj.preview.startsWith('data:image') || docObj.preview.startsWith('http')) ? (
            <img src={docObj.preview} className="object-cover w-full h-full" alt={label} />
          ) : (
            <span className="text-[10px] font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded">FILE</span>
          )}
        </div>
      ) : (
        <div className="w-full h-16 rounded border border-dashed border-red-200 bg-red-50 flex items-center justify-center">
          <span className="text-red-400 text-xs font-bold">MISSING</span>
        </div>
      )}
      <span className="text-[10px] font-bold text-slate-700 text-center leading-tight">{label}</span>
      {docNo && <span className="text-[9px] font-semibold text-slate-500 text-center truncate max-w-full font-mono">{docNo}</span>}
    </div>
  );

  if (isSubmitted) {
    return (
      <SuccessPage
        title="Doctor Registration Successful!"
        description="Your onboarding request has been submitted successfully and is under review. Our administrative team will verify your credentials and send an approval update shortly."
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900">
      {isSubmitting && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-[9999] flex flex-col items-center justify-center text-white animate-in fade-in duration-300">
          <div className="bg-white/10 p-8 rounded-[2.5rem] border border-white/20 flex flex-col items-center max-w-sm w-full mx-4 shadow-2xl text-center">
            {submitStatus === "Uploading documents to S3..." && uploadProgress.total > 0 ? (
              <>
                <div className="w-full bg-white/10 rounded-full h-3 mb-6 overflow-hidden relative border border-white/20">
                  <div
                    className="bg-blue-500 h-full rounded-full transition-all duration-500 ease-out relative"
                    style={{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                  </div>
                </div>
                <h3 className="text-xl font-black uppercase tracking-wider mb-2">Uploading Files</h3>
                <p className="text-xs font-bold text-slate-200 uppercase tracking-widest animate-pulse">
                  {uploadProgress.current} of {uploadProgress.total} Complete
                </p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mb-6"></div>
                <h3 className="text-xl font-black uppercase tracking-wider mb-2">Submitting Profile</h3>
                <p className="text-xs font-bold text-slate-200 uppercase tracking-widest animate-pulse">{submitStatus}</p>
              </>
            )}
          </div>
        </div>
      )}


      {/* Care2Connect Header Theme */}
      <div className="w-full bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#3b82f6] pt-12 pb-24 px-6 text-center text-white">
        <h1 className="text-3xl font-black italic tracking-tighter uppercase">Care2Connect</h1>
        <p className="text-[10px] font-bold uppercase opacity-60 tracking-[0.3em] mt-2">Horizontal Admin Workflow</p>

        {/* Step Progress Bar */}
        <div className="max-w-2xl mx-auto mt-10 flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/20 -translate-y-1/2 z-0"></div>
          {[1, 2, 3, 4, 5, 6, 7].map(step => (
            <div key={step} className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-black text-xs transition-all duration-500 ${currentStep >= step ? 'bg-white text-blue-900 shadow-xl scale-110' : 'bg-blue-800 text-blue-300 border border-white/20'}`}>
              {step}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto -mt-12 px-4 pb-20">
        <form onSubmit={handleFinalSubmit} className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/10 overflow-hidden border border-slate-100">
          <div className="p-8 md:p-12">
            {/* Step 1: Identity */}
            {currentStep === 1 && (
              <StepWrapper title="Identity & Contacts">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input label="Full Name" value={onboarding.fullName} onChange={v => { setOnboarding({ ...onboarding, fullName: v }); setEssentials({ ...essentials, name: v }); }} />
                  <Input label="Email Address" type="email" error={essentials.email && !essentials.email.includes('@') ? "Must include @" : null} placeholder="doctor@example.com" value={essentials.email} onChange={v => setEssentials({ ...essentials, email: v })} />
                  <Input label="Primary Phone Number" type="tel" pattern="[0-9]{10}" maxLength="10" placeholder="10-digit number" value={onboarding.phone} onChange={v => { setOnboarding({ ...onboarding, phone: v.replace(/[^0-9]/g, '') }); setEssentials({ ...essentials, phone: v.replace(/[^0-9]/g, '') }); }} />
                  {/* <Input label="Secondary ID" value={essentials.secondaryId} onChange={v => setEssentials({ ...essentials, secondaryId: v })} /> */}
                  <Input label="Phone Number ID" required={false} type="tel" pattern="[0-9]{10}" maxLength="10" placeholder="10-digit number" value={essentials.phonenumberID} onChange={v => setEssentials({ ...essentials, phonenumberID: v.replace(/[^0-9]/g, '') })} />
                  <Input label="WhatsApp Business ID" required={false} type="tel" pattern="[0-9]{10}" maxLength="10" placeholder="10-digit number" value={essentials.whatsAppBusinessAccountID} onChange={v => setEssentials({ ...essentials, whatsAppBusinessAccountID: v.replace(/[^0-9]/g, '') })} />
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black text-slate-700 uppercase mb-2 block">Gender Selection</label>
                    <div className="flex gap-3">
                      {['Male', 'Female', 'Other'].map(g => (
                        <button key={g} type="button" onClick={() => setOnboarding({ ...onboarding, gender: g })}
                          className={`flex-1 py-4 text-xs font-black rounded-2xl border-2 transition-all ${onboarding.gender === g ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-slate-100 text-slate-400'}`}>
                          {g.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </StepWrapper>
            )}

            {/* Step 2: Academic */}
            {currentStep === 2 && (
              <StepWrapper title="Academic & Medical License">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SearchableDropdown label="State of Education" options={cityList} value={onboarding.state} onChange={v => { setOnboarding({ ...onboarding, state: v }); setEssentials({ ...essentials, state: v }); }} />
                  <SearchableDropdown label="Name of Institution" options={collegeList} value={onboarding.college} onChange={v => setOnboarding({ ...onboarding, college: v })} />
                  <SearchableDropdown label="Highest Qualification" options={degreeList} value={onboarding.degree} onChange={v => setOnboarding({ ...onboarding, degree: v })} />
                  <SearchableDropdown label="Field of Specialization" options={specializationList} value={onboarding.specialization} onChange={v => { setOnboarding({ ...onboarding, specialization: v }); setEssentials({ ...essentials, speciality: v }); }} />
                  <SearchableDropdown label="Year of Completion" options={yearList} value={onboarding.completionYear} onChange={v => setOnboarding({ ...onboarding, completionYear: v })} />
                  <Input label="Total Years of Experience" type="number" min="0" max="100" value={essentials.experience} onChange={v => { setEssentials({ ...essentials, experience: v }); setOnboarding({ ...onboarding, experience: v }); }} />
                  <Input label="Registration Number" value={onboarding.registrationNumber} onChange={v => setOnboarding({ ...onboarding, registrationNumber: v })} />
                  <SearchableDropdown label="Registration Year" options={yearList} value={onboarding.registrationYear} onChange={v => setOnboarding({ ...onboarding, registrationYear: v })} />
                </div>
              </StepWrapper>
            )}

            {/* Step 3: Clinical */}
            {currentStep === 3 && (
              <StepWrapper title="Clinic & Fee Configuration">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input label="Pincode" type="number" placeholder="6-digit Pincode" value={onboarding.clinicAddress?.pincode || ''} onChange={handlePincodeChange} />
                  <Input label="Block" placeholder="Block / Tehsil" value={onboarding.clinicAddress?.Block || ''} onChange={v => setOnboarding({ ...onboarding, clinicAddress: { ...onboarding.clinicAddress, Block: v } })} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="City" value={onboarding.clinicAddress?.city || ''} onChange={v => setOnboarding({ ...onboarding, clinicAddress: { ...onboarding.clinicAddress, city: v } })} />
                    <Input label="State" value={onboarding.clinicAddress?.state || ''} onChange={v => { setOnboarding({ ...onboarding, clinicAddress: { ...onboarding.clinicAddress, state: v } }); setEssentials({ ...essentials, state: v }); }} />
                  </div>
                  <Input label="Clinic Number" type="tel" pattern="[0-9]{10}" maxLength="10" placeholder="10-digit number" value={onboarding.clinicNumber} onChange={v => setOnboarding({ ...onboarding, clinicNumber: v.replace(/[^0-9]/g, '') })} />
                  <div className="md:col-span-2">
                    <Input label="Clinic Address" value={onboarding.clinicAddress?.address || ''} onChange={v => { setOnboarding({ ...onboarding, clinicAddress: { ...onboarding.clinicAddress, address: v } }); setEssentials({ ...essentials, address: v }); }} />
                  </div>
                  <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col">
                      <label className="text-[10px] font-black text-slate-700 uppercase mb-2 ml-1">Appt Date Limit</label>
                      <input type="number" min="0" placeholder="e.g. 7" value={essentials.appointmentdatelimit} onChange={e => setEssentials({ ...essentials, appointmentdatelimit: e.target.value })} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl text-sm font-black text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all" />
                    </div>
                    {/* Hiding current_booking for now 
                    <label className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl cursor-pointer">
                      <input type="checkbox" checked={essentials.current_booking} onChange={e => setEssentials({ ...essentials, current_booking: e.target.checked })} className="w-6 h-6 rounded text-blue-600" />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Current Booking</span>
                    </label>
                    */}
                  </div>
                  <div className="md:col-span-2">
                    <SearchableDropdown label="Associated Hospital" required={false} options={approvedHospitals} value={onboarding.associatedHospital || ''} onChange={v => setOnboarding({ ...onboarding, associatedHospital: v })} />
                  </div>
                </div>

                <div className="mt-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase mb-3 ml-1 tracking-wider">Primary Visit Fees</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <FeeInput label="Doc Fee" value={onboarding.fees} onChange={v => {
                      setOnboarding({ ...onboarding, fees: v });
                      const platform = essentials.platformfee || 0;
                      const appt = Number(v || 0) + Number(platform);
                      setEssentials({ ...essentials, doctorfee: v, appointmentfee: appt.toString() });
                    }} />
                    <FeeInput label="Platform Fee" value={essentials.platformfee} onChange={v => {
                      const doc = onboarding.fees || 0;
                      const appt = Number(doc) + Number(v || 0);
                      setEssentials({ ...essentials, platformfee: v, appointmentfee: appt.toString() });
                    }} />
                    <FeeInput label="Appt Fee" value={essentials.appointmentfee} disabled={true} onChange={() => { }} required={false} />
                  </div>
                </div>

                <div className="mt-8 bg-gradient-to-r from-blue-50/50 via-indigo-50/50 to-slate-50/50 border border-blue-100/70 rounded-[2rem] p-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xs font-black text-blue-900 uppercase tracking-wider flex items-center gap-2">
                      <span className="text-lg">⚙️</span> Advanced Fee & Reappointment Settings
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-white/75 backdrop-blur-sm rounded-2xl border border-slate-100">
                    <FeeInput label="2nd Doc Fee" required={true} value={essentials.seconddoctorfee} onChange={v => {
                      const platform = essentials.secondplatformfee || 0;
                      const appt = Number(v || 0) + Number(platform);
                      setEssentials({ ...essentials, seconddoctorfee: v, secondappointmentfee: appt.toString() });
                    }} />
                    <FeeInput label="2nd Platform" required={true} value={essentials.secondplatformfee} onChange={v => {
                      const doc = essentials.seconddoctorfee || 0;
                      const appt = Number(doc) + Number(v || 0);
                      setEssentials({ ...essentials, secondplatformfee: v, secondappointmentfee: appt.toString() });
                    }} />
                    <FeeInput label="2nd Appt Fee" required={true} disabled={true} value={essentials.secondappointmentfee} onChange={() => { }} />
                    <div className="flex flex-col">
                      <label className="text-[9px] font-black text-blue-900 uppercase mb-1.5 ml-1">Reappt Days Limit</label>
                      <input required={true} type="number" min="0" placeholder="e.g. 15" value={essentials.reappointmentdayslimit} onChange={e => setEssentials({ ...essentials, reappointmentdayslimit: e.target.value })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-sm font-black text-blue-600 outline-none" />
                    </div>
                  </div>
                </div>
              </StepWrapper>
            )}

            {/* Step 4: Documents */}
            {currentStep === 4 && (
              <StepWrapper title="Document Verification Vault">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* PAN CARD */}
                  <div className="flex flex-col gap-3 p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
                    <Input
                      label="PAN Card Number"
                      placeholder="e.g. ABCDE1234F"
                      maxLength={10}
                      required={true}
                      value={onboarding.panNumber || ''}
                      onChange={v => setOnboarding({ ...onboarding, panNumber: v.toUpperCase() })}
                    />
                    <FileBox label="PAN CARD FILE" field="panCard" file={uploadedFiles.panCard} onChange={handleFileChange} required={true} />
                  </div>

                  {/* AADHAR CARD */}
                  <div className="flex flex-col gap-3 p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
                    <Input
                      label="Aadhar Card Number"
                      placeholder="12-digit Aadhar Number"
                      maxLength={12}
                      type="tel"
                      required={true}
                      value={onboarding.aadharNumber || ''}
                      onChange={v => setOnboarding({ ...onboarding, aadharNumber: v.replace(/\D/g, '') })}
                    />
                    <FileBox label="AADHAR CARD FILE" field="aadharCard" file={uploadedFiles.aadharCard} onChange={handleFileChange} required={true} />
                  </div>

                  {/* EDUCATION CERTIFICATE */}
                  <div className="flex flex-col gap-3 p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
                    <Input
                      label="Certificate / Degree No."
                      placeholder="Degree / Certificate Number"
                      required={false}
                      value={onboarding.degreeDocNumber || ''}
                      onChange={v => setOnboarding({ ...onboarding, degreeDocNumber: v })}
                    />
                    <FileBox label="EDUCATION CERTIFICATE FILE" field="degreeDoc" file={uploadedFiles.degreeDoc} onChange={handleFileChange} required={true} />
                  </div>

                  {/* PHOTO */}
                  <div className="flex flex-col gap-3 p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl justify-between">
                    <div>
                      <label className="text-[10px] font-black text-slate-700 uppercase mb-2 ml-1 block">Passport Photo</label>
                      <p className="text-xs text-slate-500 ml-1">Upload a clear doctor profile photo</p>
                    </div>
                    <FileBox label="PHOTO FILE" field="photo" file={uploadedFiles.photo} onChange={handleFileChange} required={true} />
                  </div>

                  {/* OPTIONAL DOCUMENTS */}
                  <div className="col-span-1 md:col-span-2 mt-2 pt-4 border-t border-slate-200">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-wider">Optional Documents</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* BUSINESS DOC */}
                      <div className="flex flex-col gap-3 p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
                        <Input
                          label="Business Doc Number"
                          placeholder="Registration / GST Number"
                          required={false}
                          value={onboarding.businessDocNumber || ''}
                          onChange={v => setOnboarding({ ...onboarding, businessDocNumber: v })}
                        />
                        <FileBox label="BUSINESS DOC FILE" field="businessDoc" file={uploadedFiles.businessDoc} onChange={handleFileChange} required={false} />
                      </div>

                      {/* OTHER DOC */}
                      <div className="flex flex-col gap-3 p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
                        <Input
                          label="Other Doc Number"
                          placeholder="Document / ID Number"
                          required={false}
                          value={onboarding.otherDocNumber || ''}
                          onChange={v => setOnboarding({ ...onboarding, otherDocNumber: v })}
                        />
                        <FileBox label="OTHER DOC FILE" field="otherDoc" file={uploadedFiles.otherDoc} onChange={handleFileChange} required={false} />
                      </div>
                    </div>
                  </div>
                </div>
              </StepWrapper>
            )}

            {/* Step 5: Bank Details */}
            {currentStep === 5 && (
              <StepWrapper title="Bank Details">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Account Holder Name"
                    value={bankDetails.accountHolderName}
                    onChange={v => setBankDetails({ ...bankDetails, accountHolderName: v })}
                  />
                  <Input
                    label="Bank Name"
                    value={bankDetails.bankName}
                    onChange={v => setBankDetails({ ...bankDetails, bankName: v })}
                  />
                  <Input
                    label="Account Number"
                    type="tel"
                    pattern="[0-9]{9,18}"
                    maxLength="18"
                    placeholder="Enter Account Number"
                    value={bankDetails.accountNumber}
                    onChange={v => setBankDetails({ ...bankDetails, accountNumber: v.replace(/[^0-9]/g, '') })}
                  />
                  <Input
                    label="IFSC Code"
                    maxLength="11"
                    placeholder="e.g. SBIN0001234"
                    value={bankDetails.ifscCode}
                    onChange={v => setBankDetails({ ...bankDetails, ifscCode: v.toUpperCase() })}
                    error={bankDetails.ifscCode && bankDetails.ifscCode.length !== 11 ? "IFSC Code must be 11 characters" : null}
                  />
                  <div className="md:col-span-2">
                    <Input
                      label="UPI ID"
                      placeholder="e.g. username@bank"
                      value={bankDetails.upiId}
                      onChange={v => setBankDetails({ ...bankDetails, upiId: v })}
                      error={bankDetails.upiId && !bankDetails.upiId.includes('@') ? "Must include @" : null}
                    />
                  </div>
                </div>
              </StepWrapper>
            )}

            {/* Step 6: Security & Confirmation */}
            {currentStep === 6 && (
              <StepWrapper title="Security & Confirmation">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <Input label="Admin Password" type="password" value={essentials.password} onChange={v => setEssentials({ ...essentials, password: v })} />
                  <Input label="Confirm Password" type="password" value={essentials.confirmPassword} onChange={v => setEssentials({ ...essentials, confirmPassword: v })} />
                </div>
                <div className="mb-8 pl-1">
                  {essentials.password && essentials.confirmPassword ? (
                    essentials.password === essentials.confirmPassword ? (
                      <span className="text-xs font-black text-green-600 tracking-wider uppercase">✓ Passwords Match</span>
                    ) : (
                      <span className="text-xs font-black text-red-500 tracking-wider uppercase">✗ Passwords Do Not Match</span>
                    )
                  ) : (
                    <span className="text-[10px] font-black text-slate-400 tracking-wider uppercase">Please fill both password fields</span>
                  )}
                </div>
                <label className="flex items-center gap-4 p-6 bg-blue-50 rounded-2xl border border-blue-100 cursor-pointer mb-8">
                  <input type="checkbox" checked={onboarding.terms} onChange={e => setOnboarding({ ...onboarding, terms: e.target.checked })} className="w-6 h-6 rounded text-blue-600" />
                  <span className="text-xs font-black text-blue-900 uppercase tracking-tighter">I certify all information is correct.</span>
                </label>
                <button
                  type="button"
                  onClick={nextStep}
                  disabled={!isStepValid(6)}
                  className={`w-full font-black py-5 rounded-2xl shadow-xl uppercase tracking-widest text-sm transition-all ${!isStepValid(6) ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-800 text-white shadow-blue-200'}`}
                >
                  Review Details
                </button>
              </StepWrapper>
            )}

            {/* Step 7: Review Summary */}
            {currentStep === 7 && (
              <StepWrapper title="Review Your Application">
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8 space-y-6 text-sm">
                  <div>
                    <h3 className="font-black text-blue-900 border-b border-slate-200 pb-2 mb-3">Identity & Contact</h3>
                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-slate-700">
                      <p><span className="font-bold">Name:</span> {onboarding.fullName || '-'}</p>
                      <p><span className="font-bold">Email:</span> {essentials.email || '-'}</p>
                      <p><span className="font-bold">Primary Phone:</span> {onboarding.phone || '-'}</p>
                      <p><span className="font-bold">Phone ID:</span> {essentials.phonenumberID || '-'}</p>
                      <p><span className="font-bold">WhatsApp ID:</span> {essentials.whatsAppBusinessAccountID || '-'}</p>
                      {/* <p><span className="font-bold">Secondary ID:</span> {essentials.secondaryId || '-'}</p> */}
                      <p><span className="font-bold">Gender:</span> {onboarding.gender || '-'}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-black text-blue-900 border-b border-slate-200 pb-2 mb-3">Academic & Medical</h3>
                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-slate-700">
                      <p><span className="font-bold">State:</span> {onboarding.state || '-'}</p>
                      <p><span className="font-bold">College:</span> {onboarding.college || '-'}</p>
                      <p><span className="font-bold">Degree:</span> {onboarding.degree || '-'}</p>
                      <p><span className="font-bold">Completion Year:</span> {onboarding.completionYear || '-'}</p>
                      <p><span className="font-bold">Specialization:</span> {onboarding.specialization || '-'}</p>
                      <p><span className="font-bold">Reg. Number:</span> {onboarding.registrationNumber || '-'}</p>
                      <p><span className="font-bold">Reg. Year:</span> {onboarding.registrationYear || '-'}</p>
                      <p><span className="font-bold">Experience (Yrs):</span> {onboarding.experience || '-'}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-black text-blue-900 border-b border-slate-200 pb-2 mb-3">Clinic & Fee Info</h3>
                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-slate-700">
                      <p><span className="font-bold">Pincode:</span> {onboarding.clinicAddress?.pincode || '-'}</p>
                      <p><span className="font-bold">Block:</span> {onboarding.clinicAddress?.Block || '-'}</p>
                      <p><span className="font-bold">City:</span> {onboarding.clinicAddress?.city || '-'}</p>
                      <p><span className="font-bold">State:</span> {onboarding.clinicAddress?.state || '-'}</p>
                      <p className="col-span-2"><span className="font-bold">Address:</span> {onboarding.clinicAddress?.address || '-'}</p>
                      <p className="col-span-2"><span className="font-bold">Clinic Number:</span> {onboarding.clinicNumber || '-'}</p>
                      <p><span className="font-bold">Appt Date Limit:</span> {essentials.appointmentdatelimit || '-'}</p>
                      {/* <p><span className="font-bold">Current Booking:</span> {essentials.current_booking ? 'Yes' : 'No'}</p> */}
                      <p className="col-span-2"><span className="font-bold">Associated Hospital:</span> {onboarding.associatedHospital || 'None Selected'}</p>
                      <p><span className="font-bold">Doc Fee:</span> ₹{onboarding.fees || '-'}</p>
                      <p><span className="font-bold">Platform Fee:</span> ₹{essentials.platformfee || '-'}</p>
                      <p><span className="font-bold">Appt Fee:</span> ₹{essentials.appointmentfee || '-'}</p>
                      <p><span className="font-bold">2nd Doc Fee:</span> ₹{essentials.seconddoctorfee || '-'}</p>
                      <p><span className="font-bold">2nd Platform:</span> ₹{essentials.secondplatformfee || '-'}</p>
                      <p><span className="font-bold">2nd Appt Fee:</span> ₹{essentials.secondappointmentfee || '-'}</p>
                      <p><span className="font-bold">Reappt Limit:</span> {essentials.reappointmentdayslimit ? `${essentials.reappointmentdayslimit} Days` : '-'}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-black text-blue-900 border-b border-slate-200 pb-2 mb-3">Bank Details</h3>
                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-slate-700">
                      <p><span className="font-bold">Account Holder Name:</span> {bankDetails.accountHolderName || '-'}</p>
                      <p><span className="font-bold">Bank Name:</span> {bankDetails.bankName || '-'}</p>
                      <p><span className="font-bold">Account Number:</span> {bankDetails.accountNumber || '-'}</p>
                      <p><span className="font-bold">IFSC Code:</span> {bankDetails.ifscCode || '-'}</p>
                      <p className="col-span-2"><span className="font-bold">UPI ID:</span> {bankDetails.upiId || '-'}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-black text-blue-900 border-b border-slate-200 pb-2 mb-3">Documents Uploaded</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {renderDocPreview("PAN", uploadedFiles.panCard, onboarding.panNumber)}
                      {renderDocPreview("Aadhar", uploadedFiles.aadharCard, onboarding.aadharNumber)}
                      {renderDocPreview("Edu Cert", uploadedFiles.degreeDoc, onboarding.degreeDocNumber)}
                      {renderDocPreview("Photo", uploadedFiles.photo)}
                      {uploadedFiles.businessDoc && renderDocPreview("Business Doc (Opt)", uploadedFiles.businessDoc, onboarding.businessDocNumber)}
                      {uploadedFiles.otherDoc && renderDocPreview("Other Doc (Opt)", uploadedFiles.otherDoc, onboarding.otherDocNumber)}
                    </div>
                  </div>
                </div>

                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-800 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-200 uppercase tracking-widest text-sm transition-all">
                  Confirm & Submit
                </button>
              </StepWrapper>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="bg-slate-50 p-6 flex justify-between items-center border-t border-slate-100">
            <button type="button" onClick={prevStep} disabled={currentStep === 1} className={`px-8 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${currentStep === 1 ? 'opacity-0' : 'text-slate-400 hover:text-blue-600'}`}>
              ← Back
            </button>
            {currentStep < 7 && (
              <button
                type="button"
                onClick={nextStep}
                disabled={!isStepValid(currentStep)}
                className={`border-2 px-10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!isStepValid(currentStep) ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed' : 'bg-white border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white'}`}
              >
                Next Step →
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

/* --- HELPERS --- */
const StepWrapper = ({ title, children }) => (
  <div className="animate-in fade-in slide-in-from-right-4 duration-500">
    <h2 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-4">
      {title}
      <div className="h-px flex-1 bg-slate-100"></div>
    </h2>
    {children}
  </div>
);

const Input = ({ label, value, onChange, type = "text", pattern, maxLength, minLength, min, max, placeholder, required = true, error }) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const currentType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="flex flex-col relative">
      <label className="text-[10px] font-black text-slate-700 uppercase mb-2 ml-1">
        {label} {!required && <span className="text-slate-500 normal-case tracking-normal ml-1">(Optional)</span>}
      </label>
      <div className="relative">
        <input required={required} type={currentType} value={value} onChange={e => onChange(e.target.value)} pattern={pattern} maxLength={maxLength} minLength={minLength} min={min} max={max} placeholder={placeholder} className={`w-full bg-slate-50 border ${error ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-blue-600'} p-4 rounded-2xl text-sm font-bold outline-none focus:bg-white transition-all ${isPassword ? 'pr-12' : ''}`} />
        {isPassword && (
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors">
            {showPassword ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            )}
          </button>
        )}
      </div>
      {error && <span className="text-[10px] text-red-500 font-bold ml-1 mt-1 uppercase tracking-wider">✗ {error}</span>}
    </div>
  );
};

const FeeInput = ({ label, value, onChange, required = true, disabled = false }) => (
  <div className="flex flex-col">
    <label className="text-[9px] font-black text-blue-900 uppercase mb-1.5 ml-1">{label} (₹)</label>
    <input required={required && !disabled} disabled={disabled} type="number" value={value} onChange={e => onChange(e.target.value)} className={`w-full bg-white border border-slate-200 p-3 rounded-xl text-sm font-black text-blue-600 outline-none ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-100' : ''}`} />
  </div>
);

const FileBox = ({ label, field, file, onChange, required = true }) => (
  <div className="flex flex-col gap-2">
    <label className="text-[10px] font-black text-slate-700 uppercase ml-1">{label}</label>
    <div className="relative h-32 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center bg-slate-50 hover:bg-blue-50 transition-all cursor-pointer overflow-hidden group">
      {file ? (
        <>
          <img src={file.preview} className="absolute inset-0 w-full h-full object-cover" alt="Preview" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-white text-xs font-bold uppercase tracking-widest">Change File</span>
          </div>
        </>
      ) : (
        <div className="text-center">
          <p className="text-[9px] font-black text-slate-400 mt-2 uppercase">Upload File</p>
        </div>
      )}
      <input required={required && !file} type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => onChange(e, field)} />
    </div>
  </div>
);

const SearchableDropdown = ({ label, options, value, onChange, required = true }) => {
  const [open, setOpen] = useState(false);

  const filteredOptions = (options || []).filter(o => o.toLowerCase().includes((value || '').toLowerCase()));

  return (
    <div className="flex flex-col relative">
      <label className="text-[10px] font-black text-slate-700 uppercase mb-2 ml-1">{label}</label>
      <input required={required} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl text-sm font-bold outline-none focus:bg-white focus:border-blue-600" value={value || ''} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 200)} onChange={e => onChange(e.target.value)} placeholder="Type or select..." />
      {open && filteredOptions.length > 0 && (
        <div className="absolute top-[105%] left-0 w-full bg-white border border-slate-100 rounded-2xl shadow-2xl z-50 max-h-40 overflow-y-auto p-2">
          {filteredOptions.map((o, i) => (
            <div key={i} onMouseDown={() => { onChange(o); setOpen(false); }} className="p-3 text-[11px] font-bold text-slate-600 hover:bg-blue-600 hover:text-white cursor-pointer rounded-xl transition-all">{o}</div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Form;

