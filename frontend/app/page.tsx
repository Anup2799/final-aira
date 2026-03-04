'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Container, Box, TextField,
  Accordion, AccordionSummary, AccordionDetails, Radio, FormControlLabel,
  Button, LinearProgress, Chip, Alert, Stack, Paper,
  Select, MenuItem, InputLabel, FormControl, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import InfoIcon from '@mui/icons-material/Info';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DescriptionIcon from '@mui/icons-material/Description';

// --- CONSTANTS ---

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

// Industry Domain Options
const INDUSTRY_DOMAINS = [
  "Select industry domain",
  "Retail",
  "Insurance",
  "Healthcare & Lifesciences",
  "Manufacturing",
  "BFSI",
  "Hi-Tech",
  "Other"
];

// Definition of the 7 Readiness Dimensions
const READINESS_DIMENSIONS = [
  {
    id: 'aiLiteracy', label: '1: AI Literacy & Adoption', options: [
      "Level 1: People have limited understanding of how AI can improve internal work. Little to no hands-on use.",
      "Level 2: Some individuals are testing AI tools, but skills and confidence vary.",
      "Level 3: Most people understand the basics and how AI can support routine tasks. Early training underway.",
      "Level 4: Teams use AI in a consistent, supported way to reduce manual effort and improve throughput.",
      "Level 5: AI skills are strong across the workforce. People know how to use AI safely and effectively for day-to-day work, with continuous upskilling."
    ]
  },
  {
    id: 'dataQuality', label: '2: Data Quality & Accessibility', options: [
      "Level 1: Key internal data (documents, logs, forms, operational data) is scattered, inconsistent or hard to access.",
      "Level 2: Some usable data exists, but quality varies and gaps create reliability issues.",
      "Level 3: Data is being cleaned and organised. There are basic standards for structure and access.",
      "Level 4: Data is reliable, governed and accessible enough for AI to automate and assist internal processes.",
      "Level 5: High-quality, well-governed internal data consistently fuels automation, prediction and smarter workflows."
    ]
  },
  {
    id: 'useCases', label: '3: Use Cases & Implementation', options: [
      "Level 1: AI use cases are not clearly identified. There are no defined AI initiatives or agreed next steps.",
      "Level 2: AI use cases are identified at a high level, often driven by ideas or perceived opportunities rather than clearly framed problems. Implementation is exploratory, with PoCs or experiments used primarily to learn feasibility and potential value.",
      "Level 3: AI use cases are clearly framed around specific problems or decisions within individual teams. Implementation extends beyond initial PoCs into team-led pilots or follow-on initiatives, but efforts remain siloed and inconsistent.",
      "Level 4: Priority AI use cases are agreed using shared criteria and reviewed at an organisation level. Implementation is coordinated across teams with intentional progression of initiatives, though execution practices may still vary by use case.",
      "Level 5: Use-case identification is structured and repeatable across the organisation, consistently surfacing high-value opportunities. Implementation follows a standard, organisation-wide path with clear ownership, sequencing and governance from identification through execution."
    ]
  },
  {
    id: 'technology', label: '4: Technology & Platforms', options: [
      "Level 1: Internal tools and systems have limited ability to integrate or automate. Technical debt slows change.",
      "Level 2: Some systems support automation or AI features, but usage is inconsistent.",
      "Level 3: Clear plan for where automation and AI fit, and how internal tools connect to support it.",
      "Level 4: Internal tools are integrated and stable, supporting AI workflows, automation and data exchange.",
      "Level 5: Technology environment is modern, connected and optimised for continuous automation and AI-driven efficiencies."
    ]
  },
  {
    id: 'process', label: '5: Process Maturity', options: [
      "Level 1: Processes vary widely by team. High manual effort, workarounds and rework.",
      "Level 2: Some processes becoming more consistent. A few templates or shared steps emerging.",
      "Level 3: Key internal processes are mapped, documented and repeatable.",
      "Level 4: Processes are monitored, improving and increasingly automated to cut effort and cost.",
      "Level 5: Processes are efficient, consistently automated and continually improved using AI insights and feedback loops."
    ]
  },
  {
    id: 'governance', label: '6: Governance & Risk', options: [
      "Level 1: No rules or oversight for how AI is used internally. People rely on judgement.",
      "Level 2: Early guidance exists, but not fully applied. Approval steps unclear.",
      "Level 3: Clear rules on acceptable use, data protection and review of AI-generated work.",
      "Level 4: AI usage is monitored for quality, safety and compliance. Teams know how to escalate issues.",
      "Level 5: Governance is proactive and embedded. Risk controls, transparency and quality checks support responsible, scalable AI use."
    ]
  },
  {
    id: 'vision', label: '7: Vision & Value', options: [
      "Level 1: No clear idea of how AI should improve internal work.",
      "Level 2: Early thoughts about efficiency or reducing admin burden.",
      "Level 3: Shared view of how AI improves productivity, quality and speed. Success measures defined.",
      "Level 4: Value tracked: cost savings, time saved, fewer errors, faster throughput.",
      "Level 5: AI is delivering measurable impact across internal operations and is part of long-term optimisation plans."
    ]
  },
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
  sentence: string | null;
  comments: string | null;
  band?: string | null;
  goal?: string | null;
  initiatives?: string[] | null;
  teams?: string | null;
}

interface ReadinessState {
  [key: string]: DimensionData;
}

interface DimensionReportData extends DimensionData {
  band: string;
  goal: string;
  initiatives: { title: string, description: string }[];
  teams: string;
  dimension_name: string;
}

interface FullReportData {
  customer_name: string;
  domain: string;
  scope: string;
  dimensions: DimensionReportData[];
}

// --- Initial State ---
const initialUserDetails: UserDetails = {
  name: '',
  emailId: '',
  designation: '',
  organizationName: '',
  department: '',
  industryDomain: 'Select industry domain',
  country: '',
};

