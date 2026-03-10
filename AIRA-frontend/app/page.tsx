'use client'

import { useState } from "react"
import {
  FaLayerGroup,
  FaBrain,
  FaClock,
  FaClipboardList,
  FaCheckCircle,
  FaUser,
  FaBuilding,
  FaEnvelope,
  FaChevronDown,
  FaGraduationCap,
  FaDatabase,
  FaBullseye,
  FaMicrochip,
  FaProjectDiagram,
  FaShieldAlt,
  FaLightbulb
} from "react-icons/fa"

// --- Configuration Data (Static) ---

const stats = [
  { value: "7", label: "Key Dimensions", icon: FaLayerGroup },
  { value: "5", label: "Maturity Levels", icon: FaBrain },
  { value: "15", label: "Minutes to Complete", icon: FaClock },
  { value: "100%", label: "Personalized Plan", icon: FaClipboardList }
]

const questions = [
  // ... (Questions array remains the same)
  {
    id: "literacy",
    title: "AI literacy & adoption",
    icon: FaGraduationCap,
    color: "teal",
    desc: "How confident people are using AI to support everyday internal work, and whether they understand what it's good for and what it's not.",
    why: "If people don’t understand or trust AI, it won’t deliver value. Confident users unlock real productivity without adding risk.",
    levels: [
      "People have limited understanding of how AI can improve internal work. Little to no hands-on use.",
      "Some individuals are testing AI tools, but skills and confidence vary.",
      "Most people understand the basics and how AI can support routine tasks. Early training underway.",
      "Teams use AI in a consistent, supported way to reduce manual effort and improve throughput.",
      "AI skills are strong across the workforce. People know how to use AI safely and effectively for day-to-day work, with continuous upskilling."
    ]
  },

  {
    id: "data",
    title: "Data quality & accessibility",
    icon: FaDatabase,
    color: "blue",
    desc: "How accurate, organised and accessible your internal data is.",
    why: "AI depends completely on good data.",
    levels: [
      "Key internal data (documents, logs, forms, operational data) is scattered, inconsistent or hard to access.",
      "Some usable data exists, but quality varies and gaps create reliability issues.",
      "Data is being cleaned and organised. There are basic standards for structure and access.",
      "Data is reliable, governed and accessible enough for AI to automate and assist internal processes.",
      "High-quality, well-governed internal data consistently fuels automation, prediction and smarter workflows."
    ]
  },

  {
    id: "usecases",
    title: "Use cases & implementation",
    icon: FaBullseye,
    color: "teal",
    desc: "How AI use cases are identified and implemented.",
    why: "Clear use cases ensure real value.",
    levels: [
      "AI use cases are not clearly identified. There are no defined AI initiatives or agreed next steps.",
      "AI use cases are identified at a high level and explored through isolated PoCs or experiments primarily to understand feasibility or potential value.",
      "AI use cases are clearly framed around specific problems or decisions within teams. Implementation extends into pilots but remains siloed.",
      "Priority AI use cases are agreed using shared criteria and reviewed across the organisation. Implementation is coordinated across teams.",
      "Use-case identification is structured and repeatable across the organisation with clear ownership, sequencing and governance."
    ]
  },

  {
    id: "technology",
    title: "Technology & platforms",
    icon: FaMicrochip,
    color: "gray",
    desc: "How well internal systems support AI automation.",
    why: "Disconnected tools limit AI potential.",
    levels: [
      "Internal tools and systems have limited ability to integrate or automate. Technical debt slows change.",
      "Some systems support automation or AI features, but usage is inconsistent.",
      "Clear plan for where automation and AI fit, and how internal tools connect to support it.",
      "Internal tools are integrated and stable, supporting AI workflows, automation and data exchange.",
      "Technology environment is modern, connected and optimised for continuous automation and AI-driven efficiencies."
    ]
  },

  {
    id: "process",
    title: "Process maturity",
    icon: FaProjectDiagram,
    color: "purple",
    desc: "How clearly internal processes are defined.",
    why: "AI cannot automate unclear processes.",
    levels: [
      "Processes vary widely by team. High manual effort, workarounds and rework.",
      "Some processes becoming more consistent with emerging templates or shared steps.",
      "Key internal processes are mapped, documented and repeatable.",
      "Processes are monitored, improving and increasingly automated to reduce effort and cost.",
      "Processes are efficient, consistently automated and continually improved using AI insights."
    ]
  },

  {
    id: "governance",
    title: "Governance & risk",
    icon: FaShieldAlt,
    color: "pink",
    desc: "Rules and oversight for safe AI usage.",
    why: "Without governance AI introduces risk.",
    levels: [
      "No rules or oversight for how AI is used internally. People rely on judgement.",
      "Early guidance exists but not fully applied. Approval steps unclear.",
      "Clear rules on acceptable use, data protection and review of AI-generated work.",
      "AI usage is monitored for quality, safety and compliance. Teams know how to escalate issues.",
      "Governance is proactive and embedded with risk controls, transparency and quality checks."
    ]
  },

  {
    id: "vision",
    title: "Vision & value",
    icon: FaLightbulb,
    color: "teal",
    desc: "Shared vision of AI value.",
    why: "Vision ensures aligned AI initiatives.",
    levels: [
      "No clear idea of how AI should improve internal work.",
      "Early thoughts about efficiency or reducing admin burden.",
      "Shared view of how AI improves productivity, quality and speed with defined success measures.",
      "AI value tracked through cost savings, time saved, fewer errors and faster throughput.",
      "AI delivering measurable impact across internal operations and embedded in long-term optimisation strategy."
    ]
  }
]

