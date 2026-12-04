// Policy pages rebuilt from qacademy.ca (/terms-and-conditions, /privacy-policy, /cancellations-refund).
// Changes from the source, pending legal review:
// - Website references point to qacademy.ca instead of qacademy.tech / qacademy.tech/in.
// - The privacy contact is Q Academy Ltd. in Kelowna (the source named an Indian entity in Ahmedabad).
// - Governing law reads British Columbia (the source said India).

export type LegalSection = { heading: string; body: string[] }
export type LegalDoc = { slug: string; title: string; summary: string; updated: string; sections: LegalSection[] }

const ENTITY = 'Q Academy Ltd., 2654 Norris Road, Kelowna, British Columbia, Canada V1X 7L9'
// info@ is active (confirmed 4 Dec 2026). Have the policy reviewed by counsel before launch.
const PRIVACY_EMAIL = 'info@qacademy.ca'

export const TERMS: LegalDoc = {
  slug: 'terms-and-conditions',
  title: 'Terms and conditions',
  summary: 'The rules for using the Q Academy website and its course materials.',
  updated: '2026-11-25',
  sections: [
    { heading: 'Terms', body: ['By accessing qacademy.ca you accept these terms of service, all applicable laws and regulations, and responsibility for complying with any local laws. If you do not agree with these terms, you may not use or access this website. The content of this website is protected by copyright and trademark law.'] },
    {
      heading: 'Use licence',
      body: [
        'Q Academy and its licensors own the intellectual property rights on this website. You may download study materials (information or course structure) once, temporarily, for personal and non-commercial viewing only. This is a licence, not a transfer of title. Under this licence you may not modify or copy the materials, use them for any commercial purpose or public display, remove any copyright or proprietary markings, or transfer the materials to another person or mirror them on another server.',
        'If you break these restrictions, your permission to use this website ends immediately, and Q Academy may end it at any time. You must then delete any downloaded materials in your possession, in electronic or printed form.',
      ],
    },
    { heading: 'Disclaimer', body: ['Q Academy makes no warranties, express or implied, and disclaims all other warranties, including implied warranties of merchantability, fitness for a particular purpose and non-infringement. Q Academy makes no representations about the accuracy, likely results or reliability of the materials on this website or on any site linked to it.'] },
    { heading: 'Limitations', body: ['In no event is Q Academy or its suppliers liable for any damages, including loss of data or profit or business interruption, arising from the use of or inability to use the materials on this website. Some jurisdictions do not allow these limitations, so they may not apply to you.'] },
    { heading: 'Accuracy of materials', body: ['Materials on this website may contain technical, typographical or photographic errors. Q Academy does not guarantee that any material is accurate, complete or current, and may change materials at any time without notice, but does not commit to updating them.'] },
    { heading: 'Links', body: ['This website links to other websites that Q Academy has not reviewed and does not control. A link is not an endorsement. You use linked websites at your own risk.'] },
    { heading: 'Modifications', body: ['Q Academy may revise these terms at any time without notice. By using this website you agree to be bound by the version in force at the time.'] },
    { heading: 'Acceptance of terms', body: ['By accessing or using this website you agree to these terms and conditions. It is your responsibility to review them regularly.'] },
    {
      heading: 'Intellectual property',
      body: [
        'All content on this website, including text, graphics, logos, images, audio clips and software, is the property of Q Academy and protected by intellectual property law.',
        'You may not reproduce, distribute, modify, display, perform or otherwise use any content without Q Academy’s prior written consent.',
      ],
    },
    {
      heading: 'User accounts',
      body: [
        'Some features require an account. You are responsible for keeping your account details confidential and for all activity under your account.',
        'Q Academy may suspend or close an account at any time for any reason, including a breach of these terms.',
      ],
    },
    { heading: 'Privacy policy', body: ['Your use of this website is also governed by our privacy policy.'] },
    { heading: 'Third-party links', body: ['This website may link to third-party websites or resources. Q Academy is not responsible for their content or availability and does not endorse their products, services or content.'] },
    { heading: 'Limitation of liability', body: ['Q Academy is not liable for any direct, indirect, incidental, consequential or punitive damages arising from your access to or use of this website, even if advised of the possibility of such damages.'] },
    { heading: 'Indemnification', body: ['You agree to indemnify and hold harmless Q Academy and its officers, directors, employees, agents and affiliates from any claims, losses, damages, liabilities and expenses, including legal fees, arising from your use of this website or any breach of these terms.'] },
    { heading: 'Governing law', body: ['These terms are governed by the laws of the Province of British Columbia and the federal laws of Canada that apply there, and you submit to the exclusive jurisdiction of its courts.'] },
  ],
}

