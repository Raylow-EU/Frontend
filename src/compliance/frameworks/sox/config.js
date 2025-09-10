/**
 * SOX Compliance Framework Configuration
 * Sarbanes-Oxley Act - US Financial Governance and Disclosure Requirements
 */

export const soxConfig = {
  metadata: {
    id: 'sox',
    name: 'Sarbanes-Oxley Act',
    shortName: 'SOX',
    description: 'US federal law that establishes auditing and financial regulations for public companies to protect investors from fraudulent accounting activities.',
    version: '1.0.0',
    category: 'governance',
    region: 'US',
    isActive: true,
    complexity: 'medium',
    estimatedTime: '3-5 weeks',
    requirements: {
      companyType: ['public', 'listed'],
      exchange: ['NYSE', 'NASDAQ'],
      targetAudience: ['CFOs', 'auditors', 'public-companies'],
    },
    lastUpdated: '2024-01-15',
  },

  ui: {
    colors: {
      primary: '#7c3aed',
      secondary: '#8b5cf6', 
      accent: '#7c3aed',
    },
    branding: {
      logo: '/assets/sox-logo.svg',
      icon: '📊',
    },
  },

  navigation: {
    steps: [
      {
        id: 'section302',
        name: 'Section 302 - CEO/CFO Certifications',
        description: 'Corporate responsibility for financial reports and quarterly/annual CEO and CFO certifications.',
        icon: '✍️',
        order: 1,
        estimatedTime: '1 week',
      },
      {
        id: 'section401', 
        name: 'Section 401 - Enhanced Financial Disclosures',
        description: 'Enhanced financial disclosure requirements and off-balance-sheet transactions.',
        icon: '💰',
        order: 2,
        estimatedTime: '1-2 weeks',
      },
      {
        id: 'section404',
        name: 'Section 404 - Internal Controls',
        description: 'Management assessment of internal controls over financial reporting (ICFR).',
        icon: '🔧',
        order: 3,
        estimatedTime: '2-3 weeks',
      },
      {
        id: 'section409',
        name: 'Section 409 - Real-time Disclosures',
        description: 'Real-time disclosure of material changes in financial condition or operations.',
        icon: '⚡',
        order: 4, 
        estimatedTime: '3-5 days',
      },
      {
        id: 'compliance',
        name: 'Ongoing Compliance',
        description: 'Establish ongoing compliance monitoring and annual assessment procedures.',
        icon: '🔄',
        order: 5,
        estimatedTime: '1 week',
      },
    ],
  },

  analytics: {
    kpis: [
      {
        id: 'controlEffectiveness',
        name: 'Control Effectiveness',
        description: 'Percentage of internal controls operating effectively',
        unit: '%',
        category: 'governance',
        chartType: 'gauge',
      },
      {
        id: 'materialWeaknesses',
        name: 'Material Weaknesses',
        description: 'Number of identified material weaknesses in ICFR',
        unit: 'count',
        category: 'governance',
        chartType: 'number',
      },
      {
        id: 'complianceScore',
        name: 'SOX Compliance Score',
        description: 'Overall SOX compliance percentage',
        unit: '%',
        category: 'compliance',
        chartType: 'gauge',
      },
      {
        id: 'sectionProgress',
        name: 'Section Compliance Progress',
        description: 'Progress across different SOX sections',
        unit: '%',
        category: 'compliance',
        chartType: 'doughnut',
        config: {
          sections: [
            { id: 'section302', name: 'Section 302', color: '#7c3aed' },
            { id: 'section401', name: 'Section 401', color: '#059669' },
            { id: 'section404', name: 'Section 404', color: '#dc2626' },
            { id: 'section409', name: 'Section 409', color: '#f59e0b' },
          ],
        },
      },
      {
        id: 'monthlyTests',
        name: 'Monthly Control Testing',
        description: 'Number of control tests performed monthly',
        unit: 'count',
        category: 'governance',
        chartType: 'line',
      },
    ],

    dashboards: {
      main: {
        layout: 'grid',
        sections: [
          {
            id: 'stats',
            type: 'stats-grid',
            kpis: ['controlEffectiveness', 'materialWeaknesses', 'complianceScore'],
          },
          {
            id: 'charts',
            type: 'charts-grid', 
            kpis: ['sectionProgress', 'monthlyTests'],
          },
        ],
      },
    },
  },

  chat: {
    enabled: true,
    welcomeMessage: 'Hello! I am your SOX compliance assistant. How can I help you with Sarbanes-Oxley compliance today?',
    systemPrompt: 'You are an expert SOX compliance assistant. Help users understand Sarbanes-Oxley requirements, implement internal controls, and maintain financial reporting compliance.',
    endpoints: {
      stream: '/query/stream',
      history: '/chat/history',
    },
  },

  exports: {
    formats: ['pdf', 'excel'],
    templates: {
      pdf: '/templates/sox-report.pdf',
      excel: '/templates/sox-workbook.xlsx',
    },
  },

  validation: {
    required: ['section302', 'section401', 'section404', 'section409', 'compliance'],
    completionCriteria: {
      section302: ['certificationProcess', 'quarterlyReview'],
      section401: ['financialDisclosures', 'offBalanceSheet'],
      section404: ['icfrAssessment', 'controlTesting'],
      section409: ['disclosureProcedures', 'timelinessControls'],
      compliance: ['monitoringProcess', 'annualAssessment'],
    },
  },

  formSchema: null, // Will be loaded dynamically
};

// Load form schema dynamically
export const loadSOXFormSchema = async () => {
  try {
    const response = await fetch('/src/compliance/frameworks/sox/formSchema.json');
    const formSchema = await response.json();
    soxConfig.formSchema = formSchema;
    return formSchema;
  } catch (error) {
    console.error('Error loading SOX form schema:', error);
    const fallbackSchema = {
      id: 'sox-form',
      sections: [
        {
          id: 'section302',
          title: 'Section 302 - CEO/CFO Certifications',
          fields: []
        }
      ]
    };
    soxConfig.formSchema = fallbackSchema;
    return fallbackSchema;
  }
};

soxConfig.loadFormSchema = loadSOXFormSchema;