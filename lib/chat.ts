import { person } from './site'

/**
 * Everything the chat can say. One topic is one short answer: a lead sentence,
 * up to four facts, and the questions that naturally come next. Only claims
 * that are also on the site or the resume.
 */
export type Topic = {
  /** The question as a visitor would ask it. Shown on the suggestion buttons. */
  ask: string
  /** Tested against what people type. */
  match?: RegExp
  lead: string
  points?: string[]
  links?: { label: string; href: string }[]
  /** Topics to suggest after this one. */
  next: string[]
}

const emailLink = { label: 'Email', href: `mailto:${person.email}` }
const contactLinks = [
  { label: person.email, href: `mailto:${person.email}` },
  { label: 'LinkedIn', href: person.linkedin },
  { label: 'GitHub', href: person.github },
  { label: 'OnlineJobs.ph', href: person.onlineJobs },
]

export const topics: Record<string, Topic> = {
  // ── Single projects first: a named project beats a general word like "app"
  school: {
    ask: 'What is School Vision?',
    match: /school vision|school merch|school (store|platform)/,
    lead: 'A live platform Sheena built for Tee Vision Printing, where schools order custom apparel.',
    points: [
      'Schools request quotes, collect sizes, and approve artwork',
      'Each school can run its own online store',
      'Includes an AI design studio',
      'Built with Next.js',
    ],
    links: [{ label: 'Open School Vision', href: 'https://school.teevisionprinting.com/' }],
    next: ['portal', 'ads', 'tvp'],
  },
  portal: {
    ask: 'What is the employee portal?',
    match: /employee portal|tvp portal|staff portal|payslips?|clock.?in|\bpwa\b/,
    lead: 'One app that 15 Tee Vision Printing staff use. It replaced a slow, disconnected clock-in tool.',
    points: [
      'Clock in and out, payslips, and team availability',
      'Shared notes and projects',
      'Separate access for owner, admin, and employee',
      'Built with React and Supabase',
    ],
    next: ['school', 'crm', 'logger'],
  },
  ads: {
    ask: 'Does she know Google Ads and SEO?',
    match: /google ads?|\bads?\b|advertis|\bppc\b|campaigns?|clarity|\bseo\b|marketing|ops portal|\bleads\b/,
    lead: 'Yes. Sheena handles these for Tee Vision Printing.',
    points: [
      'Google Ads campaigns and conversion tracking',
      'Technical SEO and page speed',
      'Visitor behavior in Microsoft Clarity',
      'Built an internal dashboard for leads, ad spend, and results',
    ],
    next: ['data', 'tvp', 'contact'],
  },
  crm: {
    ask: 'What is TVP HQ?',
    match: /\bhq\b|\bcrm\b|sales (team|pipeline)|quotes?\b/,
    lead: 'The internal workspace for the Tee Vision Printing sales team. Sheena built it together with the team.',
    points: [
      'Quotes, proofs, and orders in one place',
      'Client messages kept with each order',
      'Private, so there is no public link',
    ],
    next: ['portal', 'logger', 'school'],
  },
  logger: {
    ask: 'What does the Chrome extension do?',
    match: /chrome|browser extension|extensions?\b|expenses?|logger|discord/,
    lead: 'TVP Business Logger records sales and expenses from the browser.',
    points: [
      'Staff take a screenshot of an expense',
      'A Discord bot computes the cost automatically',
      'On the Chrome Web Store, limited to Tee Vision staff for now',
    ],
    next: ['crm', 'portal', 'skills'],
  },
  dfb: {
    ask: 'What is DFB Smart Shop?',
    match: /\bdfb\b|smart.?shop|visual search|photo search|glass|aluminum|rider/,
    lead: 'A live glass and aluminum store. Sheena led this client project.',
    points: [
      'Customers can search for a product with a photo',
      'Custom-size quotes, inventory, and orders',
      'Live delivery tracking',
      'Built with React, TypeScript, and Supabase',
    ],
    links: [{ label: 'Open the store', href: 'https://dfbsupply.store/' }],
    next: ['ai', 'furfriends', 'clients'],
  },
  furfriends: {
    ask: 'What is FurFriends?',
    match: /fur ?friends|\bpets?\b|\bvets?\b|\bdogs?\b|\bcats?\b/,
    lead: 'A pet health app for cat and dog owners, built for a client.',
    points: [
      'Medical records, vaccinations, and care reminders',
      'First-aid guides and a map of nearby vets',
      'AI assistant in English or Tagalog (pilot)',
      'Built with React and Supabase, and works offline',
    ],
    next: ['ai', 'dfb', 'clients'],
  },
  phoebe: {
    ask: 'What was her capstone?',
    match: /phoebe|automated sales|pharmacy|capstone|thesis|medicines?|point of sale|\bpos\b/,
    lead: 'A sales and inventory system for a pharmacy. Sheena was the project lead.',
    points: [
      'Point of sale and stock for more than 690 medicines',
      'Expiry tracking and waste analytics',
      'Sales forecasting per product',
      'Built with Python, Flask, and Supabase',
    ],
    links: [{ label: 'Open the demo', href: 'https://phoebefrontend.vercel.app/' }],
    next: ['data', 'education', 'projects'],
  },
  doctors: {
    ask: 'What did she do for Doctors Dose?',
    match: /doctor'?s? ?dose|dubai|\buae\b|skin ?care/,
    lead: 'Doctors Dose is a skincare brand in Dubai. Sheena worked on its live store with other developers.',
    points: ['Admin interface', 'Store API'],
    links: [{ label: 'Open the store', href: 'https://www.doctorsdose.co.uk/' }],
    next: ['clients', 'dfb', 'projects'],
  },
  bookside: {
    ask: 'What did she do as an intern?',
    match: /bookside|tech ?ex|tech executive|intern|figma|\bui\b|\bux\b|design/,
    lead: 'Sheena was a Product and Innovation Intern at Tech Executive Labs, February to May 2026, working on Bookside, an online book marketplace.',
    points: [
      'Led information architecture and publishing workflows',
      'Designed the category browser in Figma',
      'Designed the seller analytics screens',
    ],
    links: [
      { label: 'Open the demo', href: 'https://drafts-fawn.vercel.app/bookside-category-responsive.html' },
    ],
    next: ['experience', 'skills', 'projects'],
  },
  hrms: {
    ask: 'What is PeopleConnect HRMS?',
    match: /hrms|people ?connect|human resources|attendance/,
    lead: 'A human resources system, built as a personal project in PHP.',
    points: ['Attendance, leave, and performance', 'Department analytics and filtered reports'],
    links: [{ label: 'Open the demo', href: 'https://sma-projects.freedev.app/hrms/login.php' }],
    next: ['saveme', 'phoebe', 'projects'],
  },
  saveme: {
    ask: 'What is SaveME?',
    match: /save ?me|personal finance|savings/,
    lead: 'A personal finance site. Sheena led this school project from Figma design to launch.',
    points: ['Savings goals', 'Dashboard charts', 'Downloadable reports'],
    links: [
      { label: 'Open the demo', href: 'https://sma-projects.freedev.app/SAVE_ME/pages/home.php' },
    ],
    next: ['hrms', 'phoebe', 'projects'],
  },
  rgo: {
    ask: 'Has she built desktop apps?',
    match: /\brgo\b|desktop|winforms|c#|c sharp|\.net/,
    lead: 'Yes. RGO Lipa is a Windows app in C# for a campus office.',
    points: ['Accounts and orders', 'Announcements and feedback'],
    next: ['skills', 'projects', 'education'],
  },
  pharma: {
    ask: 'What is the Pharma Dashboard?',
    match: /pharma\b|\bcsv\b/,
    lead: 'A school project in Python and Flask that turns sales files into a dashboard.',
    points: ['Reads CSV files', 'Revenue and inventory by date, category, and product'],
    next: ['data', 'phoebe', 'projects'],
  },
  hosting: {
    ask: 'Where does she host projects?',
    match: /\bhost|deploy|vercel|render\b|railway|\baws\b|amazon web|hostinger|hawk ?host|server|cloud|domain/,
    lead: 'Sheena has put projects online with several hosting services.',
    points: ['Vercel, Render, and Railway', 'Hostinger and Hawk Host', 'Databases on Supabase', 'Basic knowledge of AWS'],
    next: ['skills', 'projects', 'tvp'],
  },
  support: {
    ask: 'Did she work in customer service?',
    match: /alorica|amazon|customer (service|support)|\bcsr\b|call cent/,
    lead: 'Yes, at Alorica on the Amazon account, June to August 2025.',
    points: [
      'Resolved a high volume of customer issues within target times',
      'Earned team commendations and performance incentives',
    ],
    next: ['experience', 'tvp', 'process'],
  },

  // ── What people ask before hiring
  salary: {
    ask: 'What is her salary range?',
    match: /salar|\brates?\b|hourly|compensation|how much|\bprice|\bcost\b|\bpay\b|budget|\bfees?\b|\bhours\b|shifts?\b|work schedule|time ?zone/,
    lead: 'Pay and working hours depend on the role, so please ask Sheena directly. It helps to include the role, schedule, and setup.',
    links: [emailLink, { label: 'LinkedIn', href: person.linkedin }],
    next: ['availability', 'experience', 'skills'],
  },
  why: {
    ask: 'Why hire her?',
    match: /why (should|hire|would|sheena|her)|strengths?|stand ?out|good fit|best at|different/,
    lead: 'Sheena builds the system, launches it, and checks the numbers after.',
    points: [
      'Real users: 15 staff use the employee portal',
      'Live work: School Vision, DFB Smart Shop, and more',
      'Both sides: web development and data analysis',
      'Customer service background',
    ],
    next: ['experience', 'projects', 'contact'],
  },
  availability: {
    ask: 'Is she available for work?',
    match: /availab|hiring|\bhire\b|open to|looking for|remote|hybrid|on-?site|full.?time|part.?time|relocat|where (is|does)|locat|\bbased\b|start date|notice period/,
    lead: 'Yes. Sheena is open to full-time full-stack or data analyst roles.',
    points: ['Onsite, hybrid, or remote', 'Based in Batangas, Philippines'],
    links: [emailLink, { label: 'See the resume', href: '/resume' }],
    next: ['why', 'experience', 'contact'],
  },
  process: {
    ask: 'How does she work with clients?',
    match: /process|how (does|do|would) (she|sheena|you) (work|handle|start|approach|build)|workflow|methodolog|step by step|agile/,
    lead: 'Sheena leads client projects from the first talk to launch.',
    points: [
      'Gathers the requirements and agrees on the scope',
      'Designs the screens and builds the system',
      'Tests it with the people who will use it',
      'Launches it and fixes what comes up',
    ],
    next: ['clients', 'projects', 'contact'],
  },
  clients: {
    ask: 'Who has she worked with?',
    match: /clients?|who has she worked|worked (for|with) (who|other)|freelanc|commission|countr|\bus\b|\busa\b|united states|america|philippine|abroad|international|companies/,
    lead: 'Sheena has built for businesses in the Philippines, the US, and Dubai.',
    points: [
      'US: Tee Vision Printing, Philadelphia',
      'Dubai: Doctors Dose, a skincare brand',
      'Philippines: DFB Smart Shop and FurFriends',
    ],
    next: ['tvp', 'dfb', 'doctors'],
  },

  // ── The main sections
  tvp: {
    ask: 'What does she do at Tee Vision?',
    match: /\btvp\b|tee ?vision|current (job|role|work)|\bnow\b|storefront|today/,
    lead: 'Sheena is the Full-Stack Developer at Tee Vision Printing, a US printing company, since April 2026.',
    points: [
      'Built the employee portal used by 15 staff',
      'Built School Vision, the ordering platform for schools',
      'Built the ads dashboard and the expense extension',
      'Maintains the company website, SEO, and Google Ads',
    ],
    next: ['portal', 'school', 'ads'],
  },
  ai: {
    ask: 'Has she worked with AI?',
    match: /\bai\b|artificial|\bllms?\b|machine learning|\bml\b|chatbot|computer vision|neural|model|prompt|claude|cursor|copilot|\bmcp\b|tokens?\b/,
    lead: 'Yes, both to build projects and inside them. Sheena can also train colleagues to use AI tools.',
    points: [
      'Builds with Claude Code, Cursor, Copilot, and MCP',
      'Photo search for DFB Smart Shop (MobileNet and KNN)',
      'A small language model trained for FurFriends',
      'Sales forecasting for a pharmacy (Prophet)',
    ],
    next: ['dfb', 'furfriends', 'data'],
  },
  data: {
    ask: 'What data work has she done?',
    match: /\bdata\b|analy|dashboards?|report|forecast|\bsql\b|\bexcel\b|power ?bi|metrics?|statistic|numbers/,
    lead: 'Sheena majored in Business Analytics and uses Excel, SQL, and Python.',
    points: [
      'Dashboard for leads, ad spend, and Google Ads results',
      'Sales forecasting for more than 690 pharmacy medicines',
      'Attendance and performance reports for an HR system',
    ],
    next: ['phoebe', 'ads', 'skills'],
  },
  skills: {
    ask: 'What are her skills?',
    match: /skills?|\bstack\b|tech|tools?\b|languages?|framework|python|react|next\.?js|flask|\bphp\b|javascript|typescript|tailwind|supabase|postgres|mysql|database|front.?end|back.?end|full.?stack|\bapis?\b|\bcode|program|html|css|xampp|\bqa\b|testing|quality assurance|\bgit\b/,
    lead: 'Sheena works on both the front end and the back end.',
    points: [
      'Web: React, Next.js, JavaScript, HTML, CSS',
      'Back end: Python, Flask, PHP, REST APIs',
      'Data: MySQL, PostgreSQL, Supabase, Excel',
      'Also: QA testing, prompt engineering, Google Ads, Figma',
    ],
    next: ['projects', 'ai', 'hosting'],
  },
  education: {
    ask: 'What did she study?',
    match: /educat|stud(y|ied)|degree|graduat|universit|college|dean|\bbsit\b|course|major|school\b|academic/,
    lead: 'BS in Information Technology, Major in Business Analytics, from Batangas State University. Graduated in 2026.',
    points: ["Dean's List Scholar", 'Capstone Project Lead'],
    next: ['phoebe', 'skills', 'experience'],
  },
  experience: {
    ask: 'What is her work experience?',
    match: /experience|work history|career|roles?\b|jobs?\b|background|years/,
    lead: 'Sheena is a full-stack developer with a background in customer service.',
    points: [
      'Full-Stack Developer, Tee Vision: Apr 2026 to now',
      'Freelance Developer: Jan 2025 to now',
      'Intern, Tech Executive Labs: Feb to May 2026',
      'Customer Service, Alorica: Jun to Aug 2025',
    ],
    next: ['tvp', 'clients', 'bookside'],
  },
  projects: {
    ask: 'What has she built?',
    match: /projects?|portfolio|demos?|built|build|gallery|\bworks?\b|websites?|\bapps?\b|samples?/,
    lead: '15 projects so far. These are good ones to start with:',
    points: [
      'School Vision: ordering platform for schools',
      'Employee portal: used by 15 staff',
      'DFB Smart Shop: store with photo search',
      'FurFriends: pet health app',
    ],
    links: [{ label: 'See all projects', href: '#projects' }],
    next: ['school', 'dfb', 'furfriends', 'doctors'],
  },
  resume: {
    ask: 'Can I see her resume?',
    match: /resume|\bcv\b|curriculum/,
    lead: 'Yes. There is a general resume and one for each kind of job. Each has a PDF you can open.',
    links: [
      { label: 'General', href: '/resume' },
      { label: 'Developer', href: '/resume/full-stack-developer' },
      { label: 'Data analyst', href: '/resume/data-analyst' },
      { label: 'QA tester', href: '/resume/qa-tester' },
    ],
    next: ['experience', 'skills', 'contact'],
  },
  contact: {
    ask: 'How can I contact her?',
    match: /contact|e-?mail|reach|linkedin|connect|message|social|github|\brepos?\b|online ?jobs|phone|call\b|interview|meet|talk/,
    lead: 'Email is the best way to reach Sheena.',
    links: contactLinks,
    next: ['availability', 'resume', 'why'],
  },
  about: {
    ask: 'Who is Sheena?',
    match: /\bwho\b|about|introduc|tell me (about|more)|sheena|yourself/,
    lead: 'Sheena Mae Arquillo is a full-stack developer and data analyst from Batangas, Philippines.',
    points: [
      'Works at Tee Vision Printing, a US company',
      'Has built for clients in the Philippines, the US, and Dubai',
      'Graduated in 2026 with a Business Analytics major',
    ],
    next: ['experience', 'projects', 'why'],
  },

  // ── Small talk
  thanks: {
    ask: 'Thank you',
    match: /^(ok(ay)?,? )?(thank(s| you)|thx|ty|salamat)\b/,
    lead: 'You’re welcome! Is there anything else you would like to know?',
    next: ['projects', 'availability', 'contact'],
  },
  hello: {
    ask: 'Hello',
    match: /^(hi|hello|hey|yo|good (morning|afternoon|evening)|kumusta)\b[^a-z]*(there|sheena)?[\s!.?]*$/,
    lead: 'Hello! What would you like to know about Sheena?',
    next: ['experience', 'projects', 'skills', 'availability'],
  },
  unsure: {
    ask: '',
    lead: 'I don’t have an answer for that. I can only answer questions about Sheena’s work, and Sheena can answer the rest by email.',
    links: [emailLink],
    next: ['experience', 'projects', 'skills', 'availability'],
  },
}

export const welcome = {
  lead: 'Hi! I can answer questions about Sheena’s work. Pick one, or type your own.',
  next: ['experience', 'projects', 'skills', 'clients', 'availability', 'contact'],
}

/** Best topic for a typed question: small talk, then the earliest topic above
    that matches, because the list runs from specific to general. */
export function findTopic(question: string): string {
  const q = question.toLowerCase().replace(/[’‘]/g, "'").trim()
  for (const id of ['hello', 'thanks']) if (topics[id].match?.test(q)) return id
  return Object.keys(topics).find((id) => topics[id].match?.test(q)) ?? 'unsure'
}

/** Three next questions, starting with the ones not answered yet. */
export function followUps(id: string, answered: string[]): string[] {
  const rest = ['projects', 'experience', 'skills', 'clients', 'why', 'availability', 'contact']
  const all = [...topics[id].next, ...rest].filter((n, i, list) => list.indexOf(n) === i && n !== id)
  const seen = (n: string) => Number(answered.includes(n))
  return all.sort((a, b) => seen(a) - seen(b)).slice(0, 3)
}
