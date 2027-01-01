import { Body, Head, Html, Img, Link, Preview, Text } from '@react-email/components'
import { CONTACT, whatsappHref } from '@/lib/contact'
import { letter } from './letter'

export interface ContactConfirmationProps {
  name: string
  service_type: string
  budget?: string
}

/**
 * Reads like a mail a person typed. The visitor's own message is left out on purpose:
 * anyone can fill in somebody else's address, and we must not send their text there.
 */
export function ContactConfirmation({ name, service_type, budget }: ContactConfirmationProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{`We read it and reply ${CONTACT.responseTime}, on working days.`}</Preview>
      <Body style={letter.body}>
        <Text style={letter.text}>Hi {name.split(' ')[0]},</Text>
        <Text style={letter.text}>
          Your message came in. We read it ourselves and reply {CONTACT.responseTime}, on working days.
        </Text>
        <Text style={letter.text}>
          You asked about: {service_type}
          {budget ? <><br />Budget: {budget}</> : null}
        </Text>
        <Text style={letter.text}>
          If you forgot something, or have a picture of what you like, just reply to this email. If it can&apos;t wait,
          WhatsApp us on <Link href={whatsappHref()} style={{ ...letter.link, whiteSpace: 'nowrap' }}>{CONTACT.phoneDisplay}</Link>.
        </Text>
        <Text style={letter.text}>
          NextX Agency
          <br />
          {CONTACT.location}
        </Text>
        <Img src={`${CONTACT.siteUrl}/brand/nextx-agency-logo-black.png`} alt="NextX Agency" width="92" height="40" />
      </Body>
    </Html>
  )
}
