/** An image with its real pixel size, so the page never jumps while it loads. */
export type StudyImage = {
  src: string
  width: number
  height: number
  alt: string
}

export type StudySection = {
  title: string
  body: string
  images: StudyImage[]
}

export type Project = {
  /** Used in the address: /work/create-3 */
  slug: string
  title: string
  description: string
  role: string
  /** 960 x 880, silent, loops */
  video: string
  /** Still shown until the video loads */
  poster: string
  overview: string
  hero: StudyImage | null
  sections: StudySection[]
  status: 'ready' | 'draft'
}

/** In wheel order. Text comes from the previous portfolio and still needs an edit. */
export const projects: Project[] = [
  {
    slug: "create-3",
    title: "Create 3",
    description: "Browser-based video editor for newsrooms",
    role: "Bitcentral. Design, prototyping and front-end React.",
    video: "/video/create3.mp4",
    poster: "/video/create3.jpg",
    overview: "Create is Bitcentral's browser-based proxy editor used by thousands of broadcast journalists and editors at major U.S. television networks, including Nexstar Media Group — the largest TV station owner in the country. Create 3 was a full generational redesign of the product, built to modernize the editing experience for fast-paced, always-on newsroom environments where speed, collaboration, and reliability aren't optional.",
    hero: {
      src: "/images/studies/create3_14.jpg",
      width: 1600,
      height: 900,
      alt: "Create 3, main view",
    },
    sections: [
      {
        title: "Signup, Sign-in & Dashboard",
        body: "Mockups below display the onboarding journey, from the initial user signup, to the dashboard that would appear upon sign-in to a seasoned user. As accounts were driven by B2B contracts by Bitcentral's sales team, the self guided signup webpage was never implemented.",
        images: [
          {
            src: "/images/studies/create3_1.jpg",
            width: 1600,
            height: 900,
            alt: "Signup, Sign-in & Dashboard",
          },
          {
            src: "/images/studies/create3_2.jpg",
            width: 1600,
            height: 900,
            alt: "Signup, Sign-in & Dashboard",
          },
        ],
      },
      {
        title: "Ingesting Assets",
        body: "Before any video assets can be sequenced on the timeline, it must be categorized and tagged for search. Afterwards, it is ingested in for the making of video proxies, lower resolution smaller files that allow for faster scrubbing and delay-free editing on the timeline. The product owner particularly emphasized the importance of categorization for sharing video assets among affiliate and member stations. We worked alongside one another in designing a friction-free workflow for this otherwise tedious task required of reporters.",
        images: [
          {
            src: "/images/studies/create3_26.jpg",
            width: 1600,
            height: 854,
            alt: "Ingesting Assets",
          },
        ],
      },
      {
        title: "Timeline Editor and Player",
        body: "The Timeline Editor in particular required many prototypes and mockups to help communicate sequence editing functionality to developers. Many workflows and functions are unique to video editing, such as a ripple edit. I worked alongside a workflow expert, a former Hollywood movie editor, and got one-on-one feedback from news reporters at LA station KPPC.",
        images: [
          {
            src: "/images/studies/create3_30.jpg",
            width: 1600,
            height: 1200,
            alt: "Timeline Editor and Player",
          },
          {
            src: "/images/studies/create3_29.jpg",
            width: 1600,
            height: 1200,
            alt: "Timeline Editor and Player",
          },
        ],
      },
      {
        title: "Graphic Editor for Titles and Lower-Thirds",
        body: "High fidelity clickable prototypes were created to detail workflows for adding lower-thirds graphics, the often used graphics employed by news stations: 'Breaking News', stock tickers and weather alerts. In addition to lower-thirds, a graphic editor was designed for the creation of titles display at the beginning of segments and images. Lastly, a video recorder was designed for the use by reporters and their interviewees.",
        images: [
          {
            src: "/images/studies/create3_4.jpg",
            width: 1600,
            height: 900,
            alt: "Graphic Editor for Titles and Lower-Thirds",
          },
        ],
      },
    ],
    status: "ready",
  },
  {
    slug: "cnn-newsource",
    title: "CNN Newsource",
    description: "Portal for finding and requesting broadcast news",
    role: "CNN and Bitcentral. Sole designer, front-end.",
    video: "/video/newsource.mp4",
    poster: "/video/newsource.jpg",
    overview: "CNN Newsource is the world's most widely used broadcast news syndication service, supplying video, text, and photo content to over 1,000 local television affiliates across North America and 200+ international partners. The Newsource portal is the primary tool those affiliates use every day to find, preview, and request CNN content — on deadline, under pressure. I was brought on as the sole designer to lead a full modernization of the portal experience, partnering with one other front-end developer to bring the redesign to production.",
    hero: {
      src: "/images/studies/newsource_14.jpg",
      width: 1600,
      height: 900,
      alt: "CNN Newsource, main view",
    },
    sections: [
      {
        title: "Search as the interface, not a feature inside it",
        body: "CNN Newsource distributes footage across a network of a thousand-plus affiliate stations, where producers and reporters are pulling clips against a broadcast clock. Browsing an archive at that scale isn't viable when air time is in twenty minutes. So the redesign inverted the usual asset-manager structure: search occupies a permanent sidebar rather than sitting in a corner, results fill the rest of the screen, and there's no landing state to pass through first. Filters run from term handling — all, any, exact — through categories and tags down to a past-hour range, which exists for exactly one situation: something is breaking and the footage is minutes old.",
        images: [
          {
            src: "/images/studies/newsource_15.jpg",
            width: 1600,
            height: 1200,
            alt: "Search as the interface, not a feature inside it",
          },
        ],
      },
      {
        title: "Saving beats, not queries",
        body: "A station covering wildfires isn't running a search once. It's running it every day for three weeks, then again next season. I built saved searches as persistent, named objects — 'Wildfires CA,' '2020 Election,'' 'Heatwave' — sitting in a dropdown beside the search field, so a producer returning to an ongoing story picks up where they left off instead of reconstructing a filter set from memory. It treats the unit of work as the story rather than the query, which is how newsrooms actually organize.",
        images: [
          {
            src: "/images/studies/newsource_16.jpg",
            width: 1600,
            height: 1200,
            alt: "Saving beats, not queries",
          },
        ],
      },
      {
        title: "A detail panel that doesn't cost you your place",
        body: "Choosing between four similar clips means comparing them, and a full page change per asset turns that into four round trips. Selecting a result opens a detail panel to the right of the list instead — a larger player for previewing, with metadata and script on separate tabs — so the result set stays on screen throughout. Comparison is the actual task, and the layout is built around it rather than around viewing one asset at a time.",
        images: [
          {
            src: "/images/studies/newsource_1.jpg",
            width: 1600,
            height: 857,
            alt: "A detail panel that doesn't cost you your place",
          },
        ],
      },
      {
        title: "Standing folders that collect footage as it arrives",
        body: "Some stories don't end, they accumulate. Search folders let a producer configure a name, source, and filter set once, then leave it running — matching assets collect into the folder as they come into the system, including uploads from other affiliate stations covering the same story. The folders sit fixed below the header rather than filed away in a menu, so new material announces itself instead of waiting to be discovered. It's the difference between checking whether footage arrived and being told that it did.",
        images: [
          {
            src: "/images/studies/newsource_7.jpg",
            width: 1600,
            height: 857,
            alt: "Standing folders that collect footage as it arrives",
          },
        ],
      },
    ],
    status: "ready",
  },
  {
    slug: "insellerate",
    title: "Insellerate",
    description: "CRM for mortgage lenders",
    role: "Design, front-end and design system.",
    video: "/video/insellerate.mp4",
    poster: "/video/insellerate.jpg",
    overview: "Insellerate is a customer relationship management (CRM) and engagement platform purpose-built for the mortgage and lending industry. Its solutions help loan officers and lending teams intelligently manage leads, automate outreach, engage borrowers and referral partners, and track opportunities through the entire loan lifecycle.",
    hero: {
      src: "/images/studies/insellerate_4.jpg",
      width: 1600,
      height: 804,
      alt: "Insellerate, main view",
    },
    sections: [
      {
        title: "The design system I wrote here is still in production six years later",
        body: "Beyond color, the CRM's forms had drifted from standard conventions — radio buttons standing in for checkboxes, controls sized well past their click targets, the same input pattern solved three different ways across three screens. Loan officers live in these forms all day, so every inconsistency is a small tax paid over and over. I standardized the control set against the behavior each one is supposed to signal — single choice versus multiple, destructive versus routine — and folded those rules into the same guideline the color system lived in.",
        images: [
          {
            src: "/images/studies/insellerate_3.jpg",
            width: 1600,
            height: 741,
            alt: "The design system I wrote here is still in production six years later",
          },
        ],
      },
      {
        title: "Twelve icons that replaced a dropdown menu",
        body: "A loan application moves through a lot of states, and each one has an action attached — schedule a follow-up call, send it to an underwriter, pull the borrower's credit. All of it was buried in a text dropdown, which meant every routine action cost a click to open, a scan to find, and a click to select. I illustrated a set of twelve icons and built them into a persistent toolbar, each with a tooltip for the actions that have no conventional symbol, so the things a loan officer does dozens of times a day sit in fixed positions they can learn and hit directly.",
        images: [
          {
            src: "/images/studies/insellerate_28.jpg",
            width: 1280,
            height: 800,
            alt: "Twelve icons that replaced a dropdown menu",
          },
          {
            src: "/images/studies/insellerate_12.jpg",
            width: 1600,
            height: 1200,
            alt: "Twelve icons that replaced a dropdown menu",
          },
        ],
      },
      {
        title: "Leads that arrive without stealing focus",
        body: "New leads need to reach a loan officer quickly, but not at the cost of interrupting whatever they're in the middle of. I designed the layout and styling for a notification that anchors to the bottom-right corner, announces the assignment, and times out on its own — visible enough to catch, quiet enough to ignore. Because a missed lead is missed revenue, nothing depends on the officer seeing it in the moment: anything dismissed lands in an inbox in the header, marked with a count badge in orange against the navy bar so an unread lead is legible from anywhere in the app.",
        images: [
          {
            src: "/images/studies/insellerate_14.jpg",
            width: 1576,
            height: 928,
            alt: "Leads that arrive without stealing focus",
          },
        ],
      },
      {
        title: "Manager Tools",
        body: "A manager might want to reassign leads, change the status (which step an application was at), or export data for sales reports.",
        images: [
          {
            src: "/images/studies/insellerate_19.jpg",
            width: 1292,
            height: 893,
            alt: "Manager Tools",
          },
        ],
      },
    ],
    status: "ready",
  },
  {
    slug: "360-estates",
    title: "360 Estates",
    description: "VR 360 video property tours",
    role: "Founder. Camera rigs, video, branding and web.",
    video: "/video/threesixtyestates.mp4",
    poster: "/video/threesixtyestates.jpg",
    overview: "360 Estates was a company I created. 360 video was in its infancy. At the time, Google was experimenting with using large camera arrays built with GoPros and, I excited by the possibilities of this new medium, fabricated a 360 video camera myself. I applied the new medium on property tours. Marketing was created for trade shows, mailers, and social media marketing. The 360 video required capture on-location and post stitching video. 360 motion graphics added. The final 360 video was viewable on web players and in VR headsets.",
    hero: {
      src: "/images/studies/threesixtyestates_16.jpg",
      width: 1600,
      height: 800,
      alt: "360 Estates, main view",
    },
    sections: [
      {
        title: "The DIY Camera Prototypes, 3D modeled and Printed",
        body: "Before Insta360 and GoPro debuted their own consumer 360 degree video cameras, a 360 video cameras could only be had by DIY fabrication. For each prototype, in SolidWorks, I designed the 3D model which I then printed for mounting the camera array which together would overlap their video coverage sufficiently to create a fully stitched 360 video.The design took various forms from an earlier 20 GoPro camera array, to an 8 camera array, to, finally, a 3 camera setup. In the last design, I disassembled GoPro action cameras and replaced their wide-angle fixed lens with a fish eye lens.",
        images: [
          {
            src: "/images/studies/threesixtyestates_12.jpg",
            width: 1600,
            height: 600,
            alt: "The DIY Camera Prototypes, 3D modeled and Printed",
          },
        ],
      },
      {
        title: "360 Video: Inventing 360 Motion Graphics",
        body: "At this early point in immersive video there wasn't much in existing conventions for motion graphics. As we were attempting to apply the medium to property tours, we had to invent graphical ways to best present the property and its distinguishing features, and, bring attention to the real estate agent themselves. For transitions (changing rooms for instance) what I came up with, is overlay with animated text. The text could name the location change. I also used call outs, a sort of floating sign, that would be used to point out highlights of the property (granite countertops, for example).",
        images: [
          {
            src: "/images/studies/threesixtyestates_18.jpg",
            width: 1600,
            height: 730,
            alt: "360 Video: Inventing 360 Motion Graphics",
          },
          {
            src: "/images/studies/threesixtyestates_17.jpg",
            width: 1600,
            height: 730,
            alt: "360 Video: Inventing 360 Motion Graphics",
          },
        ],
      },
      {
        title: "Branding: The House Headset",
        body: "I created this registered trademark logo. I purposely choose to use less precise, a more hand cut look for its lines to invoke a crafted appearance. The image, an obvious combination of a home and VR headset with eye cutouts in place of house windows, meant to convey 'looking in' to the property.",
        images: [
          {
            src: "/images/studies/threesixtyestates_24.jpg",
            width: 1600,
            height: 1200,
            alt: "Branding: The House Headset",
          },
        ],
      },
      {
        title: "Website and Marketing",
        body: "The main purpose of the website was to demonstrate this new medium and emphasis its value to real estate agents. They would be able to 'personally' (a realtor needing to pitch themselves) show and share a property remotely. One showing, one capture and done. Secondary purpose of the site was to generate a lead for the selling of our 360 video capture service.",
        images: [
          {
            src: "/images/studies/threesixtyestates_11.jpg",
            width: 1200,
            height: 800,
            alt: "Website and Marketing",
          },
          {
            src: "/images/studies/threesixtyestates_8.jpg",
            width: 1280,
            height: 800,
            alt: "Website and Marketing",
          },
        ],
      },
    ],
    status: "ready",
  },
  {
    slug: "insellerate-marketing",
    title: "Insellerate Marketing",
    description: "Branding, illustration and web design",
    role: "Rebrand, website, illustrations and landing page.",
    video: "/video/inselleratemarketing.mp4",
    poster: "/video/inselleratemarketing.jpg",
    overview: "Alongside the Insellerate CRM itself, I designed the company's marketing: a rebrand and website redesign that brought the brand back in line with the product, illustrations for the site and the yearly mortgage marketing survey, a lead landing page I designed and coded with GSAP animation, the company blog on WordPress, materials for a digital lending workshop, and shirts celebrating the V4 release.",
    hero: {
      src: "/images/studies/inselleratemarketing_2.jpg",
      width: 1038,
      height: 696,
      alt: "Insellerate Marketing, main view",
    },
    sections: [
      {
        title: "Branding: Website Redesign",
        body: "The CRM app and the website diverged and were inconsistent in branding. I redesigned the website and the company’s branding as part of bringing the company and its product visually inline with one another.",
        images: [
          {
            src: "/images/studies/inselleratemarketing_12.jpg",
            width: 1600,
            height: 1200,
            alt: "Branding: Website Redesign",
          },
          {
            src: "/images/studies/inselleratemarketing_11.jpg",
            width: 1280,
            height: 1102,
            alt: "Branding: Website Redesign",
          },
        ],
      },
      {
        title: "Illustrations",
        body: "I created these illustrations for use on the website design and for marketing, particularly the white pages mortgage marketing survey that was done yearly.",
        images: [
          {
            src: "/images/studies/inselleratemarketing_13.jpg",
            width: 1280,
            height: 800,
            alt: "Illustrations",
          },
          {
            src: "/images/studies/inselleratemarketing_23.jpg",
            width: 976,
            height: 451,
            alt: "Illustrations",
          },
        ],
      },
      {
        title: "Lead Landing Page",
        body: "To collect leads for sales to schedule product demos, I designed and coded a landing page. The page showed animations of key features of the app and featured an animated background done with GSAP a javascript based animation platform. Designed feedback came directly from the sales team.",
        images: [
          {
            src: "/images/studies/inselleratemarketing_16.jpg",
            width: 1280,
            height: 800,
            alt: "Lead Landing Page",
          },
        ],
      },
      {
        title: "Release V4 Swag",
        body: "We celebrated the V4 release as a team by having silkscreen shirts made. I illustrated its design. The version name, Kilimanjaro, came from the product owner and founder who had came back from the climbing to its peak.",
        images: [
          {
            src: "/images/studies/inselleratemarketing_5.jpg",
            width: 1008,
            height: 792,
            alt: "Release V4 Swag",
          },
          {
            src: "/images/studies/inselleratemarketing_4.jpg",
            width: 1600,
            height: 873,
            alt: "Release V4 Swag",
          },
        ],
      },
    ],
    status: "ready",
  },
  {
    slug: "anytime-tv",
    title: "Anytime TV",
    description: "Local news on your streaming device",
    role: "Bitcentral. Interaction and visual design.",
    video: "/video/anytimetv.mp4",
    poster: "/video/anytimetv.jpg",
    overview: "Your local news broadcast stations now available to stream on Apple TV.",
    hero: null,
    sections: [
      {
        title: "",
        body: "",
        images: [
          {
            src: "/images/studies/anytimetv_1.jpg",
            width: 1200,
            height: 1100,
            alt: "Anytime TV",
          },
          {
            src: "/images/studies/anytimetv_2.jpg",
            width: 1200,
            height: 1100,
            alt: "Anytime TV",
          },
        ],
      },
    ],
    status: "draft",
  },
]

/** What the site shows. Drafts stay out until their status changes. */
export const readyProjects = projects.filter((project) => project.status === 'ready')
