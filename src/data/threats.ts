import type { ThreatCategory } from '../types/cyberaware';

export const THREAT_CATEGORIES: ThreatCategory[] = [
  {
    id: 'phishing-attacks',
    number: '01',
    title: 'Phishing Attacks',
    shortTitle: 'Phishing',
    summary:
      'Deceptive SMS, WhatsApp messages, or emails disguised as trusted banks, couriers, or service providers to steal login credentials and financial details.',
    targetGroup: 'All internet users',
    whatIsIt:
      'Phishing is a cybercrime in which attackers send fraudulent messages that mimic legitimate organisations—such as banks, utility boards, courier services, or tax portals—to trick people into clicking malicious links and entering passwords, card numbers, or OTPs on lookalike websites.',
    howItHappens: [
      'The attacker registers a domain that looks similar to a familiar organisation or hides the destination behind a shortened link.',
      'A message is sent via SMS, WhatsApp, or email claiming an urgent problem—such as a held parcel, an unpaid electricity bill, or a suspicious login.',
      'When the recipient clicks the link, a convincing imitation webpage asks them to sign in or enter card details and an OTP.',
      'The moment the user submits the form, the attacker captures the credentials and uses them on the real service.',
    ],
    warningSigns: [
      'Urgent threats of disconnection, account closure, or legal penalty within hours.',
      'Web links that use shortened URLs (such as bit.ly) or unfamiliar extensions (.xyz, .top, .click) instead of the organisation’s official domain.',
      'Generic greetings ("Dear Customer") paired with awkward spelling or unusual sender numbers.',
      'A webpage asking for full debit/credit card numbers, CVV, PIN, or netbanking passwords right after clicking an unsolicited link.',
    ],
    realisticExample: {
      channel: 'SMS Message',
      senderLabel: 'Unknown 10-digit mobile number',
      messageText:
        'Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM because last month’s bill was not updated. Immediately verify payment at http://bescom-bill-update.xyz/pay or call 98XXXXXX12.',
      breakdown:
        'Scammers send bulk utility-disconnection alerts from ordinary personal mobile numbers and direct victims to lookalike domains or fake "support" numbers, where they either harvest card details or push victims to install screen-sharing apps.',
    },
    howToIdentify: [
      'Inspect the root domain carefully—look at the text immediately before ".com", ".in", or ".gov.in", not the reassuring words placed in front of it.',
      'Check whether the message arrived from an official short code or a random 10-digit personal mobile number.',
      'Open the official app or website independently via your own bookmark to see if any real alert exists in your account.',
    ],
    howToPrevent: [
      'Never click links inside unexpected SMS, WhatsApp, or email warnings about bills, parcels, or bank accounts.',
      'Use CyberAware’s URL Safety Checker to inspect unfamiliar links without opening them.',
      'Turn on two-factor authentication (2FA) and use a browser that warns about known deceptive sites.',
    ],
    ifVictim: [
      'Disconnect from the suspicious page immediately and do not enter any further codes.',
      'If you entered a password, change it immediately on the real website—and on any other account where you reused that password.',
      'If you entered card or banking details, call your bank right away to block the card/account and dial 1930 if money was debited.',
    ],
  },
  {
    id: 'upi-payment-fraud',
    number: '02',
    title: 'UPI & Payment Fraud',
    shortTitle: 'UPI & Payments',
    summary:
      'Scams that trick users into approving UPI collect requests, scanning deceptive QR codes, or entering their UPI PIN under the false promise of receiving money.',
    targetGroup: 'UPI users, online sellers & small businesses',
    whatIsIt:
      'UPI and digital payment fraud exploits misunderstandings about how Unified Payments Interface (UPI) requests work on apps such as Google Pay, PhonePe, Paytm, or BHIM. Note: These legitimate payment apps are widely used safely; fraudsters abuse social engineering to confuse users into authorising outgoing transfers while believing they are receiving funds.',
    howItHappens: [
      'A scammer contacts someone selling an item on a classifieds site, or poses as a customer-care agent offering a refund or cashback.',
      'Instead of sending money, the scammer sends a UPI "Collect / Pay Request" or a WhatsApp QR code.',
      'They claim you must tap "Pay", scan the QR code, or enter your UPI PIN to "accept" or "verify" the incoming transfer.',
      'Entering the UPI PIN actually debits the amount from your bank account directly to the scammer.',
    ],
    warningSigns: [
      'Someone claiming you need to scan a QR code or enter your UPI PIN to receive a refund, prize, or payment.',
      'A "buyer" who agrees to pay immediately without inspecting an item and pushes you to act quickly on a phone call.',
      'Payment notifications that read "Pay" or "Approve Request" when you are expecting to receive money.',
      'Fake payment screenshots sent on WhatsApp showing a "credited" amount that does not appear in your own bank SMS or UPI transaction history.',
    ],
    realisticExample: {
      channel: 'Phone Call + UPI App',
      senderLabel: 'Caller posing as an online marketplace buyer',
      messageText:
        '"I am sending Rs. 12,000 for your study table via UPI right now. Because this is a merchant account, I have sent you a QR code on WhatsApp—just scan it in Google Pay or PhonePe and enter your UPI PIN so the money enters your bank."',
      breakdown:
        'There is no such rule for merchant accounts. Receiving money on UPI requires only your UPI ID or mobile number—never scanning a QR code and never entering your UPI PIN.',
    },
    howToIdentify: [
      'Read the exact action wording on your UPI screen: receiving money requires zero PIN entry.',
      'Always verify incoming payments by checking your own bank balance or official UPI transaction history—never trust a screenshot sent by a stranger.',
      'Be wary of any caller who stays on the line pressuring you to tap buttons quickly.',
    ],
    howToPrevent: [
      'Memorise the golden rule: UPI PIN = Money Going OUT. Never enter your PIN to receive funds.',
      'Decline and block unexpected UPI collect requests inside your payment app.',
      'Set a conservative daily UPI transfer limit through your bank if you do not make large transfers regularly.',
    ],
    ifVictim: [
      'Report the unauthorised transaction immediately inside your UPI app and call your bank’s fraud helpline.',
      'Call the National Cyber Financial Fraud Helpline 1930 within the first hour with your UTR / transaction reference number.',
      'File a formal report at https://cybercrime.gov.in/ and save screenshots of the chat, phone number, and UPI ID.',
    ],
  },
  {
    id: 'otp-theft',
    number: '03',
    title: 'OTP Theft',
    shortTitle: 'OTP Theft',
    summary:
      'Manipulative calls or messages designed to coax victims into reading out or forwarding One-Time Passwords that authorise debits or account takeovers.',
    targetGroup: 'Senior citizens, families & everyday mobile users',
    whatIsIt:
      'OTP theft occurs when a fraudster initiates a bank transaction, card payment, SIM swap, or WhatsApp login using your phone number or leaked details, and then tricks you into sharing the One-Time Password (OTP) sent to your device.',
    howItHappens: [
      'The attacker poses as a courier agent ("share OTP to cancel/reschedule delivery"), a bank executive ("share OTP to stop a fraudulent charge"), or a friend who claims they accidentally sent their code to your number.',
      'Meanwhile, an authentic OTP arrives on your phone from your bank, payment wallet, or WhatsApp.',
      'If you read out or forward the digits, the attacker completes the debit or takes over your account within seconds.',
    ],
    warningSigns: [
      'Anyone asking for a 4-digit or 6-digit code over a phone call, SMS, or WhatsApp chat.',
      'Claims that sharing an OTP will "cancel a wrong transaction" or "block a scammer".',
      'Unexpected OTP messages arriving when you did not initiate a login, purchase, or delivery.',
      'Callers rushing you so you do not read the full SMS message explaining what the OTP is for.',
    ],
    realisticExample: {
      channel: 'Voice Call',
      senderLabel: 'Caller claiming to be from a bank fraud desk',
      messageText:
        '"Sir, someone is trying to debit Rs. 24,999 from your debit card right now. To block this transaction immediately, tell me the 6-digit cancellation code that just arrived on your phone."',
      breakdown:
        'The SMS arriving on the victim’s phone is actually the authorisation OTP for that exact Rs. 24,999 payment. Banks never need your OTP to block a card or stop a fraudulent transaction.',
    },
    howToIdentify: [
      'Read the entire SMS text carefully—banks always print the transaction amount and merchant name next to the OTP.',
      'Treat every request for an OTP by another human as an immediate red flag, regardless of the story.',
    ],
    howToPrevent: [
      'Never share an OTP with anyone—even if they know your name, partial card number, or address.',
      'Enable 2-Step Verification on WhatsApp so an attacker cannot hijack your chat account even with a leaked SMS code.',
      'Educate elderly family members that hanging up on callers who ask for codes is always the safest response.',
    ],
    ifVictim: [
      'Call your bank immediately to freeze your card, UPI, and netbanking access.',
      'Dial 1930 immediately if money has been debited, and submit transaction details on https://cybercrime.gov.in/.',
      'If a WhatsApp or email verification code was shared, immediately re-verify your account and alert contacts not to send money to messages from your profile.',
    ],
  },
  {
    id: 'fake-job-offers',
    number: '04',
    title: 'Fake Job Offers',
    shortTitle: 'Fake Jobs',
    summary:
      'Fraudulent work-from-home offers, paid "like/review" task schemes on Telegram/WhatsApp, and fake corporate interviews demanding upfront fees.',
    targetGroup: 'College students, fresh graduates & job seekers',
    whatIsIt:
      'Fake job scams target students and job seekers with promises of effortless high daily earnings or prestigious corporate roles—then extract money through "registration fees", "laptop deposits", or escalating "prepaid tasks".',
    howItHappens: [
      'Task scams start with an unsolicited WhatsApp message offering Rs. 150–500 to like YouTube videos or rate hotels. They pay a tiny initial sum to build trust.',
      'Next, the victim is moved to a Telegram group and asked to deposit larger "prepaid merchant tasks" (Rs. 2,000, Rs. 10,000, Rs. 50,000) with promises of 30% bonus returns.',
      'When the victim tries to withdraw their balance, the scammers demand more money for "credit score errors" or "tax clearance" and eventually disappear.',
      'In fake recruitment scams, scammers impersonate major IT or corporate HR teams using free email domains (e.g., Gmail) and demand fees for interviews, background checks, or equipment.',
    ],
    warningSigns: [
      'Unsolicited job messages on WhatsApp or Telegram promising Rs. 2,000–8,000 daily for simple clicks or reviews.',
      'Requests to pay any money upfront—registration fee, security deposit, document verification fee, or prepaid task amount.',
      'Interview invitations sent from free email providers (like @gmail.com) rather than an official corporate domain.',
      'Instant selection without a proper technical or HR interview.',
    ],
    realisticExample: {
      channel: 'WhatsApp Message',
      senderLabel: 'Unknown international or personal number',
      messageText:
        'Hello, I am HR from a digital marketing agency. Work part-time 30 mins/day from home and earn Rs. 3,000–6,000 daily by rating Google Maps places. No experience needed. Message our receptionist on Telegram to claim your Rs. 200 welcome bonus.',
      breakdown:
        'Paying Rs. 150–200 initially is a deliberate bait tactic used in prepaid task scams to make victims trust the Telegram group before convincing them to transfer tens of thousands of rupees.',
    },
    howToIdentify: [
      'Ask one simple question: Why would a legitimate employer ask you to transfer money in order to earn a salary?',
      'Verify any corporate job offer on the company’s official careers website and check the recruiter’s official email domain.',
    ],
    howToPrevent: [
      'Never pay a fee, deposit, or "prepaid task" amount to secure a job or unlock earnings.',
      'Do not share Aadhaar, PAN scans, or bank details with unverified recruiters on messaging apps.',
      'Block and report unsolicited WhatsApp/Telegram part-time task messages immediately.',
    ],
    ifVictim: [
      'Stop sending any further money immediately—scammers will never release trapped funds even if you pay "one last fee".',
      'Save all Telegram/WhatsApp usernames, group screenshots, bank account numbers, and UPI transaction IDs.',
      'Report immediately to 1930 and https://cybercrime.gov.in/, and inform your bank if you shared account credentials.',
    ],
  },
  {
    id: 'social-media-impersonation',
    number: '05',
    title: 'Social Media Impersonation',
    shortTitle: 'Impersonation',
    summary:
      'Cloned or hijacked WhatsApp, Instagram, and Facebook profiles posing as friends, colleagues, or family members requesting urgent financial help.',
    targetGroup: 'Families, students & working professionals',
    whatIsIt:
      'Social media impersonation happens when attackers either copy a person’s profile photo and name to create a duplicate account, or hijack their real account, and then message their contacts asking for an emergency money transfer.',
    howItHappens: [
      'Attackers download a public profile picture from Instagram, Facebook, LinkedIn, or WhatsApp and set up a lookalike account or use a different mobile number.',
      'They message friends, relatives, or junior employees claiming a medical emergency, a stuck UPI limit, or an urgent gift-card purchase.',
      'They ask the recipient to transfer money to a "friend’s" or "hospital’s" UPI ID and promise to return it the same evening.',
    ],
    warningSigns: [
      'A message from a familiar name/photo using a new phone number or a slightly altered username (extra dot or underscore).',
      'An unusually urgent request for money with excuses why they cannot take a voice call ("in a meeting", "phone speaker broken", "at the hospital").',
      'The UPI account name displayed in your payment app belongs to a completely different stranger.',
    ],
    realisticExample: {
      channel: 'WhatsApp Message',
      senderLabel: 'Unknown number displaying your college friend’s photo',
      messageText:
        'Hey, my main UPI app is showing a server limit error and I need to pay Rs. 8,500 at a clinic right now. Can you transfer it to this UPI ID (clinichelp88@okaxis)? I will send it back by 7 PM tonight.',
      breakdown:
        'Because the profile picture matches someone you know, people often rush to help without checking. A single 10-second phone call to the friend’s real saved number exposes the impersonation immediately.',
    },
    howToIdentify: [
      'Always call the person directly on their previously saved mobile number (or ask a mutual contact) before transferring money.',
      'Check the verified recipient name shown by your UPI app—be immediately suspicious if it does not match the person you know.',
    ],
    howToPrevent: [
      'Restrict your WhatsApp profile photo visibility to "My Contacts" and keep personal social media accounts private.',
      'Enable 2-Step Verification on WhatsApp, Instagram, Facebook, and LinkedIn.',
      'Never forward login links or 6-digit codes sent to your phone, even if a friend’s account asks for them.',
    ],
    ifVictim: [
      'If your profile was impersonated, immediately warn your friends and family via status updates or group messages, and report the fake profile inside the platform.',
      'If you transferred money to an impersonator, call 1930 and your bank immediately, and preserve screenshots of the chat and UPI transaction ID.',
    ],
  },
  {
    id: 'fake-banking-kyc',
    number: '06',
    title: 'Fake Banking & KYC Messages',
    shortTitle: 'Fake Banking & KYC',
    summary:
      'Fraudulent alerts claiming your bank account, PAN link, debit card, or SIM card will be blocked unless you complete urgent online KYC through a link.',
    targetGroup: 'Banking customers & senior citizens',
    whatIsIt:
      'Fake banking and KYC scams prey on the fear of losing access to essential bank accounts or mobile numbers. Attackers send alarming SMS or WhatsApp notices claiming mandatory KYC/PAN updates must be completed immediately through an external link or by calling a listed number.',
    howItHappens: [
      'You receive an SMS stating your bank account, YONO/netbanking, or wallet will be frozen today unless PAN/KYC is updated.',
      'Clicking the link opens a cloned banking portal asking for your Customer ID, login password, debit card details, and an OTP.',
      'In a phone variant, the caller instructs you to install a remote-access app (such as screen-sharing software) to "help complete e-KYC", letting them view your banking app and OTPs live.',
    ],
    warningSigns: [
      'SMS claiming your bank account will be blocked in 2 hours or today unless you click an external link.',
      'Links leading to non-bank domains (e.g. ".xyz", ".online", shortened URLs, or misspelled bank names).',
      'Requests to install third-party APK files sent over WhatsApp or remote screen-sharing apps for KYC.',
      'Requests for card PIN, CVV, netbanking password, or OTP during a "KYC update".',
    ],
    realisticExample: {
      channel: 'SMS Message',
      senderLabel: 'Unverified sender ID / mobile number',
      messageText:
        'Alert: Your bank account will be permanently suspended today due to incomplete PAN KYC. Click https://update-kyc-bankportal.top/verify to update PAN immediately.',
      breakdown:
        'Real banks provide advance KYC notices through official apps, verified email/SMS without suspicious external links, or in-branch visits—and never threaten instant same-day closure via a ".top" link.',
    },
    howToIdentify: [
      'Never judge a banking message by its urgency—log into your bank’s official mobile app directly from your phone to check your KYC status.',
      'Verify that any official bank website uses the exact legitimate domain (never a hyphenated lookalike or free hosting page).',
    ],
    howToPrevent: [
      'Complete KYC updates only inside your bank’s verified official mobile app, official website, or local branch.',
      'Never download `.apk` files received via WhatsApp or SMS claiming to be "KYC update apps".',
      'Never install screen-sharing applications at the request of an incoming caller.',
    ],
    ifVictim: [
      'If you downloaded an unknown APK or screen-sharing app, immediately disconnect the phone from Wi-Fi/mobile data, uninstall the app, and change banking passwords from another clean device.',
      'Call your bank’s official customer care immediately to block cards and netbanking.',
      'Report financial loss to 1930 and file a complaint on https://cybercrime.gov.in/.',
    ],
  },
  {
    id: 'lottery-investment-scams',
    number: '07',
    title: 'Lottery & Investment Scams',
    shortTitle: 'Lottery & Investment',
    summary:
      'Fake lucky-draw winnings, guaranteed stock/crypto trading groups, and fraudulent investment apps that promise unrealistic returns and block withdrawals.',
    targetGroup: 'Working professionals, retirees & retail investors',
    whatIsIt:
      'Lottery and investment scams exploit the desire for quick financial gains. Victims are told they won a prize they never entered, or are added to slick WhatsApp/Telegram "VIP stock trading" or "crypto arbitrage" groups displaying fabricated profits inside fake apps.',
    howItHappens: [
      'In lottery scams, a WhatsApp message or voice note congratulates you on winning lakhs of rupees and asks for a small "processing fee", "GST charge", or "bank transfer fee" to release the prize.',
      'In investment scams, victims are added to groups impersonating well-known market analysts and directed to install an unofficial trading app showing soaring paper profits.',
      'Once the victim deposits substantial savings and tries to withdraw, the platform freezes the account and demands 20–30% "tax" or "margin" fees before cutting off contact.',
    ],
    warningSigns: [
      'Winning a lottery, lucky draw, or prize contest that you never knowingly entered.',
      'Guaranteed high daily or weekly returns (e.g., "double your money in 15 days" or "risk-free 30% monthly profit").',
      'Being added unexpectedly to WhatsApp or Telegram "VIP stock tips" or "institutional trading" groups.',
      'Instructions to deposit investment money into rotating personal or unrelated small-business bank accounts.',
    ],
    realisticExample: {
      channel: 'WhatsApp Group + Unofficial App',
      senderLabel: '"VIP Institutional Stock Club"',
      messageText:
        'Today our VIP members earned 18% intraday profit using our special IPO allotment account! Minimum deposit Rs. 25,000 into our assigned merchant account to unlock institutional upper-circuit stocks.',
      breakdown:
        'Regulated Indian stockbrokers never ask retail investors to transfer funds into random third-party personal or unrelated firm accounts via WhatsApp groups, nor can anyone legally guarantee stock-market profits.',
    },
    howToIdentify: [
      'Check whether an investment broker or adviser is officially registered with SEBI before investing.',
      'Remember that legitimate prizes never require upfront taxes or processing fees transferred to a personal UPI ID.',
    ],
    howToPrevent: [
      'Leave and report unsolicited WhatsApp/Telegram investment groups immediately.',
      'Invest only through verified, SEBI-regulated brokers downloaded from official app stores.',
      'Discuss large or urgent investment opportunities with a trusted family member or qualified financial adviser first.',
    ],
    ifVictim: [
      'Do not pay any additional "withdrawal tax", "clearance fee", or "account unfreeze" charges—this is a secondary trap.',
      'Collect bank statements, UTR numbers, app links, and group chat screenshots.',
      'Report immediately via helpline 1930 and https://cybercrime.gov.in/.',
    ],
  },
  {
    id: 'online-shopping-fraud',
    number: '08',
    title: 'Online Shopping Fraud',
    shortTitle: 'Shopping Fraud',
    summary:
      'Fake e-commerce sites, unrealistic social-media flash sales, and fraudulent refund-support numbers that collect prepaid payments and vanish.',
    targetGroup: 'General online shoppers & social media users',
    whatIsIt:
      'Online shopping fraud involves bogus retail websites or social-media pages advertising branded smartphones, apparel, appliances, or festival deals at unbelievable discounts—or fake customer-care agents targeting shoppers seeking order refunds.',
    howItHappens: [
      'Sponsored ads on social media promote a Rs. 40,000 item for Rs. 3,999 with a countdown timer and "UPI/Prepaid only" checkout.',
      'After payment, either nothing arrives, a cheap unrelated item is delivered, or the website vanishes completely.',
      'In refund scams, frustrated shoppers search online for a store’s customer-care number, dial a fake listing planted by scammers, and are tricked into scanning a UPI QR code or sharing an OTP.',
    ],
    warningSigns: [
      'Prices that are 70–90% lower than every established retailer with aggressive countdown timers.',
      'No Cash-on-Delivery option paired with checkout payments going to a personal name/UPI ID rather than a verified merchant.',
      'Missing physical business address, broken policy pages, or copied stock photos with no verifiable independent reviews.',
      'Customer-care numbers posted in random social media comment replies rather than the retailer’s official app.',
    ],
    realisticExample: {
      channel: 'Social Media Ad + Fake Storefront',
      senderLabel: 'Unverified flash-sale storefront',
      messageText:
        'Factory Clearance Sale — Branded wireless earbuds worth Rs. 14,999 now ONLY Rs. 799! Limited stock for next 12 minutes. Pay via UPI now for express delivery.',
      breakdown:
        'Extreme discounts combined with short artificial countdown timers push buyers to pay via UPI before checking the website domain, seller identity, or independent reviews.',
    },
    howToIdentify: [
      'Search the store’s domain name along with words like "reviews" or "scam" before entering payment information.',
      'Inspect the URL carefully—fake clone sites often alter one letter of a major shopping brand’s domain.',
      'Check who receives the payment on your UPI confirmation screen before entering your PIN.',
    ],
    howToPrevent: [
      'Shop through established retailers or verified brand websites you navigated to directly.',
      'Use official in-app support chat for order refunds instead of searching the web for helpline numbers.',
      'Prefer protected payment methods and avoid prepaid UPI transfers to unknown social-media sellers.',
    ],
    ifVictim: [
      'Contact your bank or card issuer immediately to report the fraudulent merchant transaction or request a chargeback (for cards).',
      'Preserve order confirmation screenshots, website URL, seller UPI ID, and delivery packaging photos.',
      'Report financial cyber fraud to 1930 and file a complaint at https://cybercrime.gov.in/.',
    ],
  },
];
