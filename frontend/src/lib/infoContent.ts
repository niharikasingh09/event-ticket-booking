export interface InfoSection {
  heading: string;
  body: string;
}

export interface InfoPageContent {
  title: string;
  intro: string;
  sections: InfoSection[];
}

/** Plain-language copy for the footer pages. This is a demonstration project, and the copy says so. */
export const INFO_PAGES: Record<string, InfoPageContent> = {
  about: {
    title: 'About Ticketside',
    intro: 'Ticketside is a small ticket-booking site for live events across India: concerts, comedy, cricket, theatre and conferences.',
    sections: [
      { heading: 'What you can do', body: 'Browse what is on in your city, search by name, venue, category, date or price, book tickets in a few taps and cancel any time before an event starts.' },
      { heading: 'A demonstration project', body: 'Ticketside was built as a test-driven coding exercise. The events, venues and prices are fictional demo data, and no real payments are taken.' },
    ],
  },
  help: {
    title: 'Help centre',
    intro: 'Quick answers to the questions we hear most.',
    sections: [
      { heading: 'How do I book tickets?', body: 'Open an event, choose how many tickets you want and confirm. You can book up to the number of seats left.' },
      { heading: 'Can I cancel a booking?', body: 'Yes. Open My bookings and choose Cancel booking on any upcoming booking. Cancelling is only possible before the event starts, and a booking can be cancelled once.' },
      { heading: 'Why can I not book an event?', body: 'An event is closed for booking when it is sold out or has already started. If it is sold out, check back later in case more seats are added.' },
      { heading: 'Why do prices look different from the ticket?', body: 'The price you see is per ticket, in Indian rupees. Your booking records the price at the time you booked, so later price changes never affect it.' },
    ],
  },
  contact: {
    title: 'Contact us',
    intro: 'Ticketside is a demonstration project, so there is no live support desk.',
    sections: [
      { heading: 'Questions about the project', body: 'The source code and its README are the best place to look. They explain how the site is built, how to run it and how it was tested.' },
      { heading: 'Questions about a booking', body: 'Everything about your bookings is under My bookings once you are signed in.' },
    ],
  },
  terms: {
    title: 'Terms of use',
    intro: 'A short, plain summary of how this demonstration site works.',
    sections: [
      { heading: 'Demo only', body: 'Events, venues, organisers and prices are fictional. Bookings made here do not entitle anyone to entry anywhere.' },
      { heading: 'Cancellations', body: 'You can cancel your own booking at any time before the event starts. A booking cannot be cancelled twice.' },
      { heading: 'Fair use', body: 'Please do not try to overload or attack the site. Accounts and bookings may be reset at any time.' },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    intro: 'What this demonstration site stores about you.',
    sections: [
      { heading: 'What we store', body: 'Your name, email address and a hashed password (never the password itself), plus your bookings.' },
      { heading: 'What we do not do', body: 'We do not sell data, show adverts or use tracking cookies. Your sign-in token is kept in your browser so you stay signed in, and is removed when you sign out.' },
      { heading: 'Deleting your data', body: 'Because this is a demo, data may be wiped at any time. Please do not enter anything you would not want reset.' },
    ],
  },
};

export const INFO_SLUGS = Object.keys(INFO_PAGES);
