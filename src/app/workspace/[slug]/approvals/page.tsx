'use client';

import React, { useState } from 'react';
import { CheckSquare, AlertTriangle, Check, X, Shield, Clock } from 'lucide-react';

interface ApprovalItem {
  id: string;
  workflow: string;
  title: string;
  explanation: string;
  proposedAction: string;
  humanRole: string;
  expiresIn: string;
  payloadHash: string;
}

export default function WorkspaceApprovalsPage() {
  const [approvals, setApprovals] = useState<ApprovalItem[]>([
    {
      id: 'appr_9824_xyz',
      workflow: 'Support Triage Assistant',
      title: 'Customer Refund Policy Dispute',
      explanation:
        'Customer requested a $450 direct refund for an annual billing cycle. Our deterministic policy strictly prohibits autonomous refund execution. Human manager review required.',
      proposedAction:
        'Send draft email acknowledging the concern, explaining the 30-day policy window, and offering an account credit pending manager approval.',
      humanRole: 'Support Manager or Founder',
      expiresIn: '21 hours remaining',
      payloadHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    },
  ]);

  const [decision, setDecision] = useState<Record<string, 'approved' | 'rejected'>>({});

  const handleDecision = (id: string, choice: 'approved' | 'rejected') => {
    setDecision((prev) => ({ ...prev, [id]: choice }));
  };

  return (
    <div className="workspace-subpage">
      <div className="subpage-header">
        <div>
          <h2>Human-in-the-Loop Approvals</h2>
          <p>
            Autonomous execution is blocked until an authorized manager approves these critical
            actions.
          </p>
        </div>
      </div>

      {approvals.length === 0 ? (
        <div className="empty-card">
          <CheckSquare size={32} color="#10b981" />
          <h3>All caught up!</h3>
          <p>Zero pending approvals requiring human intervention.</p>
        </div>
      ) : (
        <div className="approvals-list">
          {approvals.map((item) => {
            const decided = decision[item.id];

            return (
              <div key={item.id} className="approval-card">
                <div className="approval-card-header">
                  <div className="approval-badge">
                    <AlertTriangle size={16} />
                    <span>{item.workflow}</span>
                  </div>
                  <div className="approval-timer">
                    <Clock size={14} />
                    <span>{item.expiresIn}</span>
                  </div>
                </div>

                <h3>{item.title}</h3>
                <p className="approval-explanation">{item.explanation}</p>

                <div className="proposed-action-box">
                  <span className="box-label">Proposed Action:</span>
                  <p>{item.proposedAction}</p>
                </div>

                <div className="approval-meta-row">
                  <div className="meta-item">
                    <Shield size={14} />
                    <span>Requires: {item.humanRole}</span>
                  </div>
                  <div className="meta-item hash-item">
                    <span>Payload Hash: {item.payloadHash.substring(0, 16)}...</span>
                  </div>
                </div>

                <div className="approval-actions">
                  {decided ? (
                    <div className={`decision-banner ${decided}`}>
                      {decided === 'approved' ? (
                        <>
                          <Check size={16} />
                          <span>Approved & Dispatched to Action Gateway</span>
                        </>
                      ) : (
                        <>
                          <X size={16} />
                          <span>Rejected & Closed (No external action taken)</span>
                        </>
                      )}
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-secondary btn-reject"
                        onClick={() => handleDecision(item.id, 'rejected')}
                      >
                        <X size={16} />
                        <span>Reject Action</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-approve"
                        onClick={() => handleDecision(item.id, 'approved')}
                      >
                        <Check size={16} />
                        <span>Approve & Send</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
