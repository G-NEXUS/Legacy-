import React, { useEffect, useState } from 'react';

export const AboutView: React.FC = () => (
  <div className="container" id="page-view">
    <div className="page">
      <div className="page-narrow">
        <h1 className="section-title">About Legacy</h1>
        <p className="mb-20">
          Founded in 2026, Legacy was built for readers who love a good book and a simple way to
          find one. We sort our shelves by what books are about, so you can browse by topic instead
          of digging through endless lists.
        </p>
        <p className="mb-20">
          From classic fiction to science, history, business and self-help, our collection is
          chosen with care. Whether you are after your next page-turner or a book to learn something
          new, Legacy is the place to start.
        </p>
      </div>
    </div>
  </div>
);

export const ContactView: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('Please complete all fields.');
      return;
    }
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setError('');
    setDone(true);
  };

  return (
    <div className="container" id="page-view">
      <div className="page">
        <div className="form-container">
          <h1 className="section-title">Get in Touch</h1>
          <p className="mb-20">Have a question? We&rsquo;re here to help.</p>
          {done && (
            <p className="notice form-done" role="status">
              Message sent! We will get back to you soon.
            </p>
          )}
          {error && (
            <p className="notice error form-error" role="alert">
              {error}
            </p>
          )}
          <form
            onSubmit={handleSubmit}
            onInput={() => {
              if (error) setError('');
              if (done) setDone(false);
            }}
          >
            <div className="form-group">
              <label htmlFor="f-name">Name</label>
              <input
                id="f-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="f-email">Email</label>
              <input
                id="f-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="f-subject">Subject</label>
              <input
                id="f-subject"
                name="subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="f-message">Message</label>
              <textarea
                id="f-message"
                name="message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-full">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const FaqView: React.FC = () => {
  const faqs: [string, string][] = [
    [
      'How long does shipping take?',
      'Domestic shipping typically takes 3-5 business days. International shipping can take 7-14 business days.',
    ],
    [
      'What is your return policy?',
      'We offer a 30-day return policy for all unused items in their original packaging.',
    ],
    [
      'Do you offer international shipping?',
      'Yes, we ship to over 50 countries worldwide. Shipping costs will be calculated at checkout.',
    ],
    [
      'How can I track my order?',
      'Once your order ships, you will receive an email with a tracking number and a link to track your package.',
    ],
  ];

  return (
    <div className="container" id="page-view">
      <div className="page">
        <div className="page-narrow">
          <h1 className="section-title">Frequently Asked Questions</h1>
          {faqs.map(([q, a]) => (
            <div className="faq-item" key={q}>
              <div className="faq-question">{q}</div>
              <p>{a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const LegalView: React.FC<{ section: string }> = ({ section }) => {
  useEffect(() => {
    if (!section) return;
    const el = document.getElementById(section);
    if (el) el.scrollIntoView();
  }, [section]);

  return (
    <div className="container" id="page-view">
      <div className="page">
        <div className="page-narrow legal">
          <section id="privacy">
            <h1 className="section-title">Privacy Policy</h1>
            <p>
              Your privacy is important to us. It is Legacy&rsquo;s policy to respect your privacy
              regarding any information we may collect from you across our website.
            </p>
            <p>
              We only ask for personal information when we truly need it to provide a service to
              you. We collect it by fair and lawful means, with your knowledge and consent.
            </p>
          </section>
          <hr />
          <section id="terms">
            <h2 className="section-title">Terms of Service</h2>
            <p>
              By accessing our website, you are agreeing to be bound by these terms of service, all
              applicable laws and regulations, and agree that you are responsible for compliance
              with any applicable local laws.
            </p>
          </section>
          <hr />
          <section id="returns">
            <h2 className="section-title">Returns Policy</h2>
            <p>
              You have 30 calendar days to return an item from the date you received it. To be
              eligible for a return, your item must be unused and in the same condition that you
              received it.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
