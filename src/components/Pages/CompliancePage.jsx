/**
 * CompliancePage - Universal compliance page that works with any framework
 * Replaces the hardcoded CSRD.jsx component
 */

import React from 'react';
import { useParams } from 'react-router-dom';
import { useCompliance } from '../../compliance/core/ComplianceProvider';
import FormRenderer from '../../compliance/core/FormRenderer';
import ChatWidget from './ChatWidget';
import './CompliancePage.css';

export default function CompliancePage() {
  const { frameworkId } = useParams();
  const { 
    currentFramework, 
    switchFramework, 
    loading, 
    error, 
    isReady 
  } = useCompliance();

  // Switch framework if URL parameter differs from current
  React.useEffect(() => {
    if (frameworkId && (!currentFramework || currentFramework.metadata.id !== frameworkId)) {
      switchFramework(frameworkId);
    }
  }, [frameworkId, currentFramework, switchFramework]);

  if (loading) {
    return (
      <div className="compliance-page-loading">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <h2>Loading {frameworkId?.toUpperCase()} Framework...</h2>
          <p>Please wait while we prepare your compliance workspace.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="compliance-page-error">
        <div className="error-container">
          <h2>Framework Error</h2>
          <p>Unable to load the {frameworkId} compliance framework:</p>
          <div className="error-details">{error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="retry-button"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!isReady || !currentFramework) {
    return (
      <div className="compliance-page-loading">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <h2>Initializing Compliance Framework</h2>
        </div>
      </div>
    );
  }

  const { metadata, ui, chat } = currentFramework;

  return (
    <div 
      className="compliance-page"
      style={{
        '--framework-primary': ui?.colors?.primary || '#f85a2b',
        '--framework-secondary': ui?.colors?.secondary || '#ff8f6b',
        '--framework-accent': ui?.colors?.accent || '#f85a2b',
      }}
    >
      <div className="compliance-content">
        {/* Framework Header */}
        <div className="framework-header">
          <div className="framework-info">
            <div className="framework-icon">{ui?.branding?.icon}</div>
            <div className="framework-details">
              <h1>{metadata.name}</h1>
              <p className="framework-description">{metadata.description}</p>
              <div className="framework-meta">
                <span className="framework-region">{metadata.region}</span>
                <span className="framework-complexity">
                  Complexity: {metadata.complexity}
                </span>
                <span className="framework-time">
                  Est. Time: {metadata.estimatedTime}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Form Renderer */}
        <FormRenderer className="framework-form" />
      </div>

      {/* Framework-specific Chat Widget */}
      {chat?.enabled && (
        <ChatWidget 
          frameworkId={metadata.id}
          welcomeMessage={chat.welcomeMessage}
          systemPrompt={chat.systemPrompt}
          color={ui?.colors?.primary}
        />
      )}
    </div>
  );
}