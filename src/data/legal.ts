// Policy pages rebuilt from qacademy.ca (/terms-and-conditions, /privacy-policy, /cancellations-refund).
// Changes from the source, pending legal review:
// - Website references point to qacademy.ca instead of qacademy.tech / qacademy.tech/in.
// - The privacy contact is Q Academy Ltd. in Kelowna (the source named an Indian entity in Ahmedabad).
// - Governing law reads British Columbia (the source said India).
// Compliance review, 9 Dec 2026 (Prachi Tyagi): legal name Q Academy Ltd. in the terms; liability,
// changes and account-closure clauses softened; payment, certificates and complaints added (C6, A4);
// privacy officer, retention, storage outside Canada, Ask Q and marketing consent added (A3);
// refund formula, self-paced rule and the BPCPA line added (C2). All still subject to legal review.

export type LegalSection = { heading: string; body: string[] }
export type LegalDoc = { slug: string; title: string; summary: string; updated: string; sections: LegalSection[] }

const ENTITY = 'Q Academy Ltd., 2654 Norris Road, Kelowna, British Columbia, Canada V1X 7L9'
// info@ is active (confirmed 4 Dec 2026). Have the policy reviewed by counsel before launch.
const PRIVACY_EMAIL = 'info@qacademy.ca'

export const TERMS: LegalDoc = {
  slug: 'terms-and-conditions',
  title: 'Terms and conditions',
  summary: 'The rules for using the Q Academy website, buying courses and using course materials.',
  updated: '2026-12-09',
  sections: [
    { heading: 'Terms', body: [`These terms are an agreement between you and Q Academy Ltd. (“Q Academy Ltd.”, “we” or “us”), ${ENTITY.replace('Q Academy Ltd., ', '')}. By accessing qacademy.ca you accept these terms, all applicable laws and regulations, and responsibility for complying with any local laws. If you do not agree with these terms, you may not use or access this website. The content of this website is protected by copyright and trademark law.`] },
    {
      heading: 'Use licence',
      body: [
        'Q Academy Ltd. and its licensors own the intellectual property rights on this website. You may download study materials (information or course structure) once, temporarily, for personal and non-commercial viewing only. This is a licence, not a transfer of title. Under this licence you may not modify or copy the materials, use them for any commercial purpose or public display, remove any copyright or proprietary markings, or transfer the materials to another person or mirror them on another server.',
        'If you break these restrictions, your permission to use this website ends. You must then delete any downloaded materials in your possession, in electronic or printed form.',
      ],
    },
    {
      heading: 'Payment',
      body: [
        'Course prices are shown in Canadian dollars, before tax. Applicable taxes are shown before you pay. You pay by card through our secure payment processor when you enrol, and employers can ask for an invoice for team training.',
        'Your enrolment is confirmed once payment is received. If a course prepares you for a vendor exam, the exam fee is not included unless the course page says so, and you pay it directly to the vendor.',
        'We may change course prices. A change does not affect a course you have already paid for. Cancellations and refunds are covered by our Cancellations and refunds policy.',
      ],
    },
    {
      heading: 'Certificates',
      body: [
        'Learners who complete a course receive a Q Academy certificate of completion showing the course name and hours. A certificate of completion is not a vendor certification, a licence or a professional designation.',
        'Courses marked “CIRO CE accredited” carry CIRO continuing education credits as stated on the course page. Credits are subject to your sponsoring firm’s acceptance.',
      ],
    },
    { heading: 'Disclaimer', body: ['The materials on this website are provided for general information. To the extent permitted by law, Q Academy Ltd. makes no warranties, express or implied, about the materials on this website or on any site linked to it, including about their accuracy or the results of using them. We do not guarantee exam results, employment or income.'] },
    { heading: 'Accuracy of materials', body: ['Materials on this website may contain technical, typographical or photographic errors. We work to keep them accurate and current and correct errors when we find them, and we may update materials from time to time.'] },
    { heading: 'Links', body: ['This website links to other websites that Q Academy Ltd. does not control. A link is not an endorsement, and we are not responsible for the content or availability of linked websites.'] },
    { heading: 'Changes to these terms', body: ['We may update these terms from time to time. We will post the updated terms on this page with the date they take effect. If a change materially affects a course you have already paid for, we will tell you by email before it takes effect, and the change will not apply to that course without your agreement.'] },
    {
      heading: 'Intellectual property',
      body: [
        'All content on this website, including text, graphics, logos, images, audio clips and software, is the property of Q Academy Ltd. or its licensors and protected by intellectual property law.',
        'You may not reproduce, distribute, modify, display, perform or otherwise use any content without Q Academy Ltd.’s prior written consent.',
      ],
    },
    {
      heading: 'User accounts',
      body: [
        'Some features require an account. You are responsible for keeping your account details confidential and for activity under your account.',
        'We may suspend or close an account if you breach these terms, misuse the website or course materials, or if we are required to by law. Where it is reasonable to do so, we will tell you the reason first and give you a chance to respond.',
      ],
    },
    { heading: 'Privacy policy', body: ['Your use of this website is also governed by our privacy policy.'] },
    { heading: 'Limitation of liability', body: ['To the extent permitted by law, Q Academy Ltd. is not liable for indirect, incidental, consequential or punitive damages, or for loss of data, profit or business, arising from your use of this website or its materials. Nothing in these terms limits any liability that cannot be limited by law, or your rights under the British Columbia Business Practices and Consumer Protection Act.'] },
    { heading: 'Indemnification', body: ['You agree to indemnify Q Academy Ltd. and its officers, directors, employees and agents against claims, losses and reasonable legal fees arising from your breach of these terms or your misuse of this website.'] },
    {
      heading: 'Complaints and disputes',
      body: [
        'If you have a complaint, email info@qacademy.ca with the subject line Complaint, or write to us at the address above. We acknowledge complaints within one business day and tell you how and when we will respond.',
        'If we cannot resolve your complaint, you can contact Consumer Protection BC. Nothing in these terms prevents you from using the dispute options the law gives you.',
      ],
    },
    { heading: 'Governing law', body: ['These terms are governed by the laws of the Province of British Columbia and the federal laws of Canada that apply there, and the courts of British Columbia have jurisdiction over disputes under them.'] },
  ],
}

