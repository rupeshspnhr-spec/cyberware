import type { SafetyTip } from '../types/cyberaware';

export const SAFETY_TIPS: SafetyTip[] = [
  {
    id: 'tip-upi-pin-receive',
    title: 'Never enter your UPI PIN to receive money',
    category: 'Payments & UPI',
    summary:
      'Your UPI PIN is only required when money leaves your bank account. Scanning a QR code or entering a PIN will never credit a refund, prize, or buyer payment.',
    actionableStep:
      'If a buyer or caller asks you to approve a "collect request" or enter your PIN to get paid, decline immediately.',
  },
  {
    id: 'tip-never-share-otp',
    title: 'Treat every OTP like your ATM PIN',
    category: 'Accounts & Passwords',
    summary:
      'One-Time Passwords authorise bank debits, UPI registrations, and account logins. No bank official, courier partner, or customer support agent needs your OTP.',
    actionableStep:
      'Always read the full SMS text before using an OTP—check the amount and purpose mentioned inside the message.',
  },
  {
    id: 'tip-verify-payment-independently',
    title: 'Verify payment requests on a separate channel',
    category: 'Payments & UPI',
    summary:
      'Scammers hijack WhatsApp or social accounts and message contacts asking for urgent UPI transfers from a "new number" or during an emergency.',
    actionableStep:
      'Call the person on their previously saved phone number before transferring any money, no matter how urgent the message sounds.',
  },
  {
    id: 'tip-avoid-unknown-links',
    title: 'Open official apps directly instead of clicking SMS links',
    category: 'Messages & Links',
    summary:
      'Fake KYC, electricity disconnection, and parcel delivery texts rely on shortened or lookalike URLs that open convincing fake login pages.',
    actionableStep:
      'Close the message and open your bank, utility, or courier app manually from your home screen to check for real alerts.',
  },
  {
    id: 'tip-enable-2fa',
    title: 'Turn on Two-Factor Authentication (2FA) on primary accounts',
    category: 'Accounts & Passwords',
    summary:
      'Even if a password is leaked in a data breach, 2FA blocks attackers from signing into your email, WhatsApp, or banking profiles.',
    actionableStep:
      'Enable 2-Step Verification PIN inside WhatsApp and authenticator-app 2FA on your primary email account today.',
  },
  {
    id: 'tip-unique-passwords',
    title: 'Use unique passphrases for banking and email accounts',
    category: 'Accounts & Passwords',
    summary:
      'Reusing one password across shopping sites and banking apps lets attackers unlock multiple accounts from a single breach.',
    actionableStep:
      'Create a distinct 12+ character passphrase for your email and financial logins, and never store passwords in plain chat drafts.',
  },
  {
    id: 'tip-verify-job-offers',
    title: 'Never pay a registration or security fee for a job offer',
    category: 'Jobs & Offers',
    summary:
      'Legitimate employers do not charge candidates upfront fees for interview slots, offer letters, laptop deposits, or prepaid online tasks.',
    actionableStep:
      'Verify every recruitment email against the company’s official careers portal and official corporate email domain.',
  },
  {
    id: 'tip-no-screen-share',
    title: 'Refuse requests to install screen-sharing apps for support',
    category: 'Messages & Links',
    summary:
      'Fraudulent "support agents" ask victims to install remote desktop apps so they can watch OTPs and banking screens in real time.',
    actionableStep:
      'Uninstall unknown remote-access apps and end the call immediately if any helpline asks you to share your screen.',
  },
  {
    id: 'tip-check-customer-care',
    title: 'Never trust customer care numbers found in random search snippets',
    category: 'Messages & Links',
    summary:
      'Scammers plant fake helpline numbers in online listings and social media comments so distressed users call them directly.',
    actionableStep:
      'Only use customer support numbers printed on the back of your bank card or listed inside the verified app.',
  },
  {
    id: 'tip-upi-limits',
    title: 'Set daily transaction limits on UPI and debit cards',
    category: 'Payments & UPI',
    summary:
      'Lowering your daily transfer cap and disabling unused international or tap-to-pay card controls limits potential damage if credentials are exposed.',
    actionableStep:
      'Open your bank’s mobile app card-controls menu and turn off online or international transactions you do not regularly use.',
  },
  {
    id: 'tip-no-digital-arrest',
    title: 'Police and courts never conduct "digital arrests" over video calls',
    category: 'Messages & Links',
    summary:
      'Callers posing as police, customs, or telecom officials claiming a parcel or SIM is linked to a crime and demanding video-call isolation or "verification transfers" are scammers.',
    actionableStep:
      'Disconnect the call calmly and verify directly with your local police station or call 1930 if money was demanded.',
  },
  {
    id: 'tip-aadhaar-biometric-lock',
    title: 'Lock your Aadhaar biometrics when not actively needed',
    category: 'Accounts & Passwords',
    summary:
      'Locking biometrics via the official UIDAI portal prevents unauthorised fingerprint-based Aadhaar Enabled Payment System (AePS) withdrawals.',
    actionableStep:
      'Keep Aadhaar biometrics locked by default and temporarily unlock them only for a genuine verification.',
  },
  {
    id: 'tip-shopping-cod-check',
    title: 'Verify unfamiliar online stores before making prepaid orders',
    category: 'Jobs & Offers',
    summary:
      'Fraudulent social media ads advertise branded electronics or clothing at 70–80% off and collect prepaid UPI transfers without delivering genuine goods.',
    actionableStep:
      'Check domain age, independent customer reviews, physical return address, and avoid paying personal UPI IDs for retail stores.',
  },
  {
    id: 'tip-preserve-evidence',
    title: 'Take screenshots before blocking a scammer if money was lost',
    category: 'Payments & UPI',
    summary:
      'Transaction IDs (UTR), phone numbers, UPI IDs, and chat screenshots are crucial when filing a 1930 or cybercrime.gov.in report.',
    actionableStep:
      'Save clear screenshots and bank SMS alerts immediately, then report within the first hour to maximise fund-freeze chances.',
  },
];

export function getDailyTip(date: Date = new Date()): SafetyTip {
  const daySeed =
    date.getFullYear() * 366 + date.getMonth() * 31 + date.getDate();
  return SAFETY_TIPS[daySeed % SAFETY_TIPS.length];
}
