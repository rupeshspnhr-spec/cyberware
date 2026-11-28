export interface SampleMessage {
  id: string;
  label: string;
  scenario: string;
  expectedNote: string;
  text: string;
}

export interface SampleUrl {
  id: string;
  label: string;
  scenario: string;
  url: string;
}

export const SAMPLE_MESSAGES: SampleMessage[] = [
  {
    id: 'msg-kyc-phishing',
    label: 'Fake Bank KYC Warning',
    scenario: 'Account suspension threat with shortened link',
    expectedNote: 'Demonstration scam specimen',
    text: 'URGENT: Dear Customer, your bank account and netbanking will be suspended within 2 hours because your PAN KYC has expired. Update immediately at http://bit.ly/bank-kyc-update-in and verify with your OTP to avoid permanent blocking.',
  },
  {
    id: 'msg-upi-refund',
    label: 'UPI Refund / PIN Trap',
    scenario: 'Collect request disguised as cashback',
    expectedNote: 'Demonstration scam specimen',
    text: 'Congratulations! You are eligible for a Rs. 4,500 Google Pay merchant cashback refund. Open the payment request sent to your PhonePe/UPI app and enter your UPI PIN to receive the amount immediately.',
  },
  {
    id: 'msg-fake-job',
    label: 'Fake Part-Time Task Offer',
    scenario: 'WhatsApp recruitment scam with upfront deposit',
    expectedNote: 'Demonstration scam specimen',
    text: 'Hello! Part-time work from home job available. Earn Rs. 3,000 to Rs. 5,000 daily simply by liking YouTube videos and rating hotels on Google Maps. Contact HR on Telegram now. Small refundable registration fee of Rs. 999 required to activate prepaid tasks.',
  },
  {
    id: 'msg-parcel-customs',
    label: 'Courier / Authority Pressure',
    scenario: 'Customs clearance warning',
    expectedNote: 'Demonstration scam specimen',
    text: 'Final notice from Customs Department: A parcel addressed to you is held at the airport due to unpaid clearance charges. Pay Rs. 2,400 immediately via UPI or legal action will be initiated within 24 hours. Check details at https://indiapost-parcel-help.xyz/pay',
  },
  {
    id: 'msg-dataset-airtel',
    label: 'Dataset: Airtel FREE 2GB Lure',
    scenario: 'Real telecom lure from Indian threat dataset',
    expectedNote: 'Demonstration dataset spam specimen',
    text: 'CONGRATULATIONS! FREE 2GB data is yours! Claim on Airtel Thanks App Now. Hurry i.airtel.in/e/csl_ml_2GB',
  },
  {
    id: 'msg-dataset-salary-loan',
    label: 'Dataset: 75% Salary Advance Lure',
    scenario: 'Predatory finance lure from Indian threat dataset',
    expectedNote: 'Demonstration dataset spam specimen',
    text: 'This diwali let us do big savings. Get 75% off on salary withdrawals upto Rs3000. Offer valid today only. Apply now http://bit.ly/salary-advance',
  },
  {
    id: 'msg-dataset-rummy-bonus',
    label: 'Dataset: Rs.56,600 Wallet Bonus',
    scenario: 'Fake rummy gambling credit from Indian threat dataset',
    expectedNote: 'Demonstration dataset spam specimen',
    text: 'Rs.56,600 Bonus Added to your Wallet! Play Rummy Win Real Cash Daily wa.me/919876543210',
  },
  {
    id: 'msg-dataset-classic-spam',
    label: 'Dataset: FA Cup Tickets & Cash Claim',
    scenario: 'Classic SMS Spam Collection winner lure',
    expectedNote: 'Demonstration dataset spam specimen',
    text: "Free entry in 2 a wkly comp to win FA Cup final tkts 21st May 2005. Text FA to 87121 to receive entry question(std txt rate)T&C's apply 08452810075over18's",
  },
  {
    id: 'msg-benign-sample',
    label: 'Normal Routine Message',
    scenario: 'Low-risk comparison example',
    expectedNote: 'Demonstration benign specimen',
    text: 'Hi Rohan, the project review meeting is scheduled for Thursday at 11:00 AM in Seminar Hall 2. Please bring the printed system architecture diagram and updated notes.',
  },
];

export const SAMPLE_URLS: SampleUrl[] = [
  {
    id: 'url-lookalike-bank',
    label: 'Misspelled Bank KYC Link',
    scenario: 'Brand impersonation + risky TLD',
    url: 'http://sbi-kyc-verify-account.xyz/update-pan/login',
  },
  {
    id: 'url-ip-host',
    label: 'Raw IP Login Address',
    scenario: 'Numeric IP instead of domain',
    url: 'http://185.214.92.14:8080/netbanking/verify-kyc',
  },
  {
    id: 'url-shortener',
    label: 'Shortened Redirect URL',
    scenario: 'Hidden final destination',
    url: 'https://bit.ly/claim-upi-reward-2026',
  },
  {
    id: 'url-subdomains',
    label: 'Nested Subdomain Lure',
    scenario: 'Excessive subdomains masking root domain',
    url: 'https://secure.login.hdfcbank.verify.customer-portal-help.top/auth?session=9832',
  },
  {
    id: 'url-official-portal',
    label: 'Official Gov.in Portal',
    scenario: 'Baseline comparison example',
    url: 'https://cybercrime.gov.in/',
  },
  {
    id: 'url-dataset-phishing',
    label: 'Dataset Phishing: br-icloud.com.br',
    scenario: 'Trained sample from 651k dataset',
    url: 'http://br-icloud.com.br/login/apple-id',
  },
  {
    id: 'url-dataset-defacement',
    label: 'Dataset Defacement Specimen',
    scenario: 'Trained sample from 651k dataset',
    url: 'http://www.garage-pirenne.be/index.php?option=com_content&view=article&id=70',
  },
];
