import React, { useState, useMemo, useCallback } from 'react';
import {
  AppBar, Toolbar, Typography, Container, Box, TextField,
  Accordion, AccordionSummary, AccordionDetails, Radio, FormControlLabel,
  Button, LinearProgress, Chip, Alert, Stack, Paper,
  Select, MenuItem, InputLabel, FormControl // Import Select, MenuItem, InputLabel
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import InfoIcon from '@mui/icons-material/Info';
import Markdown from 'react-markdown';

// --- CONSTANTS ---

const API_BASE_URL = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

// Industry Domain Options
const INDUSTRY_DOMAINS = [
    "Select industry domain", // Placeholder
    "Retail",
    "Insurance",
    "Healthcare & Lifesciences",
    "Manufacturing",
    "BFSI",
    "Hi-Tech",
    "Other"
];

// Definition of the 7 Readiness Dimensions with their exact option texts
const READINESS_DIMENSIONS = [
  { id: 'aiLiteracy', label: '1: AI Literacy & Adoption', options: [
    "Level 1: People have limited understanding of how AI can improve internal work. Little to no hands-on use.",
    "Level 2: Some individuals are testing AI tools, but skills and confidence vary.",
    "Level 3: Most people understand the basics and how AI can support routine tasks. Early training underway.",
    "Level 4: Teams use AI in a consistent, supported way to reduce manual effort and improve throughput.",
    "Level 5: AI skills are strong across the workforce. People know how to use AI safely and effectively for day-to-day work, with continuous upskilling."
  ]},
  { id: 'dataQuality', label: '2: Data Quality & Accessibility', options: [
    "Level 1: Key internal data (documents, logs, forms, operational data) is scattered, inconsistent or hard to access.",
    "Level 2: Some usable data exists, but quality varies and gaps create reliability issues.",
    "Level 3: Data is being cleaned and organised. There are basic standards for structure and access.",
    "Level 4: Data is reliable, governed and accessible enough for AI to automate and assist internal processes.",
    "Level 5: High-quality, well-governed internal data consistently fuels automation, prediction and smarter workflows."
  ]},
  { id: 'useCases', label: '3: Use Cases & Implementation', options: [
    "Level 1: AI use cases are not clearly identified. There are no defined AI initiatives or agreed next steps.",
    "Level 2: AI use cases are identified at a high level, often driven by ideas or perceived opportunities rather than clearly framed problems. Implementation is exploratory, with PoCs or experiments used primarily to learn feasibility and potential value.",
    "Level 3: AI use cases are clearly framed around specific problems or decisions within individual teams. Implementation extends beyond initial PoCs into team-led pilots or follow-on initiatives, but efforts remain sliced and inconsistent.",
    "Level 4: Priority AI use cases are agreed using shared criteria and reviewed at an organisation level. Implementation is coordinated across teams with intentional progression of initiatives, though execution practices may still vary by use case.",
    "Level 5: Use-case identification is structured and repeatable across the organisation, consistently surfacing high-value opportunities. Implementation follows a standard, organisation-wide path with clear ownership, sequencing and governance from identification through execution."
  ]},
  { id: 'technology', label: '4: Technology & Platforms', options: [
    "Level 1: Internal tools and systems have limited ability to integrate or automate. Technical debt slows change.",
    "Level 2: Some systems support automation or AI features, but usage is inconsistent.",
    "Level 3: Clear plan for where automation and AI fit, and how internal tools connect to support it.",
    "Level 4: Internal tools are integrated and stable, supporting AI workflows, automation and data exchange.",
    "Level 5: Technology environment is modern, connected and optimised for continuous automation and AI-driven efficiencies."
  ]},
  { id: 'process', label: '5: Process Maturity', options: [
    "Level 1: Processes vary widely by team. High manual effort, workarounds and rework.",
    "Level 2: Some processes becoming more consistent. A few templates or shared steps emerging.",
    "Level 3: Key internal processes are mapped, documented and repeatable.",
    "Level 4: Processes are monitored, improving and increasingly automated to cut effort and cost.",
    "Level 5: Processes are efficient, consistently automated and continually improved using AI insights and feedback loops."
  ]},
  { id: 'governance', label: '6: Governance & Risk', options: [
    "Level 1: No rules or oversight for how AI is used internally. People rely on judgement.",
    "Level 2: Early guidance exists, but not fully applied. Approval steps unclear.",
    "Level 3: Clear rules on acceptable use, data protection and review of AI-generated work.",
    "Level 4: AI usage is monitored for quality, safety and compliance. Teams know how to escalate issues.",
    "Level 5: Governance is proactive and embedded. Risk controls, transparency and quality checks support responsible, scalable AI use."
  ]},
  { id: 'vision', label: '7: Vision & Value', options: [
    "Level 1: No clear idea of how AI should improve internal work.",
    "Level 2: Early thoughts about efficiency or reducing admin burden.",
    "Level 3: Shared view of how AI improves productivity, quality and speed. Success measures defined.",
    "Level 4: Value tracked: cost savings, time saved, fewer errors, faster throughput.",
    "Level 5: AI is delivering measurable impact across internal operations and is part of long-term optimisation plans."
  ]},
];

// --- Initial State Types ---
interface UserDetails {
  name: string;
  emailId: string;
  designation: string;
  organizationName: string;
  department: string;
  industryDomain: string;
  country: string;
}

interface DimensionData {
  level: string | null;
  sentence: string | null; // NEW: To store the sentence text
  comments: string | null;
}

interface ReadinessState {
  [key: string]: DimensionData;
}

// --- Initial State ---
const initialUserDetails: UserDetails = {
  name: '',
  emailId: '',
  designation: '',
  organizationName: '',
  department: '',
  industryDomain: 'Select industry domain', // Default to placeholder
  country: '',
};

const initialReadinessState: ReadinessState = READINESS_DIMENSIONS.reduce((acc, dim) => {
  acc[dim.id] = { level: null, sentence: null, comments: '' }; // Initialize sentence to null
  return acc;
}, {} as ReadinessState);

// --- Components ---

const UserDetailsForm: React.FC<{
  details: UserDetails;
  setDetails: React.Dispatch<React.SetStateAction<UserDetails>>;
}> = ({ details, setDetails }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'industryDomain') {
        setDetails(prev => ({ ...prev, industryDomain: value }));
        if (value !== "Other" && prev.industryDomain === "Other") {
            // If switching away from 'Other', clear the custom text if it was stored in industryDomain
        }
    } else {
        setDetails(prev => ({ ...prev, [name]: value }));
    }
  };

  const fields = [
    { name: 'name', label: 'Name*', required: true, type: 'text' },
    { name: 'emailId', label: 'Email ID*', required: true, type: 'email' },
    { name: 'designation', label: 'Designation*', required: true, type: 'text' },
    { name: 'organizationName', label: 'Organization Name*', required: true, type: 'text' },
    { name: 'department', label: 'Department', required: false, type: 'text' },
    { name: 'industryDomain', label: 'Industry Domain*', required: true, type: 'select' },
    { name: 'country', label: 'Country*', required: true, type: 'text' },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {fields.map((field) => {
        if (field.type === 'select') {
          return (
            <FormControl key={field.name} required={field.required} variant="outlined" size="small">
              <InputLabel id={`${field.name}-label`}>{field.label}</InputLabel>
              <Select
                label={field.label}
                name={field.name}
                value={details.industryDomain}
                onChange={handleChange as (e: React.ChangeEvent<HTMLSelectElement>) => void}
                labelId={`${field.name}-label`}
                sx={{ fontFamily: '"Poppins", sans-serif' }}
              >
                {INDUSTRY_DOMAINS.map((domain) => (
                  <MenuItem key={domain} value={domain} disabled={domain === "Select industry domain"}>
                    {domain}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          );
        }
        
        // Standard Text/Email Field
        return (
          <TextField
            key={field.name}
            label={field.label}
            name={field.name}
            value={details[field.name as keyof UserDetails] || ''}
            onChange={handleChange as (e: React.ChangeEvent<HTMLInputElement>) => void}
            required={field.required}
            variant="outlined"
            size="small"
            type={field.type}
            className="user-details-field"
            sx={{ fontFamily: '"Poppins", sans-serif' }}
          />
        );
      })}
    </Box>
  );
};

const ReadinessDimensionSection: React.FC<{
  dimension: typeof READINESS_DIMENSIONS[0];
  state: DimensionData;
  onChange: (id: string, field: keyof DimensionData, value: string | null, sentence?: string | null) => void; // Added sentence to onChange
  expanded: boolean;
  onChangeExpanded: (panel: string) => void;
}> = ({ dimension, state, onChange, expanded, onChangeExpanded }) => {
  const { id, label, options } = dimension;
  const isComplete = state.level !== null;

  const getWhatItIsText = (dimLabel: string): string => {
    if (dimLabel.includes('AI Literacy')) return "How confident people are using AI to support everyday internal work, and whether they understand what it's good for and what it's not.";
    if (dimLabel.includes('Data Quality')) return "How accurate, organised and accessible your internal data is, across documents, logs, systems and records.";
    if (dimLabel.includes('Use Cases')) return "The extent to which AI use cases are clearly identified, prioritised and translated into concrete actions (such as PoCs, pilots or planned implementations).";
    if (dimLabel.includes('Technology')) return "How well your internal systems work together and whether they can support AI features, automation, and data flow.";
    if (dimLabel.includes('Process')) return "How clearly your internal processes are defined, documented and followed across teams.";
    if (dimLabel.includes('Governance')) return "Your rules and oversight for using AI safely, including privacy, accuracy checks, approvals and accountability.";
    if (dimLabel.includes('Vision')) return "A shared view of what AI is meant to achieve internally, and how you'll measure improvements in cost, speed, quality or productivity.";
    return "Description not available in this view.";
  };

  const handleRadioChange = (level: string, sentence: string) => {
      onChange(id, 'level', level, sentence);
  };

  return (
    <Accordion expanded={expanded} onChange={() => onChangeExpanded(id)}> 
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        aria-controls={`${id}-content`}
        id={`${id}-header`}
      >
        <Typography sx={{ flexGrow: 1, fontWeight: 600 }}>
          {label} {isComplete && <CheckCircleIcon sx={{ fontSize: 16, color: 'green' }} />}
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Box sx={{ mb: 2, p: 1, borderLeft: '4px solid #0056b3', backgroundColor: '#e6f7ff' }}>
            <Typography variant="caption" sx={{ fontStyle: 'italic' }}>
                What it is: {getWhatItIsText(label)}
            </Typography>
        </Box>
        
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>Readiness Level (choose one): *</Typography>
        <Stack spacing={1}>
          {options.map((opt, index) => {
              const levelNum = String(index + 1);
              // Extract the sentence part from the option string (e.g., after "Level X: ")
              const sentence = opt.substring(opt.indexOf(':') + 1).trim();
              return (
                <FormControlLabel
                  key={index}
                  control={
                    <Radio
                      checked={state.level === levelNum}
                      onChange={() => handleRadioChange(levelNum, sentence)} // Pass level and sentence
                      value={levelNum}
                      name={`${id}-level`}
                    />
                  }
                  label={
                    <Box component="span" sx={{ fontWeight: state.level === levelNum ? 600 : 400, fontFamily: '"Poppins", sans-serif' }}>
                        <Box component="span" sx={{ fontWeight: 600, mr: 0.5 }}>Level {levelNum}:</Box>
                        {sentence}
                    </Box>
                  }
                />
              );
          })}
        </Stack>

        <TextField
          label="Additional Comments (optional)"
          multiline
          rows={2}
          fullWidth
          value={state.comments || ''}
          onChange={(e) => onChange(id, 'comments', e.target.value)}
          margin="normal"
          size="small"
        />
      </AccordionDetails>
    </Accordion>
  );
};

// --- Main App Component ---
const App: React.FC = () => {
  const [userDetails, setUserDetails] = useState<UserDetails>(initialUserDetails);
  const [readinessState, setReadinessState] = useState<ReadinessState>(initialReadinessState);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resultMarkdown, setResultMarkdown] = useState<string | null>(null);
  const [lastPayload, setLastPayload] = useState<any>(null);
  const [correlationId, setCorrelationId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // State to control which section is open (for mutually exclusive behavior)
  const [expandedSection, setExpandedSection] = useState<string | false>('details'); 

  // --- Derived State & Handlers ---

  const handleDimensionChange = useCallback((id: string, field: keyof DimensionData, value: string | null, sentence: string | null = null) => {
    setReadinessState(prev => ({
      ...prev,
      [id]: { ...prev[id], [field]: value, sentence: field === 'level' ? sentence : prev[id].sentence }, // Store sentence if level changes
    }));
  }, []);

  const isUserDetailsFilled = useMemo(() => {
    const requiredUserDetails = ['name', 'emailId', 'designation', 'organizationName', 'industryDomain', 'country'];
    // Check if all required fields are filled AND Industry Domain is not the placeholder
    return requiredUserDetails.every(key => userDetails[key as keyof UserDetails]?.trim() !== '') && 
           userDetails.industryDomain !== "Select industry domain" &&
           (userDetails.industryDomain !== "Other" || userDetails.industryDomain.trim() !== "");
  }, [userDetails]);

  const isFormValid = useMemo(() => {
    const allDimensionsAnswered = READINESS_DIMENSIONS.every(dim => readinessState[dim.id]?.level !== null);
    
    // Check User Details validity again, specifically for Industry Domain
    const domainValid = userDetails.industryDomain !== "Select industry domain" && 
                        (userDetails.industryDomain === "Other" ? userDetails.industryDomain.trim() !== "" : true);

    return isUserDetailsFilled && domainValid && allDimensionsAnswered;
  }, [isUserDetailsFilled, readinessState, userDetails.industryDomain]);

  const calculateProgress = useCallback(() => {
    let answeredCount = 0;
    const totalDimensions = READINESS_DIMENSIONS.length;
    
    if (isUserDetailsFilled) {
        READINESS_DIMENSIONS.forEach(dim => {
            if (readinessState[dim.id]?.level !== null) {
                answeredCount++;
            }
        });
    }

    const userProgress = isUserDetailsFilled ? 50 : 0;
    const dimensionProgress = totalDimensions > 0 ? (answeredCount / totalDimensions) * 50 : 0;
    
    const totalProgress = userProgress + dimensionProgress;
    setProgress(Math.min(100, Math.round(totalProgress)));
  }, [isUserDetailsFilled, readinessState]);

  React.useEffect(() => {
    calculateProgress();
  }, [calculateProgress]);

  // Control Accordion Expansion based on User Details completion
  React.useEffect(() => {
    if (isUserDetailsFilled && expandedSection === 'details') {
        setExpandedSection('dimensions'); // Auto-expand Dimensions after User Details are filled
    } else if (!isUserDetailsFilled && expandedSection !== 'details') {
        setExpandedSection('details'); // Collapse Dimensions if User Details become incomplete
    }
  }, [isUserDetailsFilled, expandedSection]);


  const handleSubmit = async () => {
    if (!isFormValid) return;

    setLoading(true);
    setResultMarkdown(null);
    setError(null);
    setCorrelationId(null);

    const cid = (window.crypto?.randomUUID ? window.crypto.randomUUID() : `fallback-${Date.now()}`);
    
    const payload: any = {
        ...userDetails,
        department: userDetails.department || null,
        readinessDimensions: readinessState,
    };

    setLastPayload({ input: payload, correlationId: cid });

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/accelerator-plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-correlation-id': cid,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || `API Error: ${response.statusText}`);
      }

      // FIX: Set resultMarkdown to the actual JSON response data, stringified for Markdown component
      setResultMarkdown(JSON.stringify(data, null, 2)); 
      setCorrelationId(data.correlation_id);
      setError(null);

    } catch (err) {
      console.error("Submission Error:", err);
      setError(err instanceof Error ? err.message : "An unknown error occurred during submission.");
      setResultMarkdown(null);
    } finally {
      setLoading(false);
    }
  };

  // Handler for Accordion change (ensures only one is open)
  const handleAccordionChange = (panel: string | false) => {
    setExpandedSection(prev => (prev === panel ? false : panel)); // Toggle or close if already open
  };

  // --- Render ---
  return (
    <Box>
      {/* Top Navigation Bar */}
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontFamily: '"Poppins", sans-serif' }}>
            Zensar AI Readiness Assessment
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        
        {/* Assessment Header (Kept separate as per image) */}
        <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: '12px' }}>
            <Typography variant="h5" gutterBottom sx={{ fontFamily: '"Poppins", sans-serif', fontWeight: 600, textAlign: 'center' }}>
                AI READINESS ASSESSMENT
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontFamily: '"Poppins", sans-serif', textAlign: 'center' }}>
                This survey, from the AI Strategy and Product Innovation Practice, assesses your organization's current readiness to adopt and scale AI, including Generative AI, across strategy, technology, people, and governance. Based on your responses, you will receive a complimentary AI Readiness Accelerator Plan aligned to your assessed readiness level.
            </Typography>
            <Box sx={{ backgroundColor: '#e6f7ff', p: 2, borderRadius: '8px', border: '1px solid #91d5ff' }}>
                <Typography variant="subtitle2" fontWeight="bold" sx={{ fontFamily: '"Poppins", sans-serif' }}>Why Take This Assessment?</Typography>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: '0.875rem', fontFamily: '"Poppins", sans-serif' }}>
                    <li>Unlock your organization's AI potential with a comprehensive readiness analysis:</li>
                    <li>Clear visibility into your AI maturity across 7 critical dimensions</li>
                    <li>Actionable insights on capability gaps and specific initiatives to accelerate your AI journey</li>
                    <li>Curated accelerator plan with team recommendations and relevant modules tailored to your industry</li>
                    <li>Competitive advantage by identifying quick wins and strategic opportunities for AI adoption</li>
                </ul>
                <Typography variant="body2" sx={{ mt: 1, fontFamily: '"Poppins", sans-serif' }}>Start building your AI-ready future today — your customized accelerator plan awaits!</Typography>
            </Box>
        </Paper>

        {/* MAIN COHESIVE CARD FOR FORM SECTIONS */}
        <Paper elevation={3} sx={{ p: 3, borderRadius: '12px' }}>
            
            {/* SECTION: USER DETAILS */}
            <Box sx={{ mb: 1 }}>
                <Box sx={{ borderBottom: '1px solid #ccc', pb: 0.5, mb: 2, pt: 1 }}> {/* Horizontal Line Design BELOW Title */}
                    <Typography variant="h6" sx={{ fontFamily: '"Poppins", sans-serif', fontWeight: 600, textAlign: 'center' }}>
                        SECTION: USER DETAILS
                    </Typography>
                </Box>
                <UserDetailsForm details={userDetails} setDetails={setUserDetails} />
            </Box>

            {/* SECTION: READINESS DIMENSIONS */}
            <Box sx={{ mb: 1 }}>
                <Box sx={{ borderBottom: '1px solid #ccc', pb: 0.5, mb: 2, pt: 1 }}> {/* Horizontal Line Design BELOW Title */}
                    <Typography variant="h6" sx={{ fontFamily: '"Poppins", sans-serif', fontWeight: 600, textAlign: 'center' }}>
                        SECTION: READINESS DIMENSIONS
                    </Typography>
                </Box>
                
                {/* Progress Bar */}
                <Box sx={{ mb: 3 }}>
                    <LinearProgress 
                        variant="determinate" 
                        value={progress} 
                        sx={{ height: 12, borderRadius: 5, '& .MuiLinearProgress-bar': { borderRadius: 5, transition: 'width 0.5s ease-in-out' } }} 
                    />
                    <Typography variant="body2" sx={{ mt: 1, fontWeight: 500, fontFamily: '"Poppins", sans-serif' }}>Progress Indicator: {progress}% — {progress < 100 ? 'Incomplete' : 'Ready to Submit'}</Typography>
                </Box>

                <Stack spacing={0.5}>
                    {READINESS_DIMENSIONS.map((dim) => (
                        <ReadinessDimensionSection
                            key={dim.id}
                            dimension={dim}
                            state={readinessState[dim.id]}
                            onChange={handleDimensionChange}
                            expanded={expandedSection === dim.id}
                            onChangeExpanded={handleAccordionChange}
                        />
                    ))}
                </Stack>
            </Box>

            {/* SUBMISSION SECTION */}
            <Box>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSubmit}
                    disabled={!isFormValid || loading}
                    // Reduced max width for better mobile look
                    sx={{ maxWidth: 500, mx: 'auto', display: 'block', mb: 2, py: 1.5 }} 
                >
                    {loading ? 'Generating Plan...' : 'Generate My Accelerator Plan'}
                </Button>

                {/* Status/Error/Correlation Display - Polished Look */}
                <Box sx={{ minHeight: '60px' }}>
                    {loading && (
                        <Alert icon={<InfoIcon fontSize="inherit" />} severity="info" sx={{ borderRadius: '8px', fontFamily: '"Poppins", sans-serif' }}>
                            Processing request. Please wait while the AI generates your plan...
                        </Alert>
                    )}
                    {error && (
                        <Alert icon={<ErrorIcon fontSize="inherit" />} severity="error" sx={{ borderRadius: '8px', fontFamily: '"Poppins", sans-serif' }}>
                            Submission Failed: {error}
                        </Alert>
                    )}
                    {!loading && correlationId && (
                        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 1.5, border: '1px solid #28a745', backgroundColor: '#d4edda', borderRadius: '8px' }}>
                            <CheckCircleIcon color="success" sx={{ fontSize: 24 }} />
                            <Typography variant="body1" sx={{ fontWeight: 600, color: '#155724', fontFamily: '"Poppins", sans-serif' }}>
                                Assessment Submitted Successfully!
                            </Typography>
                            <Chip label={correlationId} color="success" size="medium" variant="outlined" sx={{ ml: 'auto', fontFamily: '"Poppins", sans-serif' }} />
                        </Stack>
                    )}
                </Box>
            </Box>
        </Paper>
        
        {/* RESULT AREA */}
        {resultMarkdown && (
            <Paper elevation={5} sx={{ p: 3, mt: 4, backgroundColor: '#ffffff' }}>
                <Typography variant="h5" color="primary" gutterBottom sx={{ fontFamily: '"Poppins", sans-serif', fontWeight: 600 }}>
                    AI Readiness Accelerator Plan
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontFamily: '"Poppins", sans-serif' }}>
                    Results for: {userDetails.name} | {userDetails.industryDomain}
                </Typography>
                
                <Box className="markdown-content">
                    {/* FIX: Ensure resultMarkdown is a string for react-markdown */}
                    <Markdown>{typeof resultMarkdown === 'object' ? JSON.stringify(resultMarkdown, null, 2) : resultMarkdown}</Markdown>
                </Box>

                <Box sx={{ mt: 4, textAlign: 'right' }}>
                    <Button variant="contained" color="primary" onClick={() => console.log("Download PDF logic here")} sx={{ fontFamily: '"Poppins", sans-serif' }}>
                        Download PDF Report
                    </Button>
                </Box>
            </Paper>
        )}

      </Container>
      
      {/* FOOTER */}
      <Box component="footer" sx={{ p: 2, textAlign: 'center', borderTop: '1px solid #ddd', backgroundColor: '#ffffff', mt: 4 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: '"Poppins", sans-serif' }}>
            © Zensar Technologies — AI Strategy & Product Innovation
        </Typography>
      </Box>
    </Box>
  );
};

export default App;