const initialReadinessState: ReadinessState = READINESS_DIMENSIONS.reduce((acc, dim) => {
  acc[dim.id] = { level: null, sentence: null, comments: '' };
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
    } else {
      setDetails(prev => ({ ...prev, [name]: value }));
    }
  };

  const fields = [
    { name: 'name', label: 'Name', required: true, type: 'text' },
    { name: 'emailId', label: 'Email ID', required: true, type: 'email' },
    { name: 'designation', label: 'Designation', required: true, type: 'text' },
    { name: 'organizationName', label: 'Organization Name', required: true, type: 'text' },
    { name: 'department', label: 'Department', required: false, type: 'text' },
    { name: 'industryDomain', label: 'Industry Domain', required: true, type: 'select' },
    { name: 'country', label: 'Country', required: true, type: 'text' },
  ];

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 2.5 }}>
      {fields.map((field) => {
        if (field.type === 'select') {
          return (
            <FormControl key={field.name} required={field.required} variant="outlined" size="small">
              <InputLabel id={`${field.name}-label`} sx={{ fontFamily: '"Poppins", sans-serif' }}>{field.label}</InputLabel>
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
            InputProps={{
              style: { fontFamily: '"Poppins", sans-serif' }
            }}
            InputLabelProps={{
              style: { fontFamily: '"Poppins", sans-serif' }
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                '&.Mui-focused fieldset': {
                  borderColor: '#1976d2',
                },
              },
            }}
          />
        );
      })}
    </Box>
  );
};

const ReadinessDimensionSection: React.FC<{
  dimension: typeof READINESS_DIMENSIONS[0];
  state: DimensionData;
  onChange: (id: string, field: keyof DimensionData, value: string | null, sentence?: string | null) => void;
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
    <Accordion
      expanded={expanded}
      onChange={() => onChangeExpanded(id)}
      sx={{
        borderRadius: '12px !important',
        mb: 1,
        boxShadow: expanded ? '0 6px 12px rgba(0,0,0,0.1)' : '0 2px 4px rgba(0,0,0,0.05)',
        transition: 'box-shadow 0.3s ease-in-out',
        '&.Mui-expanded': {
          margin: '0 0 8px 0 !important',
        }
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon sx={{ color: '#1976d2' }} />}
        aria-controls={`${id}-content`}
        id={`${id}-header`}
        sx={{
          borderRadius: '12px 12px 0 0',
          backgroundColor: expanded ? '#eef4ff' : '#ffffff',
          transition: 'background-color 0.3s ease',
          '&:hover': {
            backgroundColor: '#f5f8ff'
          }
        }}
      >
        <Typography sx={{ flexGrow: 1, fontWeight: 600, color: '#333' }}>
          {label} {isComplete && <CheckCircleIcon sx={{ fontSize: 18, color: '#2e7d32', ml: 0.5 }} />}
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ borderTop: '1px solid #eee' }}>
        <Box sx={{ mb: 2, p: 1.5, borderLeft: '4px solid #1976d2', backgroundColor: '#f0f8ff', borderRadius: '4px' }}>
          <Typography variant="caption" sx={{ fontStyle: 'italic', color: '#333' }}>
            What it is: {getWhatItIsText(label)}
          </Typography>
        </Box>

        <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 'bold', color: '#555' }}>Readiness Level (choose one): *</Typography>
        <Stack spacing={0.5}>
          {options.map((opt, index) => {
            const levelNum = String(index + 1);
            const sentence = opt.substring(opt.indexOf(':') + 1).trim();
            return (
              <FormControlLabel
                key={index}
                control={
                  <Radio
                    checked={state.level === levelNum}
                    onChange={() => handleRadioChange(levelNum, sentence)}
                    value={levelNum}
                    name={`${id}-level`}
                    sx={{
                      color: '#1976d2',
                      '&.Mui-checked': {
                        color: '#1976d2',
                      },
                      '&:hover': {
                        backgroundColor: 'rgba(25, 118, 210, 0.08)'
                      }
                    }}
                  />
                }
                label={
                  <Box component="span" sx={{ fontWeight: state.level === levelNum ? 600 : 400, fontFamily: '"Poppins", sans-serif', color: state.level === levelNum ? '#111' : '#555' }}>
                    <Box component="span" sx={{ fontWeight: 700, mr: 0.5, color: '#1976d2' }}>Level {levelNum}:</Box>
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
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              transition: 'border-color 0.3s ease',
              '&.Mui-focused fieldset': {
                borderColor: '#1976d2',
              },
            },
            '& .MuiInputLabel-root': {
              fontFamily: '"Poppins", sans-serif'
            }
          }}
        />
      </AccordionDetails>
    </Accordion>
  );
};