// --- Configuration for API (Uses .env.local) ---
// Reads NEXT_PUBLIC_API_URL from environment variables.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";
const API_URL = API_BASE_URL + "/api/submit-assessment"; 


// --- Component to Display Results (Static View) ---
const AssessmentResults = ({ form, answers, comments }: { form: any, answers: any, questions: any[], comments: any }) => {
    
    // Helper function to get the color class for highlighting based on the dimension ID
    const getColorClass = (dimensionId: string) => {
        const q = questions.find(q => q.id === dimensionId);
        let color = 'gray';
        if (q) {
            if (q.color === 'teal') color = 'indigo'; 
            if (q.color === 'blue') color = 'blue';
            if (q.color === 'purple') color = 'purple';
            if (q.color === 'pink') color = 'pink';
            if (q.color === 'gray') color = 'gray';
        }
        return `border-l-4 border-${color}-500 bg-${color}-50`;
    };

    // Helper function to determine the framework category based on the selected level index (0-4)
    const getFrameworkCategory = (levelIndex: number) => {
        if (levelIndex === 0 || levelIndex === 1) {
            return {
                title: "Emerging",
                subtitle: "Foundation Setting",
                color: "bg-red-100 border-red-400 text-red-800"
            }; // Level 1 & 2
        } else if (levelIndex === 2) {
            return {
                title: "Developing",
                subtitle: "Value Optimisation",
                color: "bg-yellow-100 border-yellow-400 text-yellow-800"
            }; // Level 3
        } else if (levelIndex === 3 || levelIndex === 4) {
            return {
                title: "Advanced",
                subtitle: "Advanced Expertise",
                color: "bg-green-100 border-green-400 text-green-800"
            }; // Level 4 & 5
        }
        return { title: "N/A", subtitle: "Not Assessed", color: "bg-gray-100 border-gray-300 text-gray-600" };
    };

    return (
        <div className="min-h-screen bg-gray-100 p-4 sm:p-8">
            <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-xl p-6 md:p-10">
                
                {/* HEADER AND BASIC INFO */}
                <h1 className="text-3xl font-bold text-indigo-900 mb-2">AI READINESS ACCELERATOR PLAN</h1>
                
                <div className="p-4 mb-6 bg-indigo-50 rounded-lg border border-indigo-200">
                    <p className="text-sm font-semibold text-indigo-800 mb-2">Results for: {form.company || 'N/A'} | {form.industry || 'N/A'} | {form.country || 'N/A'}</p>
                    <p className="text-sm font-semibold text-indigo-800">User: {form.name || 'N/A'} ({form.role || 'N/A'})</p>
                </div>

                <div className="mb-6 p-3 bg-green-50 rounded-lg border border-green-200 flex items-center gap-2">
                    <FaCheckCircle className="text-green-600" />
                    <p className="text-sm font-medium text-green-800">Assessment complete! Your dimension-wise accelerator recommendations are ready.</p>
                </div>

                {/* DETAILED FRAMEWORK VIEW */}
                <h2 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">Your Assessment Results — Detailed Framework View</h2>

                <div className="overflow-x-auto mb-10">
                    <table className="min-w-full divide-y divide-gray-300 border border-gray-300 rounded-lg">
                        <thead className="bg-gray-100 sticky top-0">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider w-1/12">Dimension</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider w-2/12">What it is</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider w-2/12">Why it matters</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Level 1 Initial</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Level 2 Engaged</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Level 3 Defined</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Level 4 Managed</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Level 5 Optimised</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {questions.map((q) => {
                                // Get the selected level index (0 to 4). Use -1 if not selected.
                                const selectedIndex = answers[q.id] !== undefined ? answers[q.id] : -1; 
                                
                                return (
                                    <tr key={q.id}>
                                        {/* Dimension Column */}
                                        <td className={`px-4 py-4 whitespace-normal text-sm font-medium text-gray-900 align-top ${getColorClass(q.id)}`}>
                                            {q.title}
                                        </td>
                                        {/* What it is Column */}
                                        <td className="px-4 py-4 whitespace-normal text-sm text-gray-600 align-top">
                                            {q.desc}
                                        </td>
                                        {/* Why it matters Column */}
                                        <td className="px-4 py-4 whitespace-normal text-sm text-gray-600 align-top">
                                            {q.why}
                                        </td>
                                        
                                        {/* Level Columns (1 to 5) */}
                                        {[0, 1, 2, 3, 4].map((levelIndex) => {
                                            const isSelected = selectedIndex === levelIndex;
                                            
                                            // Dynamic Highlighting Logic: Highlight the selected cell
                                            const cellClasses = isSelected
                                                ? "bg-teal-200 text-gray-900 font-semibold border-2 border-teal-600" // Highlighted style
                                                : "text-gray-700"; // Default style

                                            return (
                                                <td 
                                                    key={levelIndex} 
                                                    className={`px-4 py-4 text-xs text-center align-top ${cellClasses}`}
                                                >
                                                    {/* Display Level Number (Level 1 to Level 5) */}
                                                    <div className="font-bold mb-1">Level {levelIndex + 1}</div>
                                                    {/* Display Level Sentence */}
                                                    {q.levels[levelIndex]}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* AI READINESS FRAMEWORK REFERENCE DIAGRAM (Logic based on image 2) */}
                <div className="mt-10 p-6 bg-white border-2 border-gray-200 rounded-2xl shadow-lg">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">AI Readiness Framework Reference</h3>
                    <div className="flex flex-col md:flex-row justify-center gap-4">
                        
                        {/* Emerging (Levels 1 & 2) */}
                        <div className={`p-6 rounded-xl text-center shadow-md flex-1 ${getFrameworkCategory(0).color}`}>
                            <h4 className="text-2xl font-bold mb-1">{getFrameworkCategory(0).title}</h4>
                            <p className="text-sm mb-3">{getFrameworkCategory(0).subtitle}</p>
                            <p className="text-xs font-semibold">(Readiness Level 1 & 2)</p>
                        </div>

                        {/* Developing (Level 3) */}
                        <div className={`p-6 rounded-xl text-center shadow-md flex-1 ${getFrameworkCategory(2).color}`}>
                            <h4 className="text-2xl font-bold mb-1">{getFrameworkCategory(2).title}</h4>
                            <p className="text-sm mb-3">{getFrameworkCategory(2).subtitle}</p>
                            <p className="text-xs font-semibold">(Readiness Level 3)</p>
                        </div>

                        {/* Advanced (Levels 4 & 5) */}
                        <div className={`p-6 rounded-xl text-center shadow-md flex-1 ${getFrameworkCategory(3).color}`}>
                            <h4 className="text-2xl font-bold mb-1">{getFrameworkCategory(3).title}</h4>
                            <p className="text-sm mb-3">{getFrameworkCategory(3).subtitle}</p>
                            <p className="text-xs font-semibold">(Readiness Level 4 & 5)</p>
                        </div>
                    </div>
                </div>
                {/* END OF FRAMEWORK DIAGRAM */}


                {/* Optional: Show Comments if any were entered */}
                {Object.values(comments).some(c => c && c.trim() !== "") && (
                    <div className="mt-8 p-6 bg-yellow-50 border border-yellow-300 rounded-xl">
                        <h3 className="font-bold text-lg text-yellow-800 mb-3">Additional Comments Provided:</h3>
                        <ul className="space-y-2">
                            {questions.map(q => {
                                const comment = comments[q.id];
                                if (comment && comment.trim() !== "") {
                                    return (
                                        <li key={q.id} className="text-sm text-gray-700 border-b border-yellow-200 pb-1">
                                            <span className="font-semibold text-yellow-700">{q.title}:</span> {comment}
                                        </li>
                                    );
                                }
                                return null;
                            })}
                        </ul>
                    </div>
                )}

                <div className="mt-8 text-center">
                    <button
                        onClick={() => window.location.reload()} // Simple way to restart the assessment
                        className="bg-indigo-700 text-white px-8 py-3 rounded-lg shadow-md hover:bg-indigo-800 transition">
                        Start New Assessment
                    </button>
                </div>

            </div>
        </div>
    );
};


// --- Main Component (Handles State and Submission) ---
export default function Home() {

  // UI State
  const [open, setOpen] = useState(true)
  const [startAssessment, setStartAssessment] = useState(false)
  const [openSection, setOpenSection] = useState<string | null>(null)
  const [showResults, setShowResults] = useState(false) // State to switch to results view

  // Form State
  const formInitial = {
    company: "",
    industry: "",
    country: "",
    department: "",
    name: "",
    email: "",
    role: ""
  }
  const [form, setForm] = useState(formInitial)
  
  // Assessment State: Stores the selected level index (0-4)
  const [answers, setAnswers] = useState<any>({})
  
  // State for comments
  const [comments, setComments] = useState<any>({}) 

  function handleChange(e: any) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  /* ---------- PROGRESS LOGIC ---------- */
  const basicFields = [
    form.company,
    form.industry,
    form.country,
    form.name,
    form.email,
    form.role
  ]

  const filledBasic = basicFields.filter(Boolean).length
  const filledQuestions = Object.keys(answers).length

  const totalFields = 6 + questions.length
  const progress = Math.round(((filledBasic + filledQuestions) / totalFields) * 100)

  const formComplete =
    form.company &&
    form.industry &&
    form.country &&
    form.name &&
    form.email &&
    form.role


  /* ALL QUESTIONS COMPLETED CHECK */
  const allQuestionsCompleted =
    Object.keys(answers).length === questions.length


  /* ---------- CONTINUE CLICK HANDLER ---------- */

  function startAssessmentHandler() {
    setStartAssessment(true)
    setOpen(false)
    setOpenSection(questions[0].id)
  }

  /* SUBMIT FUNCTION: Sends data to backend API and shows results on success */
  async function submitAssessment() {
    // --- CONSTRUCTING THE FINAL JSON PAYLOAD ---
    const finalAnswers: any = {};
    
    questions.forEach(q => {
        const levelIndex = answers[q.id];
        if (levelIndex !== undefined) {
            finalAnswers[q.id] = {
                levelIndex: levelIndex, // Level Number (0-based index)
                levelSentence: q.levels[levelIndex] // The actual sentence text
            };
        }
    });

    const payload = {
      form,
      answers: finalAnswers,
      comments
    }

    console.log("Sending Payload to Backend:", JSON.stringify(payload, null, 2)); 
    
    // Check if the base URL from .env is available
    if (!API_BASE_URL) {
        console.warn("NEXT_PUBLIC_API_URL is not set in .env. Falling back to local results view.");
        setShowResults(true);
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (response.ok) {
            // API call successful, now show the results view
            setShowResults(true);
        } else {
            // Handle HTTP errors (e.g., 400, 500)
            const errorData = await response.json();
            console.error("Server Error:", errorData);
            alert(`Submission failed! Server responded with status: ${response.status}. Please check the console for details.`);
        }
    } catch (error) {
        // Handle network errors (e.g., server down, no connection)
        console.error("Network or Fetch Error:", error);
        alert("An error occurred while submitting the assessment. Please check your network connection or contact support.");
    }
  }

  // --- Conditional Rendering ---
  if (showResults) {
    return <AssessmentResults form={form} answers={answers} questions={questions} comments={comments} />;
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* HERO SECTION (Unchanged) */}
      <section className="relative bg-[linear-gradient(135deg,#2d1c8c_0%,#2c3fd7_40%,#1c2fb5_70%,#1a237e_100%)] text-white pt-24 pb-48">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="inline-flex px-6 py-2 rounded-full bg-white/20 border border-white/30 mb-6">
            ✨ AI Strategy & Product Innovation
          </div>
          <h1 className="text-6xl font-bold mb-6">
            AI Readiness Assessment
          </h1>
          <p className="max-w-3xl mx-auto mb-14 text-blue-100">
            Discover your organization's AI maturity across 7 critical dimensions
            and receive a personalized roadmap for AI transformation
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((item, i) => {
              const Icon = item.icon
              return (
                <div key={i}
                  className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 text-center">
                  <h2 className="text-5xl font-bold mb-2">{item.value}</h2>
                  <p className="text-sm mb-4">{item.label}</p>
                  <div className="flex justify-center text-3xl">
                    <Icon />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="absolute bottom-0 left-0 w-full">
          <svg viewBox="0 0 1440 200" className="w-full h-[120px]">
            <path fill="#f3f4f6" d="M0,160 C360,40 1080,260 1440,140 L1440,300 L0,300 Z" />
          </svg>
        </div>
      </section>

      {/* BENEFITS SECTION (Unchanged) */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 gap-8">
          {[
            { title: "7 Key Dimensions", desc: "Comprehensive AI maturity analysis" },
            { title: "Actionable Insights", desc: "Comprehensive AI maturity analysis" },
            { title: "Custom Plan", desc: "Comprehensive AI maturity analysis" },
            { title: "Quick Wins", desc: "Comprehensive AI maturity analysis" }
          ].map((item, i) => (
            <div key={i} className="bg-white p-6 rounded-xl shadow flex items-start gap-4 border">
              <FaCheckCircle className="text-indigo-700 text-xl mt-1" />
              <div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PROGRESS BAR (Unchanged) */}
      <div className="max-w-4xl mx-auto mb-10 px-4">
        <div className="bg-white rounded-2xl shadow-md border p-6">
          <div className="flex justify-between mb-3">
            <h3 className="text-gray-700 font-medium">
              Progress <span className="text-gray-400">({progress}%)</span>
            </h3>
            <div className="text-blue-600 text-sm font-medium">
              {totalFields - (filledBasic + filledQuestions)} fields remaining
            </div>
          </div>
          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-3 bg-indigo-600 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* BASIC INFORMATION FORM (Unchanged) */}
      <div className="max-w-4xl mx-auto pb-20 px-4">
        <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-lg">
          <div
            className="flex justify-between items-center p-6 cursor-pointer"
            onClick={() => setOpen(!open)}
          >
            <div className="flex items-center gap-4">
              <div className="bg-indigo-700 text-white p-3 rounded-xl">
                <FaUser />
              </div>
              <div>
                <h2 className="font-semibold text-lg">
                  Basic Information
                </h2>
                <p className="text-sm text-gray-500">
                  Tell us about your organization
                </p>
              </div>
            </div>
            <div className="flex gap-3 items-center">
              {formComplete && (
                <FaCheckCircle className="text-green-500" />
              )}
              <FaChevronDown
                className={`transition ${open ? "rotate-180" : ""}`}
              />
            </div>
          </div>

          {open && (
            <div className="grid md:grid-cols-2 gap-6 p-6">
              {/* Form Fields */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium mb-1">
                  <FaBuilding className="text-gray-500" />
                  Company Name *
                </label>
                <input
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="Acme Corporation"
                  className="w-full bg-gray-100 border border-gray-200 p-3 rounded-lg"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium mb-1">
                  <FaLayerGroup className="text-gray-500" />
                  Industry Domain *
                </label>
                <select
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                  className="w-full bg-gray-100 border border-gray-200 p-3 rounded-lg"
                >
                  <option value="">Select industry domain</option>
                  <option value="Retail">Retail</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Healthcare & Lifesciences">Healthcare & Lifesciences</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="BFSI">BFSI</option>
                  <option value="Hi-Tech">Hi-Tech</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Country *
                </label>
                <input
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="United States"
                  className="w-full bg-gray-100 border border-gray-200 p-3 rounded-lg"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Department (Optional)
                </label>
                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  placeholder="IT, HR, Sales"
                  className="w-full bg-gray-100 border border-gray-200 p-3 rounded-lg"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium mb-1">
                  <FaUser className="text-gray-500" />
                  Your Name *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Smith"
                  className="w-full bg-gray-100 border border-gray-200 p-3 rounded-lg"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium mb-1">
                  <FaEnvelope className="text-gray-500" />
                  Your Email *
                </label>
                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="john@company.com"
                  className="w-full bg-gray-100 border border-gray-200 p-3 rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium mb-1 block">
                  Your Role / Designation *
                </label>
                <input
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  placeholder="CTO, VP of Engineering, etc."
                  className="w-full bg-gray-100 border border-gray-200 p-3 rounded-lg"
                />
              </div>
              
              {formComplete && !startAssessment && (
                <div className="md:col-span-2 flex justify-end">
                  <button
                    onClick={startAssessmentHandler}
                    className="bg-indigo-700 text-white px-6 py-3 rounded-lg">
                    Continue Assessment →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* AI QUESTIONS SECTION */}
      {startAssessment && !showResults && (
        <div className="max-w-4xl mx-auto px-4 pb-32 space-y-6">
          {questions.map((q) => {
            const completed = answers[q.id] !== undefined
            const Icon = q.icon

            return (
              <div key={q.id} className="bg-white rounded-2xl border shadow">
                {/* HEADER */}
                <div
                  className="flex justify-between items-center p-6 cursor-pointer"
                  onClick={() => setOpenSection(openSection === q.id ? null : q.id)}
                >
                  <div className="flex gap-4 items-start">
                    <div className="bg-teal-100 p-3 rounded-xl text-lg">
                      <Icon />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">
                        {q.title}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {q.desc}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {completed ? (
                      <FaCheckCircle className="text-green-500 text-lg" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                    )}
                    <FaChevronDown
                      className={`transition-transform ${openSection === q.id ? "rotate-180" : ""}`}
                    />
                  </div>
                </div>

                {/* CONTENT (Expanded Section) */}
                {openSection === q.id && (
                  <div className="px-6 pb-6 space-y-4">
                    {/* WHY MATTERS BLOCK */}
                    <div className="bg-teal-100 border-l-4 border-teal-500 p-4 rounded">
                      <p className="text-sm text-gray-700">
                        <strong>Why it matters:</strong> {q.why}
                      </p>
                    </div>

                    {/* LEVEL SELECTION */}
                    {q.levels.map((level, i) => (
                      <div
                        key={i}
                        // Set the answer (index i) when a level is clicked
                        onClick={() => setAnswers({ ...answers, [q.id]: i })}
                        className={`flex items-start gap-3 p-4 border rounded-xl cursor-pointer
                          ${answers[q.id] === i ? "bg-teal-50 border-teal-400" : "border-gray-200"}
                        `}
                      >
                        <div className={`w-5 h-5 mt-1 rounded-full border-2 flex items-center justify-center
                          ${answers[q.id] === i ? "border-teal-500" : "border-gray-400"}
                        `}>
                          {answers[q.id] === i && <div className="w-2.5 h-2.5 bg-teal-500 rounded-full" />}
                        </div>
                        <p className="text-sm">
                          <span className="text-teal-600 font-semibold">
                            Level {i + 1}
                          </span>
                          <span className="ml-2 text-gray-700">
                            {level}
                          </span>
                        </p>
                      </div>
                    ))}

                    {/* ADDITIONAL COMMENTS TEXTAREA */}
                    <div>
                      <label className="text-sm font-medium text-gray-600">
                        Additional comments (optional)
                      </label>
                      <textarea
                        placeholder="Share any additional context..."
                        className="w-full mt-2 bg-gray-100 p-3 rounded-lg border border-gray-200"
                        value={comments[q.id] || ""} // Get existing comment or empty string
                        // Update the comments state when text changes
                        onChange={(e) => setComments({ ...comments, [q.id]: e.target.value })}
                      />
                    </div>

                  </div>
                )}
              </div>
            )
          })}
          
          {/* SUBMIT BUTTON */}
          {allQuestionsCompleted && (
            <div className="bg-white border rounded-2xl p-10 text-center shadow">
              <button
                onClick={submitAssessment} // Calls the function that sends data and shows results
                className="bg-indigo-900 text-white px-10 py-4 rounded-xl shadow-lg hover:scale-105 transition">
                View Your Results →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}