export const PRIVACY: LegalDoc = {
  slug: 'privacy-policy',
  title: 'Privacy policy',
  summary: 'What we collect when you use qacademy.ca, how we use it and the choices you have.',
  updated: '2026-12-09',
  sections: [
    { heading: 'About this policy', body: ['Q Academy is committed to protecting your privacy. This policy applies to qacademy.ca and describes how we collect, use and share information. We handle personal information in line with the British Columbia Personal Information Protection Act (PIPA) and, where it applies, the federal Personal Information Protection and Electronic Documents Act (PIPEDA).', 'We ask for your consent where the law requires it. Analytics and advertising cookies are used only if you choose Accept on our cookie notice. Browsing the website is not treated as consent to them.'] },
    {
      heading: 'Important information',
      body: [
        'We may update this policy by posting a new version on this page. If we make material changes, we will post the revised policy here. Where a change needs your consent, we will ask for it.',
        `Q Academy Ltd. has a Privacy Officer who is responsible for our compliance with this policy. Questions about this policy or how we handle your information can be sent to the Privacy Officer by email to ${PRIVACY_EMAIL} (subject line: Privacy), or by mail to ${ENTITY}, Attention: Privacy Officer.`,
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
      heading: 'Ask Q, our website assistant',
      body: [
        'Ask Q answers questions inside your browser by matching them to our course catalogue. Your questions are not sent to us or to any other company, and they are not stored after you close the page.',
        'If you choose to talk to a person, Ask Q shows our enquiry form. Anything you submit there is handled like any other enquiry, as described in this policy.',
      ],
    },
    {
      heading: 'Marketing emails',
      body: [
        'We send marketing emails only to people who have agreed to receive them, for example by ticking the marketing box on our enquiry form, or where Canada’s Anti-Spam Legislation allows it, such as after a purchase. The marketing box is never ticked for you.',
        'Every marketing email includes an unsubscribe link. You can also unsubscribe by emailing info@qacademy.ca. We act on unsubscribe requests within 10 business days. Unsubscribing does not stop emails about a course you are enrolled in.',
      ],
    },
    {
      heading: 'Where your information is stored',
      body: [
        'Some of the service providers we use store or process personal information outside Canada, including in the United States. They include our learning platform and website hosting providers, Zoom (live classes), Google (email, analytics and tag management), our payment processor, and, only if you accept advertising cookies, Meta and TikTok.',
        'Information stored or processed outside Canada is subject to the laws of that country and may be accessed by its courts, law enforcement and national security authorities. We require our service providers to protect personal information and use it only for the services they provide to us.',
      ],
    },
    {
      heading: 'How long we keep information',
      body: [
        'We keep personal information only as long as we need it for the purpose we collected it for, or as long as the law requires.',
        'Enrolment, payment and invoice records are kept for six years after the end of the tax year they relate to, as Canadian tax law requires. Course records, such as completion and certificate details, are kept while your account is open and for six years after your last course, so we can confirm your completion to you or your firm. Enquiries from people who do not enrol are kept for up to two years after our last contact. Marketing contact details are kept until you unsubscribe.',
        'When we no longer need information, we delete it or make it anonymous.',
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
  updated: '2026-12-09',
  sections: [
    {
      heading: 'Course delivery',
      body: [
        'Online courses are delivered digitally, so nothing is shipped. Access details are sent to the email you enrolled with once your enrolment is confirmed.',
        'Questions before you order? Email info@qacademy.ca.',
      ],
    },
    {
      heading: 'Cancelling a course',
      body: [
        'Live courses (group or one-on-one): if you cancel before the first class, for any reason, you receive a full refund of the price paid.',
        'If you cancel after the first class and before the third class starts, you receive a pro-rata refund for the hours not yet delivered: refund = price paid × (total course hours − hours delivered) ÷ total course hours. For example, on a 30-hour course costing $900, if two 2-hour classes (4 hours) have been delivered, the refund is $900 × 26 ÷ 30 = $780.',
        'From the start of the third class, no refund is provided.',
        'Self-paced courses: if you cancel before you open any course material, you receive a full refund of the price paid. Once course material has been opened, no refund is provided, because the course content has been delivered to you.',
        'Nothing in this policy limits your rights under the British Columbia Business Practices and Consumer Protection Act.',
      ],
    },
    {
      heading: 'Payments',
      body: [
        'Courses are paid services. You agree to pay the fees for the courses you buy and authorize us to charge your chosen payment method. All payments go through our payment system, and you are responsible for paying fees and applicable taxes on time.',
        'We are not responsible for illegal use, fraud, payment reversals or lost funds during a transaction.',
        'We may change fees. Changes take effect when they are published on the website and do not affect a course you have already paid for.',
      ],
    },
    {
      heading: 'How refunds are processed',
      body: [
        'We aim to process refund requests within 7 to 10 business days. We may call you to ask about the course and confirm the details we need. A business day is any day other than a Saturday, Sunday or bank holiday.',
        'If you request a refund before finishing a course, we may deduct the value of any cashback, discounts, rewards or vouchers you received.',
        'If you paid with a loan or third-party financing, the refund follows that lender’s terms. We are not responsible for delays by the financing company.',
        'Questions about a refund: email info@qacademy.ca.',
      ],
    },
  ],
}

export const LEGAL = [TERMS, PRIVACY, REFUND]
