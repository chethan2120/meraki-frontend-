import type { Metadata } from "next";
import { PolicyPage, type PolicySection } from "@/components/policy/PolicyPage";
import { Mail, Tel } from "@/components/policy/links";

/*
 * Full text as on the site today (brief, Appendix A). Reproduced verbatim.
 * Client to confirm: phone +91 98229 15750 and support hours 10:00 AM – 6:00 PM (brief, part 6).
 */

export const metadata: Metadata = {
  title: "Refund & Return Policy",
  description: "Meraki Blends refund, return, cancellation, exchange and shipping policy.",
};

const sections: PolicySection[] = [
  {
    id: "order-cancellation",
    title: "1. Order Cancellation",
    body: (
      <>
        <p><strong>Before Dispatch:</strong> You may cancel your order within 24 hours of placing it, provided it has not yet been dispatched. Contact us immediately at <Mail /> or <Tel /> with your order number.</p>
        <p><strong>After Dispatch:</strong> Once an order has been dispatched, it cannot be cancelled. You may initiate a return after delivery as per our Return Policy below.</p>
        <p><strong>Custom / Personalised Orders:</strong> Orders placed for customised or personalised fragrances cannot be cancelled once production has commenced, as these are made specifically for you.</p>
      </>
    ),
  },
  {
    id: "return-eligibility",
    title: "2. Return Eligibility",
    body: (
      <>
        <p>We accept returns within 7 calendar days of the delivery date, subject to the following conditions:</p>
        <ul>
          <li>The product must be unused, unopened, and in its original sealed packaging with all tags, seals, and accessories intact.</li>
          <li>The outer box, bottle, and any accompanying gift packaging must be undamaged and in resalable condition.</li>
          <li>You must provide proof of purchase (order confirmation email or invoice).</li>
          <li>The return must be initiated by contacting us at <Mail /> before sending the product back.</li>
        </ul>
        <p><strong>Note:</strong> Due to hygiene and safety regulations applicable to personal care and fragrance products, we are unable to accept returns of opened, used, or partially used products, except in the case of manufacturing defects or damage during transit.</p>
      </>
    ),
  },
  {
    id: "non-returnable-items",
    title: "3. Non-Returnable Items",
    body: (
      <>
        <p>The following items are not eligible for return or refund:</p>
        <ul>
          <li>Products that have been opened, used, or tested (beyond inspection).</li>
          <li>Products with broken seals not attributable to transit damage.</li>
          <li>Gift cards, vouchers, or promotional credits.</li>
          <li>Customised or personalised fragrance products.</li>
          <li>Sale or clearance items marked as final sale.</li>
          <li>Products purchased during special promotions where return exclusions were explicitly stated at the time of purchase.</li>
        </ul>
      </>
    ),
  },
  {
    id: "damaged-defective-incorrect",
    title: "4. Damaged, Defective, or Incorrect Items",
    body: (
      <>
        <p>If you receive a product that is damaged during transit, defective, or incorrect (different from what you ordered), please notify us within 48 hours of delivery by:</p>
        <ul>
          <li>Emailing <Mail /> with your order number.</li>
          <li>Attaching clear photographs of the damaged/defective product and the outer packaging, showing the damage clearly.</li>
        </ul>
        <p>Upon verification, we will offer you a choice of:</p>
        <ul>
          <li>A replacement of the same product (subject to availability), or</li>
          <li>A full refund to your original payment method.</li>
        </ul>
        <p>In such cases, return shipping costs will be borne by Meraki Blends.</p>
      </>
    ),
  },
  {
    id: "how-to-initiate-a-return",
    title: "5. How to Initiate a Return",
    body: (
      <>
        <p>Follow these steps to return an eligible product:</p>
        <ul>
          <li>Email <Mail /> with your order number, reason for return, and photographs of the product.</li>
          <li>Our team will review your request within 2–3 business days and send you a Return Merchandise Authorisation (RMA) confirmation if approved.</li>
          <li>Carefully pack the product in its original packaging and ship it to the address provided in the RMA email. Do not send products back without an approved RMA — unapproved returns will not be processed.</li>
          <li>Share the return tracking number with us once dispatched.</li>
        </ul>
        <p><strong>Return Shipping Cost:</strong> Unless the return is due to our error (damaged, defective, or wrong item), return shipping charges are to be borne by the customer. We recommend using a trackable courier service as we are not responsible for items lost in transit.</p>
      </>
    ),
  },
  {
    id: "refund-process-timeline",
    title: "6. Refund Process & Timeline",
    body: (
      <>
        <p>Once we receive and inspect the returned product, we will notify you of the refund approval or rejection within 3–5 business days.</p>
        <p>If approved, your refund will be initiated to your original payment method:</p>
        <ul>
          <li><strong>Credit/Debit Card:</strong> 5–7 business days from refund initiation (as per RBI guidelines and your bank&apos;s processing time).</li>
          <li><strong>UPI / Net Banking:</strong> 3–5 business days.</li>
          <li><strong>Wallet / EMI:</strong> Per the payment provider&apos;s terms; typically 5–7 business days.</li>
          <li><strong>Store Credit (optional):</strong> Instantly credited to your Meraki Blends account if you prefer this option.</li>
        </ul>
        <p>Shipping charges paid at the time of original purchase are non-refundable unless the return is due to our error.</p>
      </>
    ),
  },
  {
    id: "exchange-policy",
    title: "7. Exchange Policy",
    body: (
      <p>We offer exchanges for products of equal or higher value (with the difference to be paid by the customer) within the 7-day return window, subject to the same eligibility conditions as returns. Exchanges are subject to product availability. Contact us at <Mail /> to initiate an exchange.</p>
    ),
  },
  {
    id: "shipping-delivery-policy",
    title: "8. Shipping & Delivery Policy",
    body: (
      <>
        <p><strong>Processing Time:</strong> Orders are typically processed within 1–3 business days (excluding Sundays and public holidays).</p>
        <p><strong>Delivery Time:</strong> Standard delivery across India takes 5–7 business days after dispatch. Remote areas may take longer.</p>
        <p><strong>Shipping Charges:</strong> Free shipping is offered on orders above a specified threshold (displayed at checkout). Otherwise, a flat shipping fee applies.</p>
        <p><strong>Tracking:</strong> A tracking number will be emailed to you upon dispatch. Please allow 24 hours for tracking to activate on the courier&apos;s website.</p>
        <p>Meraki Blends currently delivers only within India. International shipping is not available at this time.</p>
      </>
    ),
  },
  {
    id: "contact",
    title: "9. Contact for Return & Refund Queries",
    body: (
      <>
        <ul>
          <li><strong>Email:</strong> <Mail /></li>
          <li><strong>Phone / WhatsApp:</strong> <Tel /></li>
          <li><strong>Business Hours:</strong> Monday – Saturday, 10:00 AM – 6:00 PM IST</li>
          <li><strong>Response Time:</strong> Within 2 business days.</li>
        </ul>
        <p>If you are unsatisfied with our resolution, you may file a complaint with the appropriate consumer forum under the Consumer Protection Act, 2019 or approach the National Consumer Helpline (NCH) at <Tel n="1800-11-4000" />.</p>
      </>
    ),
  },
];

export default function RefundPolicyPage() {
  return (
    <PolicyPage
      title="Refund & Return Policy"
      intro={<p>We want you to love every Meraki Blends purchase. This Policy is formulated in accordance with the Consumer Protection Act, 2019 and the Consumer Protection (E-Commerce) Rules, 2020.</p>}
      sections={sections}
    />
  );
}
