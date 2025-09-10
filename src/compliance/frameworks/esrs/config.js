/**
 * ESRS Compliance Framework Configuration
 * European Sustainability Reporting Standards
 */

export const esrsConfig = {
  metadata: {
    id: 'esrs',
    name: 'European Sustainability Reporting Standards',
    shortName: 'ESRS',
    description: 'Detailed sustainability reporting standards that specify the information companies must disclose under the CSRD.',
    version: '1.0.0',
    category: 'environmental',
    region: 'EU',
    isActive: true,
    complexity: 'high',
    estimatedTime: '6-8 weeks',
    requirements: {
      companySize: ['large', 'listed', 'sme'],
      employees: 250,
      revenue: 20000000, // €20M for SMEs
    },
    lastUpdated: '2024-01-15',
  },

  ui: {
    colors: {
      primary: '#059669',
      secondary: '#10b981', 
      accent: '#059669',
    },
    branding: {
      logo: '/assets/esrs-logo.svg',
      icon: '🌿',
    },
  },

  navigation: {
    steps: [
      {
        id: 'general',
        name: 'General Standards',
        description: 'Cross-cutting standards applicable to all sustainability topics (ESRS 1 & 2).',
        icon: '📋',
        order: 1,
        estimatedTime: '1-2 weeks',
      },
      {
        id: 'environmental', 
        name: 'Environmental Standards',
        description: 'Climate change, pollution, water, biodiversity, and circular economy (ESRS E1-E5).',
        icon: '🌍',
        order: 2,
        estimatedTime: '2-3 weeks',
      },
      {
        id: 'social',
        name: 'Social Standards',
        description: 'Workforce, value chain workers, and affected communities (ESRS S1-S4).',
        icon: '👥',
        order: 3,
        estimatedTime: '1-2 weeks',
      },
      {
        id: 'governance',
        name: 'Governance Standards',
        description: 'Business conduct and governance structures (ESRS G1).',
        icon: '⚖️',
        order: 4, 
        estimatedTime: '1 week',
      },
      {
        id: 'integration',
        name: 'Integration & Assurance',
        description: 'Integrate all standards and prepare for external assurance.',
        icon: '🔗',
        order: 5,
        estimatedTime: '1 week',
      },
    ],
  },

  analytics: {
    kpis: [
      {
        id: 'totalEmissions',
        name: 'Total GHG Emissions',
        description: 'Total greenhouse gas emissions (Scope 1+2+3)',
        unit: 'tCO2e',
        category: 'environmental',
        chartType: 'number',
      },
      {
        id: 'energyConsumption',
        name: 'Energy Consumption',
        description: 'Total energy consumption from renewable and non-renewable sources',
        unit: 'MWh',
        category: 'environmental',
        chartType: 'number',
      },
      {
        id: 'complianceScore',
        name: 'ESRS Compliance Score',
        description: 'Overall ESRS compliance percentage across all standards',
        unit: '%',
        category: 'compliance',
        chartType: 'gauge',
      },
      {
        id: 'standardsProgress',
        name: 'Standards Completion',
        description: 'Progress across different ESRS standards',
        unit: '%',
        category: 'compliance',
        chartType: 'doughnut',
        config: {
          standards: [
            { id: 'environmental', name: 'Environmental (E1-E5)', color: '#059669' },
            { id: 'social', name: 'Social (S1-S4)', color: '#3b82f6' },
            { id: 'governance', name: 'Governance (G1)', color: '#8b5cf6' },
            { id: 'general', name: 'General (ESRS 1&2)', color: '#f59e0b' },
          ],
        },
      },
      {
        id: 'monthlyProgress',
        name: 'Monthly Progress Trend',
        description: 'Compliance progress tracking over time',
        unit: '%',
        category: 'compliance',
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
            kpis: ['totalEmissions', 'energyConsumption', 'complianceScore'],
          },
          {
            id: 'charts',
            type: 'charts-grid', 
            kpis: ['standardsProgress', 'monthlyProgress'],
          },
        ],
      },
    },
  },

  chat: {
    enabled: true,
    welcomeMessage: 'Hello! I am your ESRS compliance assistant. How can I help you with European Sustainability Reporting Standards today?',
    systemPrompt: 'You are an expert ESRS compliance assistant. Help users understand European Sustainability Reporting Standards, implement sustainability measures, and prepare comprehensive ESG reports.',
    endpoints: {
      stream: '/query/stream',
      history: '/chat/history',
    },
  },

  exports: {
    formats: ['pdf', 'excel', 'xbrl'],
    templates: {
      pdf: '/templates/esrs-report.pdf',
      excel: '/templates/esrs-workbook.xlsx',
      xbrl: '/templates/esrs-taxonomy.xbrl',
    },
  },

  validation: {
    required: ['general', 'environmental', 'social', 'governance', 'integration'],
    completionCriteria: {
      general: ['materialityAssessment', 'stakeholderEngagement'],
      environmental: ['climateTargets', 'emissionsData'],
      social: ['workforceMetrics', 'diversityData'],
      governance: ['businessConduct', 'boardComposition'],
      integration: ['assuranceProvider', 'reportValidation'],
    },
  },

  formSchema: null, // Will be loaded dynamically
};

// Load form schema dynamically
export const loadESRSFormSchema = async () => {
  try {
    const response = await fetch('/src/compliance/frameworks/esrs/formSchema.json');
    const formSchema = await response.json();
    esrsConfig.formSchema = formSchema;
    return formSchema;
  } catch (error) {
    console.error('Error loading ESRS form schema:', error);
    const fallbackSchema = {
      id: 'esrs-form',
      sections: [
        {
          id: 'general',
          title: 'General Standards',
          fields: []
        }
      ]
    };
    esrsConfig.formSchema = fallbackSchema;
    return fallbackSchema;
  }
};

esrsConfig.loadFormSchema = loadESRSFormSchema;