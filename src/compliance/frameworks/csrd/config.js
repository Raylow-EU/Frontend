/**
 * CSRD Compliance Framework Configuration
 * Extracted from hardcoded CSRD component logic
 */

// Form schema will be loaded dynamically to avoid circular imports

export const csrdConfig = {
  metadata: {
    id: 'csrd',
    name: 'Corporate Sustainability Reporting Directive',
    shortName: 'CSRD',
    description: 'EU regulation requiring companies to report on sustainability activities, environmental impact, and social governance practices.',
    version: '1.0.0',
    category: 'environmental',
    region: 'EU',
    isActive: true,
    complexity: 'high',
    estimatedTime: '4-6 weeks',
    requirements: {
      companySize: ['large', 'listed'],
      employees: 250,
      revenue: 40000000, // €40M
    },
    lastUpdated: '2024-01-15',
  },

  ui: {
    colors: {
      primary: '#f85a2b',
      secondary: '#ff8f6b', 
      accent: '#f85a2b',
    },
    branding: {
      logo: '/assets/csrd-logo.svg',
      icon: '🌡️',
    },
  },

  navigation: {
    steps: [
      {
        id: 'materiality',
        name: 'Materiality Assessment',
        description: 'Double Materiality: impacts on people & planet, and financial impacts on your company.',
        icon: '📊',
        order: 1,
        estimatedTime: '1-2 weeks',
      },
      {
        id: 'stakeholder', 
        name: 'Stakeholder Engagement',
        description: 'Document how your organization engages with various stakeholders on sustainability matters.',
        icon: '👥',
        order: 2,
        estimatedTime: '1 week',
      },
      {
        id: 'governance',
        name: 'Governance & Oversight', 
        description: 'Detail your organization\'s governance structure for sustainability issues.',
        icon: '⚖️',
        order: 3,
        estimatedTime: '1 week',
      },
      {
        id: 'target',
        name: 'Target & Actions',
        description: 'Set specific, measurable sustainability targets and track your progress.',
        icon: '🎯',
        order: 4, 
        estimatedTime: '1-2 weeks',
      },
      {
        id: 'data',
        name: 'Data & Reporting',
        description: 'Specify your reporting frameworks and data collection methodologies.',
        icon: '📈',
        order: 5,
        estimatedTime: '1 week',
      },
    ],
  },

  analytics: {
    kpis: [
      {
        id: 'totalEmissions',
        name: 'Total Emissions',
        description: 'Total CO2 equivalent emissions',
        unit: 'MTCO2',
        category: 'environmental',
        chartType: 'number',
      },
      {
        id: 'complianceScore',
        name: 'Compliance Score',
        description: 'Overall CSRD compliance percentage',
        unit: '%',
        category: 'compliance',
        chartType: 'gauge',
      },
      {
        id: 'emissionsByScope',
        name: 'Emissions by Scope',
        description: 'Breakdown of Scope 1, 2, and 3 emissions',
        unit: '%',
        category: 'environmental',
        chartType: 'doughnut',
        config: {
          scopes: [
            { id: 'scope1', name: 'Scope 1', color: '#8d5c5c' },
            { id: 'scope2', name: 'Scope 2', color: '#e6a4a4' },
            { id: 'scope3', name: 'Scope 3', color: '#e94c2b' },
          ],
        },
      },
      {
        id: 'monthlyEmissions',
        name: 'Emissions Trend',
        description: 'Monthly emissions tracking',
        unit: 'MTCO2',
        category: 'environmental',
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
            kpis: ['totalEmissions', 'complianceScore'],
          },
          {
            id: 'charts',
            type: 'charts-grid', 
            kpis: ['emissionsByScope', 'monthlyEmissions'],
          },
        ],
      },
    },
  },

  chat: {
    enabled: true,
    welcomeMessage: 'Hi, How can I assist you with CSRD compliance today?',
    systemPrompt: 'You are an expert CSRD compliance assistant. Help users understand and complete their CSRD reporting requirements.',
    endpoints: {
      stream: '/query/stream',
      history: '/chat/history',
    },
  },

  exports: {
    formats: ['pdf', 'excel', 'xbrl'],
    templates: {
      pdf: '/templates/csrd-report.pdf',
      excel: '/templates/csrd-workbook.xlsx',
    },
  },

  validation: {
    required: ['materiality', 'stakeholder', 'governance', 'target', 'data'],
    completionCriteria: {
      materiality: ['impactTopics', 'materialTopics'],
      stakeholder: ['engagedGroups', 'engagementMethods'],
      governance: ['responsiblePerson', 'governingBody'],
      target: ['targetDescription', 'targetValue'],
      data: ['trackedMetrics', 'dataSource'],
    },
  },

  // Import the form schema
  formSchema: null, // Will be loaded dynamically
};

// Load form schema dynamically to avoid circular imports
export const loadCSRDFormSchema = async () => {
  try {
    const response = await fetch('/src/compliance/frameworks/csrd/formSchema.json');
    const formSchema = await response.json();
    csrdConfig.formSchema = formSchema;
    return formSchema;
  } catch (error) {
    console.error('Error loading CSRD form schema:', error);
    // Fallback: return a minimal schema
    const fallbackSchema = {
      id: 'csrd-form',
      sections: [
        {
          id: 'materiality',
          title: 'Materiality Assessment',
          fields: []
        }
      ]
    };
    csrdConfig.formSchema = fallbackSchema;
    return fallbackSchema;
  }
};

// Set the load function reference
csrdConfig.loadFormSchema = loadCSRDFormSchema;