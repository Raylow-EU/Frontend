/**
 * GDPR Compliance Framework Configuration
 * General Data Protection Regulation - EU Privacy Law
 */

export const gdprConfig = {
  metadata: {
    id: 'gdpr',
    name: 'General Data Protection Regulation',
    shortName: 'GDPR',
    description: 'EU regulation for data protection and privacy for all individuals within the European Union and the European Economic Area.',
    version: '1.0.0',
    category: 'privacy',
    region: 'EU',
    isActive: true,
    complexity: 'medium',
    estimatedTime: '2-4 weeks',
    requirements: {
      dataProcessing: true,
      personalData: true,
      targetAudience: ['controllers', 'processors', 'organizations'],
    },
    lastUpdated: '2024-01-15',
  },

  ui: {
    colors: {
      primary: '#1e40af',
      secondary: '#3b82f6', 
      accent: '#1e40af',
    },
    branding: {
      logo: '/assets/gdpr-logo.svg',
      icon: '🔒',
    },
  },

  navigation: {
    steps: [
      {
        id: 'dataMapping',
        name: 'Data Mapping',
        description: 'Map all personal data processing activities and data flows within your organization.',
        icon: '🗺️',
        order: 1,
        estimatedTime: '1 week',
      },
      {
        id: 'legalBasis', 
        name: 'Legal Basis',
        description: 'Identify and document the legal basis for each data processing activity.',
        icon: '⚖️',
        order: 2,
        estimatedTime: '3-5 days',
      },
      {
        id: 'rightsManagement',
        name: 'Data Subject Rights',
        description: 'Implement procedures for handling data subject rights requests (access, rectification, erasure, etc.).',
        icon: '👤',
        order: 3,
        estimatedTime: '1 week',
      },
      {
        id: 'security',
        name: 'Technical & Organizational Measures',
        description: 'Implement appropriate technical and organizational security measures.',
        icon: '🛡️',
        order: 4, 
        estimatedTime: '1-2 weeks',
      },
      {
        id: 'governance',
        name: 'Privacy Governance',
        description: 'Establish privacy governance framework including DPO, policies, and breach procedures.',
        icon: '🏛️',
        order: 5,
        estimatedTime: '3-5 days',
      },
    ],
  },

  analytics: {
    kpis: [
      {
        id: 'dataSubjects',
        name: 'Data Subjects',
        description: 'Total number of data subjects in your systems',
        unit: 'count',
        category: 'privacy',
        chartType: 'number',
      },
      {
        id: 'dataRequests',
        name: 'Data Subject Requests',
        description: 'Number of data subject rights requests received',
        unit: 'count',
        category: 'privacy',
        chartType: 'number',
      },
      {
        id: 'complianceScore',
        name: 'GDPR Compliance Score',
        description: 'Overall GDPR compliance percentage',
        unit: '%',
        category: 'compliance',
        chartType: 'gauge',
      },
      {
        id: 'requestTypes',
        name: 'Request Types Breakdown',
        description: 'Breakdown of different types of data subject requests',
        unit: '%',
        category: 'privacy',
        chartType: 'doughnut',
        config: {
          types: [
            { id: 'access', name: 'Access Requests', color: '#1e40af' },
            { id: 'deletion', name: 'Right to be Forgotten', color: '#dc2626' },
            { id: 'rectification', name: 'Rectification', color: '#059669' },
            { id: 'portability', name: 'Data Portability', color: '#7c3aed' },
          ],
        },
      },
      {
        id: 'monthlyRequests',
        name: 'Monthly Requests Trend',
        description: 'Trend of data subject requests over time',
        unit: 'count',
        category: 'privacy',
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
            kpis: ['dataSubjects', 'dataRequests', 'complianceScore'],
          },
          {
            id: 'charts',
            type: 'charts-grid', 
            kpis: ['requestTypes', 'monthlyRequests'],
          },
        ],
      },
    },
  },

  chat: {
    enabled: true,
    welcomeMessage: 'Hello! I am your GDPR compliance assistant. How can I help you with data protection today?',
    systemPrompt: 'You are an expert GDPR compliance assistant. Help users understand data protection requirements, implement privacy measures, and handle data subject rights.',
    endpoints: {
      stream: '/query/stream',
      history: '/chat/history',
    },
  },

  exports: {
    formats: ['pdf', 'excel'],
    templates: {
      pdf: '/templates/gdpr-report.pdf',
      excel: '/templates/gdpr-workbook.xlsx',
    },
  },

  validation: {
    required: ['dataMapping', 'legalBasis', 'rightsManagement', 'security', 'governance'],
    completionCriteria: {
      dataMapping: ['personalDataTypes', 'dataFlows'],
      legalBasis: ['legalBasisIdentified', 'documentedJustification'],
      rightsManagement: ['requestProcedures', 'responseTimeframes'],
      security: ['technicalMeasures', 'organizationalMeasures'],
      governance: ['dpoAppointed', 'privacyPolicies'],
    },
  },

  formSchema: null, // Will be loaded dynamically
};

// Load form schema dynamically
export const loadGDPRFormSchema = async () => {
  try {
    const response = await fetch('/src/compliance/frameworks/gdpr/formSchema.json');
    const formSchema = await response.json();
    gdprConfig.formSchema = formSchema;
    return formSchema;
  } catch (error) {
    console.error('Error loading GDPR form schema:', error);
    const fallbackSchema = {
      id: 'gdpr-form',
      sections: [
        {
          id: 'dataMapping',
          title: 'Data Mapping',
          fields: []
        }
      ]
    };
    gdprConfig.formSchema = fallbackSchema;
    return fallbackSchema;
  }
};

gdprConfig.loadFormSchema = loadGDPRFormSchema;