import type { ProjectId } from '@/components/Projects'

/**
 * How each tool on the Skills keys is used in each project: one formal, very short sentence
 * (about 10 words) that can be said out loud in an interview. The tool is the subject
 * ("React builds…"). Every line was checked against the project's own code (December 2026),
 * except the ones about Figma and Google Ads, which rest mostly on the resume and the gallery.
 * Doctors Dose is left out, because its tools could not be checked.
 */
export const uses: Record<string, { project: ProjectId; what: string }[]> = {
  React: [
    { project: 'tvp-site', what: 'Builds each page from reusable parts, such as product cards and filters.' },
    { project: 'tvp-school', what: 'Runs one design studio that adapts to each school or teacher.' },
    { project: 'tvp-hq', what: 'Builds the quote and proof screens, and the client approval page.' },
    { project: 'tvp-portal', what: 'Builds the clock-in, hours, leave, and payslip screens.' },
    { project: 'tvp-logger', what: 'Builds the Chrome side panel where staff log sales, expenses, and calls.' },
    { project: 'furfriends', what: 'Turns every vaccine due date into a reminder automatically.' },
    { project: 'dfb', what: 'Combines the store, customer accounts, and admin pages in one application.' },
    { project: 'thesis-sales', what: 'Shows managers and staff different screens based on their role.' },
  ],
  JavaScript: [
    { project: 'tvp-logger', what: 'Captures a screenshot of the browser tab and attaches it to the entry.' },
    { project: 'furfriends', what: 'Finds the verified pet care passages that best match each question.' },
    { project: 'dfb', what: 'Matches a customer’s photo to a product category with TensorFlow.js.' },
    { project: 'thesis-sales', what: 'Plots past sales and the forecast on one chart with Chart.js.' },
    { project: 'save-me', what: 'Draws income, withdrawals, and savings as a flow diagram with D3.' },
    { project: 'hrms', what: 'Turns attendance, leave, and performance records into charts with Chart.js.' },
    { project: 'bookside', what: 'Opens the details of a category when its book is tapped.' },
  ],
  HTML: [
    { project: 'bookside', what: 'Builds each category as a book with its name, count, and popularity.' },
    { project: 'hrms', what: 'Builds the leave and performance forms, and the tables that list them.' },
    { project: 'save-me', what: 'Builds the registration, transaction, and savings goal forms.' },
    { project: 'pharma', what: 'Defines one template for the menu and layout that every page shares.' },
  ],
  CSS: [
    { project: 'tvp-school', what: 'Styles each part separately, so one change does not affect the others.' },
    { project: 'furfriends', what: 'Sets the colors once as variables and adapts the layout to phones.' },
    { project: 'bookside', what: 'Draws the books and shelves without using any images.' },
    { project: 'hrms', what: 'Customizes Bootstrap with the system’s own colors, cards, and navigation bar.' },
    { project: 'save-me', what: 'Gives the pages of each dashboard one shared style.' },
  ],
  Figma: [
    { project: 'bookside', what: 'Used to design the screens and link them into a clickable prototype.' },
    { project: 'save-me', what: 'Used to design the screens and prototype that guided development.' },
  ],
  'Google Ads': [
    { project: 'tvp-site', what: 'Tracks conversions to show which campaigns bring customers.' },
    { project: 'tvp-ops', what: 'Supplies the campaign results shown beside ad spend and leads.' },
  ],
  Python: [
    { project: 'furfriends', what: 'Trains the AI model and runs the service that answers questions.' },
    { project: 'thesis-sales', what: 'Tests two forecasting models on past sales and uses the more accurate one.' },
    { project: 'pharma', what: 'Reads the sales file with pandas and forecasts the next 30 days.' },
  ],
  Flask: [
    { project: 'thesis-sales', what: 'Connects the screens to the database and checks each user’s role.' },
    { project: 'pharma', what: 'Manages the login, receives the sales file, and filters the charts.' },
  ],
  PHP: [
    { project: 'hrms', what: 'Flags late arrivals and sends leave requests to department heads.' },
    { project: 'save-me', what: 'Updates the balance and the savings record together, so they always match.' },
  ],
  'C#': [
    { project: 'rgo-lipa', what: 'Builds the Windows application for student orders, payments, and printed lists.' },
  ],
  PostgreSQL: [
    { project: 'tvp-school', what: 'Uses row-level security to keep each school’s data separate.' },
    { project: 'dfb', what: 'Checks the stock before accepting an order, which prevents overselling.' },
    { project: 'thesis-sales', what: 'Stores stock in batches with expiry dates, so expired items cannot be sold.' },
    { project: 'rgo-lipa', what: 'Stores the accounts, orders, payments, and profile photos.' },
  ],
  Supabase: [
    { project: 'tvp-hq', what: 'Manages the team logins and stores the proof files.' },
    { project: 'tvp-portal', what: 'Limits employees to their own hours, while administrators see all.' },
    { project: 'tvp-logger', what: 'Stores every entry with its screenshots and change history.' },
    { project: 'furfriends', what: 'Stores pet documents privately and sends the care reminders.' },
    { project: 'dfb', what: 'Sends the rider’s live location to the customer’s map.' },
    { project: 'thesis-sales', what: 'Hosts the database online, so the whole system shares the same data.' },
  ],
}

/** Shown while no skill is selected: what the twelve do together. */
export const overview = [
  { name: 'Front end', what: 'React, JavaScript, HTML, and CSS build the screens that people use.' },
  { name: 'Back end and desktop', what: 'Python, Flask, and PHP run the logic behind the screens. C# builds Windows applications.' },
  { name: 'Databases', what: 'PostgreSQL and Supabase store the data and control who can see it.' },
  { name: 'Design and ads', what: 'Figma is used to design the screens, and Google Ads to track campaigns.' },
]