const ReadinessFlowDiagram: React.FC<{
  reportData: FullReportData,
  dimensionsConfig: typeof READINESS_DIMENSIONS
}> = ({ reportData, dimensionsConfig }) => {

  const MATURITY_STAGES = useMemo(() => [
    {
      id: 'assessment',
      label: 'AI Readiness Assessment',
      levelRange: '',
      requirement: '',
      boxBgColor: '#333',
      textColor: 'white',
      isRequirement: false,
      band: 'Assessment'
    },
    {
      id: 'emerging',
      label: 'Emerging',
      levelRange: 'Level 1 & 2',
      requirement: 'Foundation Setting',
      color: '#ffc107',
      boxBgColor: 'white',
      textColor: 'black',
      isRequirement: true,
      band: 'Emerging'
    },
    {
      id: 'developing',
      label: 'Developing',
      levelRange: 'Level 3',
      requirement: 'Value Optimisation',
      color: '#ff9800',
      boxBgColor: 'white',
      textColor: 'black',
      isRequirement: true,
      band: 'Developing'
    },
    {
      id: 'advanced',
      label: 'Advanced',
      levelRange: 'Level 4 & 5',
      requirement: 'Advanced Expertise',
      color: '#28a745',
      boxBgColor: 'white',
      textColor: 'black',
      isRequirement: true,
      band: 'Advanced'
    },
  ], []);

  const highestBand = useMemo(() => {
    const bandOrder = { 'Assessment': 0, 'Emerging': 1, 'Developing': 2, 'Advanced': 3 };
    let maxOrder = 0;
    let highest = 'Assessment';

    reportData.dimensions.forEach(dim => {
      const currentOrder = bandOrder[dim.band as keyof typeof bandOrder] || 0;
      if (currentOrder > maxOrder) {
        maxOrder = currentOrder;
        highest = dim.band;
      }
    });
    return highest;
  }, [reportData]);

  const getStageStyle = (stage: typeof MATURITY_STAGES[0]) => {
    const isHighlighted = highestBand === stage.band && stage.isRequirement;

    const topStyle = {
      border: isHighlighted ? `2px solid ${stage.color}` : '1px solid #999',
      backgroundColor: '#ffffff',
      color: '#000000',
      transform: isHighlighted ? 'scale(1.02)' : 'scale(1)',
      transition: 'all 0.3s ease-in-out',
      boxShadow: isHighlighted ? `0 6px 15px rgba(0,0,0,0.2)` : '0 2px 4px rgba(0,0,0,0.1)',
      zIndex: 10,
      borderRadius: '8px',
      mb: stage.isRequirement ? 2 : 1,
      py: 2,
      px: 2
    };

    const bottomStyle = {
      backgroundColor: '#ffffff',
      color: '#000000',
      transform: isHighlighted ? 'scale(1.02)' : 'scale(1)',
      transition: 'all 0.3s ease-in-out',
      boxShadow: isHighlighted ? `0 8px 16px rgba(0,0,0,0.25)` : '0 2px 4px rgba(0,0,0,0.15)',
      zIndex: 10,
      border: `2px solid ${stage.color}`,
      mt: 0.5,
      borderRadius: '6px',
      fontSize: '0.75rem',
      py: 1.5,
      px: 1
    };

    return { topStyle, bottomStyle, isHighlighted };
  };

  return (
    <Paper elevation={3} sx={{ p: 6, pb: 8, mb: 4, backgroundColor: '#fafbfc', border: '1px solid #e8eef7', borderRadius: '14px' }}>
      <Typography variant="h5" sx={{ mb: 6, fontWeight: 800, color: '#1976d2', fontFamily: '"Poppins", sans-serif', textAlign: 'center' }}>
        AI Readiness Maturity Flow
      </Typography>

      {/* Top Row with Stage Boxes */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 2,
        px: 2,
        mb: 6,
        position: 'relative'
      }}>
        
        {/* Stage 1: Assessment */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Stage Box */}
          <Paper elevation={2} sx={{
            width: '100%',
            padding: '20px 12px',
            backgroundColor: '#ffffff',
            border: '2px solid #333',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 800, color: '#000000', lineHeight: 1.3 }}>
              AI Readiness<br />Assessment
            </Typography>
          </Paper>
        </Box>

        {/* Horizontal Arrow 1 */}
        <Box sx={{
          flex: 0,
          display: 'flex',
          alignItems: 'center',
          height: '60px',
          minWidth: '50px',
          position: 'relative'
        }}>
          <Box sx={{
            width: '100%',
            height: '2px',
            backgroundColor: '#d0d7e6',
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              right: '-6px',
              top: '-4px',
              width: '10px',
              height: '10px',
              borderRight: '2px solid #d0d7e6',
              borderTop: '2px solid #d0d7e6',
              transform: 'rotate(-45deg)'
            }
          }} />
        </Box>

        {/* Stage 2: Emerging */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Stage Box */}
          <Paper elevation={2} sx={{
            width: '100%',
            padding: '20px 12px',
            backgroundColor: '#ffffff',
            border: '2px solid #999',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 800, color: '#000000' }}>
              Emerging
            </Typography>
          </Paper>
        </Box>

        {/* Horizontal Arrow 2 */}
        <Box sx={{
          flex: 0,
          display: 'flex',
          alignItems: 'center',
          height: '60px',
          minWidth: '50px',
          position: 'relative'
        }}>
          <Box sx={{
            width: '100%',
            height: '2px',
            backgroundColor: '#d0d7e6',
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              right: '-6px',
              top: '-4px',
              width: '10px',
              height: '10px',
              borderRight: '2px solid #d0d7e6',
              borderTop: '2px solid #d0d7e6',
              transform: 'rotate(-45deg)'
            }
          }} />
        </Box>

        {/* Stage 3: Developing */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Stage Box */}
          <Paper elevation={2} sx={{
            width: '100%',
            padding: '20px 12px',
            backgroundColor: '#ffffff',
            border: '2px solid #999',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 800, color: '#000000' }}>
              Developing
            </Typography>
          </Paper>
        </Box>

        {/* Horizontal Arrow 3 */}
        <Box sx={{
          flex: 0,
          display: 'flex',
          alignItems: 'center',
          height: '60px',
          minWidth: '50px',
          position: 'relative'
        }}>
          <Box sx={{
            width: '100%',
            height: '2px',
            backgroundColor: '#d0d7e6',
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              right: '-6px',
              top: '-4px',
              width: '10px',
              height: '10px',
              borderRight: '2px solid #d0d7e6',
              borderTop: '2px solid #d0d7e6',
              transform: 'rotate(-45deg)'
            }
          }} />
        </Box>

        {/* Stage 4: Advanced */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Stage Box */}
          <Paper elevation={2} sx={{
            width: '100%',
            padding: '20px 12px',
            backgroundColor: '#ffffff',
            border: '2px solid #999',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 800, color: '#000000' }}>
              Advanced
            </Typography>
          </Paper>
        </Box>

      </Box>

      {/* Bottom Row with Requirement Boxes */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 2,
        px: 2,
        mt: 0,
        mb: 0,
        position: 'relative'
      }}>
        {/* Label positioned beside first connector */}
        <Box sx={{ position: 'absolute', left: 40, top: 35 }}>
          <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: '#000000' }}>
            Requirement
          </Typography>
        </Box>

        {/* Placeholder for Assessment column */}
        <Box sx={{ flex: 1 }} />
        {/* empty arrow placeholder column */}
        <Box sx={{ flex: 0, minWidth: '50px' }} />

        {/* Requirement: Foundation Setting (under Emerging) */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', mt: -2 }}>
          <Box sx={{
            width: '2px',
            height: '24px',
            backgroundColor: '#ffc107',
            marginBottom: 1
          }} />
          <Paper elevation={2} sx={{
            width: '100%',
            padding: '16px 12px',
            backgroundColor: '#ffffff',
            border: '3px solid #ffc107',
            borderRadius: '6px',
            textAlign: 'center',
            boxShadow: '0 4px 12px rgba(255, 193, 7, 0.25)'
          }}>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 800, color: '#000000', mb: 0.4 }}>
              Foundation Setting
            </Typography>
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#000000', opacity: 0.8 }}>
              (Level 1 & 2)
            </Typography>
          </Paper>
        </Box>

        {/* empty arrow placeholder */}
        <Box sx={{ flex: 0, minWidth: '50px' }} />

        {/* Requirement: Value Optimisation (under Developing) */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', mt: -2 }}>
          <Box sx={{
            width: '2px',
            height: '24px',
            backgroundColor: '#ff9800',
            marginBottom: 1
          }} />
          <Paper elevation={2} sx={{
            width: '100%',
            padding: '16px 12px',
            backgroundColor: '#ffffff',
            border: '3px solid #ff9800',
            borderRadius: '6px',
            textAlign: 'center',
            boxShadow: '0 4px 12px rgba(255, 152, 0, 0.25)'
          }}>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 800, color: '#000000', mb: 0.4 }}>
              Value Optimisation
            </Typography>
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#000000', opacity: 0.8 }}>
              (Level 3)
            </Typography>
          </Paper>
        </Box>

        {/* empty arrow placeholder */}
        <Box sx={{ flex: 0, minWidth: '50px' }} />

        {/* Requirement: Advanced Expertise (under Advanced) */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', mt: -2 }}>          <Box sx={{
            width: '2px',
            height: '24px',
            backgroundColor: '#28a745',
            marginBottom: 1
          }} />
          <Paper elevation={2} sx={{
            width: '100%',
            padding: '16px 12px',
            backgroundColor: '#ffffff',
            border: '3px solid #28a745',
            borderRadius: '6px',
            textAlign: 'center',
            boxShadow: '0 4px 12px rgba(40, 167, 69, 0.25)'
          }}>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 800, color: '#000000', mb: 0.4 }}>
              Advanced Expertise
            </Typography>
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#000000', opacity: 0.8 }}>
              (Level 4 & 5)
            </Typography>
          </Paper>
        </Box>

      </Box>
    </Paper>
  );
};

