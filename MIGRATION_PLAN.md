# 🔄 Multi-Regulation Migration Plan

## 📋 Current State Analysis

### CSRD-Specific Elements Found:
- **Firebase Collections**: `csrdSubmissions` hardcoded
- **Routes**: `/dashboard/csrd` hardcoded  
- **Components**: `CSRD.jsx` component name
- **CSS Classes**: `.csrd-page`, `.csrd-content`, etc.
- **Form Logic**: 5-step CSRD-specific form structure
- **Analytics**: Emissions-focused dashboard (Scope 1,2,3)

---

## 🏗️ New Multi-Regulation Architecture

### 1. New Firebase Schema
```
compliance/
├── frameworks/
│   ├── csrd/
│   │   ├── metadata: { name, version, description, steps }
│   │   ├── formSchema: { sections, fields, validations }
│   │   └── analytics: { chartTypes, metrics, kpis }
│   ├── gdpr/
│   │   ├── metadata: { name, version, description, steps }
│   │   ├── formSchema: { sections, fields, validations }
│   │   └── analytics: { chartTypes, metrics, kpis }
│   └── esrs/
│       ├── metadata: { name, version, description, steps }
│       ├── formSchema: { sections, fields, validations }
│       └── analytics: { chartTypes, metrics, kpis }
│
├── users/{userId}/
│   ├── profile: { selectedFrameworks: ['csrd', 'gdpr'], defaultFramework: 'csrd' }
│   ├── frameworks/
│   │   ├── csrd/
│   │   │   ├── submissions/{submissionId}
│   │   │   ├── dashboardData: { stats, charts, reports }
│   │   │   └── chatSessions/{sessionId}
│   │   └── gdpr/
│   │       ├── submissions/{submissionId}
│   │       ├── dashboardData: { stats, charts, reports }
│   │       └── chatSessions/{sessionId}
│   └── onboarding/
│       └── {frameworkId}: { completed, completedAt, data }
```

### 2. New Folder Structure
```
src/
├── compliance/
│   ├── frameworks/
│   │   ├── csrd/
│   │   │   ├── config.js
│   │   │   ├── formSchema.json
│   │   │   ├── components/
│   │   │   │   ├── CSRDForm.jsx
│   │   │   │   └── CSRDDashboard.jsx
│   │   │   └── services/
│   │   │       ├── csrdService.js
│   │   │       └── csrdAnalytics.js
│   │   ├── gdpr/
│   │   │   ├── config.js
│   │   │   ├── formSchema.json
│   │   │   ├── components/
│   │   │   │   ├── GDPRForm.jsx
│   │   │   │   └── GDPRDashboard.jsx
│   │   │   └── services/
│   │   │       ├── gdprService.js
│   │   │       └── gdprAnalytics.js
│   │   └── registry.js
│   ├── core/
│   │   ├── ComplianceProvider.jsx
│   │   ├── useCompliance.js
│   │   ├── FormRenderer.jsx
│   │   └── DashboardRenderer.jsx
│   └── shared/
│       ├── components/
│       ├── services/
│       └── utils/
```

### 3. Migration Strategy

#### Phase 1: Foundation (Week 1)
- [ ] Create compliance framework configuration system
- [ ] Build dynamic form renderer
- [ ] Extract CSRD configuration into schema
- [ ] Add user framework selection to profile

#### Phase 2: Refactor Core (Week 2)  
- [ ] Update Firebase paths to be framework-agnostic
- [ ] Migrate CSRD component to new structure
- [ ] Update routing system
- [ ] Refactor dashboard services

#### Phase 3: New Framework (Week 3)
- [ ] Add GDPR framework as proof of concept
- [ ] Test multi-framework switching
- [ ] Data migration scripts for existing users

#### Phase 4: Polish (Week 4)
- [ ] Performance optimizations
- [ ] Error handling improvements  
- [ ] Documentation and testing

---

## 🔧 Implementation Details

### User Experience Flow:
1. **Onboarding**: User selects compliance framework(s)
2. **Dashboard**: Shows framework-specific analytics
3. **Forms**: Renders framework-specific forms
4. **Switching**: Easy framework switching from settings
5. **Multi-framework**: Support multiple active frameworks

### Technical Implementation:
- **Configuration-driven**: JSON schemas define form structure
- **Dynamic loading**: Framework components loaded on demand
- **Shared infrastructure**: Common UI components and services
- **Backward compatibility**: Existing CSRD data preserved

---

## 🎯 Benefits

- **Scalability**: Add new frameworks without major refactors
- **Modularity**: Each framework is self-contained
- **Flexibility**: Users can switch or use multiple frameworks
- **Maintainability**: Clear separation of concerns
- **Performance**: Load only needed framework code