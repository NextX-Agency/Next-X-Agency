import { Body, Head, Html, Img, Link, Preview, Text } from '@react-email/components'
import { CONTACT } from '@/lib/contact'
import { letter } from './letter'

export interface ContactNotificationProps {
  name: string
  email: string
  phone?: string
  service_type: string
  budget?: string
  message: string
  receivedAt?: string
}

/** For ourselves. Answering this mail answers the visitor (reply-to). */
export function ContactNotification({ name, email, phone, service_type, budget, message, receivedAt }: ContactNotificationProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{message.slice(0, 120)}</Preview>
      <Body style={letter.body}>
        <Text style={letter.text}>
          <strong>{name}</strong>
          <br />
          {service_type}
          {budget ? <><br />Budget: {budget}</> : null}
        </Text>
        <Text style={{ ...letter.text, whiteSpace: 'pre-wrap' }}>{message}</Text>
        <Text style={letter.text}>
          <Link href={`mailto:${email}`} style={letter.link}>{email}</Link>
          {phone ? <><br /><Link href={`tel:${phone.replace(/\s/g, '')}`} style={letter.link}>{phone}</Link></> : null}
        </Text>
        <Text style={letter.small}>Sent from the form on nextxagency.com{receivedAt ? `, ${receivedAt}` : ''}. Reply to answer {name}.</Text>
        <Img src={`${CONTACT.siteUrl}/brand/nextx-agency-logo-black.png`} alt="NextX Agency" width="92" height="40" />
      </Body>
    </Html>
  )
}
