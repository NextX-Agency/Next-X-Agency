/** "Ask the paper": what bothers a visitor, and the service that solves it. Name and price come from services.ts. */
export const advice = [
  { problem: 'Nobody knows us yet', service: 'social-media-management', section: 'marketing', why: 'People have to see you every week before they remember you.' },
  { problem: 'We look different everywhere', service: 'logo', section: 'branding-design', why: 'One logo with fixed colours and type, so everything you post looks like you.' },
  { problem: 'We can’t be found online', service: 'one-page', section: 'websites', why: 'One good page with what you do and how to reach you is enough to start.' },
  { problem: 'We want to sell online', service: 'starter-webshop', section: 'e-commerce', why: 'A small shop with your best products first. You can add more later.' },
  { problem: 'Our posts look homemade', service: 'monthly-design', section: 'branding-design', why: 'Ads and print every month, all in the same look.' },
  { problem: 'Too much work by hand', service: 'web-software', section: 'software', why: 'We look at the work you repeat every day and build something that does it for you.' },
] as const
