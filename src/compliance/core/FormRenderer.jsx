/**
 * FormRenderer - Universal form component that renders any compliance framework form
 * Replaces hardcoded CSRD form with configurable schema-based rendering
 */

import React, { useState } from 'react';
import { useCompliance } from './ComplianceProvider';
import { submitForm } from '../services/complianceService';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

// Field type components
const FieldComponents = {
  text: TextInput,
  textarea: TextArea,
  select: SelectInput,
  multiselect: MultiSelectInput,
  radio: RadioGroup,
  checkbox: CheckboxGroup,
  rating: RatingInput,
  number: NumberInput,
  date: DateInput,
  url: UrlInput,
  file: FileInput,
  'repeatable-group': RepeatableGroup,
  repeatable: RepeatableField,
};

// Main FormRenderer component
export default function FormRenderer({ className = '' }) {
  const { user } = useSelector((state) => state.auth);
  const { 
    currentFramework, 
    formData, 
    updateFormData, 
    getCurrentProgress,
    isReady 
  } = useCompliance();

  const [activeTab, setActiveTab] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Initialize first tab when framework loads
  React.useEffect(() => {
    if (currentFramework?.navigation?.steps?.length && !activeTab) {
      setActiveTab(currentFramework.navigation.steps[0].id);
    }
  }, [currentFramework, activeTab]);

  if (!isReady || !currentFramework) {
    return (
      <div className="form-loading">
        <div className="loading-spinner"></div>
        <p>Loading compliance form...</p>
      </div>
    );
  }

  const { navigation, formSchema, metadata, ui } = currentFramework;

  const handleFormSubmit = async () => {
    if (!user?.uid) {
      toast.error('You must be logged in to submit the form');
      return;
    }

    setSubmitting(true);

    try {
      await submitForm(user.uid, metadata.id, formData);
      toast.success(`Your ${metadata.shortName} form has been submitted successfully!`);
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error(`Failed to submit form: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const currentSection = formSchema?.sections?.find(s => s.id === activeTab);

  return (
    <div className={`compliance-form ${className}`} style={{'--primary-color': ui?.colors?.primary}}>
      {/* Navigation Tabs */}
      <div className="compliance-tabs">
        {navigation.steps.map((step) => (
          <button
            key={step.id}
            className={`tab-button ${activeTab === step.id ? 'active' : ''}`}
            onClick={() => setActiveTab(step.id)}
          >
            <span className="tab-icon">{step.icon}</span>
            {step.name}
          </button>
        ))}
      </div>

      {/* Form Content */}
      <div className="compliance-form-container">
        {/* Progress Indicator */}
        <div className="form-progress">
          <div className="progress-info">
            <span className="progress-text">
              Step {navigation.steps.findIndex(s => s.id === activeTab) + 1} of {navigation.steps.length}: {currentSection?.title}
            </span>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${getCurrentProgress()}%` }}
            />
          </div>
        </div>

        {/* Current Section */}
        {currentSection && (
          <div className="form-section">
            <div className="section-header">
              <h2>{currentSection.title}</h2>
              <p className="section-description">{currentSection.description}</p>
            </div>

            {currentSection.fields.map((field, fieldIndex) => (
              <div key={field.id} className="form-row" style={{'--field-index': fieldIndex}}>
                <div className="form-group full-width">
                  <FieldRenderer
                    field={field}
                    value={formData[activeTab]?.[field.id]}
                    onChange={(value) => updateFormData(activeTab, field.id, value)}
                    formData={formData}
                    currentSection={activeTab}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Submit Button */}
        <div className="form-submit-container">
          <button
            className="form-submit-button"
            onClick={handleFormSubmit}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : `Submit ${metadata.shortName} Form`}
          </button>
        </div>
      </div>
    </div>
  );
}

// Individual Field Renderer
function FieldRenderer({ field, value, onChange, formData, currentSection }) {
  const FieldComponent = FieldComponents[field.type];

  if (!FieldComponent) {
    console.warn(`Unknown field type: ${field.type}`);
    return null;
  }

  // Check field conditions
  if (field.condition && !checkFieldCondition(field.condition, formData[currentSection])) {
    return null;
  }

  return (
    <div className="form-field">
      <FieldComponent
        field={field}
        value={value}
        onChange={onChange}
        formData={formData}
        currentSection={currentSection}
      />
    </div>
  );
}

// Field Components
function TextInput({ field, value, onChange }) {
  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        required={field.required}
      />
    </>
  );
}

function TextArea({ field, value, onChange }) {
  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <textarea
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        rows={field.rows || 4}
        required={field.required}
      />
    </>
  );
}

function SelectInput({ field, value, onChange }) {
  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        required={field.required}
      >
        <option value="">Select an option...</option>
        {field.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </>
  );
}

function MultiSelectInput({ field, value, onChange }) {
  const selectedValues = value || [];

  const handleChange = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    onChange(selectedOptions);
  };

  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <select
        multiple
        value={selectedValues}
        onChange={handleChange}
        required={field.required}
      >
        {field.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </>
  );
}

