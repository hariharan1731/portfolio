export const cats = ['All', 'AI/ML', 'Research', 'Full stack', 'Mobile', 'Hardware']

export const projects = [
  {
    t: 'My Fit', tag: 'A calorie tracker that logs food from a photo.', cat: ['AI/ML', 'Mobile'],
    d: 'A personal iPhone app that logs meals from a photo or a sentence, pulls Fitbit Air data through Apple Health, and records workout weights and sets.',
    steps: ['Snap or type a meal', 'AI estimates nutrition', 'Apple Health adds activity', 'Daily totals and workout log'],
    tags: ['iOS', 'Swift', 'Gemini free tier', 'Apple Health'],
    repo: '', // paste the GitHub URL, e.g. 'https://github.com/hariharan1731/my-fit'
    live: '', // optional live demo URL
    limit: 'Work in progress. Nutrition estimates are AI-generated and not medical advice.',
  },
  {
    t: 'Order-to-Audit', tag: 'One order, followed all the way to its audit trail.', cat: ['Full stack'],
    d: 'A full-stack project I built for my NIT Tiruchirappalli Centre for Digital Infrastructure internship application, using what I learned at Marcello.',
    steps: ['Place an order', 'Process and record it', 'Log every change', 'Audit the history'],
    tags: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Docker'],
    repo: 'https://github.com/hariharan1731/order-to-audit',
    live: '', // optional live demo URL
    limit: 'Built for my application. No selection outcome is claimed.',
  },
  {
    t: 'EV slot booking app', tag: 'Book a charger before you reach it.', cat: ['Mobile', 'Full stack'],
    d: "A personal iOS app for booking EV charging slots, built right after my full-stack internship to practice what I'd learned.",
    steps: ['Pick a station', 'Choose a time slot', 'Confirm the booking', 'Show it at the charger'],
    tags: ['iOS', 'Swift', 'Booking flow'],
    repo: '', // paste the GitHub URL, e.g. 'https://github.com/hariharan1731/my-fit'
    live: '', // optional live demo URL
    limit: 'Personal project, not published on the App Store.',
  },
  {
    t: 'CareBot', tag: 'A walker that helps you stand up.', cat: ['Hardware', 'AI/ML'],
    d: 'A smart assistive mobility and sit-to-stand system for elderly and mobility-impaired users, designed for loads up to about 120 kg. Part of an IEEE EPICS community project.',
    steps: ['ESP32-S3 runs real-time safety', 'Raspberry Pi 5 handles vision', 'Linear actuator lifts the user', 'Hub motors drive the base'],
    tags: ['ESP32-S3', 'Raspberry Pi 5', 'Actuators', 'IEEE EPICS'],
    repo: '', // paste the GitHub URL, e.g. 'https://github.com/hariharan1731/my-fit'
    live: '', // optional live demo URL
    limit: 'Design and proposal stage. Not tested with users.',
  },
  {
    t: 'Diabetic retinopathy detection', tag: 'Explainable eye-scan screening.', cat: ['AI/ML', 'Research'],
    d: 'The ICMR Topic 55 proposal: a CNN-based screening approach trained across several public datasets, with heatmaps that show clinicians why it flagged a scan.',
    steps: ['Combine APTOS, EyePACS, IDRiD', 'Fine-tune a CNN', 'Explain with Grad-CAM', 'Shrink for edge devices'],
    tags: ['Python', 'CNN', 'Grad-CAM', 'Transfer learning'],
    repo: '', // paste the GitHub URL, e.g. 'https://github.com/hariharan1731/my-fit'
    live: '', // optional live demo URL
    limit: 'Proposal only. No model results are claimed.',
  },
]

export const skills = {
  backend: ['Java', 'Full-stack', 'Software engineering', 'HTML'],
  ai: ['Python', 'CNNs', 'Transfer learning', 'Grad-CAM', 'Literature review'],
  mobile: ['Swift', 'iOS', 'C', 'ESP32', 'Raspberry Pi'],
}

export const wins = [
  { t: 'IEEE Student Member', s: 'IEEE Region 10, Madras Section', b: 'Active IEEE student membership, which I used for the EPICS in IEEE proposal below.' },
  { t: 'EPICS in IEEE: CareBot proposal', s: 'With Kailash R, Navin B and Vinson S', b: 'Proposed an assistive mobility project with Sree Sai Saran Trust in Sri Rangam, Tiruchirappalli as the community partner. Faculty advisor: Dr. Dhanasekaran K. This is a proposal, not an award.' },
  { t: 'Marcello internship', s: 'Full-stack developer, 15 Jun – 14 Jul 2026', b: 'A one-month internship.', link: '' } // paste the certificate URL in link,
]

export const links = {
  email: 'hariharanb953@gmail.com',
  github: 'https://github.com/hariharan1731',
  linkedin: 'https://linkedin.com/in/hariharan17128',
}
