import React from 'react'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Row,
  Section,
  Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  name?: string
  orderId?: string
  product?: string
  price?: string
  district?: string
  upazila?: string
  phone?: string
}

const SITE = 'Bismillah Homeo Chamber'
const PHONE = '০১৩৫৪৪৫২১০৮'
const EMAIL = 'bismillahhomeochamber@gmail.com'
const GREEN = '#006138'
const DARK = '#042e1d'
const MUTED = '#46936f'

const OrderConfirmationEmail = ({
  name,
  orderId,
  product = 'হোমিও কম্বো প্যাক',
  price = '৳১৪৫০',
  district,
  upazila,
  phone,
}: Props) => {
  const area = [upazila, district].filter(Boolean).join(', ')
  return (
    <Html lang="bn" dir="ltr">
      <Head />
      <Preview>আপনার অর্ডার নিশ্চিত হয়েছে — ক্যাশ অন ডেলিভারি।</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={brandBar}>
            <Text style={brandName}>{SITE}</Text>
          </Section>

          <Heading style={heading}>আপনার অর্ডার নিশ্চিত হয়েছে</Heading>

          <Text style={paragraph}>
            {name ? `প্রিয় ${name},` : 'প্রিয় গ্রাহক,'} আপনার অর্ডারটি আমরা পেয়েছি।
            নিচের তথ্যগুলো মিলিয়ে নিন।
          </Text>

          <Section style={card}>
            <Row style={row}>
              <td style={labelStyle}>অর্ডার নম্বর</td>
              <td style={valueStyle}>{orderId || '—'}</td>
            </Row>
            <Row style={row}>
              <td style={labelStyle}>পণ্য</td>
              <td style={valueStyle}>{product}</td>
            </Row>
            <Row style={row}>
              <td style={labelStyle}>মোট মূল্য</td>
              <td style={valueStyle}>{price}</td>
            </Row>
            <Row style={row}>
              <td style={labelStyle}>ডেলিভারি এলাকা</td>
              <td style={valueStyle}>{area || '—'}</td>
            </Row>
            <Row style={row}>
              <td style={labelStyle}>মোবাইল</td>
              <td style={valueStyle}>{phone || '—'}</td>
            </Row>
          </Section>

          <Text style={paragraph}>
            পণ্য হাতে পেয়ে টাকা দিবেন — ক্যাশ অন ডেলিভারি। অর্ডার সম্পর্কে কোনো
            প্রশ্ন থাকলে {PHONE} নম্বরে কল বা WhatsApp করুন।
          </Text>

          <Hr style={hr} />

          <Text style={footer}>
            {SITE} • {PHONE} •{' '}
            <a href={`mailto:${EMAIL}`} style={link}>
              {EMAIL}
            </a>
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: OrderConfirmationEmail,
  subject: (data: Record<string, any>) =>
    data['orderId']
      ? `অর্ডার নিশ্চিত হয়েছে — ${data['orderId']}`
      : 'আপনার অর্ডার নিশ্চিত হয়েছে',
  displayName: 'অর্ডার নিশ্চিতকরণ',
  previewData: {
    name: 'রহিম উদ্দিন',
    orderId: 'BHC-2026-0001',
    product: 'হোমিও কম্বো প্যাক',
    price: '৳১৪৫০',
    district: 'ঢাকা',
    upazila: 'মিরপুর',
    phone: '০১৩৫৪৪৫২১০৮',
  },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily: '"Noto Sans Bengali", "DM Sans", Arial, sans-serif',
  color: DARK,
}

const container = {
  maxWidth: '600px',
  margin: '0 auto',
  padding: '0 0 32px',
}

const brandBar = {
  backgroundColor: GREEN,
  padding: '18px 24px',
  borderRadius: '8px 8px 0 0',
}

const brandName = {
  margin: '0',
  color: '#ffffff',
  fontSize: '17px',
  fontWeight: '700',
  letterSpacing: '0.2px',
}

const heading = {
  margin: '26px 24px 12px',
  fontSize: '22px',
  lineHeight: '30px',
  fontWeight: '700',
  color: GREEN,
}

const paragraph = {
  margin: '14px 24px',
  fontSize: '15px',
  lineHeight: '24px',
  color: DARK,
}

const card = {
  margin: '18px 24px',
  border: '1px solid #d8e8de',
  borderRadius: '8px',
  backgroundColor: '#f6fbf8',
}

const row = {
  borderBottom: '1px solid #e6f1ea',
}

const labelStyle = {
  padding: '10px 14px',
  fontSize: '14px',
  color: MUTED,
  width: '40%',
  verticalAlign: 'top',
}

const valueStyle = {
  padding: '10px 14px',
  fontSize: '14px',
  fontWeight: '600',
  color: DARK,
}

const hr = {
  margin: '24px 24px 16px',
  border: 'none',
  borderTop: '1px solid #e6f1ea',
}

const footer = {
  margin: '0 24px',
  fontSize: '13px',
  lineHeight: '20px',
  color: MUTED,
}

const link = {
  color: GREEN,
  textDecoration: 'none',
}

export default OrderConfirmationEmail
