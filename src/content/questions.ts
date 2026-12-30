import { findService, formatPrice, standardHourlyRate } from './services'

/** A price from the price list, so an answer can never disagree with it. */
const price = (id: string) => formatPrice(findService(id)!.price)

/** What people ask before they order, shown on /services. Only answers the price list or our agreements already give. */
export const questions = [
  {
    q: 'What does a website cost?',
    a: `A one-page website is ${price('one-page')} and a business site with separate pages is ${price('service-website')}. Prefer a monthly amount? That starts at ${price('subscription-landing-page')}, with maintenance included. You know the price before we start.`,
  },
  {
    q: 'Are the domain and hosting included?',
    a: `No, those are separate. You register the domain yourself, or we do it at cost plus $10. Hosting is ${price('hosting-basic')}, with SSL and daily backups.`,
  },
  {
    q: 'What do you need from me to start?',
    a: 'Your logo if you have one, your texts and your photos. We put them in the site for you. No logo or photos yet? We can make those too.',
  },
  {
    q: 'Which files do I get with my logo?',
    a: 'Your logo as PNG and SVG. An SVG stays sharp at any size, from a business card to a sign on your building.',
  },
  {
    q: 'Do you place the posts for me?',
    a: `With social media management we do: we plan, write, design and post. With single ads (${price('social-post')}) and the monthly package (${price('monthly-design')}) you get the designs and post them yourself.`,
  },
  {
    q: 'Do you print as well?',
    a: 'You get a print-ready PDF that any print shop can use.',
  },
  {
    q: 'What if I want to change something later?',
    a: `Bug fixes are free for the first 14 days after launch. Other changes cost $${standardHourlyRate} per hour, or come with a monthly website plan.`,
  },
  {
    q: 'I need it fast. Is that possible?',
    a: 'Often, yes. Rush delivery takes 24 to 48 hours when it fits in the schedule, and adds 40% to the price. We confirm it before we start.',
  },
]