export const PRIVACY: LegalDoc = {
  slug: 'privacy-policy',
  title: 'Privacy policy',
  summary: 'What we collect when you use qacademy.ca, how we use it and the choices you have.',
  updated: '2026-12-04',
  sections: [
    { heading: 'About this policy', body: ['Q Academy is committed to protecting your privacy. This policy applies to qacademy.ca and describes how we collect, use and share information. We handle personal information in line with the British Columbia Personal Information Protection Act (PIPA) and, where it applies, the federal Personal Information Protection and Electronic Documents Act (PIPEDA).', 'We ask for your consent where the law requires it. Analytics and advertising cookies are used only if you choose Accept on our cookie notice. Browsing the website is not treated as consent to them.'] },
    {
      heading: 'Important information',
      body: [
        'We may update this policy by posting a new version on this page. If we make material changes, we will post the revised policy here. Where a change needs your consent, we will ask for it.',
        `Questions about this policy or how we handle your information can be sent by email to ${PRIVACY_EMAIL} (subject line: Privacy), or by mail to ${ENTITY}, Attention: Privacy.`,
      ],
    },
    {
      heading: 'Information we collect',
      body: [
        'You can explore the website without telling us who you are. When you visit, we collect navigational information.',
        'Personal information is information you choose to give us that identifies you, such as your name, email address, company, address and phone number. It can include transactions you make on the website, free or paid, and information about you that is publicly available online or from service providers.',
        'Navigational information is information about your device and visits, such as your IP address, location, browser type, referral source, length of visit and pages viewed.',
        'The website is not intended for children under 13 and we do not knowingly collect their information. If you believe we have, contact us and we will delete it.',
      ],
    },
    {
      heading: 'How we use information',
      body: [
        'We use the information we collect only in line with this policy. We will never sell your personal information to any third party.',
        'We may use personal information to personalize your browsing experience, send you information we think may interest you by post, email or other means, send marketing about our business or carefully selected partners, and give other companies statistics about our users that cannot identify any individual. When we contact you on behalf of a partner, we do not give them your personal information.',
        'We may share data with trusted partners to respond to your requests, help with statistical analysis or provide customer support. They may use it only for those purposes and must keep it confidential.',
        'We use navigational information to run and improve the website, and may combine it with personal information to give you relevant information about Q Academy.',
        'We post testimonials only with the customer’s consent, given by email in advance.',
        'If you give us payment card information, we use it only to collect payment. A third-party processor handles card payments and may not store or use your details for any other purpose.',
        'Service providers who help us, for example with data analysis, marketing, payments and customer service, must follow our privacy and data handling policies.',
        'We use security technologies and procedures to protect personal information from unauthorized access, use or disclosure, and store it on servers in a controlled, secure environment.',
      ],
    },
    {
      heading: 'Cookies and tracking',
      body: [
        'We use cookies, log files and similar technologies to run the website, remember your choices and understand how the website is used so we can improve it.',
        'Essential cookies and local storage keep the website working, for example your course cart and your cookie choice. They do not track you across other websites.',
        'Analytics and advertising tools, such as Google Analytics and Google Tag Manager, and advertising pixels from platforms such as Meta (Facebook and Instagram) and TikTok, load only after you choose Accept on our cookie notice. They help us measure visits and the results of our advertising, and the platforms may use the data under their own privacy policies.',
        'If you choose Decline, these tools do not load. You can change your choice at any time by clearing this website’s data in your browser, after which the cookie notice appears again. You can also set your browser to refuse cookies, though some features may then not work.',
      ],
    },
    {
      heading: 'Your choices',
      body: [
        `You can ask to review, correct or remove the personal information we hold about you by emailing ${PRIVACY_EMAIL} or writing to the address above.`,
        'You can withdraw your consent at any time, subject to legal or contractual limits. If you are not satisfied with our reply, you can contact the Office of the Information and Privacy Commissioner for British Columbia or the Office of the Privacy Commissioner of Canada.',
        'You can unsubscribe from our communications at any time using the link in any email we send, or by contacting us.',
      ],
    },
  ],
}

export const REFUND: LegalDoc = {
  slug: 'cancellations-refund',
  title: 'Cancellations and refunds',
  summary: 'How course access is delivered, and when you can cancel for a full or partial refund.',
  updated: '2026-11-25',
  sections: [
    {
      heading: 'Course delivery',
      body: [
        'Online courses are delivered digitally, so nothing is shipped. Access details are sent to the email you enrolled with once your enrolment is confirmed.',
        'Questions before you order? Email sales@qacademy.ca.',
      ],
    },
    {
      heading: 'Cancelling a course',
      body: [
        'If you cancel before the course starts, for any reason, you receive a full refund of the price paid.',
        'If you cancel within the first two classes, you can claim a partial refund, less the cost of those two classes.',
        'After the two-class cancellation period, and in any other circumstances, no refund is provided.',
      ],
    },
    {
      heading: 'Payments',
      body: [
        'Courses are paid services. You agree to pay the fees for the courses you buy and authorize us to charge your chosen payment method. All payments go through our payment system, and you are responsible for paying fees and applicable taxes on time.',
        'We are not responsible for illegal use, fraud, payment reversals or lost funds during a transaction.',
        'We may change fees at any time. Changes take effect when they are published on the website.',
      ],
    },
    {
      heading: 'How refunds are processed',
      body: [
        'We aim to process refund requests within 7 to 10 business days. We may call you to ask about the course and confirm the details we need. A business day is any day other than a Saturday, Sunday or bank holiday.',
        'If you request a refund before finishing a course, we may deduct the value of any cashback, discounts, rewards or vouchers you received.',
        'If you paid with a loan or third-party financing, the refund follows that lender’s terms. We are not responsible for delays by the financing company.',
        'Questions about a refund: email sales@qacademy.ca.',
      ],
    },
  ],
}

export const LEGAL = [TERMS, PRIVACY, REFUND]
