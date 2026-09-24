'use client';

import React, { useState } from 'react';
import { demoScenarios } from './fixtures';
import { ScenarioFixture, WorkflowStepStatus } from './types';
import {
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  Play,
  Pause,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';

interface WorkflowPlayerProps {
  initialScenarioId?: 'leads' | 'support' | 'onboarding';
  showContactLink?: boolean;
}

export function WorkflowPlayer({
  initialScenarioId = 'leads',
  showContactLink = true,
}: WorkflowPlayerProps) {
  const [activeId, setActiveId] = useState<'leads' | 'support' | 'onboarding'>(initialScenarioId);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(3); // default showing full workflow
  const [isApproved, setIsApproved] = useState<boolean>(false);

  const scenario: ScenarioFixture =
    demoScenarios.find((s) => s.id === activeId) || demoScenarios[0];

  const handleSelectScenario = (id: 'leads' | 'support' | 'onboarding') => {
    setActiveId(id);
    setCurrentStepIndex(3);
    setIsApproved(false);
  };

  const getStatusIcon = (status: WorkflowStepStatus) => {
    switch (status) {
      case 'received':
        return <Clock size={16} className="text-blue-500" />;
      case 'validated':
        return <CheckCircle size={16} className="text-emerald-500" />;
      case 'draft_ready':
        return <CheckCircle size={16} className="text-indigo-500" />;
      case 'exception':
        return <AlertTriangle size={16} className="text-amber-500" />;
      case 'approval_required':
        return <ShieldCheck size={16} className="text-amber-500" />;
      default:
        return <CheckCircle size={16} className="text-gray-400" />;
    }
  };

  return (
    <div className="workflow-player-wrapper">
      {/* Simulation Banner */}
      <div className="player-disclaimer">
        <span className="player-disclaimer-dot" />
        <strong>Simulated Demonstration</strong> — Local sample fixtures illustrating deterministic routing & human approval. No live model or network API is called.
      </div>

      {/* Scenario Switcher */}
      <div className="player-tabs" role="tablist" aria-label="Workflow Demonstrations">
        {demoScenarios.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={activeId === s.id}
            id={`tab-${s.id}`}
            aria-controls={`panel-${s.id}`}
            onClick={() => handleSelectScenario(s.id as 'leads' | 'support' | 'onboarding')}
            className={`player-tab-btn ${activeId === s.id ? 'active' : ''}`}
          >
            <span className="player-tab-title">{s.serviceName}</span>
            <span className="player-tab-badge">{s.badge}</span>
          </button>
        ))}
      </div>

      {/* Main Interactive Stage */}
      <div
        className="player-stage"
        role="tabpanel"
        id={`panel-${scenario.id}`}
        aria-labelledby={`tab-${scenario.id}`}
      >
        <div className="player-grid">
          {/* Left Column: Inbound Event & Execution Steps */}
          <div className="player-col">
            {/* Input Card */}
            <div className="player-card">
              <div className="player-card-header">
                <span className="badge badge-accent">1. Inbound Event</span>
                <span className="player-mono-time">{scenario.mockInput.metadata.receivedAt || 'Trigger'}</span>
              </div>
              <h4 className="player-card-title">{scenario.mockInput.source}</h4>
              <p className="player-sender"><strong>From:</strong> {scenario.mockInput.sender}</p>
              <div className="player-payload-box">
                <p className="player-payload-subject">{scenario.mockInput.subject}</p>
                <p className="player-payload-text">"{scenario.mockInput.payloadText}"</p>
              </div>
            </div>

            {/* Steps Stepper */}
            <div className="player-card">
              <div className="player-card-header">
                <span className="badge">2. Automated Execution Logic</span>
                <span className="player-mono-time">4 Steps Completed</span>
              </div>
              <ul className="player-step-list" aria-label="Execution Steps">
                {scenario.steps.map((step, idx) => {
                  const isVisible = idx <= currentStepIndex;
                  return (
                    <li
                      key={step.id}
                      className={`player-step-item ${isVisible ? 'visible' : 'dimmed'} ${
                        step.status === 'exception' ? 'step-exception' : ''
                      }`}
                    >
                      <div className="step-icon-col">{getStatusIcon(step.status)}</div>
                      <div className="step-content-col">
                        <div className="step-title-row">
                          <span className="step-name">{step.name}</span>
                          <span className="step-time">{step.timestamp}</span>
                        </div>
                        <p className="step-desc">{step.description}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Exception Alert Banner if applicable */}
              {scenario.hasExceptionExample && scenario.exceptionNotice && (
                <div className="exception-banner">
                  <AlertTriangle size={18} className="exception-icon" />
                  <div>
                    <strong>Safety Exception Triggered</strong>
                    <p>{scenario.exceptionNotice}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Human Review Gate & Final Output */}
          <div className="player-col">
            {/* Approval Gate Card */}
            <div className="player-card player-approval-card">
              <div className="player-card-header">
                <span className="badge badge-accent">3. Safety & Human Gate</span>
                <span className={`status-pill ${isApproved ? 'approved' : 'pending'}`}>
                  {isApproved ? 'Approved by Operator' : 'Awaiting Review'}
                </span>
              </div>
              <h4 className="player-card-title">{scenario.approvalMessage.title}</h4>
              <p className="player-explanation">{scenario.approvalMessage.explanation}</p>

              <div className="approval-action-box">
                <div className="approval-action-header">
                  <ShieldCheck size={16} />
                  <span>Human Oversight Rule</span>
                </div>
                <p className="approval-action-text">{scenario.approvalMessage.humanRole}</p>
                <div className="approval-btn-group">
                  <button
                    type="button"
                    onClick={() => setIsApproved(!isApproved)}
                    className={`btn btn-sm ${isApproved ? 'btn-secondary' : 'btn-accent'}`}
                  >
                    {isApproved ? 'Reset to Awaiting Approval' : 'Simulate Human 1-Click Approval'}
                  </button>
                </div>
              </div>
            </div>

            {/* Generated Output Preview */}
            <div className="player-card">
              <div className="player-card-header">
                <span className="badge">4. Output & System Destination</span>
                <span className="player-mono-time">{scenario.finalOutput.statusBadge}</span>
              </div>
              <div className="output-destination">
                <strong>Destination:</strong> {scenario.finalOutput.destination}
              </div>
              <div className="output-preview-box">
                <div className="output-preview-title">{scenario.finalOutput.previewTitle}</div>
                <pre className="output-preview-pre">{scenario.finalOutput.previewContent}</pre>
              </div>

              {showContactLink && (
                <div className="player-footer-cta">
                  <span>Want this exact automation deployed in your tools?</span>
                  <Link
                    href={`/contact?service=${scenario.serviceId}`}
                    className="btn btn-sm btn-primary"
                  >
                    Discuss this Workflow <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
