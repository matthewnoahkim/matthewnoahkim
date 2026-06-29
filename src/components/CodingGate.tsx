'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CodingGate() {
  const router = useRouter();
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const res = await fetch('/api/coding/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer }),
    });

    setSubmitting(false);

    if (!res.ok) {
      setError('Incorrect answer. Try again.');
      return;
    }

    router.refresh();
  }

  return (
    <div>
      <h2 className="section-bar">Coding Projects</h2>
      <div className="block">
        <p className="lede">What is your favorite SciOly event?</p>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="coding-answer">Your answer</label>
            <input
              id="coding-answer"
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              autoComplete="off"
              autoFocus
            />
          </div>
          {error && (
            <p className="admin-msg error" style={{ marginBottom: '1em' }}>
              {error}
            </p>
          )}
          <button type="submit" className="btn" disabled={submitting || !answer.trim()}>
            {submitting ? 'Checking…' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
