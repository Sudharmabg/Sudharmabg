// Single source for personal details. Content carried over from v1 (sudharmabg.vercel.app).

export const profile = {
  firstName: 'Sudharma',
  lastName: 'BG',
  role: 'Full Stack & AI',
  roleAccent: 'Engineer',
  location: 'Bengaluru, India',
  availability: 'Open to senior roles, consulting & freelance',
  summary:
    'Building scalable backend systems, intelligent applications, and AI-driven platforms using Spring Boot, React, and LLM-based architectures.',
  // Phrases the hero tagline brings into focus, one at a time.
  focusPhrases: ['Scalable backends', 'Intelligent apps', 'AI-driven platforms'],
  heroMeta: [
    { label: 'Experience', value: '6 years' },
    { label: 'Core stack', value: 'Spring Boot · React · LLMs' },
    { label: 'Based in', value: 'Bengaluru · Remote' },
  ],
  // Slide-in "open for work" card on the homepage (components/ui/AvailabilityCard.jsx).
  consulting: {
    kicker: 'Open for work',
    title: 'Taking on',
    accent: 'consulting',
    titleEnd: '& freelance work',
    offers: ['Spring Boot backends & APIs', 'LLM / RAG features for your product', 'Full-stack MVPs, end to end'],
    engagements: 'Short audits · Fixed-scope builds · Part-time retainers',
    cta: 'Start a conversation',
    // Put into the contact form's message box when the card's button is used (if it's empty).
    prefill: "Hi Sudharma, I'd like to talk about a consulting / freelance project. ",
  },
  resumeUrl: '/resume.pdf',
  links: {
    email: 'bgsudharma1998@gmail.com',
    linkedin: 'https://www.linkedin.com/in/sudharmabg',
    github: 'https://github.com/sudharmabg',
  },
}

export const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Lab', href: '#lab' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
]
