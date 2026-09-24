'use client';

import React, { useState } from 'react';
import { faqsData } from '@/content/faqs';
import { ChevronDown } from 'lucide-react';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="section faq-section" id="faq">
      <div className="container container-narrow">
        <div className="section-header">
          <span className="badge badge-accent">Operational Transparency</span>
          <h2>Frequently Asked Questions</h2>
          <p className="lead">
            Straightforward answers about code ownership, cloud costs, safety boundaries, and ongoing maintenance.
          </p>
        </div>

        <div className="faq-accordion" role="region" aria-label="Frequently Asked Questions">
          {faqsData.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className={`faq-item card ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="faq-question-btn"
                  onClick={() => toggleFaq(idx)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${idx}`}
                  id={`faq-btn-${idx}`}
                >
                  <span className="faq-question-text">{faq.question}</span>
                  <ChevronDown
                    size={18}
                    className={`faq-chevron ${isOpen ? 'rotated' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={`faq-answer-${idx}`}
                    className="faq-answer-panel"
                    role="region"
                    aria-labelledby={`faq-btn-${idx}`}
                  >
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
