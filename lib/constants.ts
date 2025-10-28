export type EventItem = {
  title : string ;
  image : string ;
  slug  :string ;
  location :string ;
  date : string ;
  time:string ;
}





export const events : EventItem[] =[
  {
    title: "Google I/O 2026",
    image: "/images/event1.png",
    slug: "google-io-2026",
    location: "Mountain View, CA",
    date: "May 14-16, 2026",
    time: "9:00 AM - 5:00 PM"
  },
  {
    title: "Apple WWDC 2026",
    image: "/images/event2.png",
    slug: "apple-wwdc-2026",
    location: "Cupertino, CA",
    date: "June 8-12, 2026",
    time: "10:00 AM - 6:00 PM"
  },
  {
    title: "Microsoft Build 2026",
    image: "/images/event3.png",
    slug: "microsoft-build-2026",
    location: "Seattle, WA",
    date: "May 19-21, 2026",
    time: "8:00 AM - 5:00 PM"
  },
  {
    title: "React Conf 2026",
    image: "/images/event4.png",
    slug: "react-conf-2026",
    location: "Las Vegas, NV",
    date: "October 15-16, 2026",
    time: "9:00 AM - 6:00 PM"
  },
  {
    title: "PyCon US 2026",
    image: "/images/event5.png",
    slug: "pycon-us-2026",
    location: "Pittsburgh, PA",
    date: "May 15-23, 2026",
    time: "9:00 AM - 5:00 PM"
  },
  {
    title: "MLH Local Hack Day",
    image: "/images/event6.png",
    slug: "mlh-local-hack-day",
    location: "Virtual",
    date: "December 5, 2025",
    time: "All Day"
  }
];