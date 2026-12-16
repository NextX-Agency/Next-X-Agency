import * as React from 'react'
import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Row,
  Column,
  Text,
  Img,
  Link,
  Button,
  Hr,
  Preview,
} from '@react-email/components'
import { CONTACT } from '@/lib/contact'

export interface ContactNotificationProps {
  name: string
  email: string
  phone?: string
  service_type: string
  budget?: string
  message: string
  receivedAt?: string
}

export function ContactNotification({
  name,
  email,
  phone,
  service_type,
  budget,
  message,
  receivedAt,
}: ContactNotificationProps) {
  const replySubject = `Re: ${service_type} request from ${name}`
  const replyBody = `Dear ${name},%0A%0AThank you for your interest in our ${service_type} service.%0A%0AKind regards,%0ANextX Agency`
  const replyHref = `mailto:${email}?subject=${encodeURIComponent(replySubject)}&body=${replyBody}`

  return (
    <Html lang="en">
      <Head />
      <Preview>
        {name} — {service_type}{budget ? ` · ${budget}` : ''} · Reply straight from this email
      </Preview>

      <Body style={s.body}>
        <Container style={s.container}>

          {/* ── Logo ── */}
          <Section style={s.logoRow}>
            <Img
              src={`${CONTACT.siteUrl}/brand/nextx-logo-black.png`}
              alt="NextX Agency"
              width="120"
              height="52"
              style={s.logo}
            />
          </Section>

          {/* ── Card ── */}
          <Section style={s.card}>

            {/* Service + meta */}
            <Row style={s.metaRow}>
              <Column>
                <Text style={s.metaLabel}>Service</Text>
                <Text style={s.metaValue}>{service_type}</Text>
              </Column>
              {budget ? (
                <Column style={s.metaRightCol}>
                  <Text style={s.metaLabel}>Budget</Text>
                  <Text style={s.metaValue}>{budget}</Text>
                </Column>
              ) : null}
            </Row>

            <Hr style={s.divider} />

            {/* Client details */}
            <Text style={s.sectionLabel}>From</Text>

            <Row style={s.fieldRow}>
              <Column style={s.fieldLabelCol}><Text style={s.fieldLabel}>Name</Text></Column>
              <Column><Text style={s.fieldValue}>{name}</Text></Column>
            </Row>
            <Hr style={s.rowDivider} />
            <Row style={s.fieldRow}>
              <Column style={s.fieldLabelCol}><Text style={s.fieldLabel}>Email</Text></Column>
              <Column><Link href={`mailto:${email}`} style={s.fieldLink}>{email}</Link></Column>
            </Row>
            {phone ? (
              <>
                <Hr style={s.rowDivider} />
                <Row style={s.fieldRow}>
                  <Column style={s.fieldLabelCol}><Text style={s.fieldLabel}>Phone</Text></Column>
                  <Column><Link href={`tel:${phone.replace(/\s/g, '')}`} style={s.fieldLink}>{phone}</Link></Column>
                </Row>
              </>
            ) : null}

            <Hr style={s.divider} />

            {/* Message */}
            <Text style={s.sectionLabel}>Message</Text>
            <Text style={s.messageText}>{message}</Text>

            <Hr style={s.divider} />

            {/* Reply CTA */}
            <Section style={s.ctaWrap}>
              <Button href={replyHref} style={s.ctaBtn}>
                Reply
              </Button>
            </Section>

          </Section>

          {/* ── Footer ── */}
          <Text style={s.footerText}>
            Received through{' '}
            <Link href={`${CONTACT.siteUrl}/contact`} style={s.footerLink}>
              nextxagency.com/contact
            </Link>
            {receivedAt ? ` · ${receivedAt}` : ''}
          </Text>

        </Container>
      </Body>
    </Html>
  )
}

// ──────────────────────────────────────────────────────────────────────────────

const s = {
  body: {
    backgroundColor: '#F2F0EB',
    fontFamily: 'Arial, Helvetica, sans-serif',
    margin: '0',
    padding: '0',
  },
  container: {
    maxWidth: '560px',
    margin: '0 auto',
    padding: '40px 16px 48px',
  },

  /* Logo */
  logoRow: {
    paddingBottom: '24px',
  },
  logo: {
    display: 'block',
    objectFit: 'contain' as const,
  },

  /* Main card */
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #DEDAD1',
    borderRadius: '12px',
    padding: '32px',
    marginBottom: '20px',
  },

  /* Service / budget meta */
  metaRow: {
    marginBottom: '4px',
  },
  metaRightCol: {
    textAlign: 'right' as const,
    verticalAlign: 'top' as const,
  },
  metaLabel: {
    color: '#6D675F',
    fontSize: '11px',
    fontWeight: '600' as const,
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    margin: '0 0 4px',
  },
  metaValue: {
    color: '#0E0D0C',
    fontSize: '20px',
    fontWeight: '700' as const,
    letterSpacing: '-0.01em',
    margin: '0',
    lineHeight: '1.2',
  },

  /* Section label */
  sectionLabel: {
    color: '#6D675F',
    fontSize: '11px',
    fontWeight: '600' as const,
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    margin: '0 0 12px',
  },

  /* Field rows */
  fieldRow: {
    margin: '0',
  },
  fieldLabelCol: {
    width: '80px',
    verticalAlign: 'middle' as const,
    paddingTop: '11px',
    paddingBottom: '11px',
  },
  fieldLabel: {
    color: '#6D675F',
    fontSize: '13px',
    margin: '0',
  },
  fieldValue: {
    color: '#0E0D0C',
    fontSize: '14px',
    fontWeight: '600' as const,
    margin: '0',
    paddingTop: '11px',
    paddingBottom: '11px',
  },
  fieldLink: {
    color: '#B34408',
    fontSize: '14px',
    fontWeight: '600' as const,
    textDecoration: 'none',
    display: 'block',
    paddingTop: '11px',
    paddingBottom: '11px',
  },

  /* Dividers */
  divider: {
    borderColor: '#DEDAD1',
    margin: '20px 0',
  },
  rowDivider: {
    borderColor: '#F2F0EB',
    margin: '0',
  },

  /* Message */
  messageText: {
    color: '#403B35',
    fontSize: '15px',
    lineHeight: '1.7',
    margin: '0',
    whiteSpace: 'pre-wrap' as const,
  },

  /* CTA */
  ctaWrap: {
    paddingTop: '4px',
  },
  ctaBtn: {
    backgroundColor: '#B34408',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600' as const,
    textDecoration: 'none',
    display: 'inline-block',
  },

  /* Footer */
  footerText: {
    color: '#6D675F',
    fontSize: '12px',
    textAlign: 'center' as const,
    margin: '0',
    lineHeight: '1.6',
  },
  footerLink: {
    color: '#6D675F',
    textDecoration: 'underline',
  },
} as const