function RadioGroup({ field, value, onChange }) {
  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <div className="radio-group">
        {field.options.map((option) => (
          <label key={option.value} className="radio-option">
            <input
              type="radio"
              name={field.id}
              value={option.value}
              checked={value === option.value}
              onChange={(e) => onChange(e.target.value)}
              required={field.required}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </>
  );
}

function RatingInput({ field, value, onChange }) {
  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <div className="rating-container">
        {Array.from({ length: field.max - field.min + 1 }, (_, i) => {
          const rating = field.min + i;
          return (
            <label key={rating} className="rating-option">
              <input
                type="radio"
                name={field.id}
                value={rating}
                checked={value === rating}
                onChange={(e) => onChange(parseInt(e.target.value))}
                required={field.required}
              />
              <span className="rating-label">
                {rating} {field.labels?.[rating] || ''}
              </span>
            </label>
          );
        })}
      </div>
    </>
  );
}

function NumberInput({ field, value, onChange }) {
  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <input
        type="number"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        min={field.min}
        max={field.max}
        step={field.step}
        required={field.required}
      />
    </>
  );
}

function DateInput({ field, value, onChange }) {
  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <input
        type="date"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        required={field.required}
      />
    </>
  );
}

function UrlInput({ field, value, onChange }) {
  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <input
        type="url"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        required={field.required}
      />
    </>
  );
}

function FileInput({ field, value, onChange }) {
  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <input
        type="file"
        accept={field.accept}
        onChange={(e) => onChange(e.target.files[0])}
        required={field.required}
      />
    </>
  );
}

function CheckboxGroup({ field, value, onChange }) {
  const selectedValues = value || [];

  const handleChange = (optionValue, checked) => {
    const newValues = checked
      ? [...selectedValues, optionValue]
      : selectedValues.filter(v => v !== optionValue);
    onChange(newValues);
  };

  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <div className="checkbox-group">
        {field.options.map((option) => (
          <label key={option.value} className="checkbox-option">
            <input
              type="checkbox"
              value={option.value}
              checked={selectedValues.includes(option.value)}
              onChange={(e) => handleChange(option.value, e.target.checked)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </>
  );
}

function RepeatableGroup({ field, value, onChange }) {
  const values = value || [{}];

  const addItem = () => {
    onChange([...values, {}]);
  };

  const removeItem = (index) => {
    const newValues = values.filter((_, i) => i !== index);
    onChange(newValues);
  };

  const updateItem = (index, fieldId, fieldValue) => {
    const newValues = [...values];
    newValues[index] = { ...newValues[index], [fieldId]: fieldValue };
    onChange(newValues);
  };

  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <div className="repeatable-group">
        {values.map((item, index) => (
          <div key={index} className="group-row">
            {field.fields.map((subField) => (
              <div key={subField.id} className="sub-field">
                <FieldRenderer
                  field={subField}
                  value={item[subField.id]}
                  onChange={(val) => updateItem(index, subField.id, val)}
                />
              </div>
            ))}
            {values.length > 1 && (
              <button 
                type="button" 
                onClick={() => removeItem(index)}
                className="remove-item-btn"
              >
                Remove
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={addItem} className="add-item-btn">
          Add Another
        </button>
      </div>
    </>
  );
}

function RepeatableField({ field, value, onChange }) {
  const values = value || [''];

  const addItem = () => {
    onChange([...values, '']);
  };

  const removeItem = (index) => {
    const newValues = values.filter((_, i) => i !== index);
    onChange(newValues);
  };

  const updateItem = (index, newValue) => {
    const newValues = [...values];
    newValues[index] = newValue;
    onChange(newValues);
  };

  return (
    <>
      <label>{field.label}</label>
      {field.helpText && <div className="helper-text">{field.helpText}</div>}
      <div className="repeatable-field">
        {values.map((item, index) => (
          <div key={index} className="repeatable-item">
            <input
              type={field.fieldType || 'text'}
              value={item}
              onChange={(e) => updateItem(index, e.target.value)}
            />
            {values.length > 1 && (
              <button 
                type="button" 
                onClick={() => removeItem(index)}
                className="remove-item-btn"
              >
                ✕
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={addItem} className="add-item-btn">
          Add Another
        </button>
      </div>
    </>
  );
}

// Helper function to check field conditions
function checkFieldCondition(condition, sectionData) {
  if (!sectionData || !condition) return true;
  
  const fieldValue = sectionData[condition.field];
  return fieldValue === condition.value;
}