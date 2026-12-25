import type { Metadata } from "next";
import { PolicyPage, type PolicySection } from "@/components/policy/PolicyPage";
import { Ext, Mail, Tel } from "@/components/policy/links";

/*
 * Full text as on the site today (brief, Appendix A). Reproduced verbatim.
 * Client to confirm: phone +91 98229 15750 (brief, part 6).
 */

export const metadata: Metadata = {
  title: "Privacy & Cookie Policy",
  description: "How Meraki Blends collects, uses, shares and protects your personal data, and how we use cookies.",
};

const sections: PolicySection[] = [
  {
    id: "who-we-are",
    title: "1. Who We Are",
    body: (
      <>
        <ul>
          <li><strong>Business Name:</strong> Meraki Blends</li>
          <li><strong>Registered State:</strong> Maharashtra, India</li>
          <li><strong>Website:</strong> merakiblends.com</li>
          <li><strong>Contact Email:</strong> <Mail /></li>
          <li><strong>Phone:</strong> <Tel /></li>
        </ul>
        <p>We are a luxury perfume brand selling fragrances through our website. This Policy applies to all users who visit our website, create an account, or purchase from us.</p>
      </>
    ),
  },
  {
    id: "information-we-collect",
    title: "2. Information We Collect",
    body: (
      <>
        <p>We collect the following categories of personal data:</p>
        <ul>
          <li><strong>Identity Data:</strong> Full name, date of birth (if provided), gender (if provided).</li>
          <li><strong>Contact Data:</strong> Email address, phone number, billing and delivery address.</li>
          <li><strong>Transaction Data:</strong> Order details, purchase history, payment confirmation references. We do not store card numbers or CVVs — all payment data is processed and held by Razorpay.</li>
          <li><strong>Technical Data:</strong> IP address, browser type, operating system, pages visited, time and date of visit, referral source.</li>
          <li><strong>Usage Data:</strong> How you interact with our website, products viewed, cart activity, and search queries.</li>
          <li><strong>Marketing Data:</strong> Your preferences for receiving communications from us and whether you have opted in.</li>
        </ul>
        <p>We collect this data when you register an account, place an order, fill in a contact or enquiry form, subscribe to our newsletter, or browse our website.</p>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "3. How We Use Your Information",
    body: (
      <>
        <p>We use your data only for the purposes for which it was collected:</p>
        <ul>
          <li>To process and fulfil your orders, including sending confirmation and delivery updates.</li>
          <li>To manage your account and provide customer support.</li>
          <li>To process payments securely via Razorpay.</li>
          <li>To send you marketing communications if you have given us explicit consent (you may withdraw consent at any time).</li>
          <li>To improve our website, products, and services through analytics.</li>
          <li>To comply with applicable Indian laws, court orders, or regulatory requirements.</li>
          <li>To prevent fraud, detect security incidents, and protect our rights.</li>
        </ul>
        <p>We do not sell, rent, or trade your personal data to third parties for their own marketing purposes.</p>
      </>
    ),
  },
  {
    id: "payment-processing",
    title: "4. Payment Processing — Razorpay",
    body: (
      <>
        <p>We use Razorpay Software Private Limited as our payment gateway. When you make a purchase, you will be redirected to or interact with Razorpay&apos;s secure checkout environment. Razorpay is PCI-DSS compliant and regulated under applicable RBI guidelines.</p>
        <p>Razorpay may collect and process your payment card details, UPI ID, net banking credentials, and transaction information. Their use of your data is governed by Razorpay&apos;s own Privacy Policy, which we encourage you to review at <Ext href="https://razorpay.com/privacy">razorpay.com/privacy</Ext>.</p>
        <p>We receive only a payment confirmation reference and transaction ID from Razorpay; we do not have access to your full card number, CVV, or bank login credentials at any time.</p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "5. Sharing Your Information",
    body: (
      <>
        <p>We share your data with trusted third parties only as necessary:</p>
        <ul>
          <li><strong>Razorpay:</strong> For payment processing.</li>
          <li><strong>Supabase:</strong> Our secure cloud database provider for storing order and account data.</li>
          <li><strong>Shipping &amp; Logistics Partners:</strong> Your name, address, and phone number are shared with courier partners for delivery.</li>
          <li><strong>WhatsApp (Meta):</strong> If you initiate contact via our WhatsApp button, your messages are governed by WhatsApp&apos;s terms.</li>
          <li><strong>Legal Authorities:</strong> Where required by law, court order, or government directive under Indian law.</li>
        </ul>
        <p>All third-party service providers are contractually bound to keep your data confidential and to use it only for the specified purpose.</p>
      </>
    ),
  },
  {
    id: "data-retention",
    title: "6. Data Retention",
    body: (
      <>
        <p>We retain your personal data for as long as necessary to fulfil the purposes for which it was collected, including for legal, accounting, and reporting requirements:</p>
        <ul>
          <li><strong>Order &amp; transaction data:</strong> 7 years (as required under the Income Tax Act, 1961 and GST laws).</li>
          <li><strong>Account data:</strong> For the duration of your account being active, plus 2 years after closure.</li>
          <li><strong>Marketing data:</strong> Until you withdraw consent or opt out.</li>
          <li><strong>Technical / log data:</strong> Up to 90 days.</li>
        </ul>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "7. Your Rights Under Indian Law",
    body: (
      <>
        <p>Under the Digital Personal Data Protection Act, 2023, you have the following rights as a Data Principal:</p>
        <ul>
          <li><strong>Right to Access:</strong> Request a summary of the personal data we hold about you.</li>
          <li><strong>Right to Correction &amp; Erasure:</strong> Request correction of inaccurate data, or deletion where processing is no longer necessary (subject to legal retention obligations).</li>
          <li><strong>Right to Grievance Redressal:</strong> Raise a complaint with our Grievance Officer (see Section 11).</li>
          <li><strong>Right to Withdraw Consent:</strong> Withdraw marketing consent at any time by emailing us or clicking &quot;Unsubscribe&quot; in any marketing email.</li>
          <li><strong>Right to Nominate:</strong> Nominate an individual to exercise these rights on your behalf in the event of your death or incapacity.</li>
        </ul>
        <p>To exercise any of these rights, contact our Grievance Officer at <Mail />. We will respond within 30 days.</p>
      </>
    ),
  },
  {
    id: "cookie-policy",
    title: "8. Cookie Policy",
    body: (
      <>
        <p>Our website uses cookies and similar tracking technologies to improve your browsing experience, analyse site traffic, and deliver relevant content.</p>
        <p>Types of cookies we use:</p>
        <ul>
          <li><strong>Strictly Necessary Cookies:</strong> Required for the website to function (e.g., session management, shopping cart). These cannot be disabled.</li>
          <li><strong>Performance / Analytics Cookies:</strong> Help us understand how visitors interact with the site (e.g., page views, error reporting). Data is aggregated and anonymous.</li>
          <li><strong>Functionality Cookies:</strong> Remember your preferences (e.g., language, saved items).</li>
          <li><strong>Marketing Cookies:</strong> Used to show you relevant advertisements. We only place these if you have consented.</li>
        </ul>
        <p>You can control cookies through your browser settings. Disabling certain cookies may affect website functionality. Continued use of our website after being notified of cookie use constitutes acceptance of strictly necessary cookies.</p>
      </>
    ),
  },
  {
    id: "data-security",
    title: "9. Data Security",
    body: (
      <>
        <p>We implement reasonable security practices and procedures as prescribed under the IT (SPDI) Rules, 2011, including:</p>
        <ul>
          <li>SSL/TLS encryption for all data in transit.</li>
          <li>Secure, access-controlled cloud infrastructure (Supabase).</li>
          <li>Role-based access controls — only authorised personnel can access customer data.</li>
          <li>Regular security reviews and vulnerability monitoring.</li>
        </ul>
        <p>While we employ commercially reasonable safeguards, no internet transmission is 100% secure. In the event of a data breach affecting your rights, we will notify you as required under applicable law.</p>
      </>
    ),
  },
  {
    id: "childrens-privacy",
    title: "10. Children's Privacy",
    body: (
      <p>Our website and products are not directed at persons under the age of 18 years. We do not knowingly collect personal data from minors. If you believe a minor has provided us with personal data, please contact our Grievance Officer immediately and we will delete such information.</p>
    ),
  },
  {
    id: "grievance-officer",
    title: "11. Grievance Officer",
    body: (
      <>
        <p>In accordance with the Information Technology Act, 2000 and the rules made thereunder, the name and contact details of our Grievance Officer are:</p>
        <ul>
          <li><strong>Name:</strong> Meraki Blends — Grievance Team</li>
          <li><strong>Designation:</strong> Grievance Officer</li>
          <li><strong>Email:</strong> <Mail /></li>
          <li><strong>Phone:</strong> <Tel /></li>
          <li><strong>Address:</strong> Maharashtra, India</li>
          <li><strong>Response Time:</strong> Within 30 days of receipt of complaint.</li>
        </ul>
        <p>If you are not satisfied with our response, you may approach the Data Protection Board of India once constituted under the DPDP Act, 2023, or the appropriate consumer forum under the Consumer Protection Act, 2019.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "12. Changes to This Policy",
    body: (
      <p>We may update this Privacy Policy from time to time to reflect changes in law, technology, or our practices. The &quot;Last updated&quot; date at the top of this page will always indicate when the latest revision was made. We encourage you to review this Policy periodically. Continued use of our website after changes are posted constitutes your acceptance of the revised Policy.</p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      title="Privacy & Cookie Policy"
      intro={<p>Meraki Blends (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is committed to protecting your privacy. This Policy explains how we collect, use, share, and safeguard your personal data in compliance with the Information Technology Act, 2000, the IT (SPDI) Rules, 2011, and the Digital Personal Data Protection Act, 2023.</p>}
      sections={sections}
    />
  );
}
