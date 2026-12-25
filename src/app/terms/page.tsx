import type { Metadata } from "next";
import { PolicyPage, type PolicySection } from "@/components/policy/PolicyPage";
import { In, Mail, Tel } from "@/components/policy/links";

/*
 * Full text as on the site today (brief, Appendix A). Reproduced verbatim.
 * Client to confirm: phone +91 98229 15750 and support hours 10:00 AM – 6:00 PM (brief, part 6).
 */

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms and conditions for using the Meraki Blends website and buying our products.",
};

const sections: PolicySection[] = [
  {
    id: "about-acceptance",
    title: "1. About Us & Acceptance of Terms",
    body: (
      <>
        <p>These Terms and Conditions (&quot;Terms&quot;) govern your use of the website located at merakiblends.com (&quot;Website&quot;) and your purchase of products from Meraki Blends, a luxury fragrance brand based in Maharashtra, India.</p>
        <p>By browsing the Website, creating an account, or placing an order, you confirm that you have read, understood, and agree to these Terms, our <In href="/privacy-policy">Privacy Policy</In>, and our <In href="/refund-policy">Refund &amp; Return Policy</In>.</p>
        <p>We reserve the right to update these Terms at any time. Continued use of the Website after changes are posted constitutes acceptance of the revised Terms.</p>
      </>
    ),
  },
  {
    id: "eligibility",
    title: "2. Eligibility",
    body: (
      <>
        <p>You must be at least 18 years of age to use this Website and place orders. By using the Website, you represent and warrant that you are 18 or older and legally capable of entering into binding contracts under the Indian Contract Act, 1872.</p>
        <p>Access to and use of this Website is available only to persons who can form legally binding contracts under applicable law. If you are a minor (under 18), you may use the Website only under the supervision of a parent or legal guardian who agrees to be bound by these Terms.</p>
      </>
    ),
  },
  {
    id: "account-registration",
    title: "3. Account Registration",
    body: (
      <>
        <p>Certain features (such as checkout, order tracking, and purchase history) require you to create an account. You agree to:</p>
        <ul>
          <li>Provide accurate, current, and complete information during registration.</li>
          <li>Maintain and promptly update your account information.</li>
          <li>Keep your password confidential and not share it with any third party. You are responsible for all activities that occur under your account.</li>
          <li>Notify us immediately at <Mail /> if you suspect any unauthorised use of your account.</li>
        </ul>
        <p>We reserve the right to suspend or terminate accounts that are found to be in violation of these Terms or that contain inaccurate information.</p>
      </>
    ),
  },
  {
    id: "products-pricing",
    title: "4. Products & Pricing",
    body: (
      <>
        <p><strong>Product Descriptions:</strong> We make every effort to display product descriptions, images, and specifications accurately. However, we do not warrant that product descriptions are entirely error-free. Colour rendering may vary depending on your device&apos;s display settings.</p>
        <p><strong>Pricing:</strong> All prices are displayed in Indian Rupees (₹) and are inclusive of applicable taxes (GST) unless otherwise stated. Prices are subject to change without notice. The price applicable to your order is the price at the time of placing the order and confirmed in your order confirmation email.</p>
        <p><strong>Availability:</strong> All products are subject to availability. We reserve the right to limit quantities or discontinue products without notice.</p>
        <p><strong>Pricing Errors:</strong> In the event of a pricing error, we will notify you before processing your order and give you the option to proceed at the correct price or cancel.</p>
      </>
    ),
  },
  {
    id: "orders-contract",
    title: "5. Orders & Contract Formation",
    body: (
      <>
        <p>Placing an order on our Website constitutes an offer to purchase the selected products. A legally binding contract between you and Meraki Blends is formed only when we send you an Order Confirmation email confirming that your order has been accepted and payment processed.</p>
        <p>We reserve the right to refuse or cancel any order at our sole discretion, including in cases of:</p>
        <ul>
          <li>Suspected fraud or misuse.</li>
          <li>Inaccurate product or pricing information on our Website.</li>
          <li>Payment failure or declined transactions.</li>
          <li>Inability to deliver to the specified address.</li>
          <li>Unusually large or bulk orders that may indicate commercial resale intent.</li>
        </ul>
        <p>In the event of order cancellation by us, a full refund will be issued to your original payment method.</p>
      </>
    ),
  },
  {
    id: "payment-terms",
    title: "6. Payment Terms",
    body: (
      <>
        <p>We accept payments via the methods made available at checkout, currently processed through Razorpay (including credit/debit cards, UPI, net banking, EMI, and wallets).</p>
        <p>By providing payment information, you authorise us to charge the applicable amount to your chosen payment method. All transactions are conducted over secure, encrypted connections.</p>
        <p>We do not store your complete payment card details. All payment data is handled by Razorpay in accordance with PCI-DSS standards and applicable RBI regulations.</p>
        <p>In case of failed transactions where your account is debited but an order is not confirmed, please contact us at <Mail />. Refunds in such cases will be processed within 5–7 business days.</p>
      </>
    ),
  },
  {
    id: "shipping-delivery",
    title: "7. Shipping & Delivery",
    body: (
      <>
        <p>Please refer to our <In href="/refund-policy">Refund &amp; Return Policy</In> for full details on shipping timelines, charges, and delivery conditions.</p>
        <p>Risk of loss and title for products pass to you upon delivery by our logistics partner to the delivery address you specified. We are not responsible for delays caused by courier partners, natural calamities, strikes, or circumstances beyond our reasonable control (force majeure).</p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    title: "8. Intellectual Property",
    body: (
      <>
        <p>All content on this Website — including but not limited to text, graphics, photographs, logos, product names, fragrance names, bottle designs, brand identity, audio, video, and software — is the exclusive property of Meraki Blends and is protected under applicable Indian intellectual property laws, including the Copyright Act, 1957 and the Trade Marks Act, 1999.</p>
        <p>You may not reproduce, distribute, modify, create derivative works from, publicly display, or exploit any content from this Website for commercial purposes without our prior written consent.</p>
        <p>You are granted a limited, non-exclusive, non-transferable, revocable licence to access and use this Website for personal, non-commercial purposes only.</p>
      </>
    ),
  },
  {
    id: "user-conduct",
    title: "9. User Conduct",
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>Use the Website for any unlawful purpose or in violation of any applicable law.</li>
          <li>Attempt to gain unauthorised access to any part of the Website or our systems.</li>
          <li>Upload or transmit malicious code, viruses, or disruptive material.</li>
          <li>Impersonate any person or entity or misrepresent your affiliation with any person or entity.</li>
          <li>Engage in scraping, data mining, or any automated data collection without our written consent.</li>
          <li>Post or submit false, misleading, or defamatory reviews, comments, or content.</li>
          <li>Resell or commercially exploit our products or Website content without authorisation.</li>
        </ul>
      </>
    ),
  },
  {
    id: "disclaimers-liability",
    title: "10. Disclaimers & Limitation of Liability",
    body: (
      <>
        <p>The Website and its content are provided on an &quot;as is&quot; and &quot;as available&quot; basis without any warranties of any kind, express or implied, to the fullest extent permissible under applicable law.</p>
        <p>We do not warrant that the Website will be uninterrupted, error-free, or free of viruses. Fragrance descriptions, including scent notes and longevity, are indicative — individual perception of scent may vary based on skin chemistry, body temperature, and other personal factors.</p>
        <p>To the maximum extent permitted by law, Meraki Blends shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Website or products, including loss of profits, data, goodwill, or business opportunities.</p>
        <p>Our total liability to you for any claims arising from your use of the Website or purchase of products shall not exceed the amount paid by you for the specific product giving rise to the claim.</p>
        <p>Nothing in these Terms limits our liability for death or personal injury caused by our negligence, or for any other liability that cannot be excluded under Indian law.</p>
      </>
    ),
  },
  {
    id: "governing-law",
    title: "11. Governing Law & Dispute Resolution",
    body: (
      <>
        <p>These Terms shall be governed by and construed in accordance with the laws of India. Any dispute arising out of or in connection with these Terms, including any questions regarding existence, validity, or termination, shall be subject to the exclusive jurisdiction of the courts located in Maharashtra, India.</p>
        <p>Before initiating legal proceedings, you agree to first attempt to resolve any dispute informally by contacting us at <Mail />. We will make reasonable efforts to resolve your complaint within 30 days.</p>
        <p>Consumers may also approach the appropriate consumer forum or the National Consumer Disputes Redressal Commission (NCDRC) as provided under the Consumer Protection Act, 2019.</p>
      </>
    ),
  },
  {
    id: "force-majeure",
    title: "12. Force Majeure",
    body: (
      <p>Meraki Blends shall not be liable for any delay or failure to perform our obligations under these Terms where such delay or failure results from events beyond our reasonable control, including acts of God, natural disasters, pandemic, government actions, strikes, power failures, or disruptions to internet services or third-party logistics networks.</p>
    ),
  },
  {
    id: "contact-us",
    title: "13. Contact Us",
    body: (
      <>
        <p>For any queries regarding these Terms, please contact:</p>
        <address className="not-italic leading-relaxed text-ink-soft">
          <strong>Meraki Blends</strong><br />
          Maharashtra, India<br />
          Email: <Mail /><br />
          Phone: <Tel /><br />
          Business Hours: Monday – Saturday, 10:00 AM – 6:00 PM IST
        </address>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms & Conditions"
      intro={<p>Please read these Terms and Conditions carefully before using the Meraki Blends website or placing an order. By accessing our website or purchasing our products, you agree to be bound by these Terms.</p>}
      sections={sections}
    />
  );
}