const ReadinessFrameworkTable: React.FC<{ inputReadinessState: ReadinessState }> = ({ inputReadinessState }) => {
  const tableData = useMemo(() => [
    {
      id: 'aiLiteracy',
      dimension: "AI Literacy & Adoption",
      whatItIs: "How confident people are using AI to support everyday internal work, and whether they understand what it's good for and what it's not.",
      whyItMatters: "If people don't understand or trust AI, it won't deliver unlock real productivity without adding risk.",
      level1: "Level 1: People have limited understanding of how AI can improve internal work. Little to no hands-on use.",
      level2: "Level 2: Some individuals are testing AI tools, but skills and confidence vary.",
      level3: "Level 3: Most people understand the basics and how AI can support routine tasks. Early training underway.",
      level4: "Level 4: Teams use AI in a consistent, supported way to reduce manual effort and improve throughput.",
      level5: "Level 5: AI skills are strong across the workforce. People know how to use AI safely and effectively for day-to-day work, with continuous upskilling.",
    },
    {
      id: 'dataQuality',
      dimension: "Data Quality & Accessibility",
      whatItIs: "How accurate, organised and accessible your internal data is, across documents, logs, systems and records.",
      whyItMatters: "AI depends completely on good data. Clean, accessible data reduces errors and enables reliable automation.",
      level1: "Level 1: Key internal data (documents, logs, forms, operational data) is scattered, inconsistent or hard to access.",
      level2: "Level 2: Some usable data exists, but quality varies and gaps create reliability issues.",
      level3: "Level 3: Data is being cleaned and organised. There are basic standards for structure and access.",
      level4: "Level 4: Data is reliable, governed and accessible enough for AI to automate and assist internal processes.",
      level5: "Level 5: High-quality, well-governed internal data consistently fuels automation, prediction and smarter workflows.",
    },
    {
      id: 'useCases',
      dimension: "Use Cases & Implementation",
      whatItIs: "The extent to which AI use cases are clearly identified, prioritised and translated into concrete actions (such as PoCs, pilots or planned implementations).",
      whyItMatters: "Clear use-case identification ensures AI efforts focus on meaningful problems, while a defined implementation posture determines how effectively ideas progress toward real outcomes.",
      level1: "Level 1: AI use cases are not clearly identified. There are no defined AI initiatives or agreed next steps.",
      level2: "Level 2: AI use cases are identified at a high level, often driven by ideas or perceived opportunities rather than clearly framed problems. Implementation is exploratory.",
      level3: "Level 3: AI use cases are clearly framed around specific problems or decisions within individual teams. Implementation extends beyond initial PoCs.",
      level4: "Level 4: Priority AI use cases are agreed using shared criteria and reviewed at an organisation level. Implementation is coordinated across teams.",
      level5: "Level 5: Use-case identification is structured and repeatable across the organisation. Implementation follows a standard, organisation-wide path.",
    },
    {
      id: 'technology',
      dimension: "Technology & Platforms",
      whatItIs: "How well your internal systems work together and whether they can support AI features, automation, and data flow.",
      whyItMatters: "Disconnected or outdated tools restrict AI's impact. Better-integrated systems deliver greater efficiency and cost savings.",
      level1: "Level 1: Internal tools and systems have limited ability to integrate or automate with AI. Technical debt slows change.",
      level2: "Level 2: Some systems support automation or AI features, but usage is inconsistent.",
      level3: "Level 3: Clear plan for where automation and AI fit, and how internal tools connect to support it.",
      level4: "Level 4: Internal tools are integrated and stable, supporting AI workflows, automation and data exchange.",
      level5: "Level 5: Technology environment is modern, connected and optimised for continuous automation and AI-driven efficiencies.",
    },
    {
      id: 'process',
      dimension: "Process Maturity",
      whatItIs: "How clearly your internal processes are defined, documented and followed across teams.",
      whyItMatters: "AI can't automate messy or inconsistent workflows. Standardised processes help reduce effort and improve speed and reliability.",
      level1: "Level 1: Processes vary widely by team. High manual effort, workarounds and rework.",
      level2: "Level 2: Some processes becoming more consistent. A few templates or shared steps emerging.",
      level3: "Level 3: Key internal processes are mapped, documented and repeatable.",
      level4: "Level 4: Processes are monitored, improving and increasingly automated to cut effort and cost.",
      level5: "Level 5: Processes are efficient, consistently automated and continually improved using AI insights and feedback loops.",
    },
    {
      id: 'governance',
      dimension: "Governance & Risk",
      whatItIs: "Your rules and oversight for using AI safely, including privacy, accuracy checks, approvals and accountability.",
      whyItMatters: "Proper governance ensures responsible, safe and compliant AI use while building organisational confidence.",
      level1: "Level 1: No rules or oversight for how AI is used internally. People rely on judgement.",
      level2: "Level 2: Early guidance exists, but not fully applied. Approval steps unclear.",
      level3: "Level 3: Clear rules on acceptable use, data protection and review of AI-generated work.",
      level4: "Level 4: AI usage is monitored for quality, safety and compliance. Teams know how to escalate issues.",
      level5: "Level 5: Governance is proactive and embedded. Risk controls, transparency and quality checks support responsible, scalable AI use.",
    },
    {
      id: 'vision',
      dimension: "Vision & Value",
      whatItIs: "A shared view of what AI is meant to achieve internally, and how you'll measure improvements in cost, speed, quality or productivity.",
      whyItMatters: "Clear goals prevent wasted effort. A focused vision ensures AI drives meaningful business value, not experiments for their own sake.",
      level1: "Level 1: No clear idea of how AI should improve internal work.",
      level2: "Level 2: Early thoughts about efficiency or reducing admin burden.",
      level3: "Level 3: Shared view of how AI improves productivity, quality and speed. Success measures defined.",
      level4: "Level 4: Value tracked: cost savings, time saved, fewer errors, faster throughput.",
      level5: "Level 5: AI is delivering measurable impact across internal operations and is part of long-term optimisation plans.",
    },
  ], []);

  const LEVEL_COLOR_PALETTE = useMemo(() => [
    '#B3CFFF',
    '#91ACE5',
    '#6F8ACB',
    '#4B6AB2',
    '#1F4B99'
  ], []);

  const LEVEL_COLOR_MAP = useMemo(() => {
    const map: Record<string, string> = {};
    LEVEL_COLOR_PALETTE.forEach((color, index) => {
      map[String(index + 1)] = color;
    });
    return map;
  }, [LEVEL_COLOR_PALETTE]);

  const getLevelHighlightStyle = useCallback((level: string | null): React.CSSProperties => {
    if (!level) return {};
    const highlightColor = LEVEL_COLOR_MAP[level] || '#e6f7ff';
    const backgroundColor = highlightColor + 'B0';

    return {
      backgroundColor: backgroundColor,
      fontWeight: 700,
      fontFamily: '"Poppins", sans-serif',
      boxShadow: `inset 0 0 8px ${highlightColor}80`
    };
  }, [LEVEL_COLOR_MAP]);

  const headerStyle: React.CSSProperties = {
    fontWeight: 'bold',
    textAlign: 'center',
    padding: '12px 8px',
    border: '1px solid #ddd',
    backgroundColor: '#f0f4f8',
    color: '#1976d2',
    fontSize: '0.8rem'
  };

  const cellStyle: React.CSSProperties = {
    padding: '10px 8px',
    border: '1px solid #e0e0e0',
    verticalAlign: 'top',
    fontFamily: '"Poppins", sans-serif',
    fontSize: '0.85rem',
    color: '#444'
  };

  return (
    <TableContainer component={Paper} sx={{ mb: 4, border: '2px solid #1976d2', borderRadius: '12px', overflowX: 'auto', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
      <Table aria-label="AI Readiness Framework" size="small" sx={{ minWidth: 1200, maxWidth: '100%' }}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ ...headerStyle, width: '15%', backgroundColor: '#eef4ff', color: '#1976d2' }}>Readiness Dimension</TableCell>
            <TableCell sx={{ ...headerStyle, width: '15%', backgroundColor: '#eef4ff', color: '#1976d2' }}>What it is</TableCell>
            <TableCell sx={{ ...headerStyle, width: '15%', backgroundColor: '#eef4ff', color: '#1976d2' }}>Why it matters</TableCell>
            <TableCell sx={{ ...headerStyle, width: '10%' }}>Level 1</TableCell>
            <TableCell sx={{ ...headerStyle, width: '10%' }}>Level 2</TableCell>
            <TableCell sx={{ ...headerStyle, width: '15%' }}>Level 3</TableCell>
            <TableCell sx={{ ...headerStyle, width: '15%' }}>Level 4</TableCell>
            <TableCell sx={{ ...headerStyle, width: '15%' }}>Level 5</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tableData.map((row, rowIndex) => {
            const selectedLevel = inputReadinessState[row.id]?.level;
            const highlightStyle = getLevelHighlightStyle(selectedLevel);

            return (
              <TableRow key={rowIndex} sx={{ '&:last-child td': { borderBottom: '1px solid #e0e0e0' }, transition: 'background-color 0.3s ease' }}>
                <TableCell sx={{ ...cellStyle, fontWeight: 'bold', backgroundColor: '#f8faff', borderLeft: '4px solid #1976d2' }}>{row.dimension}</TableCell>
                <TableCell sx={cellStyle}>{row.whatItIs}</TableCell>
                <TableCell sx={cellStyle}>{row.whyItMatters}</TableCell>

                {['level1', 'level2', 'level3', 'level4', 'level5'].map((levelKey, colIndex) => {
                  const levelNum = colIndex + 1;
                  const isSelected = selectedLevel === String(levelNum);

                  let currentCellStyle = cellStyle;

                  if (isSelected) {
                    currentCellStyle = { ...cellStyle, ...highlightStyle };
                  }

                  const cellContent = row[levelKey as keyof typeof row].replace(new RegExp(`^Level ${levelNum}:\\s*`), '');

                  return (
                    <TableCell key={levelKey} sx={currentCellStyle}>
                      {cellContent}
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const ReadinessReportTable: React.FC<{
  reportData: FullReportData,
  onBack: () => void,
  inputReadinessState: ReadinessState,
  dimensionsConfig: typeof READINESS_DIMENSIONS,
  userDetails: UserDetails
}> = ({ reportData, onBack, inputReadinessState, dimensionsConfig, userDetails }) => {

  const dimensionNameToLabelMap = useMemo(() => {
    return dimensionsConfig.reduce((acc, dim) => {
      const namePart = dim.label.substring(dim.label.indexOf(':') + 1).trim();
      acc[namePart] = dim.label;
      return acc;
    }, {} as Record<string, string>);
  }, [dimensionsConfig]);

  const getDimensionSentence = useCallback((dimLabel: string, level: string | null): string => {
    const dim = dimensionsConfig.find(d => d.label === dimLabel);
    if (!dim || !level) return "Not Selected";

    const optionIndex = parseInt(level) - 1;
    const optionText = dim.options[optionIndex];

    return optionText ? optionText.substring(optionText.indexOf(':') + 1).trim() : `Level ${level} selected`;
  }, [dimensionsConfig]);

  const [pdfLoading, setPdfLoading] = useState(false);

  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const input_readiness: Record<string, { level: string | null }> = {};
      Object.entries(inputReadinessState).forEach(([id, state]) => {
        input_readiness[id] = { level: state.level };
      });

      const payload = {
        user_details: userDetails,
        input_readiness,
        report_data: reportData,
      };

      const response = await fetch(`${API_BASE_URL}/api/v1/generate-pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`PDF generation failed: ${response.status} – ${errText}`);
      }

      const disposition = response.headers.get('Content-Disposition') || '';
      const match = disposition.match(/filename=([^;]+)/);
      const filename = match ? match[1].trim() : 'AI_Readiness_Report.pdf';

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      console.error('PDF download error:', err);
      alert(`Failed to generate PDF report. Please try again.\n${err instanceof Error ? err.message : ''}`);
    } finally {
      setPdfLoading(false);
    }
  };

  const ReportHeader: React.FC = () => (
    <Box sx={{ mb: 4, p: 3, backgroundColor: '#eef4ff', borderRadius: '12px', border: '1px solid #b3d7ff', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1 }}>
        <DescriptionIcon color="primary" sx={{ fontSize: 36 }} />
        <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: '#1976d2', fontFamily: '"Poppins", sans-serif' }}>
          AI READINESS ACCELERATOR PLAN
        </Typography>
      </Stack>

      <Typography variant="h6" sx={{ fontWeight: 600, mt: 2, fontFamily: '"Poppins", sans-serif' }}>
        Assessment Summary
      </Typography>
      <Typography variant="body1" sx={{ mb: 1, fontFamily: '"Poppins", sans-serif', color: '#555' }}>
        For: <Box component="strong" sx={{ color: '#111' }}>{userDetails.name}</Box> | Dept: <Box component="strong" sx={{ color: '#111' }}>{userDetails.department || 'N/A'}</Box> | Domain: <Box component="strong" sx={{ color: '#111' }}>{userDetails.industryDomain}</Box>
      </Typography>

      <Box sx={{ backgroundColor: '#d4edda', p: 1.5, border: '1px solid #c3e6cb', borderRadius: '8px', mt: 2 }}>
        <Typography variant="body1" sx={{ fontWeight: 600, color: '#155724', fontFamily: '"Poppins", sans-serif', display: 'flex', alignItems: 'center' }}>
          <CheckCircleIcon color="success" sx={{ mr: 1 }} />
          ✓ Assessment complete! Your dimension-wise accelerator recommendations are ready.
        </Typography>
      </Box>
      <Typography variant="h5" sx={{ mt: 3, fontWeight: 700, fontFamily: '"Poppins", sans-serif', textAlign: 'center', color: '#333' }}>
        Detailed Framework & Recommendations
      </Typography>
    </Box>
  );

  return (
    <Paper elevation={0} sx={{ p: 0, mt: 0, backgroundColor: 'transparent' }}>

      <ReportHeader />

      <ReadinessFrameworkTable inputReadinessState={inputReadinessState} />

      <ReadinessFlowDiagram
        reportData={reportData as FullReportData}
        dimensionsConfig={dimensionsConfig}
      />

      <Paper elevation={4} sx={{ p: 3, borderRadius: '12px', mb: 4, boxShadow: '0 6px 20px rgba(0,0,0,0.1)' }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: '#1976d2', fontFamily: '"Poppins", sans-serif' }}>
          Dimension-Specific Accelerator Plan
        </Typography>
        <TableContainer component={Paper} sx={{ border: '1px solid #ddd' }}>
          <Table aria-label="AI Readiness Report" size="small">
            <TableHead sx={{ backgroundColor: '#1976d2' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', width: '25%', borderRight: '1px solid #3949ab', color: 'white', fontSize: '0.85rem' }}>Dimension</TableCell>
                <TableCell sx={{ fontWeight: 'bold', width: '40%', borderRight: '1px solid #3949ab', color: 'white', fontSize: '0.85rem' }}>Readiness Details</TableCell>
                <TableCell sx={{ fontWeight: 'bold', width: '35%', color: 'white', fontSize: '0.85rem' }}>Accelerator Initiatives</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reportData.dimensions.map((dimData) => {
                const dimensionLabel = dimensionNameToLabelMap[dimData.dimension_name] || dimData.dimension_name || "Unknown Dimension";
                const selectedSentence = getDimensionSentence(dimensionLabel, dimData.level);

                return (
                  <TableRow key={dimData.dimension_name} sx={{ '&:nth-of-type(odd)': { backgroundColor: '#f9f9f9' }, '&:hover': { backgroundColor: '#f0f8ff' } }}>
                    <TableCell component="th" scope="row" sx={{ verticalAlign: 'top', fontWeight: 600, borderRight: '1px solid #e0e0e0', color: '#1976d2' }}>
                      {dimensionLabel}
                    </TableCell>

                    <TableCell sx={{ verticalAlign: 'top', borderRight: '1px solid #e0e0e0' }}>
                      <Stack spacing={0.5}>
                        <Box>
                          <Typography variant="body2" component="div" sx={{ fontWeight: 'bold', display: 'inline-flex', alignItems: 'center' }}>
                            Level: <Chip label={dimData.level} color="primary" size="small" sx={{ ml: 0.5, mr: 1, bgcolor: '#1976d2', color: 'white' }} />
                          </Typography>
                        </Box>
                        <Typography variant="body2" component="div" sx={{ fontWeight: 600, color: '#333' }}>Band: <Chip label={dimData.band} size="small" sx={{ ml: 0.5, bgcolor: '#eee' }} /></Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>Goal: {dimData.goal}</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>Teams: {Array.isArray(dimData.teams) ? dimData.teams.join(', ') : dimData.teams}</Typography>
                      </Stack>
                    </TableCell>

                    <TableCell sx={{ verticalAlign: 'top' }}>
                      <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, pl: 2, listStyleType: 'disc' }}>
                        {dimData.initiatives?.map((init, idx) => (
                          <Typography key={idx} variant="body2" component="li" sx={{ fontSize: '0.875rem', color: '#444' }}>
                            <Box component="strong" sx={{ mr: 0.5, fontWeight: 700, color: '#1976d2' }}>{init.title}:</Box> {init.description}
                          </Typography>
                        ))}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Box sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 3, backgroundColor: '#ffffff', border: '1px solid #ddd', borderRadius: '12px' }}>
          <Typography variant="h6" sx={{ fontFamily: '"Poppins", sans-serif', fontWeight: 700, textAlign: 'center', color: '#1976d2' }}>
            Ready to Accelerate Your AI Journey?
          </Typography>
          <Typography variant="body1" sx={{ fontFamily: '"Poppins", sans-serif', textAlign: 'center', mt: 1, mb: 2, color: '#555' }}>
            Let's turn these insights into action. Our AI strategy experts are here to help you implement your personalized accelerator plan.
          </Typography>
          <Typography variant="body2" sx={{ fontFamily: '"Poppins", sans-serif', textAlign: 'center', mb: 3, color: '#777' }}>
            Contact us at <a href="mailto:aiconsulting@zensar.com" style={{ color: '#1976d2', textDecoration: 'underline' }}>aiconsulting@zensar.com</a> for a chat to accelerate your AI journey.
          </Typography>

          <Box sx={{ textAlign: 'center' }}>
            <Button
              variant="outlined"
              color="secondary"
              onClick={onBack}
              sx={{ fontFamily: '"Poppins", sans-serif', mr: 2, py: 1.2, minWidth: 200, transition: 'all 0.3s ease', '&:hover': { backgroundColor: '#f0f0f0' } }}
            >
              ← Back to Assessment
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleDownloadPDF}
              disabled={pdfLoading}
              sx={{ fontFamily: '"Poppins", sans-serif', py: 1.2, minWidth: 200, transition: 'all 0.3s ease', boxShadow: '0 4px 10px rgba(25, 118, 210, 0.4)' }}
            >
              {pdfLoading
                ? <><CircularProgress size={18} sx={{ mr: 1, color: 'white' }} /> Generating PDF...</>
                : <><DescriptionIcon sx={{ mr: 1 }} /> Download PDF Report</>}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Paper>
  );
};

// --- Main App Component ---
export default function Home() {
  const [userDetails, setUserDetails] = useState<UserDetails>(initialUserDetails);
  const [readinessState, setReadinessState] = useState<ReadinessState>(initialReadinessState);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<FullReportData | null>(null);
  const [correlationId, setCorrelationId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [expandedSection, setExpandedSection] = useState<string | false>('details');

  const handleDimensionChange = useCallback((id: string, field: keyof DimensionData, value: string | null, sentence: string | null = null) => {
    setReadinessState(prev => ({
      ...prev,
      [id]: { ...prev[id], [field]: value, sentence: field === 'level' ? sentence : prev[id].sentence },
    }));
  }, []);

  const isUserDetailsFilled = useMemo(() => {
    const requiredUserDetails = ['name', 'emailId', 'designation', 'organizationName', 'industryDomain', 'country'];
    return requiredUserDetails.every(key => userDetails[key as keyof UserDetails]?.trim() !== '') &&
      userDetails.industryDomain !== "Select industry domain" &&
      (userDetails.industryDomain !== "Other" || userDetails.industryDomain.trim() !== "");
  }, [userDetails]);

  const isFormValid = useMemo(() => {
    const allDimensionsAnswered = READINESS_DIMENSIONS.every(dim => readinessState[dim.id]?.level !== null);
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

  useEffect(() => {
    calculateProgress();
  }, [calculateProgress]);

  useEffect(() => {
    if (isUserDetailsFilled && expandedSection === 'details') {
      setExpandedSection('dimensions');
    } else if (!isUserDetailsFilled && expandedSection !== 'details') {
      setExpandedSection('details');
    }
  }, [isUserDetailsFilled, expandedSection]);

  const handleSubmit = async () => {
    if (!isFormValid) return;

    setLoading(true);
    setReportData(null);
    setError(null);
    setCorrelationId(null);

    const cid = (window.crypto?.randomUUID ? window.crypto.randomUUID() : `fallback-${Date.now()}`);

    const dimensions = READINESS_DIMENSIONS.map(dim => ({
      id: dim.id,
      name: dim.label.split(': ')[1],
      option: readinessState[dim.id].sentence || '',
      comments: readinessState[dim.id].comments || null,
    }));

    const payload: any = {
      customer_name: userDetails.name,
      domain: userDetails.industryDomain !== 'Select industry domain' ? userDetails.industryDomain : null,
      department: userDetails.department || null,
      scope: userDetails.department ? 'department-specific' : 'organisation-wide',
      dimensions: dimensions,
    };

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

      setReportData(data as FullReportData);
      setCorrelationId(cid);
      setError(null);

    } catch (err) {
      console.error("Submission Error:", err);
      setError(err instanceof Error ? err.message : "An unknown error occurred during submission.");
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setReportData(null);
    setCorrelationId(null);
    setExpandedSection('details');
  };

  const handleAccordionChange = (panel: string | false) => {
    setExpandedSection(prev => (prev === panel ? false : panel));
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <AppBar position="static" sx={{ boxShadow: '0 2px 4px rgba(0,0,0,0.1)', bgcolor: '#ffffff' }}>
        <Toolbar>
          <Box
            component="img"
            src="/zensaricon.webp"
            alt="Zensar Logo"
            sx={{
              height: 80,
              width: 'auto',
              mr: 2,
              display: 'block',
            }}
          />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontFamily: '"Poppins", sans-serif', fontWeight: 700, color: '#1976d2' }}>
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>

        {!reportData && (
          <Paper elevation={2} sx={{ p: 4, mb: 4, borderRadius: '16px', bgcolor: '#ffffff', border: '1px solid #e0e0e0' }}>
            <Typography variant="h4" gutterBottom sx={{ fontFamily: '"Poppins", sans-serif', fontWeight: 800, textAlign: 'center', color: '#1976d2' }}>
              AI READINESS ASSESSMENT
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, fontFamily: '"Poppins", sans-serif', textAlign: 'center', maxWidth: 700, mx: 'auto' }}>
              This survey assesses your organization's current readiness to adopt and scale AI, including Generative AI, across strategy, technology, people, and governance.
            </Typography>
            <Box sx={{ backgroundColor: '#e6f7ff', p: 2.5, borderRadius: '10px', border: '1px solid #b3d7ff' }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ fontFamily: '"Poppins", sans-serif', color: '#1976d2', mb: 1 }}>
                Your Complimentary AI Readiness Accelerator Plan Awaits:
              </Typography>
              <Stack spacing={0.5} sx={{ paddingLeft: 2 }}>
                {['Clear visibility into your AI maturity across 7 critical dimensions', 'Actionable insights on capability gaps and specific initiatives', 'Curated accelerator plan tailored to your industry', 'Competitive advantage by identifying quick wins and strategic opportunities'].map((item, index) => (
                  <Typography key={index} variant="body2" sx={{ fontFamily: '"Poppins", sans-serif', display: 'flex', alignItems: 'center' }}>
                    <CheckCircleIcon color="success" sx={{ fontSize: 16, mr: 1, flexShrink: 0 }} />
                    {item}
                  </Typography>
                ))}
              </Stack>
              <Typography variant="body2" sx={{ mt: 1.5, fontFamily: '"Poppins", sans-serif', fontStyle: 'italic' }}>Start building your AI-ready future today — your customized plan is just a few clicks away!</Typography>
            </Box>
          </Paper>
        )}

        <Paper elevation={3} sx={{ p: 4, borderRadius: '16px', bgcolor: '#ffffff', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>

          {!reportData ? (
            <>
              <Box sx={{ mb: 4 }}>
                <Typography variant="h5" sx={{ fontFamily: '"Poppins", sans-serif', fontWeight: 700, color: '#333', mb: 2, borderBottom: '3px solid #ffc107', display: 'inline-block', pb: 0.5 }}>
                  USER DETAILS
                </Typography>
                <UserDetailsForm details={userDetails} setDetails={setUserDetails} />
              </Box>

              <Box sx={{ mb: 4 }}>
                <Typography variant="h5" sx={{ fontFamily: '"Poppins", sans-serif', fontWeight: 700, color: '#333', mb: 2, borderBottom: '3px solid #1976d2', display: 'inline-block', pb: 0.5 }}>
                  READINESS DIMENSIONS
                </Typography>

                <Stack spacing={1}>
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

              <Box sx={{ mt: 5, pt: 3, borderTop: '1px dashed #ccc' }}>

                <Box sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}>
                  <LinearProgress
                    variant="determinate"
                    value={progress}
                    sx={{ height: 14, borderRadius: 7, '& .MuiLinearProgress-bar': { borderRadius: 7, transition: 'width 0.5s ease-in-out' }, bgcolor: '#e0e0e0' }}
                  />
                  <Typography variant="body1" sx={{ mt: 1.5, fontWeight: 600, fontFamily: '"Poppins", sans-serif', textAlign: 'center', color: progress < 100 ? '#d32f2f' : '#2e7d32' }}>
                    Progress: {progress}% — {progress < 100 ? 'Complete the remaining sections to generate your plan' : 'Ready for Submission'}
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleSubmit}
                  disabled={!isFormValid || loading}
                  sx={{
                    maxWidth: 600,
                    mx: 'auto',
                    display: 'flex',
                    py: 1.5,
                    fontSize: '1.1rem',
                    transition: 'all 0.3s ease',
                    boxShadow: isFormValid && !loading ? '0 6px 15px rgba(25, 118, 210, 0.5)' : 'none',
                    '&:hover': isFormValid && !loading ? {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 20px rgba(25, 118, 210, 0.6)'
                    } : 'none'
                  }}
                  endIcon={loading ? null : <ArrowForwardIcon />}
                >
                  {loading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                      Generating Plan...
                    </Box>
                  ) : (
                    'Generate My Accelerator Plan'
                  )}
                </Button>

                <Box sx={{ minHeight: '70px', mt: 2 }}>
                  {loading && (
                    <Alert icon={<InfoIcon fontSize="inherit" />} severity="info" sx={{ borderRadius: '10px', fontFamily: '"Poppins", sans-serif', bgcolor: '#e6f7ff', color: '#0056b3', border: '1px solid #91d5ff' }}>
                      Processing request. This may take a moment as we analyze your readiness profile...
                    </Alert>
                  )}
                  {error && (
                    <Alert icon={<ErrorIcon fontSize="inherit" />} severity="error" sx={{ borderRadius: '10px', fontFamily: '"Poppins", sans-serif' }}>
                      Submission Failed: {error}
                    </Alert>
                  )}
                  {!loading && correlationId && !reportData && (
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 1.5, border: '1px solid #28a745', backgroundColor: '#d4edda', borderRadius: '10px' }}>
                      <CheckCircleIcon color="success" sx={{ fontSize: 24 }} />
                      <Typography variant="body1" sx={{ fontWeight: 600, color: '#155724', fontFamily: '"Poppins", sans-serif' }}>
                        Assessment Submitted Successfully!
                      </Typography>
                      <Chip label={`ID: ${correlationId.substring(0, 8)}...`} color="success" size="medium" variant="outlined" sx={{ ml: 'auto', fontFamily: '"Poppins", sans-serif', bgcolor: 'white' }} />
                    </Stack>
                  )}
                </Box>
              </Box>
            </>
          ) : (
            <ReadinessReportTable
              reportData={reportData as FullReportData}
              onBack={handleBack}
              inputReadinessState={readinessState}
              dimensionsConfig={READINESS_DIMENSIONS}
              userDetails={userDetails}
            />
          )}
        </Paper>

        <Box component="footer" sx={{ p: 2, textAlign: 'center', mt: 4 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: '"Poppins", sans-serif' }}>
            © Zensar Technologies — AI Strategy & Product Innovation Practice
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
