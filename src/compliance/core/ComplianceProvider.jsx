/**
 * ComplianceProvider - Context provider for compliance framework state
 * Manages current framework, user selections, and shared state
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { getFrameworkConfig, isValidFramework } from '../frameworks/registry';
import { getUserFrameworks, setUserDefaultFramework } from '../services/complianceService';

// Initial state
const initialState = {
  currentFramework: null,
  availableFrameworks: [],
  userFrameworks: [],
  loading: false,
  error: null,
  formData: {},
  isInitialized: false,
};

// Action types
const COMPLIANCE_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_CURRENT_FRAMEWORK: 'SET_CURRENT_FRAMEWORK',
  SET_AVAILABLE_FRAMEWORKS: 'SET_AVAILABLE_FRAMEWORKS',
  SET_USER_FRAMEWORKS: 'SET_USER_FRAMEWORKS',
  UPDATE_FORM_DATA: 'UPDATE_FORM_DATA',
  RESET_FORM_DATA: 'RESET_FORM_DATA',
  SET_INITIALIZED: 'SET_INITIALIZED',
};

// Reducer
function complianceReducer(state, action) {
  switch (action.type) {
    case COMPLIANCE_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case COMPLIANCE_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    
    case COMPLIANCE_ACTIONS.SET_CURRENT_FRAMEWORK:
      return { 
        ...state, 
        currentFramework: action.payload,
        error: null 
      };
    
    case COMPLIANCE_ACTIONS.SET_AVAILABLE_FRAMEWORKS:
      return { ...state, availableFrameworks: action.payload };
    
    case COMPLIANCE_ACTIONS.SET_USER_FRAMEWORKS:
      return { ...state, userFrameworks: action.payload };
    
    case COMPLIANCE_ACTIONS.UPDATE_FORM_DATA:
      return {
        ...state,
        formData: {
          ...state.formData,
          [action.payload.section]: {
            ...state.formData[action.payload.section],
            [action.payload.field]: action.payload.value,
          },
        },
      };
    
    case COMPLIANCE_ACTIONS.RESET_FORM_DATA:
      return { ...state, formData: {} };
    
    case COMPLIANCE_ACTIONS.SET_INITIALIZED:
      return { ...state, isInitialized: action.payload };
    
    default:
      return state;
  }
}

// Context
const ComplianceContext = createContext();

// Provider component
export function ComplianceProvider({ children }) {
  const [state, dispatch] = useReducer(complianceReducer, initialState);
  const { user } = useSelector((state) => state.auth);

  // Initialize compliance context when user loads
  useEffect(() => {
    if (user?.uid && !state.isInitialized) {
      initializeCompliance();
    }
  }, [user?.uid, state.isInitialized]);

  const initializeCompliance = async () => {
    try {
      dispatch({ type: COMPLIANCE_ACTIONS.SET_LOADING, payload: true });

      // Get user's frameworks and default
      const userFrameworks = await getUserFrameworks(user.uid);
      dispatch({ type: COMPLIANCE_ACTIONS.SET_USER_FRAMEWORKS, payload: userFrameworks });

      // Set default framework
      const defaultFramework = userFrameworks.find(f => f.isDefault) || userFrameworks[0];
      if (defaultFramework && isValidFramework(defaultFramework.frameworkId)) {
        await switchFramework(defaultFramework.frameworkId);
      }

      dispatch({ type: COMPLIANCE_ACTIONS.SET_INITIALIZED, payload: true });
    } catch (error) {
      console.error('Error initializing compliance:', error);
      dispatch({ type: COMPLIANCE_ACTIONS.SET_ERROR, payload: error.message });
    } finally {
      dispatch({ type: COMPLIANCE_ACTIONS.SET_LOADING, payload: false });
    }
  };

  // Switch to different framework
  const switchFramework = async (frameworkId) => {
    try {
      if (!isValidFramework(frameworkId)) {
        throw new Error(`Invalid framework: ${frameworkId}`);
      }

      dispatch({ type: COMPLIANCE_ACTIONS.SET_LOADING, payload: true });

      // Get framework configuration
      const config = getFrameworkConfig(frameworkId);
      
      // Load form schema if needed
      if (!config.formSchema && config.loadFormSchema) {
        await config.loadFormSchema();
      }

      dispatch({ type: COMPLIANCE_ACTIONS.SET_CURRENT_FRAMEWORK, payload: config });
      dispatch({ type: COMPLIANCE_ACTIONS.RESET_FORM_DATA });

      // Update user's default framework
      if (user?.uid) {
        await setUserDefaultFramework(user.uid, frameworkId);
      }

    } catch (error) {
      console.error('Error switching framework:', error);
      dispatch({ type: COMPLIANCE_ACTIONS.SET_ERROR, payload: error.message });
    } finally {
      dispatch({ type: COMPLIANCE_ACTIONS.SET_LOADING, payload: false });
    }
  };

  // Update form data
  const updateFormData = (section, field, value) => {
    dispatch({
      type: COMPLIANCE_ACTIONS.UPDATE_FORM_DATA,
      payload: { section, field, value },
    });
  };

  // Get current step progress
  const getCurrentProgress = () => {
    if (!state.currentFramework?.navigation?.steps) return 0;
    
    const steps = state.currentFramework.navigation.steps;
    const completedSteps = steps.filter(step => {
      const sectionData = state.formData[step.id];
      return sectionData && Object.keys(sectionData).length > 0;
    });

    return Math.round((completedSteps.length / steps.length) * 100);
  };

  // Check if section is complete
  const isSectionComplete = (sectionId) => {
    const sectionData = state.formData[sectionId];
    if (!sectionData) return false;

    // Basic completion check - can be enhanced with validation rules
    const requiredFields = state.currentFramework?.validation?.completionCriteria?.[sectionId];
    if (!requiredFields) return Object.keys(sectionData).length > 0;

    return requiredFields.every(field => sectionData[field]);
  };

  // Get framework analytics config
  const getAnalyticsConfig = () => {
    return state.currentFramework?.analytics || {};
  };

  // Context value
  const value = {
    // State
    ...state,
    
    // Actions
    switchFramework,
    updateFormData,
    
    // Computed values
    getCurrentProgress,
    isSectionComplete,
    getAnalyticsConfig,
    
    // Helper flags
    isReady: state.isInitialized && !state.loading && state.currentFramework,
    hasFramework: !!state.currentFramework,
  };

  return (
    <ComplianceContext.Provider value={value}>
      {children}
    </ComplianceContext.Provider>
  );
}

// Hook to use compliance context
export function useCompliance() {
  const context = useContext(ComplianceContext);
  if (!context) {
    throw new Error('useCompliance must be used within a ComplianceProvider');
  }
  return context;
}

export default ComplianceProvider;