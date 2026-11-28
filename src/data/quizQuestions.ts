import type { QuizQuestion } from '../types/cyberaware';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // --- OTP SCAMS ---
  {
    id: 'q-otp-1',
    topic: 'OTP Scams',
    relatedThreatId: 'otp-theft',
    difficulty: 'beginner',
    scenario:
      'A caller claiming to be from your bank’s fraud department says someone is trying to debit Rs. 18,000 from your card and asks you to read out the 6-digit OTP that just arrived on your phone to cancel the payment. What should you do?',
    options: [
      'Read out the OTP quickly so the bank can stop the payment.',
      'Refuse to share the OTP, hang up, and check your official banking app directly.',
      'Forward the SMS to the caller’s WhatsApp number for verification.',
      'Read only the first three digits of the OTP to prove your identity.',
    ],
    correctIndex: 1,
    explanation:
      'No bank ever needs your OTP to block or cancel a fraudulent transaction. Sharing the OTP actually authorises the Rs. 18,000 debit. Always hang up and verify through your official bank app or the number printed on your card.',
  },
  {
    id: 'q-otp-2',
    topic: 'OTP Scams',
    relatedThreatId: 'otp-theft',
    difficulty: 'beginner',
    scenario:
      'A stranger messages you on WhatsApp saying they accidentally typed your mobile number while registering and asks you to forward the 6-digit verification SMS you just received. What is the safest response?',
    options: [
      'Forward the code to be helpful since you did not request it.',
      'Ignore and block the message—never share verification codes with anyone.',
      'Reply asking them which app they are registering for before sending the code.',
      'Send a screenshot of the SMS instead of typing the digits.',
    ],
    correctIndex: 1,
    explanation:
      'This is a classic account-hijacking trick used to take over WhatsApp or email accounts. Never forward or screenshot any verification code sent to your phone.',
  },
  {
    id: 'q-otp-3',
    topic: 'OTP Scams',
    relatedThreatId: 'otp-theft',
    difficulty: 'intermediate',
    scenario:
      'You receive a call about a courier parcel you never ordered. The caller says to cancel the Cash-on-Delivery order you must share an OTP that arrives on your phone. What should you check first?',
    options: [
      'Give the OTP immediately so the delivery agent leaves.',
      'Read the full SMS text—scammers often trigger bank or account login OTPs while pretending it is a courier cancellation code, and refuse to share it.',
      'Ask the caller for your home address; if they know it, share the OTP.',
      'Pay Rs. 10 via UPI to cancel the order instead.',
    ],
    correctIndex: 1,
    explanation:
      'Even if a caller knows your name or address from a data leak, never share an unsolicited OTP. Reading the full SMS reveals which service actually generated the code, and you do not need to share any OTP to refuse an unordered parcel.',
  },

  // --- UPI FRAUD ---
  {
    id: 'q-upi-1',
    topic: 'UPI Fraud',
    relatedThreatId: 'upi-payment-fraud',
    difficulty: 'beginner',
    scenario:
      'You listed an old bicycle for sale online. A buyer calls and says they are sending Rs. 5,000 via UPI right now, and asks you to scan a QR code they sent on WhatsApp and enter your UPI PIN to receive the money. What should you do?',
    options: [
      'Scan the QR code and enter your UPI PIN so the Rs. 5,000 is credited.',
      'Ask them to send a smaller test QR code of Rs. 10 first.',
      'Decline immediately—you NEVER scan a QR code or enter your UPI PIN to receive money.',
      'Share your debit card number instead of using UPI.',
    ],
    correctIndex: 2,
    explanation:
      'Entering a UPI PIN only authorises money leaving your bank account. Receiving money via UPI never requires scanning a QR code, approving a payment request, or entering your PIN.',
  },
  {
    id: 'q-upi-2',
    topic: 'UPI Fraud',
    relatedThreatId: 'upi-payment-fraud',
    difficulty: 'beginner',
    scenario:
      'While expecting a Rs. 1,200 refund for a cancelled order, a notification pops up in your UPI app showing "Rs. 1,200 — Pay / Approve Request" from an unknown UPI ID. What does approving it do?',
    options: [
      'It credits Rs. 1,200 into your linked bank account.',
      'It debits Rs. 1,200 from your bank account to the requester.',
      'It verifies your bank account without moving any money.',
      'It automatically reverses the original order.',
    ],
    correctIndex: 1,
    explanation:
      'A UPI "Collect / Pay Request" always pulls money OUT of your account once approved with your PIN. Legitimate refunds are credited automatically to your original payment source without any collect request.',
  },
  {
    id: 'q-upi-3',
    topic: 'UPI Fraud',
    relatedThreatId: 'upi-payment-fraud',
    difficulty: 'intermediate',
    scenario:
      'A customer at a small shop shows a WhatsApp screenshot claiming Rs. 2,500 was paid to the shop’s UPI ID, says they are in a hurry, and asks to leave with the items before any bank SMS arrives. What is the safest practice?',
    options: [
      'Accept the screenshot because it shows the shop’s name and a green checkmark.',
      'Verify the credit directly inside your own UPI app transaction history or bank SMS/soundbox before handing over goods.',
      'Ask the customer to take a second screenshot from a different angle.',
      'Ask the customer to send a collect request to confirm the transaction.',
    ],
    correctIndex: 1,
    explanation:
      'Fake payment-screenshot generator apps are commonly used against small-business owners. Always confirm incoming funds in your own UPI app transaction history or official bank alert.',
  },

  // --- PHISHING LINKS ---
  {
    id: 'q-phish-1',
    topic: 'Phishing Links',
    relatedThreatId: 'phishing-attacks',
    difficulty: 'beginner',
    scenario:
      'You receive an SMS from an unknown 10-digit mobile number: "Your electricity connection will be cut tonight at 9 PM. Update bill at http://bit.ly/power-pay-now." What is the best action?',
    options: [
      'Click the bit.ly link immediately so the power is not disconnected.',
      'Ignore the link and check your electricity bill status inside your official utility app or portal.',
      'Call the 10-digit mobile number that sent the SMS and pay over the phone.',
      'Forward the SMS to your family group so everyone can click and check.',
    ],
    correctIndex: 1,
    explanation:
      'Electricity boards do not send same-night disconnection threats from random personal numbers with shortened bit.ly links. Always verify bills inside the official utility app or website.',
  },
  {
    id: 'q-phish-2',
    topic: 'Phishing Links',
    relatedThreatId: 'phishing-attacks',
    difficulty: 'intermediate',
    scenario:
      'Look closely at this URL: "https://secure.login.hdfcbank.verify-kyc-portal.xyz/auth". Which domain are you actually visiting if you open it?',
    options: [
      'hdfcbank.com',
      'secure.login',
      'verify-kyc-portal.xyz',
      'auth.hdfcbank',
    ],
    correctIndex: 2,
    explanation:
      'In any URL, the real website is determined by the root domain immediately before the first single "/"—here, "verify-kyc-portal.xyz". Everything before it ("secure.login.hdfcbank") is just a subdomain controlled by the attacker.',
  },
  {
    id: 'q-phish-3',
    topic: 'Phishing Links',
    relatedThreatId: 'phishing-attacks',
    difficulty: 'intermediate',
    scenario:
      'A website asking for your banking credentials displays a padlock icon ("https://") in the browser address bar. What does HTTPS actually guarantee?',
    options: [
      'That the website is verified and owned by your official bank.',
      'Only that the connection between your browser and that server is encrypted—phishing websites also use HTTPS.',
      'That the website has been inspected by the government.',
      'That it is safe to enter your OTP and card CVV.',
    ],
    correctIndex: 1,
    explanation:
      'Free SSL certificates allow scammers to put "https://" on fake phishing sites in minutes. HTTPS encrypts traffic in transit, but you must still verify the exact root domain name.',
  },

  // --- FAKE JOB OFFERS ---
  {
    id: 'q-job-1',
    topic: 'Fake Job Offers',
    relatedThreatId: 'fake-job-offers',
    difficulty: 'beginner',
    scenario:
      'You receive a WhatsApp message offering Rs. 4,000 per day for liking YouTube videos and rating hotels. They pay you Rs. 150 for the first 3 likes, then ask you to deposit Rs. 2,000 for a "prepaid merchant task" to earn Rs. 2,800 back. What is happening?',
    options: [
      'It is a genuine marketing internship because they already paid Rs. 150.',
      'It is a prepaid task scam using a small initial payout as bait to steal larger deposits.',
      'It is safe as long as you stop after depositing Rs. 10,000.',
      'It is a standard freelance security deposit used by major tech companies.',
    ],
    correctIndex: 1,
    explanation:
      'Prepaid task scammers deliberately pay Rs. 150–300 upfront to build trust, then trap victims into depositing increasingly large sums that can never be withdrawn. Exit and block immediately.',
  },
  {
    id: 'q-job-2',
    topic: 'Fake Job Offers',
    relatedThreatId: 'fake-job-offers',
    difficulty: 'beginner',
    scenario:
      'A recruiter emails you from "hr.careers.bigtech@gmail.com" offering a high-paying job without any interview, and asks for Rs. 3,500 via UPI as a "refundable laptop & offer-letter deposit". What should you do?',
    options: [
      'Pay quickly before the vacancy closes since the deposit is marked refundable.',
      'Treat it as a fake job scam—legitimate companies do not use personal Gmail addresses or demand upfront deposits for offers.',
      'Send half the amount now and half after receiving the laptop.',
      'Share your Aadhaar and bank passbook scan first to confirm eligibility.',
    ],
    correctIndex: 1,
    explanation:
      'Legitimate employers conduct structured interviews, communicate from official corporate domains, and never charge candidates refundable fees for offer letters or company laptops.',
  },
  {
    id: 'q-job-3',
    topic: 'Fake Job Offers',
    relatedThreatId: 'fake-job-offers',
    difficulty: 'intermediate',
    scenario:
      'A friend tells you they already sent Rs. 15,000 to a Telegram "online task" group and now the group admin says they must deposit Rs. 20,000 more as a "credit-score unlock fee" to withdraw their total balance. What advice should you give?',
    options: [
      'Pay the Rs. 20,000 unlock fee quickly to recover the original Rs. 15,000.',
      'Stop paying immediately—there is no real withdrawal, save all evidence, and report to 1930 and cybercrime.gov.in.',
      'Negotiate with the Telegram admin for a 50% discount on the fee.',
      'Delete all Telegram chats and uninstall the banking app right away.',
    ],
    correctIndex: 1,
    explanation:
      'Demanding extra "tax" or "credit-score unlock" fees is a secondary extraction trap. Never pay more money; instead preserve screenshots and transaction IDs and report to 1930 and cybercrime.gov.in.',
  },

  // --- SOCIAL ENGINEERING ---
  {
    id: 'q-soceng-1',
    topic: 'Social Engineering',
    relatedThreatId: 'phishing-attacks',
    difficulty: 'beginner',
    scenario:
      'Someone calls claiming to be from "Customs and Cyber Police", says an illegal parcel was booked in your name, and tells you to stay on a video call under "digital arrest" without telling family while transferring money for verification. What should you do?',
    options: [
      'Stay on the video call and transfer the verification money to prove innocence.',
      'Hang up immediately—Indian law enforcement never conducts "digital arrests" or demands verification money transfers over video calls.',
      'Show your bank balance on screen to clear your name.',
      'Read out your Aadhaar and PAN numbers so they can close the case.',
    ],
    correctIndex: 1,
    explanation:
      '"Digital arrest" is a well-documented extortion scam. Police and courts never arrest citizens over WhatsApp/Skype video calls or ask for money transfers to verify accounts. Disconnect and inform family or local police.',
  },
  {
    id: 'q-soceng-2',
    topic: 'Social Engineering',
    relatedThreatId: 'fake-banking-kyc',
    difficulty: 'intermediate',
    scenario:
      'While trying to fix a failed online payment, you call a customer-care number found in a random social-media comment. The agent asks you to install a screen-sharing app (like AnyDesk or TeamViewer) so they can "guide your refund". What is the risk?',
    options: [
      'No risk—customer support commonly uses screen sharing on personal phones for bank refunds.',
      'Extreme risk—the attacker can watch your screen, read incoming OTPs, and steal money from your banking apps.',
      'Minor risk—they can only view your wallpaper, not SMS notifications.',
      'Safe as long as you stay on speakerphone.',
    ],
    correctIndex: 1,
    explanation:
      'Fraudsters plant fake customer-care numbers online and trick callers into installing remote screen-sharing apps. Once connected, they view OTPs and banking screens in real time. Never install remote-access apps for financial support.',
  },
  {
    id: 'q-soceng-3',
    topic: 'Social Engineering',
    relatedThreatId: 'lottery-investment-scams',
    difficulty: 'intermediate',
    scenario:
      'You are suddenly added to a WhatsApp group where dozens of members post screenshots of 25% daily stock profits and urge everyone to download an unofficial APK trading app. Why are so many members praising the app?',
    options: [
      'Because institutional traders share free guaranteed profits with strangers on WhatsApp.',
      'Most active members in scam groups are fake accounts or bots controlled by the fraudsters to create artificial social proof.',
      'Because SEBI approved the WhatsApp group for retail investors.',
      'Because the app only works for the first 100 people who join.',
    ],
    correctIndex: 1,
    explanation:
      'Scam investment groups use coordinated fake accounts posting fabricated profit screenshots to build trust and peer pressure. Always verify brokers with SEBI and never install unofficial financial APKs.',
  },

  // --- BANKING FRAUD ---
  {
    id: 'q-bank-1',
    topic: 'Banking Fraud',
    relatedThreatId: 'fake-banking-kyc',
    difficulty: 'beginner',
    scenario:
      'An SMS says: "Dear Customer, your bank account will be frozen in 3 hours. Update PAN KYC at http://bank-pan-kyc.top/login". How should you verify whether your KYC is actually due?',
    options: [
      'Click the link in the SMS and enter your netbanking login to check.',
      'Open your bank’s official mobile app directly or visit your local bank branch without touching the SMS link.',
      'Reply "UPDATE" to the SMS with your PAN number.',
      'Call any phone number printed inside the suspicious SMS.',
    ],
    correctIndex: 1,
    explanation:
      'Always check KYC requirements through your bank’s official mobile app, verified website typed manually, or your branch—never through an external link in an urgent SMS.',
  },
  {
    id: 'q-bank-2',
    topic: 'Banking Fraud',
    relatedThreatId: 'fake-banking-kyc',
    difficulty: 'intermediate',
    scenario:
      'Someone sends a file named "Bank_KYC_Update.apk" on WhatsApp and asks you to tap "Allow from unknown sources" to install it. Why is this extremely dangerous?',
    options: [
      'APK files take up too much phone storage.',
      'Malicious APK files can secretly read your incoming SMS OTPs, forward messages to attackers, and compromise banking apps.',
      'It will only change your phone’s ringtone.',
      'Official banks distribute KYC updates exclusively as WhatsApp APK files.',
    ],
    correctIndex: 1,
    explanation:
      'Banks never distribute apps as `.apk` files over WhatsApp. Sideloaded malicious APKs frequently request SMS-reading permissions to silently steal bank OTPs in the background.',
  },
  {
    id: 'q-bank-3',
    topic: 'Banking Fraud',
    relatedThreatId: 'online-shopping-fraud',
    difficulty: 'intermediate',
    scenario:
      'You discover an unauthorised debit of Rs. 15,000 from your bank account 10 minutes ago. What is the most effective immediate sequence of actions in India?',
    options: [
      'Wait 3–4 working days to see if the amount automatically reverses.',
      'Immediately notify your bank to block compromised instruments, call India’s cyber financial fraud helpline 1930, and file a report at cybercrime.gov.in with transaction details.',
      'Post your bank account number and transaction ID publicly on social media asking for help.',
      'Pay a third-party "cyber recovery agent" advertising on Instagram to retrieve the funds.',
    ],
    correctIndex: 1,
    explanation:
      'Reporting financial cyber fraud during the "Golden Hour" via helpline 1930 and cybercrime.gov.in—alongside alerting your bank—maximises the chance of freezing the stolen funds before scammers withdraw them.',
  },

  // --- PASSWORD SECURITY ---
  {
    id: 'q-pass-1',
    topic: 'Password Security',
    relatedThreatId: 'phishing-attacks',
    difficulty: 'beginner',
    scenario:
      'Which of the following is the strongest and safest password habit for your primary email and banking accounts?',
    options: [
      'Using your name and birth year (e.g., Rahul@1999) so it is easy to remember.',
      'Using the same strong password across all shopping, college, and banking websites.',
      'Using a unique, long passphrase (12+ characters) for each important account and enabling Two-Factor Authentication (2FA).',
      'Saving all your passwords inside an unlocked WhatsApp chat to yourself.',
    ],
    correctIndex: 2,
    explanation:
      'Unique long passphrases prevent a breach on one website from compromising your email or bank, and Two-Factor Authentication adds a critical second barrier.',
  },
  {
    id: 'q-pass-2',
    topic: 'Password Security',
    relatedThreatId: 'social-media-impersonation',
    difficulty: 'beginner',
    scenario:
      'Why is enabling Two-Factor Authentication (2FA) especially important on your primary email account?',
    options: [
      'Because 2FA makes your internet connection faster.',
      'Because anyone who controls your primary email can reset passwords on your banking, social media, and shopping accounts.',
      'Because 2FA removes the need for having a password at all.',
      'Because 2FA automatically blocks all spam emails.',
    ],
    correctIndex: 1,
    explanation:
      'Your primary email is the master recovery key for almost every online service you use. Protecting it with a unique password and 2FA prevents cascading account takeovers.',
  },
  {
    id: 'q-pass-3',
    topic: 'Password Security',
    relatedThreatId: 'phishing-attacks',
    difficulty: 'intermediate',
    scenario:
      'You accidentally typed your password into a website that you now suspect was a phishing page. You also use that same password on your email and a shopping site. What should you do immediately?',
    options: [
      'Do nothing unless you receive a suspicious email later.',
      'Immediately change the password on the real service AND on every other account that shared that password, and enable 2FA.',
      'Clear your browser history—that deletes the password from the attacker’s server.',
      'Only change your profile photo on those accounts.',
    ],
    correctIndex: 1,
    explanation:
      'Clearing browser history does not erase credentials already submitted to an attacker. Immediately replace the compromised password everywhere it was reused and enable 2FA.',
  },

  // --- SOCIAL MEDIA IMPERSONATION ---
  {
    id: 'q-imp-1',
    topic: 'Social Media Impersonation',
    relatedThreatId: 'social-media-impersonation',
    difficulty: 'beginner',
    scenario:
      'You get a WhatsApp message from an unknown number using your cousin’s profile picture: "Lost my phone, using a friend’s number. Need Rs. 6,000 urgently for hospital bill, send to this UPI ID now." What should you do first?',
    options: [
      'Transfer Rs. 6,000 immediately because it is a medical emergency.',
      'Call your cousin on their original saved phone number (or call another family member) to verify before sending any money.',
      'Ask on WhatsApp "Is this really you?" and transfer if they reply "Yes".',
      'Send Rs. 1,000 first as a precaution.',
    ],
    correctIndex: 1,
    explanation:
      'Impersonators steal profile pictures and use urgent medical stories to stop you from verifying. Always confirm over a direct voice call to a previously known number or mutual family member.',
  },
  {
    id: 'q-imp-2',
    topic: 'Social Media Impersonation',
    relatedThreatId: 'social-media-impersonation',
    difficulty: 'intermediate',
    scenario:
      'A message from your college department head’s Instagram account asks you to click a link and vote for them in a contest by logging in with your Instagram credentials. What is the safest interpretation?',
    options: [
      'Log in quickly to support them.',
      'Their account may be compromised or cloned—do not click the link or enter your password, and verify with them in person or via official college channels.',
      'Enter your password only if the page shows the Instagram logo.',
      'Share the link with classmates first to see if it works for them.',
    ],
    correctIndex: 1,
    explanation:
      'Hijacked social media accounts routinely send "vote for me" or "look who is in this video" phishing links to steal followers’ logins and spread further.',
  },
  {
    id: 'q-imp-3',
    topic: 'Social Media Impersonation',
    relatedThreatId: 'online-shopping-fraud',
    difficulty: 'intermediate',
    scenario:
      'An Instagram page with 20,000 followers advertises branded smartphones at 80% off, disables comments on all posts, and accepts only prepaid UPI transfers to an individual’s personal name. What do these signs indicate?',
    options: [
      'A legitimate wholesale clearance deal.',
      'Multiple strong red flags of an online shopping scam—follower counts can be bought, disabled comments hide victim warnings, and personal UPI IDs lack buyer protection.',
      'A verified brand flagship store.',
      'Safe to buy as long as they send a WhatsApp invoice PDF.',
    ],
    correctIndex: 1,
    explanation:
      'Fraudulent social-media shops routinely buy followers, disable comments so cheated buyers cannot warn others, and collect prepaid transfers into personal UPI accounts.',
  },
];
